import {
  MedicineFilterState,
  MedicineProduct,
  MedicineSupplier,
} from '../types';
import {
  VERIFIED_MEDICINE_CATALOGUE,
  VERIFIED_SUPPLIERS,
} from '../data/verifiedMedicines';

const MEDICINES_STORAGE_KEY = 'cropcare_verified_medicines_v1';
const SUPPLIERS_STORAGE_KEY = 'cropcare_verified_suppliers_v1';

export function getStoredMedicines(): MedicineProduct[] {
  try {
    const raw = localStorage.getItem(MEDICINES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return VERIFIED_MEDICINE_CATALOGUE;
}

export function saveStoredMedicines(products: MedicineProduct[]): void {
  localStorage.setItem(MEDICINES_STORAGE_KEY, JSON.stringify(products));
}

export function getStoredSuppliers(): MedicineSupplier[] {
  try {
    const raw = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return VERIFIED_SUPPLIERS;
}

export function saveStoredSuppliers(suppliers: MedicineSupplier[]): void {
  localStorage.setItem(SUPPLIERS_STORAGE_KEY, JSON.stringify(suppliers));
}

export async function fetchVerifiedMedicines(): Promise<{
  products: MedicineProduct[];
  source: 'live_api' | 'manual_verified';
  lastSync: string;
}> {
  // 1. Try server-side Vercel proxy /api/medicines first (keeps API keys secret)
  try {
    const res = await fetch('/api/medicines', { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data?.isLive && Array.isArray(data.products) && data.products.length > 0) {
        return {
          products: data.products,
          source: 'live_api',
          lastSync: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall back cleanly
  }

  // 2. Fallback to manually managed verified catalogue
  return {
    products: getStoredMedicines(),
    source: 'manual_verified',
    lastSync: new Date().toISOString(),
  };
}

export function filterMedicines(
  products: MedicineProduct[],
  filters: MedicineFilterState
): MedicineProduct[] {
  return products.filter((p) => {
    if (!p.isVerified) return false;

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.activeIngredients.some((a) => a.toLowerCase().includes(q)) ||
        p.targetDiseases.some((d) => d.toLowerCase().includes(q)) ||
        p.supportedCrops.some((c) => c.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (filters.cropType && filters.cropType !== 'All') {
      const hasCrop = p.supportedCrops.some(
        (c) => c.toLowerCase() === filters.cropType.toLowerCase()
      );
      if (!hasCrop) return false;
    }

    if (filters.disease && filters.disease !== 'All') {
      const hasDisease = p.targetDiseases.some((d) =>
        d.toLowerCase().includes(filters.disease.toLowerCase())
      );
      if (!hasDisease) return false;
    }

    if (filters.category && filters.category !== 'All') {
      if (p.category !== filters.category) return false;
    }

    if (filters.brand && filters.brand !== 'All') {
      if (p.brand !== filters.brand) return false;
    }

    if (filters.maxPriceInr !== null && filters.maxPriceInr > 0) {
      const lowestOffer = Math.min(...p.offers.map((o) => o.priceInr));
      if (lowestOffer > filters.maxPriceInr) return false;
    }

    return true;
  });
}
