import {
  GrainPriceSuggestion,
  GrainQualityCategory,
  MandiPriceRecord,
  MspRecord,
} from '../types';
import {
  LAST_VERIFIED_MANDI_CACHE,
  OFFICIAL_MSP_RECORDS,
} from '../data/mandiAndMspData';

const MANDI_CACHE_KEY = 'cropcare_mandi_cache_v1';
const MSP_STORAGE_KEY = 'cropcare_msp_records_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export function calculatePricePerKg(pricePerQuintal: number): number {
  return Number((pricePerQuintal / 100).toFixed(2));
}

export function getStoredMspRecords(): MspRecord[] {
  try {
    const raw = localStorage.getItem(MSP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return OFFICIAL_MSP_RECORDS;
}

export function saveStoredMspRecords(records: MspRecord[]): void {
  localStorage.setItem(MSP_STORAGE_KEY, JSON.stringify(records));
}

export function getMspForGrain(grain: string): MspRecord | null {
  const records = getStoredMspRecords();
  return (
    records.find((r) => r.grain.toLowerCase() === grain.toLowerCase()) || null
  );
}

export async function fetchMandiPrices(filters: {
  grain?: string;
  state?: string;
  district?: string;
  market?: string;
}): Promise<{
  records: MandiPriceRecord[];
  isLive: boolean;
  lastUpdated: string;
  notice?: string;
}> {
  const cacheKey = `${MANDI_CACHE_KEY}_${JSON.stringify(filters)}`;
  try {
    const cachedRaw = localStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.savedAt < CACHE_TTL_MS && Array.isArray(cached.records)) {
        return {
          records: cached.records,
          isLive: cached.isLive,
          lastUpdated: cached.lastUpdated,
          notice: cached.notice,
        };
      }
    }
  } catch {
    // ignore cache read error
  }

  // Try Vercel serverless proxy /api/mandi-prices
  try {
    const params = new URLSearchParams();
    if (filters.grain && filters.grain !== 'All') params.append('commodity', filters.grain);
    if (filters.state && filters.state !== 'All') params.append('state', filters.state);
    if (filters.district && filters.district !== 'All') params.append('district', filters.district);
    if (filters.market && filters.market !== 'All') params.append('market', filters.market);

    const res = await fetch(`/api/mandi-prices?${params.toString()}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.isLive && Array.isArray(data.records) && data.records.length > 0) {
        const result = {
          records: data.records as MandiPriceRecord[],
          isLive: true,
          lastUpdated: new Date().toISOString(),
        };
        localStorage.setItem(
          cacheKey,
          JSON.stringify({ ...result, savedAt: Date.now() })
        );
        return result;
      }
    }
  } catch {
    // Graceful fallback to last verified cache
  }

  const fallbackRecords = LAST_VERIFIED_MANDI_CACHE.filter((r) => {
    if (filters.grain && filters.grain !== 'All' && r.grain.toLowerCase() !== filters.grain.toLowerCase()) {
      return false;
    }
    if (filters.state && filters.state !== 'All' && r.state.toLowerCase() !== filters.state.toLowerCase()) {
      return false;
    }
    if (filters.district && filters.district !== 'All' && !r.district.toLowerCase().includes(filters.district.toLowerCase())) {
      return false;
    }
    if (filters.market && filters.market !== 'All' && !r.market.toLowerCase().includes(filters.market.toLowerCase())) {
      return false;
    }
    return true;
  });

  return {
    records: fallbackRecords,
    isLive: false,
    lastUpdated: fallbackRecords[0]?.lastUpdated || '2026-12-01T10:30:00Z',
    notice:
      'Live Agmarknet API key not configured or unreachable. Showing last verified Agmarknet market cache.',
  };
}

export function generateAiSuggestedPrice(params: {
  grain: string;
  quantityQuintals: number;
  mandiRecords: MandiPriceRecord[];
  mspRecord: MspRecord | null;
  qualityCategory?: GrainQualityCategory;
  locationLabel?: string;
}): GrainPriceSuggestion | null {
  const { grain, quantityQuintals, mandiRecords, mspRecord, qualityCategory, locationLabel } = params;
  if (mandiRecords.length === 0) return null;

  const avgModal =
    mandiRecords.reduce((sum, r) => sum + r.modalPricePerQuintal, 0) / mandiRecords.length;
  const localMandiAverage = Math.round(avgModal);

  // Only apply small, transparent adjustments when quality is explicitly assessed
  let qualityNote = 'No verified quality grade applied; using local mandi modal average.';
  let suggested = localMandiAverage;

  if (qualityCategory === 'Premium') {
    suggested = Math.round(localMandiAverage * 1.04);
    qualityNote = 'Premium visual grade (+4% over local mandi modal average, subject to physical buyer inspection).';
  } else if (qualityCategory === 'Grade A') {
    suggested = Math.round(localMandiAverage * 1.02);
    qualityNote = 'Grade A visual quality (+2% over local mandi modal average).';
  } else if (qualityCategory === 'Grade B') {
    suggested = Math.round(localMandiAverage * 0.97);
    qualityNote = 'Grade B visual quality (-3% from local mandi modal average due to minor defects/impurities).';
  }

  const mspRef = mspRecord ? mspRecord.mspPerQuintal : null;
  const diff = suggested - localMandiAverage;
  const qty = Math.max(0, quantityQuintals || 1);

  return {
    grain,
    quantityQuintals: qty,
    suggestedPricePerQuintal: suggested,
    suggestedPricePerKg: calculatePricePerKg(suggested),
    estimatedTotalValue: Math.round(qty * suggested),
    localMandiAverage,
    differenceFromMandiAvg: diff,
    mspReference: mspRef,
    explanation: `${qualityNote} Based on ${mandiRecords.length} verified mandi record(s)${
      locationLabel ? ` near ${locationLabel}` : ''
    }${mspRef ? ` and Govt. MSP reference of ₹${mspRef}/quintal` : ''}.`,
    isAiEstimate: true,
  };
}
