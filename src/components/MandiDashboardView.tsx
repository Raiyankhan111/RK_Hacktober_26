import React, { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  MapPin,
  Calendar,
  Info,
  Sparkles,
  Loader2,
  AlertCircle,
  Scale,
  IndianRupee,
} from 'lucide-react';
import { MandiPriceRecord, MspRecord } from '../types';
import {
  calculatePricePerKg,
  fetchMandiPrices,
  generateAiSuggestedPrice,
  getMspForGrain,
} from '../services/mandiService';

export const MandiDashboardView: React.FC = () => {
  const [grain, setGrain] = useState<string>('Wheat');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('');
  const [quantityQuintals, setQuantityQuintals] = useState<number>(10);

  const [records, setRecords] = useState<MandiPriceRecord[]>([]);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);

  const mspRecord: MspRecord | null = useMemo(() => getMspForGrain(grain), [grain]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchMandiPrices({
      grain,
      state: stateFilter,
      district: districtFilter || 'All',
    }).then((res) => {
      if (!active) return;
      setRecords(res.records);
      setIsLive(res.isLive);
      setLastUpdated(res.lastUpdated);
      setNotice(res.notice);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [grain, stateFilter, districtFilter]);

  const aiSuggestion = useMemo(
    () =>
      generateAiSuggestedPrice({
        grain,
        quantityQuintals,
        mandiRecords: records,
        mspRecord,
        locationLabel: stateFilter !== 'All' ? stateFilter : undefined,
      }),
    [grain, quantityQuintals, records, mspRecord, stateFilter]
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-forest-950 to-forest-900 p-6 sm:p-8 text-white shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-harvest-300 mb-3">
              <TrendingUp className="w-4 h-4" />
              Agmarknet Market Data & Govt. MSP Reference
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Real-Time Mandi Price & MSP Dashboard
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-stone-300 max-w-2xl">
              Compare official Government Minimum Support Price (MSP) with actual Indian mandi
              prices per quintal and per kilogram.
            </p>
          </div>
          <div className="text-xs flex flex-col items-start md:items-end gap-1">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                isLive
                  ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                  : 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
              }`}
            >
              {isLive ? 'Live Agmarknet API' : 'Last Verified Cache'}
            </span>
            {lastUpdated && (
              <span className="text-stone-400">
                Updated: {new Date(lastUpdated).toLocaleDateString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {/* Controls */}
      <div className="rounded-2xl bg-white p-4 sm:p-5 border border-stone-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Grain Type</label>
          <select
            value={grain}
            onChange={(e) => setGrain(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white"
          >
            {['Wheat', 'Rice', 'Maize', 'Bajra', 'Jowar', 'Barley', 'Gram', 'Soybean'].map(
              (g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              )
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white"
          >
            {[
              'All',
              'Madhya Pradesh',
              'Punjab',
              'Uttar Pradesh',
              'Maharashtra',
              'Rajasthan',
              'Haryana',
              'Gujarat',
            ].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">District</label>
          <input
            type="text"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            placeholder="e.g. Indore, Ludhiana"
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Your Quantity (Quintals)
          </label>
          <input
            type="number"
            min={1}
            value={quantityQuintals}
            onChange={(e) => setQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
            className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* Government MSP Card (Clearly separated from Mandi Prices) */}
      <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-5 space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Official Government MSP Reference • {grain}
            </span>
            <div className="text-2xl font-extrabold text-forest-950 mt-0.5">
              {mspRecord
                ? `₹${mspRecord.mspPerQuintal.toLocaleString('en-IN')} / Quintal`
                : 'MSP Not Announced / Not Applicable'}
              {mspRecord && (
                <span className="ml-2 text-sm font-semibold text-emerald-800">
                  (₹{calculatePricePerKg(mspRecord.mspPerQuintal)} / kg)
                </span>
              )}
            </div>
          </div>
          {mspRecord && (
            <div className="text-xs text-emerald-900 sm:text-right">
              <div className="font-semibold">{mspRecord.season}</div>
              <div>{mspRecord.source}</div>
            </div>
          )}
        </div>
        <p className="text-xs text-emerald-900/90 flex items-start gap-1.5 pt-1">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>
            MSP is a government-announced reference price and does not mean every farmer
            automatically receives that price in an open mandi market.
          </span>
        </p>
      </div>

      {/* AI Suggested Selling Price Card */}
      {aiSuggestion && (
        <div className="rounded-2xl bg-white border-2 border-harvest-300 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-harvest-800 bg-harvest-100 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              AI Suggested Selling Price (Estimate)
            </div>
            <span className="text-xs text-stone-500">
              For {aiSuggestion.quantityQuintals} Quintals of {aiSuggestion.grain}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Suggested Price / Quintal</div>
              <div className="text-xl font-extrabold text-forest-900 mt-0.5">
                ₹{aiSuggestion.suggestedPricePerQuintal.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Price per kg</div>
              <div className="text-xl font-extrabold text-forest-900 mt-0.5">
                ₹{aiSuggestion.suggestedPricePerKg} / kg
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Estimated Total Value</div>
              <div className="text-xl font-extrabold text-emerald-700 mt-0.5">
                ₹{aiSuggestion.estimatedTotalValue.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Vs. Local Mandi Avg</div>
              <div className="text-xl font-extrabold text-stone-800 mt-0.5">
                {aiSuggestion.differenceFromMandiAvg >= 0 ? '+' : ''}₹
                {aiSuggestion.differenceFromMandiAvg}
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-600">{aiSuggestion.explanation}</p>
        </div>
      )}

      {/* Mandi Price Records */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-forest-600" />
          <span>Fetching mandi prices...</span>
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200 p-8 text-center text-sm text-stone-500">
          No mandi price records found for the selected filters. Try selecting &ldquo;All&rdquo; states.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl bg-white border border-stone-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-stone-900 text-base flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-forest-600" />
                    {rec.market}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {rec.district}, {rec.state} • Variety: {rec.variety || 'FAQ'}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                    rec.isLive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {rec.source}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-stone-50 p-2.5">
                  <div className="text-[11px] text-stone-500">Mandi Min</div>
                  <div className="font-bold text-stone-900 text-sm">
                    ₹{rec.minPricePerQuintal.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    ₹{calculatePricePerKg(rec.minPricePerQuintal)}/kg
                  </div>
                </div>
                <div className="rounded-xl bg-forest-50 border border-forest-100 p-2.5">
                  <div className="text-[11px] text-forest-700 font-semibold">Mandi Modal/Avg</div>
                  <div className="font-extrabold text-forest-900 text-sm">
                    ₹{rec.modalPricePerQuintal.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-forest-700">
                    ₹{calculatePricePerKg(rec.modalPricePerQuintal)}/kg
                  </div>
                </div>
                <div className="rounded-xl bg-stone-50 p-2.5">
                  <div className="text-[11px] text-stone-500">Mandi Max</div>
                  <div className="font-bold text-stone-900 text-sm">
                    ₹{rec.maxPricePerQuintal.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-stone-500">
                    ₹{calculatePricePerKg(rec.maxPricePerQuintal)}/kg
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 border-t border-stone-100">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Arrival: {rec.arrivalDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" /> 1 Quintal = 100 kg
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
