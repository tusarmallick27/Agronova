import type {
  FarmingWeatherInsight,
  MandiPriceRecord,
  WeatherForecastDay,
  WeatherIntelligence,
} from "@/types/agronova";

function deriveFarmingInsights(params: {
  tempC: number;
  humidityPct: number;
  windKmh: number;
  rainProbPct: number;
  condition: string;
}): FarmingWeatherInsight {
  const rainLikely = params.rainProbPct >= 55;
  const highWind = params.windKmh > 18;
  const extremeHeat = params.tempC >= 39;

  return {
    irrigationSuitable: rainLikely
      ? {
          status: "No",
          reason: `Rain probability is ${params.rainProbPct}%. Pause irrigation to avoid waterlogging and save water.`,
        }
      : extremeHeat
        ? {
            status: "Caution",
            reason:
              "High daytime temperatures; irrigate early morning or after sunset to minimize evaporation loss.",
          }
        : {
            status: "Yes",
            reason:
              "Dry window with moderate evaporation makes today suitable for scheduled drip or furrow irrigation.",
          },
    rainfallExpected: rainLikely
      ? {
          status: "Likely",
          reason: `${params.rainProbPct}% chance of precipitation (${params.condition}). Keep field drainage channels clear.`,
        }
      : params.rainProbPct >= 25
        ? {
            status: "Low",
            reason: `Light/scattered showers possible (${params.rainProbPct}% probability).`,
          }
        : {
            status: "None",
            reason: `Minimal rainfall expected (${params.rainProbPct}% probability).`,
          },
    sprayingSuitable:
      rainLikely || highWind
        ? {
            status: "Avoid",
            reason: rainLikely
              ? "Rain may wash off foliar sprays before absorption."
              : `Wind speed (${params.windKmh} km/h) increases spray drift risk.`,
          }
        : params.windKmh > 12
          ? {
              status: "Caution",
              reason: `Moderate breeze (${params.windKmh} km/h). Spray only in calm early morning hours.`,
            }
          : {
              status: "Suitable",
              reason: `Calm winds (${params.windKmh} km/h) and dry foliage provide a clean spraying window.`,
            },
    weatherRisk:
      extremeHeat || params.windKmh > 28 || params.rainProbPct >= 80
        ? {
            level: "High",
            reason:
              "Elevated weather stress risk (heavy rain, strong gusts, or heat). Secure nurseries and monitor lodging.",
          }
        : params.rainProbPct >= 50 || params.humidityPct >= 82
          ? {
              level: "Moderate",
              reason:
                "Higher humidity can favor fungal leaf spots; inspect dense crop canopies.",
            }
          : {
              level: "Low",
              reason:
                "Stable agricultural weather with low immediate abiotic stress.",
            },
  };
}

