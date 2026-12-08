export type LanguageCode = "en" | "hi" | "bn";

export interface NotificationPrefs {
  weather: boolean;
  tasks: boolean;
  cropHealth: boolean;
  irrigation: boolean;
  market: boolean;
}

export interface ThemePrefs {
  reducedMotion: boolean;
  density: "comfortable" | "compact";
  glassIntensity: "high" | "balanced";
}

export interface FarmerProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  phone?: string;
  location: string;
  state: string;
  district: string;
  preferredLanguage: LanguageCode;
  avatarUrl?: string;
  notificationPrefs: NotificationPrefs;
  themePrefs: ThemePrefs;
  createdAt: string;
}

export interface Farm {
  id: string;
  ownerId: string;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  totalAreaHectares: number;
  addedThisMonthHectares: number;
  primaryCrops: string[];
  isDemo: boolean;
  createdAt: string;
}

export type FieldStatus = "active" | "inactive";
export type IrrigationStatus = "optimal" | "scheduled" | "attention" | "off";

export interface FieldPlot {
  id: string;
  farmId: string;
  name: string;
  areaHectares: number;
  status: FieldStatus;
  cropType: string;
  soilCondition: string;
  moisturePct: number;
  healthScore: number;
  irrigationStatus: IrrigationStatus;
  /** @deprecated legacy pixel position on the old static aerial image */
  markerX: number;
  /** @deprecated legacy pixel position on the old static aerial image */
  markerY: number;
  /** @deprecated legacy SVG points in the old 1000x560 viewBox */
  polygonPoints: string;
  /** Geographic field boundary as an open ring of [longitude, latitude] pairs (WGS84). */
  boundary?: [number, number][];
  centroid?: { lat: number; lng: number };
  lastMonitoredAt: string;
  isDemo?: boolean;
}

export type CropStatus = "growing" | "harvested" | "planned" | "attention";

export interface CropRecord {
  id: string;
  farmId: string;
  fieldId?: string;
  fieldName?: string;
  name: string;
  variety?: string;
  season: "Rabi" | "Kharif" | "Zaid" | "Perennial";
  stage: string;
  areaHectares: number;
  plantedAt: string;
  expectedHarvestAt: string;
  healthScore: number;
  status: CropStatus;
  notes?: string;
  isDemo?: boolean;
}

export type SoilSource = "manual_entry" | "lab_report" | "sample_demo";

export interface SoilTestRecord {
  id: string;
  farmId: string;
  fieldId?: string;
  fieldName?: string;
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  ph: number;
  organicMatterPct: number;
  moisturePct: number;
  classification: "Optimal" | "Moderate" | "Needs Attention";
  recommendations: string[];
  source: SoilSource;
  testedAt: string;
}

export interface WeatherForecastDay {
  date: string;
  dayLabel: string;
  tempMinC: number;
  tempMaxC: number;
  condition: string;
  iconCode: string;
  rainProbPct: number;
  humidityPct: number;
  windKmh: number;
}

export interface FarmingWeatherInsight {
  irrigationSuitable: { status: "Yes" | "Caution" | "No"; reason: string };
  rainfallExpected: { status: "Likely" | "Low" | "None"; reason: string };
  sprayingSuitable: { status: "Suitable" | "Caution" | "Avoid"; reason: string };
  weatherRisk: { level: "Low" | "Moderate" | "High"; reason: string };
}

export interface WeatherIntelligence {
  locationName: string;
  temperatureC: number;
  condition: string;
  description: string;
  humidityPct: number;
  windKmh: number;
  rainProbPct: number;
  updatedAt: string;
  source: "openweathermap" | "sample_demo";
  sourceLabel: string;
  forecast: WeatherForecastDay[];
  insights: FarmingWeatherInsight;
}

export interface IrrigationSchedule {
  id: string;
  farmId: string;
  fieldId?: string;
  fieldName: string;
  method: "Drip Irrigation" | "Sprinkler" | "Canal / Furrow" | "Micro-Jet";
  scheduledTime: string;
  durationMins: number;
  waterLiters: number;
  moistureThresholdPct: number;
  currentMoisturePct: number;
  status: "scheduled" | "active" | "completed" | "paused";
  lastRunAt?: string;
  notes?: string;
}

export type TaskCategory =
  | "irrigation"
  | "fertilizer"
  | "pest"
  | "inspection"
  | "harvest"
  | "maintenance";

export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "pending" | "in_progress" | "completed";

export interface FarmTask {
  id: string;
  farmId: string;
  fieldId?: string;
  fieldName?: string;
  title: string;
  category: TaskCategory;
  scheduledFor: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes?: string;
}

export interface EquipmentItem {
  id: string;
  farmId: string;
  name: string;
  type: string;
  model: string;
  status: "operational" | "maintenance_due" | "in_repair" | "idle";
  hoursUsed: number;
  lastServiceAt: string;
  nextServiceAt: string;
  notes?: string;
}

export interface CropAnalysisResult {
  id: string;
  farmId: string;
  userId: string;
  cropSelected?: string;
  identifiedCrop: string;
  conditionName: string;
  confidencePct: number;
  severity: "healthy" | "mild" | "moderate" | "severe" | "uncertain";
  symptoms: string[];
  nextSteps: string[];
  prevention: string[];
  seekExpertWhen: string;
  disclaimer: string;
  imagePreviewUrl?: string;
  modelUsed: string;
  isDemoFallback: boolean;
  createdAt: string;
}

export interface MandiPriceRecord {
  id: string;
  commodity: string;
  variety: string;
  state: string;
  district: string;
  marketName: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  arrivalDate: string;
  source: "agmarknet_data_gov" | "sample_demo";
  history: { date: string; modalPrice: number }[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  farmId: string;
  type: "weather" | "task" | "crop_health" | "irrigation" | "market";
  title: string;
  message: string;
  severity: "info" | "warning" | "critical" | "success";
  isRead: boolean;
  createdAt: string;
}

export interface MoisturePoint {
  date: string;
  historicalMoisture?: number;
  currentMoisture?: number;
  modelForecastMoisture?: number;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: LanguageCode;
  createdAt: string;
  isDemoFallback?: boolean;
}

export interface FarmHealthBreakdown {
  score: number | null;
  classification: "Excellent" | "Good" | "Average" | "Poor" | "Unavailable";
  deltaPct: number | null;
  isEstimated: boolean;
  methodology: string;
  indicators: {
    label: string;
    score: number;
    weight: string;
    detail: string;
  }[];
}

export interface AppDashboardPayload {
  profile: FarmerProfile;
  farm: Farm;
  fields: FieldPlot[];
  crops: CropRecord[];
  soilTests: SoilTestRecord[];
  tasks: FarmTask[];
  irrigationSchedules: IrrigationSchedule[];
  equipment: EquipmentItem[];
  analyses: CropAnalysisResult[];
  notifications: NotificationItem[];
  moistureSeries: MoisturePoint[];
  healthBreakdown: FarmHealthBreakdown;
  hasMoistureForecastModel: boolean;
}
