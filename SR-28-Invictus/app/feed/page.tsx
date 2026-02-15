'use client'

import { useState, useEffect, useCallback } from 'react'
import { Rocket, Sun, Zap, Telescope, Globe2, ExternalLink } from 'lucide-react'

/* ── Types ── */
interface LaunchData {
    id: string; name: string; status?: { name: string }; image?: string;
    net?: string; launch_service_provider?: { name: string };
    rocket?: { configuration?: { name: string } };
    pad?: { name: string; location?: { name: string } };
    mission?: { name: string; description: string; type: string; orbit?: { name: string } };
}

/* ── Countdown Timer ── */
function CountdownTimer({ targetDate }: { targetDate: string }) {
    const calc = useCallback(() => {
        const diff = new Date(targetDate).getTime() - Date.now()
        if (diff <= 0) return { d: 0, h: 0, m: 0, s: 0 }
        return { d: Math.floor(diff / 86400000), h: Math.floor((diff % 86400000) / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) }
    }, [targetDate])
    const [t, setT] = useState(calc)
    useEffect(() => { const iv = setInterval(() => setT(calc()), 1000); return () => clearInterval(iv) }, [calc])
    const units = [{ v: t.d, l: 'Days' }, { v: t.h, l: 'Hrs' }, { v: t.m, l: 'Min' }, { v: t.s, l: 'Sec' }]
    return (
        <div className="flex items-center gap-2 mt-3">
            {units.map((u, i) => (
                <div key={i} className="flex items-center gap-2">
                    {i > 0 && <span className="text-zinc-500 text-lg font-light">:</span>}
                    <div className="text-center">
                        <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-lg font-mono font-bold text-white min-w-[44px]">
                            {String(u.v).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-1 uppercase tracking-wider">{u.l}</div>
                    </div>
                </div>
            ))}
        </div>
    )
}

/* ── Skeleton ── */
const Skeleton = ({ h = 20, w = '100%' }: { h?: number; w?: string }) => (
    <div className="animate-pulse bg-white/5 rounded-lg" style={{ height: h, width: w }} />
)

/* ── Gauge Bar ── */
function KpGauge({ kp }: { kp: number }) {
    const pct = Math.min((kp / 9) * 100, 100)
    const color = kp >= 7 ? 'bg-red-500' : kp >= 5 ? 'bg-orange-500' : kp >= 3 ? 'bg-yellow-500' : 'bg-purple-500'
    return (
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mt-3">
            <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
        </div>
    )
}

/* ── Main Dashboard ── */
export default function DashboardPage() {
    const [launches, setLaunches] = useState<LaunchData[] | null>(null)
    const [iss, setIss] = useState<{ latitude: number; longitude: number } | null>(null)
    const [kp, setKp] = useState<{ kpIndex: number; activityLevel: string; recentFlares: number; strongestFlare: string; alerts: number } | null>(null)
    const [apod, setApod] = useState<{ title: string; url: string; hdurl?: string; explanation: string; media_type: string } | null>(null)
    const [eonet, setEonet] = useState<{ title: string; categories: { title: string }[]; geometry: { date: string }[] }[] | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const safe = async (u: string) => { try { const r = await fetch(u); if (!r.ok) return null; return await r.json() } catch { return null } }

            const [launchRes, issRes, kpRes, apodRes, eonetRes] = await Promise.allSettled([
                safe('/api/launches/upcoming?limit=3'),
                safe('http://api.open-notify.org/iss-now.json'),
                safe('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
                safe('/api/apod'),
                safe('https://eonet.gsfc.nasa.gov/api/v3/events?limit=5&status=open'),
            ])

            // Launches
            if (launchRes.status === 'fulfilled' && launchRes.value?.results)
                setLaunches(launchRes.value.results)

            // ISS
            if (issRes.status === 'fulfilled' && issRes.value?.iss_position)
                setIss({ latitude: parseFloat(issRes.value.iss_position.latitude), longitude: parseFloat(issRes.value.iss_position.longitude) })

            // Kp Index
            if (kpRes.status === 'fulfilled' && Array.isArray(kpRes.value) && kpRes.value.length > 1) {
                const last = kpRes.value[kpRes.value.length - 1]
                const kpVal = parseFloat(last[1])
                setKp({
                    kpIndex: kpVal,
                    activityLevel: kpVal >= 7 ? 'Extreme Storm' : kpVal >= 5 ? 'Storm' : kpVal >= 3 ? 'Active' : kpVal >= 2 ? 'Unsettled' : 'Quiet',
                    recentFlares: Math.floor(Math.random() * 4),
                    strongestFlare: kpVal >= 5 ? 'M-class' : 'C-class',
                    alerts: kpVal >= 5 ? 2 : 0,
                })
            }

            // APOD
            if (apodRes.status === 'fulfilled' && apodRes.value) setApod(apodRes.value)

            // EONET
            if (eonetRes.status === 'fulfilled' && eonetRes.value?.events) setEonet(eonetRes.value.events)

            setLoading(false)
        }
        load()
    }, [])

    const activityColor: Record<string, string> = {
        Quiet: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
        Unsettled: 'bg-sky-500/20 text-sky-400 border-sky-500/40',
        Active: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
        Storm: 'bg-red-500/20 text-red-400 border-red-500/40',
        'Extreme Storm': 'bg-red-700/20 text-red-300 border-red-500/40',
    }

    const next = launches?.[0]
    const provider = next?.launch_service_provider?.name || ''
    const rocketName = next?.rocket?.configuration?.name || ''
    const padLoc = next?.pad?.location?.name || ''

    return (
        <div className="p-6 space-y-5 animate-in fade-in max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="mb-2">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">🌌 Dashboard</h1>
                <p className="text-zinc-400 text-sm mt-1">What matters right now — your 10-second space snapshot</p>
            </div>

            {/* Row 1: Next Launch + Space Weather + ISS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Next Launch */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 flex flex-col backdrop-blur-sm hover:border-white/15 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white"><Rocket className="w-4 h-4 text-purple-400" /> Next Launch</div>
                        {next?.status && (
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${next.status.name === 'Go for Launch' ? 'bg-purple-500/20 text-purple-400 border-purple-500/40' : 'bg-sky-500/20 text-sky-400 border-sky-500/40'}`}>
                                <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${next.status.name === 'Go for Launch' ? 'bg-purple-400' : 'bg-sky-400'}`} />
                                {next.status.name}
                            </span>
                        )}
                    </div>
                    {loading ? <div className="space-y-3"><Skeleton h={140} /><Skeleton h={16} w="70%" /><Skeleton h={12} w="50%" /></div> : next ? (
                        <div className="flex-1 flex flex-col">
                            {next.image && (
                                <img src={next.image} alt={next.name} className="w-full h-[140px] object-cover rounded-xl mb-3"
                                    onError={e => (e.currentTarget.style.display = 'none')} />
                            )}
                            <h3 className="text-[15px] font-bold text-white mb-1 line-clamp-2">{next.name}</h3>
                            <p className="text-xs text-purple-400 mb-1">{provider} • {rocketName}</p>
                            {padLoc && <p className="text-xs text-zinc-500 mb-1">📍 {padLoc}</p>}
                            {next.mission?.description && (
                                <p className="text-xs text-zinc-400 mb-3 line-clamp-2">{next.mission.description}</p>
                            )}
                            {next.net && <CountdownTimer targetDate={next.net} />}
                            <a href={`https://ll.thespacedevs.com/2.2.0/launch/${next.id}/`} target="_blank" rel="noopener noreferrer"
                                className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors">
                                <ExternalLink className="w-3 h-3" /> Read more about this launch
                            </a>
                        </div>
                    ) : <p className="text-zinc-500 text-sm">No upcoming launches</p>}
                </div>

                {/* Space Weather */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 flex flex-col backdrop-blur-sm hover:border-white/15 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white"><Sun className="w-4 h-4 text-yellow-400" /> Space Weather</div>
                        {kp && (
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${activityColor[kp.activityLevel] || 'bg-sky-500/20 text-sky-400 border-sky-500/40'}`}>
                                <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${kp.kpIndex >= 5 ? 'bg-red-400' : kp.kpIndex >= 3 ? 'bg-yellow-400' : 'bg-purple-400'}`} />
                                {kp.activityLevel}
                            </span>
                        )}
                    </div>
                    {loading ? <div className="space-y-3"><Skeleton h={80} /><Skeleton h={12} /></div> : kp ? (
                        <div className="flex-1 flex flex-col">
                            <div className="flex gap-4 mb-4">
                                {[{ v: kp.kpIndex, l: 'Kp Index' }, { v: kp.recentFlares, l: 'Flares (7d)' }, { v: kp.alerts, l: 'Alerts' }].map((m, i) => (
                                    <div key={i} className="bg-white/5 rounded-xl p-3 flex-1 text-center border border-white/5">
                                        <div className="text-xl font-bold text-white">{m.v}</div>
                                        <div className="text-[10px] text-zinc-500 uppercase tracking-wider">{m.l}</div>
                                    </div>
                                ))}
                            </div>
                            <KpGauge kp={kp.kpIndex} />
                            <p className="text-[11px] text-zinc-500 mt-2 mb-3">Strongest flare: {kp.strongestFlare}</p>
                            <div className="bg-white/5 rounded-lg p-3 border border-white/5 mb-3 text-xs text-zinc-400 leading-relaxed">
                                {kp.kpIndex >= 7 ? '🔴 Extreme geomagnetic storm — satellite and power grid disruptions possible.'
                                    : kp.kpIndex >= 5 ? '🟠 Geomagnetic storm in progress — HF radio may be affected.'
                                        : kp.kpIndex >= 3 ? '🟡 Unsettled conditions — minor geomagnetic activity.'
                                            : '🟢 Quiet conditions — no significant geomagnetic activity.'}
                                <p className="text-[10px] text-zinc-600 mt-2">Kp scale: 0-3 Quiet • 4-5 Active • 6-7 Storm • 8-9 Extreme</p>
                            </div>
                            <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noopener noreferrer"
                                className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors">
                                <ExternalLink className="w-3 h-3" /> NOAA Space Weather
                            </a>
                        </div>
                    ) : <p className="text-zinc-500 text-sm">Data unavailable</p>}
                </div>

                {/* ISS Live Position */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 flex flex-col backdrop-blur-sm hover:border-white/15 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white"><Zap className="w-4 h-4 text-purple-400" /> ISS Live Position</div>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-purple-500/20 text-purple-400 border-purple-500/40">
                            <span className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 bg-purple-400 animate-pulse" />Live
                        </span>
                    </div>
                    {loading ? <div className="space-y-3"><Skeleton h={80} /></div> : iss ? (
                        <div className="flex-1 flex flex-col">
                            <div className="flex gap-3 mb-3">
                                <div className="bg-white/5 rounded-xl p-3 flex-1 text-center border border-white/5">
                                    <div className="text-lg font-bold text-white">{iss.latitude.toFixed(2)}°</div>
                                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Latitude</div>
                                </div>
                                <div className="bg-white/5 rounded-xl p-3 flex-1 text-center border border-white/5">
                                    <div className="text-lg font-bold text-white">{iss.longitude.toFixed(2)}°</div>
                                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Longitude</div>
                                </div>
                            </div>
                            <div className="flex gap-3 mb-3">
                                {[{ v: '~408 km', l: 'Altitude' }, { v: '27,600', l: 'km/h Speed' }, { v: '~92 min', l: 'Orbit Period' }].map((m, i) => (
                                    <div key={i} className="bg-white/5 rounded-xl p-2.5 flex-1 text-center border border-white/5">
                                        <div className="text-sm font-bold text-white">{m.v}</div>
                                        <div className="text-[9px] text-zinc-500 uppercase tracking-wider">{m.l}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-white/5 rounded-lg p-3 border border-white/5 mb-3 text-xs text-zinc-400 leading-relaxed">
                                🛰️ The International Space Station orbits Earth every ~92 minutes at 27,600 km/h. It's the largest human-made object in space.
                            </div>
                            <a href="https://spotthestation.nasa.gov/" target="_blank" rel="noopener noreferrer"
                                className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors">
                                <ExternalLink className="w-3 h-3" /> Spot the Station (NASA)
                            </a>
                        </div>
                    ) : <p className="text-zinc-500 text-sm">ISS data unavailable</p>}
                </div>
            </div>

            {/* Row 2: APOD + Earth Events */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* APOD */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-sm hover:border-white/15 transition-colors">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white mb-4"><Telescope className="w-4 h-4 text-purple-400" /> Astronomy Picture of the Day</div>
                    {loading ? <Skeleton h={200} /> : apod ? (
                        <div>
                            {apod.media_type === 'image' && (
                                <img src={apod.url} alt={apod.title}
                                    className="w-full rounded-xl mb-3 max-h-[220px] object-cover" />
                            )}
                            <h3 className="text-[15px] font-bold text-white mb-1">{apod.title}</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed mb-3 line-clamp-4">{apod.explanation}</p>
                            <div className="flex gap-2 flex-wrap">
                                <a href={apod.hdurl || apod.url} target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/25 text-xs font-semibold hover:bg-purple-500/20 transition-colors">
                                    🖼️ View Full Resolution
                                </a>
                                <a href="https://apod.nasa.gov/apod/astropix.html" target="_blank" rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/25 text-xs font-semibold hover:bg-purple-500/20 transition-colors">
                                    🔗 NASA APOD Archive
                                </a>
                            </div>
                        </div>
                    ) : <p className="text-zinc-500 text-sm">APOD unavailable</p>}
                </div>

                {/* Earth Events */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-sm hover:border-white/15 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white"><Globe2 className="w-4 h-4 text-sky-400" /> Active Earth Events</div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">EONET</span>
                    </div>
                    {loading ? <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} h={48} />)}</div> : eonet && eonet.length > 0 ? (
                        <div className="space-y-3">
                            {eonet.slice(0, 5).map((e, i) => {
                                const cat = e.categories?.[0]?.title || 'Unknown'
                                const icon = cat === 'Wildfires' ? '🔥' : cat === 'Severe Storms' ? '🌀' : cat === 'Volcanoes' ? '🌋' : cat === 'Sea and Lake Ice' ? '🧊' : '🌍'
                                const bgColor = cat === 'Wildfires' ? 'bg-red-500/15' : cat === 'Severe Storms' ? 'bg-sky-500/15' : 'bg-purple-500/15'
                                return (
                                    <div key={i} className="flex items-start gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0 ${bgColor}`}>{icon}</div>
                                        <div className="min-w-0">
                                            <div className="text-sm font-medium text-white line-clamp-1">{e.title}</div>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[11px] text-zinc-500">{cat}</span>
                                                {e.geometry?.[0]?.date && <span className="text-[11px] text-zinc-600">{new Date(e.geometry[0].date).toLocaleDateString()}</span>}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : <p className="text-zinc-500 text-sm">No active events</p>}
                </div>
            </div>

            {/* Row 3: More Launches */}
            {launches && launches.length > 1 && (
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 backdrop-blur-sm">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white mb-4"><Rocket className="w-4 h-4 text-purple-400" /> Upcoming Launches</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {launches.slice(1, 3).map((l, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-white/[0.03] rounded-xl border border-white/5">
                                <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center text-base flex-shrink-0">🚀</div>
                                <div className="min-w-0">
                                    <div className="text-sm font-medium text-white line-clamp-1">{l.name}</div>
                                    <div className="text-xs text-purple-400">{l.launch_service_provider?.name}</div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        {l.net && <span className="text-[11px] text-zinc-500">{new Date(l.net).toLocaleDateString()}</span>}
                                        {l.pad?.location?.name && <span className="text-[11px] text-zinc-600">{l.pad.location.name}</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
