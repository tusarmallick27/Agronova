import type {
  CropAnalysisResult,
  CropRecord,
  EquipmentItem,
  Farm,
  FarmerProfile,
  FarmTask,
  FieldPlot,
  IrrigationSchedule,
  MoisturePoint,
  NotificationItem,
  SoilTestRecord,
} from "@/types/agronova";
import { evaluateSoilReading } from "./utils";

export const DEMO_USER_ID = "usr_demo_rajeshwar";
export const DEMO_FARM_ID = "farm_demo_satluj";

export function buildDemoProfile(): FarmerProfile {
  return {
    id: DEMO_USER_ID,
    email: "demo@agronova.in",
    fullName: "Rajeshwar Singh",
    role: "Lead Farm Manager",
    phone: "+91 98150 42190",
    location: "Ludhiana, Punjab",
    state: "Punjab",
    district: "Ludhiana",
    preferredLanguage: "en",
    notificationPrefs: {
      weather: true,
      tasks: true,
      cropHealth: true,
      irrigation: true,
      market: true,
    },
    themePrefs: {
      reducedMotion: false,
      density: "comfortable",
      glassIntensity: "high",
    },
    createdAt: "2026-01-15T08:00:00.000Z",
  };
}

export function buildDemoFarm(): Farm {
  return {
    id: DEMO_FARM_ID,
    ownerId: DEMO_USER_ID,
    name: "Satluj Greenfields Agro Estate",
    locationName: "Ludhiana, Punjab",
    latitude: 30.901,
    longitude: 75.8573,
    totalAreaHectares: 42.5,
    addedThisMonthHectares: 3.2,
    primaryCrops: ["Wheat", "Rice", "Maize", "Soybean", "Barley", "Mustard"],
    isDemo: true,
    createdAt: "2026-01-15T08:00:00.000Z",
  };
}

export function buildDemoFields(): FieldPlot[] {
  return [
    {
      id: "fld_north_wheat",
      farmId: DEMO_FARM_ID,
      name: "North Block A — Wheat Belt",
      areaHectares: 12.4,
      status: "active",
      cropType: "Wheat",
      soilCondition: "Alluvial Loam — Rich",
      moisturePct: 62,
      healthScore: 92,
      irrigationStatus: "optimal",
      markerX: 25,
      markerY: 32,
      polygonPoints: "85,70 385,55 415,240 105,255",
      lastMonitoredAt: "2026-12-03T06:30:00.000Z",
      isDemo: true,
    },
    {
      id: "fld_east_rice",
      farmId: DEMO_FARM_ID,
      name: "East Basin B — Basmati Paddy",
      areaHectares: 9.8,
      status: "active",
      cropType: "Rice",
      soilCondition: "Clay Loam — Retentive",
      moisturePct: 71,
      healthScore: 88,
      irrigationStatus: "scheduled",
      markerX: 66,
      markerY: 30,
      polygonPoints: "430,52 895,72 865,245 445,235",
      lastMonitoredAt: "2026-12-03T06:15:00.000Z",
      isDemo: true,
    },
    {
      id: "fld_central_corn",
      farmId: DEMO_FARM_ID,
      name: "Central Ridge C — Sweet Corn",
      areaHectares: 6.5,
      status: "active",
      cropType: "Corn",
      soilCondition: "Sandy Loam — Well Drained",
      moisturePct: 54,
      healthScore: 84,
      irrigationStatus: "optimal",
      markerX: 43,
      markerY: 57,
      polygonPoints: "240,268 585,256 600,395 255,405",
      lastMonitoredAt: "2026-12-02T17:45:00.000Z",
      isDemo: true,
    },
    {
      id: "fld_west_soy",
      farmId: DEMO_FARM_ID,
      name: "West Terrace D — Soybean",
      areaHectares: 5.2,
      status: "active",
      cropType: "Soybean",
      soilCondition: "Silt Loam — Nitrogen Balanced",
      moisturePct: 48,
      healthScore: 76,
      irrigationStatus: "attention",
      markerX: 16,
      markerY: 70,
      polygonPoints: "75,275 225,272 238,488 88,498",
      lastMonitoredAt: "2026-12-02T15:20:00.000Z",
      isDemo: true,
    },
    {
      id: "fld_south_barley",
      farmId: DEMO_FARM_ID,
      name: "South Meadow E — Barley",
      areaHectares: 4.8,
      status: "active",
      cropType: "Barley",
      soilCondition: "Loamy — Moderate Organic",
      moisturePct: 59,
      healthScore: 86,
      irrigationStatus: "optimal",
      markerX: 74,
      markerY: 72,
      polygonPoints: "618,262 888,266 868,490 612,480",
      lastMonitoredAt: "2026-12-03T05:50:00.000Z",
      isDemo: true,
    },
    {
      id: "fld_fallow_mustard",
      farmId: DEMO_FARM_ID,
      name: "South-Central Plot F — Mustard",
      areaHectares: 3.8,
      status: "inactive",
      cropType: "Other",
      soilCondition: "Prepared — Post-Tillage",
      moisturePct: 44,
      healthScore: 79,
      irrigationStatus: "off",
      markerX: 46,
      markerY: 82,
      polygonPoints: "258,418 598,410 595,505 262,510",
      lastMonitoredAt: "2026-12-01T11:10:00.000Z",
      isDemo: true,
    },
  ];
}