export async function fetchWeatherIntelligence(
  locationName: string
): Promise<WeatherIntelligence> {
  const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
  const cleanLocation = locationName.trim() || "Ludhiana, Punjab";

  if (apiKey) {
    try {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
        cleanLocation
      )}&limit=1&appid=${apiKey}`;
      const geoRes = await fetch(geoUrl, { next: { revalidate: 900 } });
      if (geoRes.ok) {
        const geoJson = (await geoRes.json()) as Array<{
          name: string;
          state?: string;
          lat: number;
          lon: number;
        }>;
        if (geoJson.length > 0) {
          const { lat, lon, name, state } = geoJson[0];
          const [curRes, fcRes] = await Promise.all([
            fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
              { next: { revalidate: 600 } }
            ),
            fetch(
              `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
              { next: { revalidate: 1800 } }
            ),
          ]);

          if (curRes.ok && fcRes.ok) {
            const cur = await curRes.json();
            const fc = await fcRes.json();

            const byDay = new Map<string, typeof fc.list>();
            for (const item of fc.list || []) {
              const day = String(item.dt_txt).slice(0, 10);
              const existing = byDay.get(day) || [];
              existing.push(item);
              byDay.set(day, existing);
            }

            const forecast: WeatherForecastDay[] = Array.from(byDay.entries())
              .slice(0, 5)
              .map(([date, entries]) => {
                const temps = entries.map((e: { main: { temp: number } }) => e.main.temp);
                const pops = entries.map((e: { pop?: number }) => (e.pop || 0) * 100);
                const mid = entries[Math.floor(entries.length / 2)];
                return {
                  date,
                  dayLabel: new Intl.DateTimeFormat("en-IN", {
                    weekday: "short",
                  }).format(new Date(date)),
                  tempMinC: Math.round(Math.min(...temps)),
                  tempMaxC: Math.round(Math.max(...temps)),
                  condition: mid?.weather?.[0]?.main || "Clear",
                  iconCode: mid?.weather?.[0]?.icon || "01d",
                  rainProbPct: Math.round(Math.max(...pops)),
                  humidityPct: Math.round(mid?.main?.humidity || 50),
                  windKmh: Math.round((mid?.wind?.speed || 2) * 3.6),
                };
              });

            const tempC = Math.round(cur.main?.temp ?? 24);
            const humidityPct = Math.round(cur.main?.humidity ?? 55);
            const windKmh = Math.round((cur.wind?.speed ?? 2.2) * 3.6);
            const rainProbPct = forecast[0]?.rainProbPct ?? 10;
            const condition = cur.weather?.[0]?.main || "Clear";

            return {
              locationName: state ? `${name}, ${state}` : name,
              temperatureC: tempC,
              condition,
              description: cur.weather?.[0]?.description || condition,
              humidityPct,
              windKmh,
              rainProbPct,
              updatedAt: new Date().toISOString(),
              source: "openweathermap",
              sourceLabel: "Live OpenWeatherMap API",
              forecast,
              insights: deriveFarmingInsights({
                tempC,
                humidityPct,
                windKmh,
                rainProbPct,
                condition,
              }),
            };
          }
        }
      }
    } catch {
      // Fall through to labelled sample data if external weather service fails
    }
  }

  // Clearly labelled sample weather data when OPENWEATHER_API_KEY is not configured
  const sampleTemp = 23;
  const sampleHumidity = 56;
  const sampleWind = 8;
  const sampleRainProb = 12;
  const sampleCondition = "Partly Cloudy";

  const baseDate = new Date();
  const sampleForecast: WeatherForecastDay[] = [
    { offset: 0, min: 13, max: 24, cond: "Partly Cloudy", rain: 12, hum: 56, wind: 8 },
    { offset: 1, min: 12, max: 25, cond: "Sunny", rain: 5, hum: 49, wind: 7 },
    { offset: 2, min: 14, max: 24, cond: "Clear", rain: 10, hum: 52, wind: 9 },
    { offset: 3, min: 15, max: 22, cond: "Light Rain", rain: 62, hum: 74, wind: 14 },
    { offset: 4, min: 13, max: 23, cond: "Partly Cloudy", rain: 18, hum: 58, wind: 10 },
  ].map((d) => {
    const dt = new Date(baseDate.getTime() + d.offset * 86400000);
    return {
      date: dt.toISOString().slice(0, 10),
      dayLabel:
        d.offset === 0
          ? "Today"
          : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(dt),
      tempMinC: d.min,
      tempMaxC: d.max,
      condition: d.cond,
      iconCode: d.rain > 50 ? "10d" : "02d",
      rainProbPct: d.rain,
      humidityPct: d.hum,
      windKmh: d.wind,
    };
  });

  return {
    locationName: cleanLocation,
    temperatureC: sampleTemp,
    condition: sampleCondition,
    description: "Sample seasonal outlook — configure OPENWEATHER_API_KEY for live data",
    humidityPct: sampleHumidity,
    windKmh: sampleWind,
    rainProbPct: sampleRainProb,
    updatedAt: new Date().toISOString(),
    source: "sample_demo",
    sourceLabel: "Sample Weather Data (API Key Not Configured)",
    forecast: sampleForecast,
    insights: deriveFarmingInsights({
      tempC: sampleTemp,
      humidityPct: sampleHumidity,
      windKmh: sampleWind,
      rainProbPct: sampleRainProb,
      condition: sampleCondition,
    }),
  };
}

