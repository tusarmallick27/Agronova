import { GoogleGenAI, Type } from "@google/genai";
import type {
  CropAnalysisResult,
  LanguageCode,
} from "@/types/agronova";

// Simple sliding-window in-memory rate limiter (server-side)
const rateBucket = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 12,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const prev = rateBucket.get(key) || [];
  const fresh = prev.filter((ts) => now - ts < windowMs);
  if (fresh.length >= maxRequests) {
    const oldest = fresh[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBucket.set(key, fresh);
    return { allowed: false, retryAfterSec };
  }
  fresh.push(now);
  rateBucket.set(key, fresh);
  return { allowed: true, retryAfterSec: 0 };
}

const STANDARD_DISCLAIMER =
  "Preliminary AI visual screening only — image-based results are not a confirmed laboratory diagnosis. Consult a local Krishi Vigyan Kendra (KVK) specialist or certified agronomist before applying restricted pesticides or fungicides.";

export async function analyzeCropImage(params: {
  base64Data: string;
  mimeType: string;
  cropSelected?: string;
  farmLocation?: string;
  userId: string;
  farmId: string;
}): Promise<CropAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    return {
      id: `ana_${Date.now()}`,
      farmId: params.farmId,
      userId: params.userId,
      cropSelected: params.cropSelected || "Unspecified",
      identifiedCrop: params.cropSelected
        ? `${params.cropSelected} (Demo Preview — No AI Key Configured)`
        : "Crop Sample (Demo Preview — No AI Key Configured)",
      conditionName: "AI Vision Offline — Sample Screening Demonstration",
      confidencePct: 0,
      severity: "uncertain",
      symptoms: [
        "GEMINI_API_KEY is not configured in the server environment, so live visual inspection of your uploaded image was not executed.",
        "Once GEMINI_API_KEY is added to .env.local, AGRONOVA will inspect leaf spots, chlorosis, lesions, and pest feeding signs directly from your photo.",
      ],
      nextSteps: [
        "Add a valid GEMINI_API_KEY in .env.local on the server to enable live multimodal crop analysis.",
        "Meanwhile, inspect both upper and lower leaf surfaces in daylight and isolate severely affected plants if spreading.",
      ],
      prevention: [
        "Avoid overhead irrigation late in the evening to limit foliar moisture duration.",
        "Ensure balanced NPK fertilization and clean field borders.",
      ],
      seekExpertWhen:
        "Contact your district agriculture officer or KVK agronomist immediately if symptoms spread across more than 10% of the field.",
      disclaimer: STANDARD_DISCLAIMER,
      modelUsed: "Unconfigured (Demo Fallback)",
      isDemoFallback: true,
      createdAt: new Date().toISOString(),
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = [
    "You are AGRONOVA AI Crop Doctor, an expert Indian agronomy and plant pathology assistant.",
    "Carefully examine the uploaded crop/leaf photo.",
    params.cropSelected
      ? `The farmer indicated the crop may be: ${params.cropSelected}.`
      : "The farmer did not specify the crop type; identify it visually if clear, otherwise state uncertain.",
    params.farmLocation ? `Farm location context: ${params.farmLocation}.` : "",
    "Rules:",
    "- Never claim 100% diagnostic certainty; keep confidence realistic (e.g., 55-90%) or lower if image is blurry/unclear.",
    "- If the image is not a plant/crop leaf or is too unclear to inspect, set severity='uncertain' and state clearly what is missing.",
    "- Provide practical, safe, farmer-friendly Indian agronomy guidance without prescribing unsafe chemical dosages.",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: params.mimeType,
              data: params.base64Data,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          identifiedCrop: { type: Type.STRING },
          conditionName: { type: Type.STRING },
          confidencePct: { type: Type.NUMBER },
          severity: {
            type: Type.STRING,
            enum: ["healthy", "mild", "moderate", "severe", "uncertain"],
          },
          symptoms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          nextSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          prevention: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          seekExpertWhen: { type: Type.STRING },
        },
        required: [
          "identifiedCrop",
          "conditionName",
          "confidencePct",
          "severity",
          "symptoms",
          "nextSteps",
          "prevention",
          "seekExpertWhen",
        ],
      },
    },
  });

  const rawText = response.text || "{}";
  const parsed = JSON.parse(rawText) as {
    identifiedCrop: string;
    conditionName: string;
    confidencePct: number;
    severity: CropAnalysisResult["severity"];
    symptoms: string[];
    nextSteps: string[];
    prevention: string[];
    seekExpertWhen: string;
  };

  return {
    id: `ana_${Date.now()}`,
    farmId: params.farmId,
    userId: params.userId,
    cropSelected: params.cropSelected,
    identifiedCrop: parsed.identifiedCrop || "Unidentified Plant",
    conditionName: parsed.conditionName || "Preliminary Visual Assessment",
    confidencePct: Math.max(0, Math.min(95, Math.round(parsed.confidencePct || 65))),
    severity: parsed.severity || "uncertain",
    symptoms: parsed.symptoms?.length ? parsed.symptoms : ["Visual features evaluated from uploaded photo."],
    nextSteps: parsed.nextSteps?.length ? parsed.nextSteps : ["Monitor closely and verify in field daylight."],
    prevention: parsed.prevention?.length ? parsed.prevention : ["Maintain field hygiene and balanced nutrition."],
    seekExpertWhen:
      parsed.seekExpertWhen ||
      "Consult your local KVK agronomist if symptoms expand or yield appears threatened.",
    disclaimer: STANDARD_DISCLAIMER,
    modelUsed: modelName,
    isDemoFallback: false,
    createdAt: new Date().toISOString(),
  };
}