export function buildDemoCrops(): CropRecord[] {
  return [
    {
      id: "crp_wheat_hd3086",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_north_wheat",
      fieldName: "North Block A — Wheat Belt",
      name: "Wheat",
      variety: "HD-3086 (Pusa Gautami)",
      season: "Rabi",
      stage: "Crown Root Initiation",
      areaHectares: 12.4,
      plantedAt: "2026-11-08",
      expectedHarvestAt: "2027-04-12",
      healthScore: 92,
      status: "growing",
      notes: "Uniform germination; CRI irrigation scheduled.",
      isDemo: true,
    },
    {
      id: "crp_rice_pb1121",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_east_rice",
      fieldName: "East Basin B — Basmati Paddy",
      name: "Rice",
      variety: "Pusa Basmati 1121",
      season: "Kharif",
      stage: "Late Grain Filling",
      areaHectares: 9.8,
      plantedAt: "2026-07-14",
      expectedHarvestAt: "2026-12-18",
      healthScore: 88,
      status: "growing",
      notes: "Controlled drainage prior to harvest window.",
      isDemo: true,
    },
    {
      id: "crp_corn_pmh1",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_central_corn",
      fieldName: "Central Ridge C — Sweet Corn",
      name: "Corn",
      variety: "PMH-1 Hybrid Maize",
      season: "Rabi",
      stage: "Vegetative (V6)",
      areaHectares: 6.5,
      plantedAt: "2026-10-22",
      expectedHarvestAt: "2027-02-28",
      healthScore: 84,
      status: "growing",
      notes: "Monitor for fall armyworm during afternoon scouting.",
      isDemo: true,
    },
    {
      id: "crp_soy_js9560",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_west_soy",
      fieldName: "West Terrace D — Soybean",
      name: "Soybean",
      variety: "JS 95-60",
      season: "Kharif",
      stage: "Pod Maturation",
      areaHectares: 5.2,
      plantedAt: "2026-07-25",
      expectedHarvestAt: "2026-12-10",
      healthScore: 76,
      status: "attention",
      notes: "Moisture dipped slightly to 48%; verify foliar health.",
      isDemo: true,
    },
    {
      id: "crp_barley_pl807",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_south_barley",
      fieldName: "South Meadow E — Barley",
      name: "Barley",
      variety: "PL-807 Malt Grade",
      season: "Rabi",
      stage: "Tillering",
      areaHectares: 4.8,
      plantedAt: "2026-11-12",
      expectedHarvestAt: "2027-03-30",
      healthScore: 86,
      status: "growing",
      notes: "Strong early tillering density.",
      isDemo: true,
    },
    {
      id: "crp_mustard_rh749",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_fallow_mustard",
      fieldName: "South-Central Plot F — Mustard",
      name: "Other (Mustard & Potato)",
      variety: "RH-749 Mustard",
      season: "Rabi",
      stage: "Pre-Sowing Bed Prep",
      areaHectares: 3.8,
      plantedAt: "2026-12-05",
      expectedHarvestAt: "2027-03-25",
      healthScore: 79,
      status: "planned",
      notes: "Basal phosphorus application pending before sowing.",
      isDemo: true,
    },
  ];
}

