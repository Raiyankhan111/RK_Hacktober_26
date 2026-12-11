import React, { useEffect, useMemo, useState } from 'react';
import {
  Store,
  Plus,
  Search,
  MapPin,
  Phone,
  MessageCircle,
  CheckCircle2,
  Upload,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { fetchMandiPrices } from '../services/mandiService';
import { MandiPriceRecord } from '../types';

export interface ProduceListing {
  id: string;
  category: 'Grain' | 'Vegetable' | 'Pulse' | 'Fruit' | 'Spice';
  cropName: string;
  variety?: string;
  quantity: number;
  unit: 'Quintal' | 'kg';
  priceInr: number;
  location: string;
  farmerName: string;
  phone: string;
  imageUrl?: string;
  createdAt: string;
}

const PRODUCE_STORAGE_KEY = 'cropcare_produce_listings_v1';

const INITIAL_LISTINGS: ProduceListing[] = [
  {
    id: 'prod-1',
    category: 'Grain',
    cropName: 'Wheat (Lokwan)',
    quantity: 25,
    unit: 'Quintal',
    priceInr: 2550,
    location: 'Indore, Madhya Pradesh',
    farmerName: 'Ramesh Patel',
    phone: '9876543210',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'prod-2',
    category: 'Grain',
    cropName: 'Basmati Rice (Paddy)',
    quantity: 40,
    unit: 'Quintal',
    priceInr: 3200,
    location: 'Karnal, Haryana',
    farmerName: 'Harpreet Singh',
    phone: '9812345678',
    imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-12-11T10:30:00Z',
  },
  {
    id: 'prod-3',
    category: 'Vegetable',
    cropName: 'Fresh Red Tomato',
    quantity: 500,
    unit: 'kg',
    priceInr: 24,
    location: 'Nashik, Maharashtra',
    farmerName: 'Suresh Deshmukh',
    phone: '9823456789',
    imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-12-11T14:00:00Z',
  },
  {
    id: 'prod-4',
    category: 'Vegetable',
    cropName: 'Potato (Jyoti)',
    quantity: 1200,
    unit: 'kg',
    priceInr: 18,
    location: 'Agra, Uttar Pradesh',
    farmerName: 'Mahesh Verma',
    phone: '9765432109',
    imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    createdAt: '2026-12-11T16:15:00Z',
  },
];

function getStoredProduce(): ProduceListing[] {
  try {
    const raw = localStorage.getItem(PRODUCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_LISTINGS;
}

export const ProduceMarketplaceView: React.FC = () => {
  const [listings, setListings] = useState<ProduceListing[]>(() => getStoredProduce());
  const [showSellForm, setShowSellForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [justPublished, setJustPublished] = useState(false);

  // Sell form state
  const [category, setCategory] = useState<ProduceListing['category']>('Vegetable');
  const [cropName, setCropName] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [unit, setUnit] = useState<'Quintal' | 'kg'>('Quintal');
  const [priceInr, setPriceInr] = useState('');
  const [location, setLocation] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');

  // Live Mandi Price Checker inside Marketing Area
  const [mandiCheckGrain, setMandiCheckGrain] = useState('Wheat');
  const [mandiCheckRecord, setMandiCheckRecord] = useState<MandiPriceRecord | null>(null);

  useEffect(() => {
    let active = true;
    fetchMandiPrices({ grain: mandiCheckGrain }).then((res) => {
      if (active) setMandiCheckRecord(res.records[0] || null);
    });
    return () => {
      active = false;
    };
  }, [mandiCheckGrain]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cropName.trim() || !priceInr || !location.trim() || !phone.trim()) return;

    const newListing: ProduceListing = {
      id: `prod-${Date.now()}`,
      category,
      cropName: cropName.trim(),
      quantity: Number(quantity) || 1,
      unit,
      priceInr: Number(priceInr),
      location: location.trim(),
      farmerName: farmerName.trim() || 'Verified Farmer',
      phone: phone.trim(),
      imageUrl:
        imageUrl ||
        'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
      createdAt: new Date().toISOString(),
    };

    const updated = [newListing, ...listings];
    setListings(updated);
    localStorage.setItem(PRODUCE_STORAGE_KEY, JSON.stringify(updated));

    setCropName('');
    setPriceInr('');
    setLocation('');
    setImageUrl('');
    setShowSellForm(false);
    setJustPublished(true);
    setTimeout(() => setJustPublished(false), 4000);
  };

  const filtered = useMemo(() => {
    return listings.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.cropName.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.farmerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [listings, categoryFilter, searchQuery]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-forest-900 via-emerald-900 to-stone-900 p-6 sm:p-8 text-white shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-harvest-300 mb-3">
              <Store className="w-4 h-4" />
              Direct Farmer-to-Buyer Marketplace
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Wheat, Rice & Vegetables Selling Dashboard
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-emerald-100/90 max-w-2xl">
              Farmers can list their grains, vegetables, and pulses in seconds. Buyers connect
              directly via Call or WhatsApp with zero middleman fees.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSellForm(!showSellForm)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-harvest-400 hover:bg-harvest-500 text-stone-950 font-bold px-5 py-3 text-sm shadow-md transition shrink-0"
          >
            <Plus className="w-5 h-5" />
            {showSellForm ? 'Close Sell Form' : 'Sell Your Produce'}
          </button>
        </div>
      </div>

      {justPublished && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2 text-sm text-emerald-900 font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          Your produce listing is now live on the Farmer Marketplace!
        </div>
      )}

      {/* Live Mandi Price Checker Bar */}
      <div className="rounded-2xl bg-white border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-forest-50 text-forest-700">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-stone-500">
              Live Mandi Price Check
            </div>
            <div className="text-sm font-semibold text-stone-900">
              {mandiCheckRecord
                ? `${mandiCheckRecord.market}: ₹${mandiCheckRecord.modalPricePerQuintal}/Quintal (₹${(
                    mandiCheckRecord.modalPricePerQuintal / 100
                  ).toFixed(2)}/kg) • ${mandiCheckRecord.isLive ? 'Live' : 'Verified Cache'}`
                : 'Select a grain to check current mandi rate'}
            </div>
          </div>
        </div>
        <select
          value={mandiCheckGrain}
          onChange={(e) => setMandiCheckGrain(e.target.value)}
          className="rounded-xl border border-stone-200 px-3 py-2 text-sm bg-white font-medium"
        >
          {['Wheat', 'Rice', 'Maize', 'Soybean', 'Gram'].map((g) => (
            <option key={g} value={g}>
              Check {g} Mandi Rate
            </option>
          ))}
        </select>
      </div>

      {/* Sell Form */}
      {showSellForm && (
        <form
          onSubmit={handlePublish}
          className="rounded-2xl bg-white border-2 border-forest-200 p-5 sm:p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-stone-900">List Your Crop / Vegetable to Sell</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProduceListing['category'])}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white"
              >
                <option value="Grain">Grain (Wheat, Rice, Maize)</option>
                <option value="Vegetable">Vegetable (Tomato, Potato, Onion)</option>
                <option value="Pulse">Pulse (Gram, Tur, Moong)</option>
                <option value="Fruit">Fruit</option>
                <option value="Spice">Spice</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Crop / Vegetable Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Wheat Lokwan, Fresh Tomato"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Quantity *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as 'Quintal' | 'kg')}
                  className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="Quintal">Quintal</option>
                  <option value="kg">kg</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Expected Price (₹ per {unit}) *
              </label>
              <input
                type="number"
                required
                min={1}
                placeholder="e.g. 2500"
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Location (District, State) *</label>
              <input
                type="text"
                required
                placeholder="e.g. Indore, MP"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Farmer Name</label>
              <input
                type="text"
                placeholder="Your Name"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">Mobile / WhatsApp *</label>
              <input
                type="tel"
                required
                placeholder="10-digit mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-600 mb-1">Produce Photo (Optional)</label>
              <label className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm cursor-pointer hover:bg-stone-50">
                <Upload className="w-4 h-4 text-forest-600" />
                <span>{imageUrl ? 'Photo Selected' : 'Upload Photo'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-semibold px-6 py-2.5 text-sm"
          >
            Publish Listing Now
          </button>
        </form>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search wheat, rice, tomato, potato, or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Grain', 'Vegetable', 'Pulse'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'bg-forest-800 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="relative h-44 bg-stone-100">
              <img
                src={item.imageUrl}
                alt={item.cropName}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-forest-900/90 text-white px-2.5 py-1 text-[11px] font-semibold">
                {item.category}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-stone-900">{item.cropName}</h3>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-forest-800">
                      ₹{item.priceInr.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-stone-500">per {item.unit}</div>
                  </div>
                </div>
                <div className="mt-2 space-y-1 text-xs text-stone-600">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-forest-600" />
                    Available: <strong>{item.quantity} {item.unit}</strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-forest-600" />
                    {item.location}
                  </div>
                  <div>Seller: <strong>{item.farmerName}</strong></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-stone-100">
                <a
                  href={`tel:${item.phone}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white py-2 text-xs font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" /> Call Farmer
                </a>
                <a
                  href={`https://wa.me/91${item.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hi ${item.farmerName}, I saw your ${item.cropName} listing on CropCare AI.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 text-xs font-semibold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
