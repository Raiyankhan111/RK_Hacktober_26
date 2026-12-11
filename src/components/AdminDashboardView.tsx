import React, { useState } from 'react';
import {
  Shield,
  Lock,
  Plus,
  Trash2,
  CheckCircle2,
  Flag,
  Activity,
  Package,
  IndianRupee,
  Wheat,
} from 'lucide-react';
import {
  GrainQualityReport,
  MedicineCategory,
  MedicineProduct,
  MspRecord,
} from '../types';
import {
  getStoredMedicines,
  getStoredSuppliers,
  saveStoredMedicines,
} from '../services/medicineService';
import {
  getStoredMspRecords,
  saveStoredMspRecords,
} from '../services/mandiService';
import {
  getStoredGrainListings,
  saveStoredGrainListings,
} from '../services/grainAnalysisService';

export const AdminDashboardView: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('cropcare_admin_role') === 'admin';
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<
    'medicines' | 'msp' | 'listings' | 'apis'
  >('medicines');

  const [medicines, setMedicines] = useState<MedicineProduct[]>(() =>
    getStoredMedicines()
  );
  const [suppliers] = useState(() => getStoredSuppliers());
  const [mspRecords, setMspRecords] = useState<MspRecord[]>(() =>
    getStoredMspRecords()
  );
  const [listings, setListings] = useState<GrainQualityReport[]>(() =>
    getStoredGrainListings()
  );

  // New medicine form
  const [newMedName, setNewMedName] = useState('');
  const [newMedBrand, setNewMedBrand] = useState('');
  const [newMedCategory, setNewMedCategory] =
    useState<MedicineCategory>('Fungicide');
  const [newMedPrice, setNewMedPrice] = useState('450');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = import.meta.env.VITE_ADMIN_PASSCODE || 'admin123';
    if (passcode === expected) {
      sessionStorage.setItem('cropcare_admin_role', 'admin');
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid admin passcode.');
    }
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedBrand.trim()) return;
    const defaultSupplier = suppliers[0];
    const created: MedicineProduct = {
      id: `med-${Date.now()}`,
      name: newMedName.trim(),
      brand: newMedBrand.trim(),
      manufacturer: newMedBrand.trim(),
      category: newMedCategory,
      activeIngredients: ['Verified Active Ingredient'],
      supportedCrops: ['Wheat', 'Rice', 'Tomato'],
      targetDiseases: ['Leaf Spot', 'Blight'],
      registrationNumber: `CIR-ADMIN-${Date.now().toString().slice(-4)}`,
      safetyInstructions: 'Follow official CIB&RC label instructions.',
      dosageGuide: 'As per label recommendation.',
      imageUrl:
        'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80',
      description: 'Manually added verified product.',
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      offers: [
        {
          id: `off-${Date.now()}`,
          supplierId: defaultSupplier?.id || 'sup-iffco',
          supplierName: defaultSupplier?.name || 'IFFCO eBazar',
          priceInr: Number(newMedPrice) || 450,
          packSize: '1 kg / 500 ml',
          availability: 'In Stock',
          purchaseUrl: defaultSupplier?.websiteUrl || 'https://www.iffcobazar.in',
          priceSource: 'manual_verified',
          lastUpdated: new Date().toISOString().slice(0, 10),
        },
      ],
    };
    const updated = [created, ...medicines];
    setMedicines(updated);
    saveStoredMedicines(updated);
    setNewMedName('');
    setNewMedBrand('');
  };

  const handleDeleteMedicine = (id: string) => {
    const updated = medicines.filter((m) => m.id !== id);
    setMedicines(updated);
    saveStoredMedicines(updated);
  };

  const handleUpdateMsp = (id: string, newMsp: number) => {
    const updated = mspRecords.map((r) =>
      r.id === id ? { ...r, mspPerQuintal: newMsp } : r
    );
    setMspRecords(updated);
    saveStoredMspRecords(updated);
  };

  const handleListingStatus = (
    id: string,
    status: GrainQualityReport['status']
  ) => {
    const updated = listings.map((l) => (l.id === id ? { ...l, status } : l));
    setListings(updated);
    saveStoredGrainListings(updated);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 rounded-3xl bg-white border border-stone-200 p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-forest-900 text-white">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-stone-900">Admin Access</h1>
            <p className="text-xs text-stone-500">
              Role-based access control for verified catalogue & market data
            </p>
          </div>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Admin Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode (default: admin123)"
              className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          {authError && <p className="text-xs text-red-600">{authError}</p>}
          <button
            type="submit"
            className="w-full rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-semibold py-2.5 text-sm"
          >
            Sign In as Admin
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl bg-stone-900 text-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-emerald-400" />
          <div>
            <h1 className="text-2xl font-bold">Admin Management Console</h1>
            <p className="text-xs text-stone-300">
              Manage verified medicines, MSP references, grain listings, and API health
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem('cropcare_admin_role');
            setIsAuthenticated(false);
          }}
          className="text-xs bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl font-semibold"
        >
          Lock Admin
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'medicines', label: 'Verified Medicines', icon: Package },
          { id: 'msp', label: 'MSP & Market Data', icon: IndianRupee },
          { id: 'listings', label: 'Grain Listings', icon: Wheat },
          { id: 'apis', label: 'API Status', icon: Activity },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-forest-800 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Medicines */}
      {activeTab === 'medicines' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddMedicine}
            className="rounded-2xl bg-white border border-stone-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              placeholder="Medicine Name"
              value={newMedName}
              onChange={(e) => setNewMedName(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Brand"
              value={newMedBrand}
              onChange={(e) => setNewMedBrand(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Price (INR)"
              value={newMedPrice}
              onChange={(e) => setNewMedPrice(e.target.value)}
              className="rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-800 text-white text-xs font-semibold py-2"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </form>

          <div className="rounded-2xl bg-white border border-stone-200 divide-y divide-stone-100">
            {medicines.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-bold text-stone-900">{m.name}</div>
                  <div className="text-xs text-stone-500">
                    {m.brand} • {m.category} • {m.offers.length} supplier offer(s)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMedicine(m.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: MSP */}
      {activeTab === 'msp' && (
        <div className="rounded-2xl bg-white border border-stone-200 divide-y divide-stone-100">
          {mspRecords.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4 text-sm">
              <div>
                <div className="font-bold text-stone-900">{r.grain}</div>
                <div className="text-xs text-stone-500">
                  {r.season} • {r.source}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500">₹/Quintal:</span>
                <input
                  type="number"
                  value={r.mspPerQuintal}
                  onChange={(e) => handleUpdateMsp(r.id, Number(e.target.value) || 0)}
                  className="w-28 rounded-xl border border-stone-200 px-3 py-1.5 text-sm font-semibold"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Grain Listings */}
      {activeTab === 'listings' && (
        <div className="rounded-2xl bg-white border border-stone-200 divide-y divide-stone-100">
          {listings.length === 0 ? (
            <div className="p-8 text-center text-sm text-stone-500">
              No farmer grain listings submitted yet.
            </div>
          ) : (
            listings.map((l) => (
              <div key={l.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-bold text-stone-900">
                    {l.finalGrainType} — {l.finalQualityCategory}
                  </div>
                  <div className="text-xs text-stone-500">
                    Expected: ₹{l.farmerExpectedPricePerQuintal || 0}/q • Status:{' '}
                    <span className="font-semibold">{l.status}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleListingStatus(l.id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-emerald-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleListingStatus(l.id, 'flagged')}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 text-red-700 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Flag className="w-3.5 h-3.5" /> Flag
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: API Status */}
      {activeTab === 'apis' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              name: 'Agmarknet Mandi API',
              endpoint: '/api/mandi-prices (DATA_GOV_API_KEY)',
              status: 'Fallback Cache Active (Set DATA_GOV_API_KEY for live)',
            },
            {
              name: 'Verified Medicine API',
              endpoint: 'VITE_MEDICINE_API_URL',
              status: import.meta.env.VITE_MEDICINE_API_URL
                ? 'Configured'
                : 'Manual Verified Catalogue Active',
            },
            {
              name: 'AI Crop & Grain Analysis',
              endpoint: 'VITE_HUGGINGFACE_API_KEY / Canvas Engine',
              status: import.meta.env.VITE_HUGGINGFACE_API_KEY
                ? 'HuggingFace + Canvas Active'
                : 'Client-Side Canvas Engine Active',
            },
          ].map((api) => (
            <div key={api.name} className="rounded-2xl bg-white border border-stone-200 p-4 space-y-1.5">
              <div className="font-bold text-stone-900 text-sm">{api.name}</div>
              <div className="text-xs text-stone-500">{api.endpoint}</div>
              <div className="text-xs font-semibold text-forest-700 pt-1">{api.status}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