export function buildDemoSoilTests(): SoilTestRecord[] {
  const s1 = {
    nitrogenKgHa: 268,
    phosphorusKgHa: 24,
    potassiumKgHa: 192,
    ph: 6.9,
    organicMatterPct: 0.92,
    moisturePct: 58,
  };
  const eval1 = evaluateSoilReading(s1);

  const s2 = {
    nitrogenKgHa: 205,
    phosphorusKgHa: 16,
    potassiumKgHa: 148,
    ph: 7.6,
    organicMatterPct: 0.68,
    moisturePct: 48,
  };
  const eval2 = evaluateSoilReading(s2);

  return [
    {
      id: "soil_demo_01",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_north_wheat",
      fieldName: "North Block A — Wheat Belt",
      ...s1,
      classification: eval1.classification,
      recommendations: eval1.recommendations,
      source: "sample_demo",
      testedAt: "2026-11-28T10:30:00.000Z",
    },
    {
      id: "soil_demo_02",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_west_soy",
      fieldName: "West Terrace D — Soybean",
      ...s2,
      classification: eval2.classification,
      recommendations: eval2.recommendations,
      source: "sample_demo",
      testedAt: "2026-11-21T09:15:00.000Z",
    },
  ];
}

export function buildDemoTasks(): FarmTask[] {
  return [
    {
      id: "tsk_01",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_north_wheat",
      fieldName: "North Block A — Wheat Belt",
      title: "CRI Stage Light Irrigation Cycle",
      category: "irrigation",
      scheduledFor: "2026-12-04T06:30:00.000Z",
      priority: "high",
      status: "pending",
      notes: "Deliver 35mm equivalent via drip/sprinkler lines.",
    },
    {
      id: "tsk_02",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_west_soy",
      fieldName: "West Terrace D — Soybean",
      title: "Foliar Micronutrient & Moisture Check",
      category: "inspection",
      scheduledFor: "2026-12-04T09:00:00.000Z",
      priority: "urgent",
      status: "in_progress",
      notes: "Inspect lower canopy leaves for early rust or dryness.",
    },
    {
      id: "tsk_03",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_central_corn",
      fieldName: "Central Ridge C — Sweet Corn",
      title: "Split-Dose Urea Top Dressing",
      category: "fertilizer",
      scheduledFor: "2026-12-05T07:30:00.000Z",
      priority: "medium",
      status: "pending",
      notes: "Apply 45 kg/ha neem-coated urea prior to evening dew.",
    },
    {
      id: "tsk_04",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_east_rice",
      fieldName: "East Basin B — Basmati Paddy",
      title: "Pre-Harvest Combine & Moisture Readiness",
      category: "harvest",
      scheduledFor: "2026-12-07T08:00:00.000Z",
      priority: "high",
      status: "pending",
      notes: "Target grain moisture 20–22% before harvesting.",
    },
    {
      id: "tsk_05",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_south_barley",
      fieldName: "South Meadow E — Barley",
      title: "Aphid & Yellow Rust Scouting",
      category: "pest",
      scheduledFor: "2026-12-06T16:00:00.000Z",
      priority: "medium",
      status: "pending",
    },
    {
      id: "tsk_06",
      farmId: DEMO_FARM_ID,
      title: "Tractor Hydraulic Filter & Boom Calibration",
      category: "maintenance",
      scheduledFor: "2026-12-02T14:00:00.000Z",
      priority: "low",
      status: "completed",
      notes: "Completed 250-hour preventive check.",
    },
  ];
}

export function buildDemoIrrigation(): IrrigationSchedule[] {
  return [
    {
      id: "irr_01",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_north_wheat",
      fieldName: "North Block A — Wheat Belt",
      method: "Sprinkler",
      scheduledTime: "06:00 AM",
      durationMins: 55,
      waterLiters: 18500,
      moistureThresholdPct: 50,
      currentMoisturePct: 62,
      status: "scheduled",
      lastRunAt: "2026-11-30T06:00:00.000Z",
      notes: "Auto-skip if rainfall > 8mm.",
    },
    {
      id: "irr_02",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_west_soy",
      fieldName: "West Terrace D — Soybean",
      method: "Drip Irrigation",
      scheduledTime: "05:30 PM",
      durationMins: 40,
      waterLiters: 9200,
      moistureThresholdPct: 52,
      currentMoisturePct: 48,
      status: "active",
      lastRunAt: "2026-12-02T17:30:00.000Z",
      notes: "Triggered due to moisture dipping below 52% threshold.",
    },
    {
      id: "irr_03",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_central_corn",
      fieldName: "Central Ridge C — Sweet Corn",
      method: "Drip Irrigation",
      scheduledTime: "07:15 AM",
      durationMins: 45,
      waterLiters: 11400,
      moistureThresholdPct: 48,
      currentMoisturePct: 54,
      status: "scheduled",
      lastRunAt: "2026-12-01T07:15:00.000Z",
    },
    {
      id: "irr_04",
      farmId: DEMO_FARM_ID,
      fieldId: "fld_east_rice",
      fieldName: "East Basin B — Basmati Paddy",
      method: "Canal / Furrow",
      scheduledTime: "Paused (Pre-Harvest)",
      durationMins: 0,
      waterLiters: 0,
      moistureThresholdPct: 40,
      currentMoisturePct: 71,
      status: "paused",
      lastRunAt: "2026-11-24T06:30:00.000Z",
      notes: "Draining field ahead of Basmati harvest.",
    },
  ];
}