const SAMPLE_MANDI_RECORDS: MandiPriceRecord[] = [
  {
    id: "mnd_wheat_ludhiana",
    commodity: "Wheat",
    variety: "HD-3086 / Dara",
    state: "Punjab",
    district: "Ludhiana",
    marketName: "Khanna Grain Mandi",
    minPrice: 2325,
    maxPrice: 2540,
    modalPrice: 2450,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 2360 },
      { date: "W-3", modalPrice: 2385 },
      { date: "W-2", modalPrice: 2410 },
      { date: "W-1", modalPrice: 2430 },
      { date: "Ref", modalPrice: 2450 },
    ],
  },
  {
    id: "mnd_rice_amritsar",
    commodity: "Rice",
    variety: "Basmati 1121",
    state: "Punjab",
    district: "Amritsar",
    marketName: "Bhagtanwala Mandi",
    minPrice: 3680,
    maxPrice: 4120,
    modalPrice: 3920,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 3750 },
      { date: "W-3", modalPrice: 3810 },
      { date: "W-2", modalPrice: 3860 },
      { date: "W-1", modalPrice: 3890 },
      { date: "Ref", modalPrice: 3920 },
    ],
  },
  {
    id: "mnd_potato_agra",
    commodity: "Potato",
    variety: "3797 Cold Storage",
    state: "Uttar Pradesh",
    district: "Agra",
    marketName: "Agra Sabzi Mandi",
    minPrice: 1180,
    maxPrice: 1520,
    modalPrice: 1360,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 1440 },
      { date: "W-3", modalPrice: 1410 },
      { date: "W-2", modalPrice: 1390 },
      { date: "W-1", modalPrice: 1375 },
      { date: "Ref", modalPrice: 1360 },
    ],
  },
  {
    id: "mnd_onion_nasik",
    commodity: "Onion",
    variety: "Red Nasik",
    state: "Maharashtra",
    district: "Nashik",
    marketName: "Lasalgaon APMC",
    minPrice: 1850,
    maxPrice: 2650,
    modalPrice: 2280,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 2050 },
      { date: "W-3", modalPrice: 2140 },
      { date: "W-2", modalPrice: 2210 },
      { date: "W-1", modalPrice: 2260 },
      { date: "Ref", modalPrice: 2280 },
    ],
  },
  {
    id: "mnd_tomato_kolar",
    commodity: "Tomato",
    variety: "Hybrid Local",
    state: "Karnataka",
    district: "Kolar",
    marketName: "Kolar APMC Market",
    minPrice: 1400,
    maxPrice: 2100,
    modalPrice: 1780,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 1920 },
      { date: "W-3", modalPrice: 1860 },
      { date: "W-2", modalPrice: 1810 },
      { date: "W-1", modalPrice: 1795 },
      { date: "Ref", modalPrice: 1780 },
    ],
  },
  {
    id: "mnd_maize_chhindwara",
    commodity: "Maize",
    variety: "Yellow Dent",
    state: "Madhya Pradesh",
    district: "Chhindwara",
    marketName: "Chhindwara Krishi Upaj Mandi",
    minPrice: 2010,
    maxPrice: 2260,
    modalPrice: 2150,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 2090 },
      { date: "W-3", modalPrice: 2110 },
      { date: "W-2", modalPrice: 2130 },
      { date: "W-1", modalPrice: 2145 },
      { date: "Ref", modalPrice: 2150 },
    ],
  },
  {
    id: "mnd_mustard_bharatpur",
    commodity: "Mustard",
    variety: "Yellow / Black Bold",
    state: "Rajasthan",
    district: "Bharatpur",
    marketName: "Bharatpur Krishi Mandi",
    minPrice: 5450,
    maxPrice: 5920,
    modalPrice: 5710,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 5540 },
      { date: "W-3", modalPrice: 5590 },
      { date: "W-2", modalPrice: 5640 },
      { date: "W-1", modalPrice: 5685 },
      { date: "Ref", modalPrice: 5710 },
    ],
  },
  {
    id: "mnd_soybean_indore",
    commodity: "Soybean",
    variety: "Yellow JS-335",
    state: "Madhya Pradesh",
    district: "Indore",
    marketName: "Indore Laxmibai Mandi",
    minPrice: 4320,
    maxPrice: 4690,
    modalPrice: 4510,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 4410 },
      { date: "W-3", modalPrice: 4435 },
      { date: "W-2", modalPrice: 4460 },
      { date: "W-1", modalPrice: 4490 },
      { date: "Ref", modalPrice: 4510 },
    ],
  },
  {
    id: "mnd_potato_hooghly",
    commodity: "Potato",
    variety: "Jyoti Table Grade",
    state: "West Bengal",
    district: "Hooghly",
    marketName: "Singur Krishi Bazaar",
    minPrice: 1290,
    maxPrice: 1580,
    modalPrice: 1440,
    unit: "INR / Quintal",
    arrivalDate: "Sample Reference",
    source: "sample_demo",
    history: [
      { date: "W-4", modalPrice: 1380 },
      { date: "W-3", modalPrice: 1400 },
      { date: "W-2", modalPrice: 1420 },
      { date: "W-1", modalPrice: 1430 },
      { date: "Ref", modalPrice: 1440 },
    ],
  },
];

