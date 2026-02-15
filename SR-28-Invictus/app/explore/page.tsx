'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { BarChart3, Sun, Activity, Zap, Clock, ChevronDown, ChevronUp, Link as LinkIcon, Info } from 'lucide-react'
import { getSolarWind, getKpIndex, getCME } from '@/lib/api/spaceWeather'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import * as Astronomy from 'astronomy-engine'

export default function ExplorePage() {
    const [solarWind, setSolarWind] = useState<any[]>([])
    const [kpData, setKpData] = useState<any[]>([])
    const [cmeData, setCmeData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [expanded, setExpanded] = useState({ solar: true, kp: false, cme: false, astro: true, sources: false })

    // Astronomical calculations
    const [astroMetrics, setAstroMetrics] = useState<any>(null)

    useEffect(() => {
        async function load() {
            try {
                // Fetch space weather data
                const [sw, kp, cme] = await Promise.all([getSolarWind(), getKpIndex(), getCME()])
                if (sw) setSolarWind(sw)
                if (kp) setKpData(kp)
                if (cme) setCmeData(cme)

                // Client-side astronomical calculations
                try {
                    const now = new Date()
                    // User preference or default to Delhi
                    const observer = new Astronomy.Observer(28.6139, 77.2090, 0)

                    const sunEq = Astronomy.Equator(Astronomy.Body.Sun, now, observer, true, true)
                    const moonEq = Astronomy.Equator(Astronomy.Body.Moon, now, observer, true, true)
                    const moonPhase = Astronomy.MoonPhase(now)

                    // Julian date
                    const JD = 2440587.5 + now.getTime() / 86400000

                    // Local Sidereal Time
                    const sidereal = Astronomy.SiderealTime(now)
                    const lstHours = sidereal + observer.longitude / 15
                    const lstFormatted = `${Math.floor(lstHours % 24)}h ${Math.floor(((lstHours % 24) % 1) * 60)}m`

                    setAstroMetrics({
                        sunRA: sunEq.ra.toFixed(2),
                        sunDec: sunEq.dec.toFixed(2),
                        moonRA: moonEq.ra.toFixed(2),
                        moonDec: moonEq.dec.toFixed(2),
                        moonPhase: moonPhase.toFixed(1),
                        julianDate: JD.toFixed(5),
                        lst: lstFormatted,
                    })
                } catch (e) {
                    console.error('Astronomy calc error:', e)
                }
            } catch (e) {
                console.error('Explore load error:', e)
            } finally {
                setLoading(false)
            }
        }
        load()
        const interval = setInterval(load, 60000)
        return () => clearInterval(interval)
    }, [])

    const toggle = (key: keyof typeof expanded) => setExpanded(e => ({ ...e, [key]: !e[key] }))

    // Process data for charts
    const solarWindChart = solarWind.length > 0 ? solarWind.slice(-60).map((d: any, i: number) => ({
        time: d[0]?.split(' ')[1]?.slice(0, 5) || i,
        density: parseFloat(d[1]) || 0,
        speed: parseFloat(d[2]) || 0,
        temp: parseFloat(d[3]) || 0,
    })).filter(d => d.density > 0) : []

    const kpChart = kpData.length > 0 ? kpData.slice(1, -1).slice(-48).map((d: any, i: number) => ({
        time: d[0]?.split(' ')[1]?.slice(0, 5) || i,
        kp: parseFloat(d[1]) || 0,
    })) : []

    const dataSources = [
        { name: 'NASA Open APIs', url: 'https://api.nasa.gov/', desc: 'APOD, DONKI, EONET, EPIC, Mars Photos' },
        { name: 'Launch Library 2', url: 'https://thespacedevs.com/', desc: 'Global rocket launches from all agencies' },
        { name: 'NOAA SWPC', url: 'https://www.swpc.noaa.gov/', desc: 'Real-time space weather data' },
        { name: 'SpaceX API', url: 'https://github.com/r-spacex/SpaceX-API', desc: 'SpaceX launches and vehicles' },
        { name: 'ISRO API', url: 'https://isro.vercel.app/', desc: 'ISRO spacecrafts and launchers' },
        { name: 'Open-Meteo', url: 'https://open-meteo.com/', desc: 'Weather data for visibility scores' },
        { name: 'Astronomy Engine', url: 'https://github.com/cosinekitty/astronomy', desc: 'High-precision astronomical calculations' },
        { name: 'SunCalc', url: 'https://github.com/mourner/suncalc', desc: 'Sun/Moon position calculations' },
    ]

    return (
        <div className="min-h-screen bg-background p-6 md:p-8 animate-in fade-in">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <BarChart3 className="h-8 w-8 text-purple-500" />
                        Explore Data
                    </h1>
                    <p className="text-zinc-400">
                        Go deeper — raw data, graphs, and source references for advanced learners
                    </p>
                </div>

                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 flex gap-3 items-start">
                    <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-zinc-300">
                        This section shows raw data from space weather and mission APIs. Each graph includes a simplified explanation.
                        Click section headers to expand/collapse.
                    </p>
                </div>

                {loading ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-64 animate-pulse bg-white/5 rounded-2xl border border-white/10" />
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Solar Wind */}
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 backdrop-blur-sm transition-all">
                            <button onClick={() => toggle('solar')} className="flex items-center justify-between w-full text-left">
                                <div className="flex items-center gap-2 font-semibold text-white">
                                    <Activity className="w-5 h-5 text-cyan-400" /> Solar Wind Plasma Data
                                </div>
                                {expanded.solar ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </button>
                            {expanded.solar && (
                                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                    {solarWindChart.length > 0 ? (
                                        <>
                                            <p className="text-xs text-zinc-400 mb-4">
                                                Solar wind speed and density over the last few hours. Higher speed/density = more solar particles hitting Earth.
                                            </p>
                                            <div className="h-[250px] w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart data={solarWindChart}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                                        <XAxis dataKey="time" tick={{ fill: '#71717a', fontSize: 10 }} />
                                                        <YAxis tick={{ fill: '#71717a', fontSize: 10 }} />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }}
                                                            itemStyle={{ fontSize: '12px' }}
                                                        />
                                                        <Line type="monotone" dataKey="speed" stroke="#22d3ee" strokeWidth={2} dot={false} name="Speed (km/s)" />
                                                        <Line type="monotone" dataKey="density" stroke="#34d399" strokeWidth={2} dot={false} name="Density (p/cm³)" />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/5 text-xs">
                                                <strong className="text-cyan-400 block mb-1">What does this mean?</strong>
                                                <p className="text-zinc-400">
                                                    Solar wind is a stream of charged particles flowing from the Sun. Normal speed is ~300-400 km/s.
                                                    Above 600 km/s indicates enhanced solar wind that can trigger geomagnetic storms.
                                                </p>
                                            </div>
                                        </>
                                    ) : <p className="text-zinc-500 text-sm">Solar wind data unavailable</p>}
                                </div>
                            )}
                        </div>

                        {/* Kp Index Raw */}
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 backdrop-blur-sm transition-all">
                            <button onClick={() => toggle('kp')} className="flex items-center justify-between w-full text-left">
                                <div className="flex items-center gap-2 font-semibold text-white">
                                    <Sun className="w-5 h-5 text-yellow-400" /> Kp Index Detailed Timeline
                                </div>
                                {expanded.kp ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </button>
                            {expanded.kp && (
                                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                    {kpChart.length > 0 ? (
                                        <>
                                            <div className="h-[250px] w-full">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <LineChart data={kpChart}>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                                        <XAxis dataKey="time" tick={{ fill: '#71717a', fontSize: 10 }} />
                                                        <YAxis domain={[0, 9]} tick={{ fill: '#71717a', fontSize: 10 }} />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5' }}
                                                            itemStyle={{ fontSize: '12px' }}
                                                        />
                                                        <Line type="stepAfter" dataKey="kp" stroke="#facc15" strokeWidth={2} dot={false} />
                                                    </LineChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="mt-3 text-xs text-zinc-500 text-center">
                                                Kp 0-1: Quiet | Kp 2-3: Unsettled | Kp 4: Active | Kp 5-6: Minor/Moderate Storm | Kp 7+: Severe Storm
                                            </div>
                                        </>
                                    ) : <p className="text-zinc-500 text-sm">Kp data unavailable</p>}
                                </div>
                            )}
                        </div>

                        {/* Astronomical Calculations */}
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 backdrop-blur-sm transition-all">
                            <button onClick={() => toggle('astro')} className="flex items-center justify-between w-full text-left">
                                <div className="flex items-center gap-2 font-semibold text-white">
                                    <Clock className="w-5 h-5 text-purple-400" /> Real-time Astronomical Calculations
                                </div>
                                {expanded.astro ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </button>
                            {expanded.astro && astroMetrics && (
                                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Local Sidereal Time (LST)</div>
                                            <div className="text-xl font-bold text-cyan-400">{astroMetrics.lst}</div>
                                        </div>
                                        <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                            <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Julian Date</div>
                                            <div className="text-xl font-bold text-purple-400">{astroMetrics.julianDate}</div>
                                        </div>
                                    </div>
                                    <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                                        <h4 className="text-sm font-semibold text-white mb-3">Solar & Lunar Coordinates (J2000)</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <div className="text-xs font-bold text-yellow-400 mb-1">☀️ Sun</div>
                                                <div className="text-xs text-zinc-300">RA: {astroMetrics.sunRA}h | Dec: {astroMetrics.sunDec}°</div>
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold text-zinc-300 mb-1">🌙 Moon</div>
                                                <div className="text-xs text-zinc-300">RA: {astroMetrics.moonRA}h | Dec: {astroMetrics.moonDec}°</div>
                                                <div className="text-[10px] text-zinc-500 mt-0.5">Phase: {astroMetrics.moonPhase}°</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* CME Raw Data */}
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 backdrop-blur-sm transition-all">
                            <button onClick={() => toggle('cme')} className="flex items-center justify-between w-full text-left">
                                <div className="flex items-center gap-2 font-semibold text-white">
                                    <Zap className="w-5 h-5 text-purple-400" /> CME Raw Data (Last 30 Days)
                                </div>
                                {expanded.cme ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </button>
                            {expanded.cme && (
                                <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                    {cmeData.length > 0 ? (
                                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                            <table className="w-full text-xs">
                                                <thead className="sticky top-0 bg-black/40 backdrop-blur-sm">
                                                    <tr className="border-b border-white/10 text-zinc-500">
                                                        <th className="text-left p-2">Time</th>
                                                        <th className="text-left p-2">Type</th>
                                                        <th className="text-left p-2">Note</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {cmeData.slice(0, 20).map((c: any, i: number) => (
                                                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                            <td className="p-2 text-zinc-300 whitespace-nowrap">{c.startTime ? new Date(c.startTime).toLocaleString() : 'N/A'}</td>
                                                            <td className="p-2"><span className="px-1.5 py-0.5 rounded bg-white/10 text-white border border-white/10">{c.type || 'CME'}</span></td>
                                                            <td className="p-2 text-zinc-500 max-w-[300px] truncate" title={c.note}>{c.note || '—'}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : <p className="text-zinc-500 text-sm">No CME data available</p>}
                                </div>
                            )}
                        </div>

                        {/* Data Sources */}
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 backdrop-blur-sm transition-all">
                            <button onClick={() => toggle('sources')} className="flex items-center justify-between w-full text-left">
                                <div className="flex items-center gap-2 font-semibold text-white">
                                    <LinkIcon className="w-5 h-5 text-blue-400" /> Data Sources & References
                                </div>
                                {expanded.sources ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </button>
                            {expanded.sources && (
                                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 animate-in fade-in slide-in-from-top-2">
                                    {dataSources.map((s, i) => (
                                        <a key={i} href={s.url} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center gap-3 p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-all group"
                                        >
                                            <LinkIcon className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                                            <div>
                                                <div className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">{s.name}</div>
                                                <div className="text-xs text-zinc-500">{s.desc}</div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