export function buildDemoEquipment(): EquipmentItem[] {
  return [
    {
      id: "eq_01",
      farmId: DEMO_FARM_ID,
      name: "Mahindra Novo 605 DI Tractor",
      type: "Tractor",
      model: "60 HP 4WD",
      status: "operational",
      hoursUsed: 642,
      lastServiceAt: "2026-11-10",
      nextServiceAt: "2027-02-10",
      notes: "Primary tillage & sprayer hitch unit.",
    },
    {
      id: "eq_02",
      farmId: DEMO_FARM_ID,
      name: "Netafim Solar Drip Pump Station",
      type: "Irrigation Pump",
      model: "7.5 HP VFD Solar",
      status: "operational",
      hoursUsed: 1180,
      lastServiceAt: "2026-10-18",
      nextServiceAt: "2027-01-18",
      notes: "Sand media filter backwashed weekly.",
    },
    {
      id: "eq_03",
      farmId: DEMO_FARM_ID,
      name: "Garuda Agri-Sprayer Drone",
      type: "Precision Drone",
      model: "Kisan Drone 16L",
      status: "maintenance_due",
      hoursUsed: 148,
      lastServiceAt: "2026-09-05",
      nextServiceAt: "2026-12-06",
      notes: "Nozzle flow calibration and battery cycle check due.",
    },
    {
      id: "eq_04",
      farmId: DEMO_FARM_ID,
      name: "Happy Seeder Zero-Till Planter",
      type: "Seeder",
      model: "11-Row Straw Management",
      status: "idle",
      hoursUsed: 215,
      lastServiceAt: "2026-11-20",
      nextServiceAt: "2027-04-01",
      notes: "Cleaned & oiled post-Rabi wheat sowing.",
    },
  ];
}

export function buildDemoNotifications(): NotificationItem[] {
  return [
    {
      id: "ntf_01",
      userId: DEMO_USER_ID,
      farmId: DEMO_FARM_ID,
      type: "irrigation",
      title: "Moisture Alert — West Terrace D",
      message:
        "Soybean plot moisture dropped to 48% (below 52% threshold). Drip cycle queued.",
      severity: "warning",
      isRead: false,
      createdAt: "2026-12-03T11:20:00.000Z",
    },
    {
      id: "ntf_02",
      userId: DEMO_USER_ID,
      farmId: DEMO_FARM_ID,
      type: "weather",
      title: "Clear Spraying Window Tomorrow Morning",
      message:
        "Low wind (< 9 km/h) and dry conditions expected 06:00–10:30 AM.",
      severity: "info",
      isRead: false,
      createdAt: "2026-12-03T08:00:00.000Z",
    },
    {
      id: "ntf_03",
      userId: DEMO_USER_ID,
      farmId: DEMO_FARM_ID,
      type: "task",
      title: "Upcoming CRI Irrigation — North Block A",
      message: "Wheat Crown Root Initiation irrigation due Dec 4 at 06:30 AM.",
      severity: "info",
      isRead: false,
      createdAt: "2026-12-03T06:45:00.000Z",
    },
    {
      id: "ntf_04",
      userId: DEMO_USER_ID,
      farmId: DEMO_FARM_ID,
      type: "market",
      title: "Mandi Update — Wheat & Basmati",
      message:
        "Sample benchmark rates updated for Ludhiana Khanna Mandi. Connect data.gov.in key for live Agmarknet feed.",
      severity: "success",
      isRead: true,
      createdAt: "2026-12-02T14:30:00.000Z",
    },
  ];
}

export function buildDemoMoistureSeries(): MoisturePoint[] {
  // Honest historical & current moisture readings without fabricated forecast curves
  // unless an explicit forecasting model is connected.
  return [
    { date: "Nov 19", historicalMoisture: 54 },
    { date: "Nov 21", historicalMoisture: 51 },
    { date: "Nov 23", historicalMoisture: 59 },
    { date: "Nov 25", historicalMoisture: 63 },
    { date: "Nov 27", historicalMoisture: 60 },
    { date: "Nov 29", historicalMoisture: 57 },
    { date: "Dec 01", historicalMoisture: 55 },
    { date: "Dec 03", historicalMoisture: 58, currentMoisture: 58 },
  ];
}

