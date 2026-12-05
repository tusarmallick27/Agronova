import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUserId } from "@/lib/store";

export default async function LandingPage() {
  const userId = await getAuthenticatedUserId();
  if (userId) redirect("/dashboard");

  const nav = ["Dashboard", "Crop Management", "Field Monitoring", "Soil Health", "Weather", "Irrigation", "Reports"];
  const kpis = [
    { label: "Total Fields", val: "24", sub: "14 Active • 10 Resting" },
    { label: "Total Area", val: "125.6 ha", sub: "+8.4 ha this month" },
    { label: "Crops Growing", val: "6", sub: "Wheat, Corn, Soybean..." },
    { label: "AI Health Score", val: "86/100", sub: "Optimal Condition" },
  ];
  const tasks = [
    { title: "Irrigation Scheduled", sub: "Geork Field • 06:00 AM" },
    { title: "Fertilizer Application", sub: "North Field • 09:30 AM" },
    { title: "Pest Monitoring", sub: "East Field • 10:00 AM" },
  ];
  const weather = [
    { d: "Sun", i: "☀️", t: "21°" },
    { d: "Mon", i: "⛅", t: "22°" },
    { d: "Tue", i: "☀️", t: "24°" },
    { d: "Wed", i: "🌦️", t: "23°" },
    { d: "Thu", i: "☀️", t: "25°" },
  ];
  const crops = [
    { name: "Wheat", area: "45.2 ha", pct: "36%", dot: "bg-emerald-400" },
    { name: "Corn", area: "32.8 ha", pct: "26%", dot: "bg-lime-400" },
    { name: "Soybean", area: "25.6 ha", pct: "20%", dot: "bg-yellow-400" },
    { name: "Barley", area: "12.5 ha", pct: "10%", dot: "bg-teal-400" },
  ];

  return (
    <div className="min-h-screen bg-[#08160d] text-white font-sans relative overflow-x-hidden flex">
      {/* Blurred Crop Field Background Image */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center scale-105 blur-[4px] opacity-60 pointer-events-none"
        style={{
          backgroundImage:
            "url('https://unsplash.com')",
        }}
      />
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-[#09180f]/80 via-[#10291a]/70 to-[#06120b]/85 pointer-events-none" />

      <aside className="relative z-10 hidden lg:flex flex-col justify-between w-64 shrink-0 border-r border-white/10 bg-[#0a1a10]/65 backdrop-blur-xl p-5">
        <div>
          <div className="flex items-center gap-3 mb-8 px-2">
            <span className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">🌿</span>
            <div>
              <div className="font-bold tracking-tight">AGRONOVA</div>
              <div className="text-[11px] text-emerald-300/80">Agriculture AI</div>
            </div>
          </div>
          <nav className="space-y-1.5 text-sm">
            {nav.map((item, i) => (
              <Link key={item} href="#features" className={`block px-3.5 py-2.5 rounded-xl transition ${i === 0 ? "bg-white/15 font-medium border border-white/15 shadow-sm" : "text-white/75 hover:bg-white/10"}`}>
                {item}
              </Link>
            ))}
          </nav>
        </div>
        <div className="rounded-2xl bg-[#0d2416]/75 backdrop-blur-md border border-emerald-400/25 p-4">
          <div className="text-emerald-300 font-semibold text-sm mb-1">✨ AI Assistant</div>
          <p className="text-xs text-white/75 mb-3">Ask AGRONOVA AI anything about your farm, soil, or crops.</p>
          <Link href="/register" className="block text-center py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#07150c] font-semibold text-xs">Ask AI Assistant &rarr;</Link>
        </div>
      </aside>

      <div className="relative z-10 flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-white/10 bg-[#0b1c12]/40 backdrop-blur-md">
          <span className="font-bold text-emerald-300 lg:hidden">AGRONOVA</span>
          <div className="hidden sm:block w-full max-w-md px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm text-white/70 backdrop-blur-sm">🔍 Search fields, crops, reports...</div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 rounded-full text-sm bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm">Log In</Link>
            <Link href="/register" className="px-5 py-2 rounded-full text-sm font-semibold bg-emerald-400 hover:bg-emerald-300 text-[#06140b]">Get Started</Link>
          </div>
        </header>

        <main id="features" className="p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold drop-shadow">Smart Farm Intelligence, Powered by AI</h1>
              <p className="text-sm text-white/80 mt-1">Monitor crop health, live weather, soil NPK levels, and smart irrigation in real time.</p>
            </div>
            <Link href="/register" className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium w-fit">Start Free Trial &rarr;</Link>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-8 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {kpis.map((k) => (
                  <div key={k.label} className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-4 shadow-lg">
                    <div className="text-xs text-white/75">{k.label}</div>
                    <div className="text-2xl font-bold mt-2">{k.val}</div>
                    <div className="text-[11px] text-emerald-300 mt-1">{k.sub}</div>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center shadow-lg">
                <div className="md:col-span-5 space-y-4">
                  <div>
                    <h2 className="font-semibold text-base">Field Health Overview</h2>
                    <p className="text-xs text-white/65">AI vegetation &amp; soil analysis</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-full border-8 border-emerald-400 flex flex-col items-center justify-center shrink-0 shadow-[0_0_20px_rgba(52,211,153,0.25)]">
                      <span className="text-xl font-bold">86</span>
                      <span className="text-[10px] text-emerald-300">Good</span>
                    </div>
                    <div className="space-y-1.5 text-xs flex-1">
                      <div className="flex justify-between"><span className="text-emerald-300">● Excellent</span><span>35%</span></div>
                      <div className="flex justify-between"><span className="text-lime-300">● Good</span><span>40%</span></div>
                      <div className="flex justify-between"><span className="text-yellow-300">● Average</span><span>15%</span></div>
                      <div className="flex justify-between"><span className="text-orange-300">● Poor</span><span>10%</span></div>
                    </div>
                  </div>
                  <div className="text-xs text-emerald-300">↗ 12% improvement from last week</div>
                </div>

                {/* Satellite Farm Map Card */}
                <div className="md:col-span-7 relative h-56 rounded-2xl overflow-hidden border border-emerald-400/40 p-3.5 flex flex-col justify-between group shadow-xl">
                  <div
                    className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700"
                    style={{
                      backgroundImage:
                        "url('https://unsplash.com')",
                    }}
                  />
                  {/* Subtle Satellite Grid & Vignette */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06120b]/85 via-transparent to-[#06120b]/45" />

                  {/* Highlighted Satellite Field Plot Boundary */}
                  <div className="absolute top-10 bottom-10 left-12 right-28 border-2 border-lime-300 bg-emerald-400/20 rounded-md -rotate-3 shadow-[0_0_25px_rgba(132,204,22,0.45)] pointer-events-none" />

                  {/* Top Map Header & Zoom Controls */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-[#08170e]/85 backdrop-blur-md border border-white/15 text-[11px] font-medium text-emerald-200">
                      🛰️ Satellite Map &bull; 38.72°N, 35.48°E
                    </span>
                    <div className="flex flex-col rounded-lg overflow-hidden border border-white/20 bg-[#08170e]/85 text-xs font-bold">
                      <span className="px-2 py-0.5 border-b border-white/15">+</span>
                      <span className="px-2 py-0.5">&minus;</span>
                    </div>
                  </div>

                  {/* Bottom Map Scale & Geork Field Info */}
                  <div className="relative z-10 flex items-end justify-between">
                    <span className="px-2 py-0.5 rounded bg-black/60 text-[10px] text-white/80 font-mono">
                      NDVI: 0.84 (Healthy)
                    </span>
                    <div className="rounded-xl bg-[#091a10]/90 backdrop-blur-md border border-emerald-400/35 px-3 py-2 text-xs shadow-lg">
                      <div className="font-semibold text-white">Geork Field &rsaquo;</div>
                      <div className="text-[11px] text-white/75">Wheat &bull; Health 92/100</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 space-y-3 shadow-lg">
                  <h3 className="font-semibold text-sm">Upcoming Tasks</h3>
                  {tasks.map((t) => (
                    <div key={t.title} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs">
                      <div>
                        <div className="font-medium">{t.title}</div>
                        <div className="text-white/60 text-[11px]">{t.sub}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-400/15 text-emerald-300 text-[11px]">Upcoming</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 flex flex-col justify-between shadow-lg">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-sm">Soil Moisture Trend</h3>
                      <p className="text-xs text-white/65">7-day sensor moisture</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-400/20 text-emerald-300 text-xs font-semibold">52% Optimal</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2 items-end h-24 pt-4">
                    {[62, 54, 48, 52, 65, 58].map((v, i) => (
                      <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
                        <div className="w-full rounded-t bg-gradient-to-t from-emerald-500/50 to-emerald-300" style={{ height: `${v}%` }} />
                        <span className="text-[10px] text-white/55">D{i + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="xl:col-span-4 space-y-5">
              <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 space-y-4 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-sm">Weather Today</h3>
                    <div className="text-3xl font-bold mt-1">22°C <span className="text-xs font-normal text-white/75">Partly Cloudy</span></div>
                  </div>
                  <span className="text-3xl">⛅</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs bg-white/5 rounded-xl p-2.5">
                  <div><div className="text-white/55 text-[10px]">Humidity</div>48%</div>
                  <div><div className="text-white/55 text-[10px]">Wind</div>9 km/h</div>
                  <div><div className="text-white/55 text-[10px]">Rain</div>10%</div>
                </div>
                <div className="grid grid-cols-5 gap-1.5 text-center text-xs">
                  {weather.map((w) => (
                    <div key={w.d} className="bg-white/5 rounded-xl py-2">
                      <div className="text-[10px] text-white/60">{w.d}</div>
                      <div className="my-1">{w.i}</div>
                      <div className="font-semibold text-[11px]">{w.t}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 space-y-3 shadow-lg">
                <h3 className="font-semibold text-sm">Soil Health Summary</h3>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[["N", "Nitrogen", "Medium"], ["P", "Phosphorus", "High"], ["K", "Potassium", "Medium"]].map(([k, n, v]) => (
                    <div key={k} className="bg-white/5 rounded-xl p-2.5 flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-emerald-500/25 text-emerald-300 font-bold flex items-center justify-center shrink-0">{k}</span>
                      <div><div className="text-[10px] text-white/60">{n}</div><div className="font-semibold">{v}</div></div>
                    </div>
                  ))}
                </div>
                <div className="text-xs flex justify-between pt-1"><span className="text-white/75">Soil Organic Matter</span><span className="text-emerald-300 font-semibold">2.8%</span></div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full w-3/4 bg-gradient-to-r from-emerald-400 to-lime-300" /></div>
              </div>

              <div className="rounded-2xl bg-[#11291b]/60 backdrop-blur-md border border-white/15 p-5 space-y-3 shadow-lg">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-sm">Crop Distribution</h3>
                  <span className="text-xs text-emerald-300 font-semibold">125.6 ha Total</span>
                </div>
                {crops.map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                      <span>{c.name}</span>
                    </div>
                    <div className="text-white/65">
                      {c.area} &bull; <strong className="text-white">{c.pct}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}