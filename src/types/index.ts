export type Language = 'en' | 'hi' | 'mr';

export type PathogenType = 'fungal' | 'bacterial' | 'viral' | 'pest' | 'deficiency' | 'healthy' | 'unknown';

export interface AlternativePrediction {
  name: string;
  confidence: number;
  crop: string;
}

export interface CropScanResult {
  success: boolean;
  crop: string;
  cropLocalName?: {
    hi: string;
    mr: string;
  };
  prediction: string;
  diseaseLocalName?: {
    hi: string;
    mr: string;
  };
  scientificName?: string;
  pathogenType: PathogenType;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'healthy';
  alternatives: AlternativePrediction[];
  isUnclearImage?: boolean;
  unclearReason?: string;
  symptoms: string[];
  causes: string[];
  treatment: {
    cultural: string[];
    organic: string[];
    chemical: string[];
  };
  prevention: string[];
  expertGuidance: string;
  model: string;
  disclaimer: string;
  analysisTimestamp: string;
  imageUrl?: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: string;
  crop: string;
  prediction: string;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'healthy';
  pathogenType: PathogenType;
  imageUrl?: string;
  result: CropScanResult;
  isCloudSynced?: boolean;
}

export interface CropDiseaseGuide {
  name: string;
  localNameHindi: string;
  localNameMarathi: string;
  scientificName: string;
  pathogenType: PathogenType;
  symptoms: string[];
  causes: string[];
  organicTreatment: string[];
  chemicalTreatment: string[];
  prevention: string[];
  imageUrl: string;
}

export interface CropGuideItem {
  id: string;
  crop: string;
  cropHindi: string;
  cropMarathi: string;
  scientificName: string;
  category: string;
  idealSeason: string;
  soilType: string;
  description: string;
  imageUrl: string;
  commonDiseases: CropDiseaseGuide[];
}

export interface WeatherForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  condition: string;
  rainProbability: number;
}

export interface WeatherData {
  city: string;
  region: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  condition: string;
  icon: string;
  fungalRisk: 'low' | 'moderate' | 'high';
  agriculturalAdvisory: string[];
  forecast: WeatherForecastDay[];
  source: 'Open-Meteo (Live)' | 'OpenWeather (Live)' | 'Offline Simulation';
}

export interface ContactFormData {
  name: string;
  contact: string; // phone or email
  state: string;
  district: string;
  crop: string;
  queryType: 'disease' | 'prevention' | 'pesticide' | 'technical' | 'other';
  message: string;
}

// ==========================================================
// MODULE 1: VERIFIED AGRICULTURE MEDICINE MARKETPLACE
// ==========================================================

export type MedicineCategory =
  | 'Fungicide'
  | 'Insecticide'
  | 'Bactericide'
  | 'Herbicide'
  | 'Bio-Pesticide'
  | 'Micronutrient'
  | 'Seeds';

export interface MedicineSupplier {
  id: string;
  name: string;
  verified: boolean;
  licenseNumber?: string;
  websiteUrl: string;
  supportPhone?: string;
  region?: string;
}

export interface MedicinePriceOffer {
  id: string;
  supplierId: string;
  supplierName: string;
  priceInr: number;
  packSize: string;
  availability: 'In Stock' | 'Low Stock' | 'Out of Stock';
  purchaseUrl: string;
  priceSource: 'live_api' | 'manual_verified';
  lastUpdated: string; // ISO date string
}

export interface MedicineProduct {
  id: string;
  name: string;
  brand: string;
  manufacturer: string;
  category: MedicineCategory;
  activeIngredients: string[];
  supportedCrops: string[];
  targetDiseases: string[];
  registrationNumber: string; // CIB&RC registration
  safetyInstructions: string;
  dosageGuide: string;
  imageUrl: string;
  description: string;
  offers: MedicinePriceOffer[];
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineFilterState {
  searchQuery: string;
  cropType: string;
  disease: string;
  category: string;
  brand: string;
  maxPriceInr: number | null;
}

// ==========================================================
// MODULE 2: REAL-TIME MANDI PRICE API & MSP INTEGRATION
// ==========================================================

export interface MandiPriceRecord {
  id: string;
  grain: string;
  variety?: string;
  state: string;
  district: string;
  market: string;
  minPricePerQuintal: number;
  maxPricePerQuintal: number;
  modalPricePerQuintal: number;
  arrivalDate: string;
  lastUpdated: string;
  source: string; // e.g., "Agmarknet (data.gov.in)" or "Last Verified Agmarknet Cache"
  isLive: boolean;
}

export interface MspRecord {
  id: string;
  grain: string;
  season: string; // e.g., "Rabi 2025-26" or "Kharif 2025-26"
  mspPerQuintal: number;
  source: string; // e.g., "CACP / Ministry of Agriculture & Farmers Welfare"
  announcedDate: string;
}

export interface GrainPriceSuggestion {
  grain: string;
  quantityQuintals: number;
  suggestedPricePerQuintal: number;
  suggestedPricePerKg: number;
  estimatedTotalValue: number;
  localMandiAverage: number;
  differenceFromMandiAvg: number;
  mspReference: number | null;
  explanation: string;
  isAiEstimate: true;
}

// ==========================================================
// MODULE 3: ADVANCED AI GRAIN QUALITY ANALYSIS
// ==========================================================

export type GrainType =
  | 'Rice'
  | 'Wheat'
  | 'Maize'
  | 'Bajra'
  | 'Jowar'
  | 'Barley'
  | 'Gram'
  | 'Pulses'
  | 'Soybean'
  | 'Other';

export type GrainQualityCategory =
  | 'Premium'
  | 'Grade A'
  | 'Grade B'
  | 'Standard'
  | 'Quality assessment incomplete';

export interface GrainImageAnalysis {
  detectedGrain: GrainType;
  confidence: number; // 0 to 1
  appearance: string;
  colorConsistency: string;
  visibleBrokenGrains: string;
  visibleImpurities: string;
  visibleInsectDamage: string;
  visibleFungalOrDiscoloration: string;
  preliminaryCategory: GrainQualityCategory;
  modelUsed: string;
  analyzedAt: string;
}

export interface FarmerQualityDetails {
  moisturePercentage?: number;
  quantityQuintals?: number;
  harvestDate?: string;
  storageCondition?: 'Dry Warehouse' | 'Hermetic Bag' | 'Open Shed' | 'Traditional Bin' | 'Other';
  isCleaned?: boolean;
  isDried?: boolean;
  labTestNotes?: string;
}

export interface GrainQualityReport {
  id: string;
  images: string[];
  aiAnalysis: GrainImageAnalysis;
  farmerDetails: FarmerQualityDetails;
  finalGrainType: GrainType;
  finalQualityCategory: GrainQualityCategory;
  mandiAveragePerQuintal: number | null;
  suggestedPricePerQuintal: number | null;
  farmerExpectedPricePerQuintal: number | null;
  estimatedTotalValue: number | null;
  priceExplanation: string;
  status: 'draft' | 'published' | 'flagged' | 'approved';
  createdAt: string;
}

export interface ApiIntegrationStatus {
  id: string;
  name: string;
  endpoint: string;
  status: 'connected' | 'fallback' | 'error';
  lastChecked: string;
  lastSuccessfulSync: string | null;
  message: string;
}