export async function fetchMandiPrices(filters?: {
  commodity?: string;
  state?: string;
  district?: string;
  market?: string;
}): Promise<{
  records: MandiPriceRecord[];
  isLive: boolean;
  sourceLabel: string;
}> {
  const apiKey = process.env.DATA_GOV_IN_API_KEY?.trim();
  const resourceId =
    process.env.DATA_GOV_IN_MANDI_RESOURCE_ID?.trim() ||
    "9ef84268-d588-465a-a308-a864a43d0070";

  if (apiKey) {
    try {
      const params = new URLSearchParams({
        "api-key": apiKey,
        format: "json",
        limit: "50",
      });
      if (filters?.commodity && filters.commodity !== "All") {
        params.set("filters[commodity]", filters.commodity);
      }
      if (filters?.state && filters.state !== "All") {
        params.set("filters[state]", filters.state);
      }
      if (filters?.district && filters.district !== "All") {
        params.set("filters[district]", filters.district);
      }
      if (filters?.market && filters.market !== "All") {
        params.set("filters[market]", filters.market);
      }

      const res = await fetch(
        `https://api.data.gov.in/resource/${resourceId}?${params.toString()}`,
        { next: { revalidate: 1800 } }
      );
      if (res.ok) {
        const json = await res.json();
        const raw = (json.records || []) as Array<Record<string, string>>;
        if (raw.length > 0) {
          const mapped: MandiPriceRecord[] = raw.map((r, i) => {
            const modal = Number(r.modal_price) || 0;
            return {
              id: `agm_${i}_${r.market || "mkt"}`,
              commodity: r.commodity || "Unknown",
              variety: r.variety || "Standard",
              state: r.state || "India",
              district: r.district || "-",
              marketName: r.market || "APMC Mandi",
              minPrice: Number(r.min_price) || modal,
              maxPrice: Number(r.max_price) || modal,
              modalPrice: modal,
              unit: "INR / Quintal",
              arrivalDate: r.arrival_date || new Date().toISOString().slice(0, 10),
              source: "agmarknet_data_gov",
              history: [{ date: r.arrival_date || "Latest", modalPrice: modal }],
            };
          });
          return {
            records: mapped,
            isLive: true,
            sourceLabel: "Live Agmarknet Feed (data.gov.in)",
          };
        }
      }
    } catch {
      // Fall through cleanly to sample dataset
    }
  }

  let filtered = SAMPLE_MANDI_RECORDS;
  if (filters?.commodity && filters.commodity !== "All") {
    filtered = filtered.filter(
      (r) => r.commodity.toLowerCase() === filters.commodity?.toLowerCase()
    );
  }
  if (filters?.state && filters.state !== "All") {
    filtered = filtered.filter(
      (r) => r.state.toLowerCase() === filters.state?.toLowerCase()
    );
  }
  if (filters?.district && filters.district !== "All") {
    filtered = filtered.filter(
      (r) => r.district.toLowerCase() === filters.district?.toLowerCase()
    );
  }
  if (filters?.market && filters.market !== "All") {
    filtered = filtered.filter((r) =>
      r.marketName.toLowerCase().includes(filters.market!.toLowerCase())
    );
  }

  return {
    records: filtered,
    isLive: false,
    sourceLabel:
      "Sample Mandi Reference Data (Configure DATA_GOV_IN_API_KEY for Live Agmarknet Prices)",
  };
}