export async function chatWithAgronovaAssistant(params: {
  message: string;
  language: LanguageCode;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  farmContext: string;
}): Promise<{ reply: string; isDemoFallback: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  const langLabel =
    params.language === "hi"
      ? "Hindi (हिन्दी, clear everyday Devanagari)"
      : params.language === "bn"
        ? "Bengali (বাংলা, clear everyday Bengali script)"
        : "English";

  if (!apiKey) {
    const fallbackByLang: Record<LanguageCode, string> = {
      en: `**AGRONOVA Assistant (Offline Reference Mode — GEMINI_API_KEY not configured)**\n\nI received your question: *"${params.message}"*.\n\nBecause no \`GEMINI_API_KEY\` is set on the server yet, live AI reasoning is disabled. Here is general agronomic guidance:\n- **Irrigation & Moisture**: Check soil moisture at 10–15 cm root depth before irrigating; avoid waterlogging if rain probability exceeds 50%.\n- **Soil & Fertilizer**: Align urea split doses with active vegetative/CRI stages and verify NPK via a Soil Health Card test.\n- **Next Step**: Add \`GEMINI_API_KEY\` to \`.env.local\` to enable live, farm-specific AI answers in English, Hindi, and Bengali.`,
      hi: `**AGRONOVA सहायक (ऑफ़लाइन संदर्भ मोड — GEMINI_API_KEY सेट नहीं है)**\n\nआपका प्रश्न प्राप्त हुआ: *"${params.message}"*।\n\nसर्वर पर \`GEMINI_API_KEY\` कॉन्फ़िगर न होने के कारण लाइव AI उत्तर अभी बंद हैं। सामान्य कृषि सलाह:\n- **सिंचाई**: सिंचाई से पहले जड़ क्षेत्र (10–15 सेमी) की नमी जांचें और बारिश की संभावना होने पर अतिरिक्त पानी रोकें।\n- **मिट्टी व उर्वरक**: मिट्टी परीक्षण (Soil Health Card) के अनुसार संतुलित NPK और नाइट्रोजन की विभाजित मात्रा दें।\n- **सुझाव**: लाइव AI सहायता के लिए \`.env.local\` में \`GEMINI_API_KEY\` जोड़ें।`,
      bn: `**AGRONOVA সহায়ক (অফলাইন রেফারেন্স মোড — GEMINI_API_KEY সেট করা নেই)**\n\nআপনার প্রশ্ন পাওয়া গেছে: *"${params.message}"*।\n\nসার্ভারে \`GEMINI_API_KEY\` কনফিগার করা না থাকায় লাইভ AI উত্তর এখন বন্ধ রয়েছে। সাধারণ কৃষি পরামর্শ:\n- **সেচ ও আর্দ্রতা**: সেচের আগে মাটির ১০–১৫ সেমি গভীরে আর্দ্রতা পরীক্ষা করুন এবং বৃষ্টির সম্ভাবনা থাকলে সেচ স্থগিত রাখুন।\n- **মাটি ও সার**: মাটি পরীক্ষার রিপোর্ট অনুযায়ী সুষম NPK ও ধাপে ধাপে নাইট্রোজেন প্রয়োগ করুন।\n- **পরবর্তী ধাপ**: লাইভ AI পরামর্শ পেতে \`.env.local\`-এ \`GEMINI_API_KEY\` যোগ করুন।`,
    };
    return { reply: fallbackByLang[params.language], isDemoFallback: true };
  }

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = [
    "You are AGRONOVA AI Farming Assistant, a trusted, practical agricultural advisor for Indian farmers and farm managers.",
    `Respond strictly in ${langLabel}.`,
    "Guidelines:",
    "- Be practical, structured, and easy to understand.",
    "- Be transparent about uncertainty; never fabricate live mandi prices, weather forecasts, or sensor data.",
    "- Reference the farmer's registered farm context below when relevant, noting if any figures are sample demonstration values.",
    `Farmer's Current Farm Context:\n${params.farmContext}`,
  ].join("\n\n");

  const contents = [
    ...params.history.slice(-8).map((m) => ({
      role: m.role === "assistant" ? ("model" as const) : ("user" as const),
      parts: [{ text: m.content }],
    })),
    { role: "user" as const, parts: [{ text: params.message }] },
  ];

  const response = await ai.models.generateContent({
    model: modelName,
    contents,
    config: {
      systemInstruction,
      temperature: 0.4,
    },
  });

  return {
    reply:
      response.text?.trim() ||
      "I could not generate a response right now. Please try rephrasing your farming question.",
    isDemoFallback: false,
  };
}