export function buildDemoAnalyses(): CropAnalysisResult[] {
  return [
    {
      id: "ana_demo_01",
      farmId: DEMO_FARM_ID,
      userId: DEMO_USER_ID,
      cropSelected: "Wheat",
      identifiedCrop: "Wheat (Triticum aestivum)",
      conditionName: "Mild Early Leaf Chlorosis (Sample Demo Record)",
      confidencePct: 78,
      severity: "mild",
      symptoms: [
        "Light yellowing along older lower leaf tips",
        "No distinct fungal pustules observed in sample image",
      ],
      nextSteps: [
        "Verify top-soil moisture and check nitrogen availability in North Block A",
        "Inspect 10–15 random plants across the plot before applying any spray",
      ],
      prevention: [
        "Maintain balanced split nitrogen schedule at Crown Root Initiation",
        "Ensure proper drainage to prevent transient root waterlogging",
      ],
      seekExpertWhen:
        "If yellowing spreads rapidly to flag leaves or orange/yellow powdery stripes appear, consult your local Krishi Vigyan Kendra (KVK) agronomist.",
      disclaimer:
        "Demonstration sample record. Image-based AI diagnoses are preliminary and should be confirmed by a qualified agricultural specialist before chemical intervention.",
      modelUsed: "Demo Sample Record",
      isDemoFallback: true,
      createdAt: "2026-11-29T10:15:00.000Z",
    },
  ];
}

export function buildStarterFarmForUser(params: {
  userId: string;
  fullName: string;
  farmName: string;
  location: string;
  totalAreaHectares: number;
  primaryCrops: string[];
}) {
  const farmId = `farm_${params.userId.slice(-8)}`;
  const [district, state] = params.location.includes(",")
    ? params.location.split(",").map((s) => s.trim())
    : [params.location.trim() || "Ludhiana", "India"];

  const cropsList =
    params.primaryCrops.length > 0 ? params.primaryCrops : ["Wheat", "Rice"];
  const totalArea = Math.max(0.5, params.totalAreaHectares || 5);
  const perFieldArea = Number((totalArea / cropsList.length).toFixed(2));

  const polygonPresets = [
    { x: 26, y: 34, pts: "90,75 400,65 425,245 110,255" },
    { x: 68, y: 34, pts: "445,62 885,78 860,250 455,240" },
    { x: 35, y: 70, pts: "120,275 495,265 505,470 135,480" },
    { x: 72, y: 72, pts: "525,268 875,275 855,485 520,475" },
  ];

  const fields: FieldPlot[] = cropsList.slice(0, 4).map((crop, idx) => {
    const preset = polygonPresets[idx % polygonPresets.length];
    return {
      id: `fld_${farmId}_${idx + 1}`,
      farmId,
      name: `Plot ${String.fromCharCode(65 + idx)} — ${crop}`,
      areaHectares: perFieldArea,
      status: "active",
      cropType: crop,
      soilCondition: "Registered Plot — Pending Soil Test",
      moisturePct: 55,
      healthScore: 84,
      irrigationStatus: "scheduled",
      markerX: preset.x,
      markerY: preset.y,
      polygonPoints: preset.pts,
      lastMonitoredAt: new Date().toISOString(),
      isDemo: false,
    };
  });

  const crops: CropRecord[] = cropsList.map((crop, idx) => ({
    id: `crp_${farmId}_${idx + 1}`,
    farmId,
    fieldId: fields[idx % fields.length]?.id,
    fieldName: fields[idx % fields.length]?.name,
    name: crop,
    variety: "Farmer Registered Batch",
    season: "Rabi",
    stage: "Vegetative",
    areaHectares: perFieldArea,
    plantedAt: new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10),
    expectedHarvestAt: new Date(Date.now() + 95 * 86400000)
      .toISOString()
      .slice(0, 10),
    healthScore: 84,
    status: "growing",
    notes: "Created from farmer onboarding registration.",
    isDemo: false,
  }));

  const farm: Farm = {
    id: farmId,
    ownerId: params.userId,
    name: params.farmName,
    locationName: `${district}${state ? `, ${state}` : ""}`,
    latitude: 28.6139,
    longitude: 77.209,
    totalAreaHectares: totalArea,
    addedThisMonthHectares: totalArea,
    primaryCrops: cropsList,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  return { farm, fields, crops, district, state };
}
