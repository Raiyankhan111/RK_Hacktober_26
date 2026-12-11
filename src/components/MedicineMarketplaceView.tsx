import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Tag,
  FlaskConical,
  Loader2,
  X,
} from 'lucide-react';
import { MedicineFilterState, MedicineProduct } from '../types';
import { fetchVerifiedMedicines, filterMedicines } from '../services/medicineService';

interface MedicineMarketplaceViewProps {
  initialDiseaseFilter?: string;
  initialCropFilter?: string;
  onClearInitialFilter?: () => void;
}

export const MedicineMarketplaceView: React.FC<MedicineMarketplaceViewProps> = ({
  initialDiseaseFilter,
  initialCropFilter,
  onClearInitialFilter,
}) => {
  const [products, setProducts] = useState<MedicineProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'live_api' | 'manual_verified'>('manual_verified');
  const [lastSync, setLastSync] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<MedicineProduct | null>(null);

  const [filters, setFilters] = useState<MedicineFilterState>({
    searchQuery: initialDiseaseFilter || '',
    cropType: initialCropFilter || 'All',
    disease: 'All',
    category: 'All',
    brand: 'All',
    maxPriceInr: null,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchVerifiedMedicines().then((res) => {
      if (!active) return;
      setProducts(res.products);
      setDataSource(res.source);
      setLastSync(res.lastSync);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialDiseaseFilter || initialCropFilter) {
      setFilters((prev) => ({
        ...prev,
        searchQuery: initialDiseaseFilter || prev.searchQuery,
        cropType: initialCropFilter || 'All',
      }));
    }
  }, [initialDiseaseFilter, initialCropFilter]);

  const uniqueCrops = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.supportedCrops.forEach((c) => set.add(c)));
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const uniqueDiseases = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.targetDiseases.forEach((d) => set.add(d)));
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const uniqueBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.brand));
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(
    () => filterMedicines(products, filters),
    [products, filters]
  );

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      cropType: 'All',
      disease: 'All',
      category: 'All',
      brand: 'All',
      maxPriceInr: null,
    });
    onClearInitialFilter?.();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-forest-900 via-forest-800 to-emerald-900 p-6 sm:p-8 text-white shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200 mb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              CIB&RC Registered & Verified Suppliers Only
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Verified Agriculture Medicine Marketplace
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-emerald-100/90 max-w-2xl">
              Compare genuine crop protection medicines across verified Indian suppliers.
              Clicking &ldquo;Buy Now&rdquo; redirects you directly to the official supplier&rsquo;s product page.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1.5 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                dataSource === 'live_api'
                  ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                  : 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {dataSource === 'live_api'
                ? 'Live Supplier API Connected'
                : 'Manually Managed Verified Catalogue'}
            </span>
            {lastSync && (
              <span className="text-emerald-200/70">
                Last checked: {new Date(lastSync).toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Separate Box: Pollinator-Safe / Harmless Bio-Pesticides & Certified Seeds */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Eco-Friendly & Harmless to Beneficial Insects
            </div>
            <p className="text-xs text-emerald-900/80 mt-0.5">
              Pollinator-safe Neem & Bio-Pesticides that protect crops without harming honeybees.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilters({ ...filters, category: 'Bio-Pesticide' })}
            className="shrink-0 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 text-xs font-semibold transition"
          >
            View Bio-Pesticides
          </button>
        </div>

        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Certified High-Yield Seeds
            </div>
            <p className="text-xs text-amber-900/80 mt-0.5">
              NSC & IARI certified Wheat and Basmati Paddy seeds from verified suppliers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFilters({ ...filters, category: 'Seeds' })}
            className="shrink-0 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 text-xs font-semibold transition"
          >
            View Seeds
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl bg-white p-4 sm:p-5 border border-stone-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              placeholder="Search by medicine, active ingredient, crop, or AI-detected disease..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-500"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            <X className="w-4 h-4" />
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-stone-500 uppercase mb-1">
              Crop Type
            </label>
            <select
              value={filters.cropType}
              onChange={(e) => setFilters({ ...filters, cropType: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
            >
              {uniqueCrops.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-500 uppercase mb-1">
              Disease / Pest
            </label>
            <select
              value={filters.disease}
              onChange={(e) => setFilters({ ...filters, disease: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
            >
              {uniqueDiseases.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-500 uppercase mb-1">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
            >
              {['All', 'Seeds', 'Bio-Pesticide', 'Insecticide', 'Fungicide', 'Bactericide', 'Herbicide', 'Micronutrient'].map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-500 uppercase mb-1">
              Brand
            </label>
            <select
              value={filters.brand}
              onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white"
            >
              {uniqueBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-stone-500 uppercase mb-1">
              Max Price (₹)
            </label>
            <input
              type="number"
              min={0}
              placeholder="e.g. 1000"
              value={filters.maxPriceInr ?? ''}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  maxPriceInr: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-stone-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-forest-600" />
          <span>Loading verified medicines...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-white border border-stone-200 p-10 text-center">
          <Filter className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-stone-800">No matching verified medicines found</h3>
          <p className="text-sm text-stone-500 mt-1">
            Try clearing some filters or searching by active ingredient.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const sortedOffers = [...product.offers].sort((a, b) => a.priceInr - b.priceInr);
            const bestOffer = sortedOffers[0];

            return (
              <div
                key={product.id}
                className="rounded-2xl bg-white border border-stone-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden"
              >
                <div className="relative h-44 bg-stone-100">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-forest-900/90 text-white px-2.5 py-1 text-[11px] font-semibold">
                    {product.category}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-forest-700">
                      {product.brand} • {product.manufacturer}
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 leading-snug">
                      {product.name}
                    </h3>
                    <div className="flex items-start gap-1.5 text-xs text-stone-600">
                      <FlaskConical className="w-3.5 h-3.5 text-forest-600 shrink-0 mt-0.5" />
                      <span>{product.activeIngredients.join(', ')}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {product.targetDiseases.slice(0, 3).map((d) => (
                        <span
                          key={d}
                          className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Supplier Price Comparison */}
                  <div className="border-t border-stone-100 pt-3 space-y-2">
                    <div className="text-[11px] font-semibold uppercase text-stone-500 flex items-center justify-between">
                      <span>Supplier Price Comparison ({sortedOffers.length})</span>
                      <span>Reg: {product.registrationNumber}</span>
                    </div>

                    <div className="space-y-1.5">
                      {sortedOffers.map((offer, idx) => (
                        <div
                          key={offer.id}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                            idx === 0
                              ? 'bg-emerald-50/80 border border-emerald-200'
                              : 'bg-stone-50 border border-stone-100'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                              {offer.supplierName}
                              {idx === 0 && (
                                <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.2 rounded">
                                  Lowest
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-stone-500">
                              {offer.packSize} • {offer.availability} •{' '}
                              {offer.priceSource === 'live_api' ? 'Live API' : 'Manual Verified'} (
                              {offer.lastUpdated})
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-sm text-forest-900">
                              ₹{offer.priceInr.toLocaleString('en-IN')}
                            </div>
                            <a
                              href={offer.purchaseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700 hover:underline"
                            >
                              Buy Now <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-xs font-semibold text-forest-700 hover:text-forest-900 inline-flex items-center gap-1"
                      >
                        <Tag className="w-3.5 h-3.5" /> Label & Safety Details
                      </button>
                      {bestOffer && (
                        <a
                          href={bestOffer.purchaseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white px-3.5 py-2 text-xs font-semibold transition"
                        >
                          Buy from {bestOffer.supplierName}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Details & Safety Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-forest-700">
                  {selectedProduct.brand} • {selectedProduct.registrationNumber}
                </span>
                <h2 className="text-xl font-bold text-stone-900">{selectedProduct.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="p-1.5 rounded-full hover:bg-stone-100"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            <p className="text-sm text-stone-600">{selectedProduct.description}</p>

            <div className="rounded-xl bg-stone-50 p-3.5 space-y-1.5 text-xs">
              <div>
                <span className="font-semibold text-stone-800">Supported Crops: </span>
                {selectedProduct.supportedCrops.join(', ')}
              </div>
              <div>
                <span className="font-semibold text-stone-800">Target Diseases: </span>
                {selectedProduct.targetDiseases.join(', ')}
              </div>
              <div>
                <span className="font-semibold text-stone-800">Recommended Dosage: </span>
                {selectedProduct.dosageGuide}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold mb-0.5">Official Label & Safety Instructions</div>
                <p>{selectedProduct.safetyInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
