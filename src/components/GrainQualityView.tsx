import React, { useState } from 'react';
import {
  Wheat,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Loader2,
  Eye,
  Edit3,
  Trash2,
} from 'lucide-react';
import {
  FarmerQualityDetails,
  GrainImageAnalysis,
  GrainQualityCategory,
  GrainQualityReport,
  GrainType,
} from '../types';
import {
  addGrainListing,
  analyzeGrainImages,
  determineFinalQualityCategory,
  getStoredGrainListings,
} from '../services/grainAnalysisService';
import {
  fetchMandiPrices,
  generateAiSuggestedPrice,
  getMspForGrain,
} from '../services/mandiService';

const GRAIN_TYPES: GrainType[] = [
  'Rice',
  'Wheat',
  'Maize',
  'Bajra',
  'Jowar',
  'Barley',
  'Gram',
  'Pulses',
  'Soybean',
  'Other',
];

export const GrainQualityView: React.FC = () => {
  const [images, setImages] = useState<string[]>([]);
  const [selectedGrain, setSelectedGrain] = useState<GrainType>('Wheat');
  const [details, setDetails] = useState<FarmerQualityDetails>({
    quantityQuintals: 10,
    storageCondition: 'Dry Warehouse',
    isCleaned: true,
    isDried: true,
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<GrainImageAnalysis | null>(null);
  const [finalGrain, setFinalGrain] = useState<GrainType>('Wheat');
  const [finalCategory, setFinalCategory] = useState<GrainQualityCategory>(
    'Quality assessment incomplete'
  );
  const [mandiAvg, setMandiAvg] = useState<number | null>(null);
  const [suggestedPrice, setSuggestedPrice] = useState<number | null>(null);
  const [farmerExpectedPrice, setFarmerExpectedPrice] = useState<string>('');
  const [priceExplanation, setPriceExplanation] = useState<string>('');
  const [publishedSuccess, setPublishedSuccess] = useState(false);
  const [listings, setListings] = useState<GrainQualityReport[]>(() =>
    getStoredGrainListings()
  );

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev.slice(0, 4), reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyze = async () => {
    if (images.length === 0) return;
    setAnalyzing(true);
    setPublishedSuccess(false);
    try {
      const ai = await analyzeGrainImages(images, selectedGrain);
      setAiResult(ai);
      setFinalGrain(ai.detectedGrain);

      const category = determineFinalQualityCategory(ai, details);
      setFinalCategory(category);

      const mandiRes = await fetchMandiPrices({ grain: ai.detectedGrain });
      const msp = getMspForGrain(ai.detectedGrain);
      const suggestion = generateAiSuggestedPrice({
        grain: ai.detectedGrain,
        quantityQuintals: details.quantityQuintals || 1,
        mandiRecords: mandiRes.records,
        mspRecord: msp,
        qualityCategory: category,
      });

      if (suggestion) {
        setMandiAvg(suggestion.localMandiAverage);
        setSuggestedPrice(suggestion.suggestedPricePerQuintal);
        setFarmerExpectedPrice(String(suggestion.suggestedPricePerQuintal));
        setPriceExplanation(suggestion.explanation);
      } else {
        setMandiAvg(null);
        setSuggestedPrice(null);
        setPriceExplanation('No matching mandi records available for price estimation.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConfirmPublish = () => {
    if (!aiResult) return;
    const expected = farmerExpectedPrice ? Number(farmerExpectedPrice) : suggestedPrice;
    const qty = details.quantityQuintals || 1;

    const report: GrainQualityReport = {
      id: `grain-${Date.now()}`,
      images,
      aiAnalysis: aiResult,
      farmerDetails: details,
      finalGrainType: finalGrain,
      finalQualityCategory: finalCategory,
      mandiAveragePerQuintal: mandiAvg,
      suggestedPricePerQuintal: suggestedPrice,
      farmerExpectedPricePerQuintal: expected,
      estimatedTotalValue: expected ? Math.round(expected * qty) : null,
      priceExplanation,
      status: 'published',
      createdAt: new Date().toISOString(),
    };

    addGrainListing(report);
    setListings(getStoredGrainListings());
    setPublishedSuccess(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-900 via-stone-900 to-forest-950 p-6 sm:p-8 text-white shadow-soft">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200 mb-3">
          <Wheat className="w-4 h-4" />
          AI Grain Quality & Price Recommendation
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Advanced AI Grain Quality Analysis
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-stone-300 max-w-2xl">
          Upload multiple grain photos and enter optional harvest details to get an indicative
          quality report and mandi-backed selling price recommendation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Upload + Farmer Details Form */}
        <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-5 shadow-sm">
          <div>
            <label className="block text-sm font-bold text-stone-900 mb-2">
              1. Upload Grain Images (up to 5 photos)
            </label>
            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100/70 p-6 cursor-pointer transition">
              <Upload className="w-8 h-8 text-forest-600 mb-2" />
              <span className="text-sm font-semibold text-stone-800">
                Click to upload grain photos
              </span>
              <span className="text-xs text-stone-500 mt-0.5">
                Clear daylight photos help visual inspection
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {images.map((src, idx) => (
                  <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border">
                    <img src={src} alt={`Grain ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Grain Type (Hint)
            </label>
            <select
              value={selectedGrain}
              onChange={(e) => setSelectedGrain(e.target.value as GrainType)}
              className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white"
            >
              {GRAIN_TYPES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-stone-100 pt-4 space-y-3">
            <h3 className="text-sm font-bold text-stone-900">
              2. Farmer-Entered Quality Details (Optional)
            </h3>
            <p className="text-xs text-stone-500">
              Leave blank if not measured. We never auto-invent moisture or lab results.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Quantity (Quintals)
                </label>
                <input
                  type="number"
                  min={0}
                  value={details.quantityQuintals ?? ''}
                  onChange={(e) =>
                    setDetails({
                      ...details,
                      quantityQuintals: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Moisture % (if measured)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={50}
                  placeholder="e.g. 11.5"
                  value={details.moisturePercentage ?? ''}
                  onChange={(e) =>
                    setDetails({
                      ...details,
                      moisturePercentage: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Harvest Date
                </label>
                <input
                  type="date"
                  value={details.harvestDate ?? ''}
                  onChange={(e) => setDetails({ ...details, harvestDate: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Storage Condition
                </label>
                <select
                  value={details.storageCondition ?? 'Dry Warehouse'}
                  onChange={(e) =>
                    setDetails({
                      ...details,
                      storageCondition: e.target.value as FarmerQualityDetails['storageCondition'],
                    })
                  }
                  className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="Dry Warehouse">Dry Warehouse</option>
                  <option value="Hermetic Bag">Hermetic Bag</option>
                  <option value="Open Shed">Open Shed</option>
                  <option value="Traditional Bin">Traditional Bin</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!details.isCleaned}
                  onChange={(e) => setDetails({ ...details, isCleaned: e.target.checked })}
                  className="rounded text-forest-600"
                />
                Grain has been cleaned
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!details.isDried}
                  onChange={(e) => setDetails({ ...details, isDried: e.target.checked })}
                  className="rounded text-forest-600"
                />
                Grain has been dried
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={images.length === 0 || analyzing}
            onClick={handleAnalyze}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-forest-800 hover:bg-forest-900 disabled:opacity-50 text-white py-3 text-sm font-semibold transition"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Grain Quality...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Run AI Quality Analysis
              </>
            )}
          </button>
        </div>

        {/* Right: Quality Assessment Report & Farmer Confirmation */}
        <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 space-y-5 shadow-sm">
          {!aiResult ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-stone-400">
              <Eye className="w-10 h-10 mb-2 opacity-60" />
              <p className="text-sm font-medium text-stone-600">
                Upload grain images and click &ldquo;Run AI Quality Analysis&rdquo;
              </p>
              <p className="text-xs text-stone-400 mt-1">
                Visual observations and mandi-backed price recommendations will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
                  Quality Assessment Report
                </span>
                <span className="text-xs bg-stone-100 px-2.5 py-1 rounded-full font-semibold text-stone-700">
                  Confidence: {Math.round(aiResult.confidence * 100)}%
                </span>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>AI Visual Observation Only:</strong> Photo analysis cannot measure
                  internal moisture or protein. Final grade is indicative.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-stone-50 p-3">
                  <div className="text-stone-500">Indicative Quality Category</div>
                  <div className="font-bold text-sm text-forest-900 mt-0.5">{finalCategory}</div>
                </div>
                <div className="rounded-xl bg-stone-50 p-3">
                  <div className="text-stone-500">Farmer-Entered Moisture</div>
                  <div className="font-bold text-sm text-stone-900 mt-0.5">
                    {details.moisturePercentage !== undefined
                      ? `${details.moisturePercentage}% (Farmer-measured)`
                      : 'Not measured'}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-stone-700 bg-stone-50 p-3.5 rounded-xl">
                <div><strong>Appearance:</strong> {aiResult.appearance}</div>
                <div><strong>Color Consistency:</strong> {aiResult.colorConsistency}</div>
                <div><strong>Visible Impurities:</strong> {aiResult.visibleImpurities}</div>
                <div><strong>Broken Grains:</strong> {aiResult.visibleBrokenGrains}</div>
                <div><strong>Discoloration:</strong> {aiResult.visibleFungalOrDiscoloration}</div>
              </div>

              {/* Farmer Confirmation & Edit */}
              <div className="border-t border-stone-200 pt-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-stone-700">
                  <Edit3 className="w-3.5 h-3.5 text-forest-600" />
                  Farmer Confirmation Before Publishing
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Confirm Grain Type
                    </label>
                    <select
                      value={finalGrain}
                      onChange={(e) => setFinalGrain(e.target.value as GrainType)}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
                    >
                      {GRAIN_TYPES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">
                      Expected Price (₹ / Quintal)
                    </label>
                    <input
                      type="number"
                      value={farmerExpectedPrice}
                      onChange={(e) => setFarmerExpectedPrice(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {priceExplanation && (
                  <p className="text-xs text-stone-600">{priceExplanation}</p>
                )}

                <button
                  type="button"
                  onClick={handleConfirmPublish}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-harvest-500 hover:bg-harvest-600 text-stone-950 font-bold py-2.5 text-sm transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm & Publish Grain Listing
                </button>

                {publishedSuccess && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 font-medium">
                    Grain listing published! It is now visible in your listings and Admin review queue.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Published Listings */}
      {listings.length > 0 && (
        <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-3">
          <h3 className="text-base font-bold text-stone-900">
            Recent Published Grain Listings ({listings.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.slice(0, 6).map((l) => (
              <div key={l.id} className="rounded-xl border border-stone-200 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold text-stone-900">
                  <span>{l.finalGrainType} ({l.finalQualityCategory})</span>
                  <span className="text-forest-700">
                    ₹{(l.farmerExpectedPricePerQuintal || 0).toLocaleString('en-IN')}/q
                  </span>
                </div>
                <div className="text-stone-500">
                  Qty: {l.farmerDetails.quantityQuintals || 1} q • Status: {l.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
