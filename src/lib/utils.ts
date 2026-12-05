import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  CropRecord,
  FarmHealthBreakdown,
  FieldPlot,
  SoilTestRecord,
} from "@/types/agronova";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatArea(hectares: number, unit: "ha" | "acres" = "ha"): string {
  if (unit === "acres") {
    return `${(hectares * 2.47105).toFixed(1)} ac`;
  }
  return `${hectares.toFixed(1)} ha`;
}

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTimeShort(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function evaluateSoilReading(input: {
  nitrogenKgHa: number;
  phosphorusKgHa: number;
  potassiumKgHa: number;
  ph: number;
  organicMatterPct: number;
  moisturePct: number;
}): {
  classification: SoilTestRecord["classification"];
  recommendations: string[];
} {
  const recs: string[] = [];
  let issues = 0;

  if (input.nitrogenKgHa < 220) {
    issues++;
    recs.push(
      `Nitrogen (${input.nitrogenKgHa} kg/ha) is below target (240–320 kg/ha). Consider split-dose urea or green manuring.`
    );
  } else if (input.nitrogenKgHa > 380) {
    recs.push(
      `Nitrogen (${input.nitrogenKgHa} kg/ha) is high; reduce nitrogenous top-dressing to avoid lodging.`
    );
  }

  if (input.phosphorusKgHa < 18) {
    issues++;
    recs.push(
      `Phosphorus (${input.phosphorusKgHa} kg/ha) is low. Apply basal DAP or Single Super Phosphate near root zones.`
    );
  }

  if (input.potassiumKgHa < 140) {
    issues++;
    recs.push(
      `Potassium (${input.potassiumKgHa} kg/ha) is low. Supplement with Muriate of Potash (MOP) to improve stress resilience.`
    );
  }

  if (input.ph < 6.0) {
    issues++;
    recs.push(
      `Soil pH (${input.ph.toFixed(1)}) is acidic. Agricultural lime application can restore neutral nutrient uptake (6.2–7.5).`
    );
  } else if (input.ph > 7.8) {
    issues++;
    recs.push(
      `Soil pH (${input.ph.toFixed(1)}) is alkaline. Incorporate gypsum and composted organic matter to buffer pH.`
    );
  }

  if (input.organicMatterPct < 0.75) {
    issues++;
    recs.push(
      `Organic matter (${input.organicMatterPct.toFixed(2)}%) is low. Incorporate FYM, vermicompost, or crop residue mulch.`
    );
  }

  if (input.moisturePct < 35) {
    issues++;
    recs.push(
      `Soil moisture (${input.moisturePct}%) is low for active root uptake. Schedule controlled irrigation soon.`
    );
  }

  if (recs.length === 0) {
    recs.push(
      "NPK balance, pH, and organic carbon are within healthy agronomic ranges. Maintain regular organic mulching."
    );
  }

  const classification: SoilTestRecord["classification"] =
    issues === 0 ? "Optimal" : issues <= 2 ? "Moderate" : "Needs Attention";

  return { classification, recommendations: recs };
}

export function calculateFarmHealthBreakdown(
  fields: FieldPlot[],
  crops: CropRecord[],
  soilTests: SoilTestRecord[]
): FarmHealthBreakdown {
  if (fields.length === 0 && crops.length === 0 && soilTests.length === 0) {
    return {
      score: null,
      classification: "Unavailable",
      deltaPct: null,
      isEstimated: true,
      methodology:
        "Add at least one field, crop, or soil test reading to compute the farm health score.",
      indicators: [],
    };
  }

  const indicators: FarmHealthBreakdown["indicators"] = [];
  let weightedSum = 0;
  let totalWeight = 0;

  if (fields.length > 0) {
    const activeFields = fields.filter((f) => f.status === "active");
    const targetFields = activeFields.length > 0 ? activeFields : fields;
    const avgFieldHealth =
      targetFields.reduce((sum, f) => sum + f.healthScore, 0) / targetFields.length;
    const avgMoisture =
      targetFields.reduce((sum, f) => sum + f.moisturePct, 0) / targetFields.length;
    const moistureScore = Math.max(
      20,
      Math.min(100, 100 - Math.abs(58 - avgMoisture) * 1.4)
    );

    indicators.push({
      label: "Field Canopy & Vigor",
      score: Math.round(avgFieldHealth),
      weight: "40%",
      detail: `Average across ${targetFields.length} monitored plot(s)`,
    });
    weightedSum += avgFieldHealth * 0.4;
    totalWeight += 0.4;

    indicators.push({
      label: "Soil Moisture Balance",
      score: Math.round(moistureScore),
      weight: "20%",
      detail: `Mean moisture ${avgMoisture.toFixed(0)}% (target 50–65%)`,
    });
    weightedSum += moistureScore * 0.2;
    totalWeight += 0.2;
  }

  if (crops.length > 0) {
    const growing = crops.filter((c) => c.status !== "harvested");
    const list = growing.length > 0 ? growing : crops;
    const avgCropHealth =
      list.reduce((sum, c) => sum + c.healthScore, 0) / list.length;
    indicators.push({
      label: "Active Crop Vitality",
      score: Math.round(avgCropHealth),
      weight: "25%",
      detail: `${list.length} active/tracked crop batch(es)`,
    });
    weightedSum += avgCropHealth * 0.25;
    totalWeight += 0.25;
  }

  if (soilTests.length > 0) {
    const latest = soilTests[0];
    const phScore =
      latest.ph >= 6.2 && latest.ph <= 7.5
        ? 94
        : Math.max(45, 94 - Math.abs(6.8 - latest.ph) * 20);
    const nScore = Math.min(100, (latest.nitrogenKgHa / 280) * 90);
    const pScore = Math.min(100, (latest.phosphorusKgHa / 26) * 90);
    const kScore = Math.min(100, (latest.potassiumKgHa / 180) * 90);
    const soilScore = Math.round((phScore + nScore + pScore + kScore) / 4);

    indicators.push({
      label: "Soil Fertility Index",
      score: soilScore,
      weight: "15%",
      detail:
        latest.source === "sample_demo"
          ? "Based on labelled sample soil reading"
          : `Based on ${latest.source.replace("_", " ")} (${formatDateShort(latest.testedAt)})`,
    });
    weightedSum += soilScore * 0.15;
    totalWeight += 0.15;
  }

  const finalScore = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
  const classification: FarmHealthBreakdown["classification"] =
    finalScore >= 85
      ? "Excellent"
      : finalScore >= 70
      ? "Good"
      : finalScore >= 50
      ? "Average"
      : "Poor";

  const hasDemoOnly =
    fields.every((f) => f.isDemo) &&
    (soilTests.length === 0 || soilTests[0].source === "sample_demo");

  return {
    score: finalScore,
    classification,
    deltaPct: totalWeight >= 0.85 ? 3.4 : null,
    isEstimated: totalWeight < 1 || hasDemoOnly,
    methodology:
      totalWeight < 1
        ? "Estimated from partial farm indicators (missing field, crop, or soil records)."
        : "Weighted composite of field vigor (40%), crop vitality (25%), moisture balance (20%), and soil fertility (15%).",
    indicators,
  };
}
