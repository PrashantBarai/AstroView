'use client'

import { useState, useEffect, useCallback } from 'react'
import { Rocket, Clock, MapPin, ChevronDown, ExternalLink, X } from 'lucide-react'

/* ── Types ── */
interface Launch {
    id: string; name: string; status?: { name: string }; image?: string;
    net?: string; launch_service_provider?: { name: string };
    rocket?: { configuration?: { name: string } };
    pad?: { name: string; location?: { name: string; country_code?: string } };
    mission?: { name: string; description: string; type: string; orbit?: { name: string } };
    success?: boolean;
}

interface AgencyMission {
    name: string; description?: string; summary?: string; image?: string; sourceUrl?: string;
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
    return (
        <div className="flex gap-1.5 mt-2">
            {[{ v: t.d, l: 'D' }, { v: t.h, l: 'H' }, { v: t.m, l: 'M' }, { v: t.s, l: 'S' }].map((u, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-center min-w-[36px]">
                    <div className="text-sm font-mono font-bold text-white">{String(u.v).padStart(2, '0')}</div>
                    <div className="text-[8px] text-zinc-500 uppercase">{u.l}</div>
                </div>
            ))}
        </div>
    )
}

/* ── Launch Card ── */
function LaunchCard({ item, onView }: { item: Launch; onView: (l: Launch) => void }) {
    const statusText = item.success !== undefined ? (item.success ? 'Success' : 'Failed') : item.status?.name || ''
    const statusColor = item.success || item.status?.name === 'Go for Launch' || item.status?.name === 'Launch Successful'
        ? 'bg-purple-500/20 text-purple-400 border-purple-500/40'
        : item.status?.name === 'Launch Failure' ? 'bg-red-500/20 text-red-400 border-red-500/40'
            : 'bg-sky-500/20 text-sky-400 border-sky-500/40'

    return (
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden flex flex-col hover:border-white/15 transition-all group">
            {item.image ? (
                <div className="relative w-full h-[170px] overflow-hidden bg-white/5">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => (e.currentTarget.parentElement!.style.display = 'none')} />
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
                    {statusText && (
                        <span className={`absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor}`}>
                            {statusText}
                        </span>
                    )}
                </div>
            ) : (
                <div className="relative w-full h-[100px] flex items-center justify-center bg-gradient-to-br from-purple-500/5 to-purple-500/5 text-4xl">
                    🚀
                    {statusText && (
                        <span className={`absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusColor}`}>
                            {statusText}
                        </span>
                    )}
                </div>
            )}
            <div className="p-4 flex-1 flex flex-col">
                <h3 className="text-[15px] font-bold text-white mb-1 line-clamp-2">{item.name}</h3>
                <p className="text-xs text-purple-400 mb-2">{item.launch_service_provider?.name} • {item.rocket?.configuration?.name}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-500 mb-2">
                    {item.net && (() => {
                        const d = new Date(item.net); return !isNaN(d.getTime()) ? (
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{d.toLocaleDateString()} {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        ) : null
                    })()}
                    {item.pad?.location?.name && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.pad.location.name}</span>}
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed mb-3 line-clamp-3 flex-1">
                    {item.mission?.description || 'Mission details not yet available.'}
                </p>
                {item.net && new Date(item.net).getTime() > Date.now() && <CountdownTimer targetDate={item.net} />}
                <button onClick={() => onView(item)}
                    className="mt-3 w-full py-2.5 rounded-xl border border-purple-500/30 bg-purple-500/5 text-purple-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-purple-500/15 hover:border-purple-500/50 transition-all cursor-pointer">
                    View More Details <ChevronDown className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    )
}

/* ── Detail Modal ── */
function DetailModal({ item, onClose }: { item: Launch | null; onClose: () => void }) {
    if (!item) return null
    return (
        <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-5 animate-in fade-in">
            <div onClick={e => e.stopPropagation()}
                className="bg-zinc-900 border border-white/10 rounded-2xl max-w-[640px] w-full max-h-[85vh] overflow-auto relative shadow-2xl">
                <button onClick={onClose}
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer">
                    <X className="w-4 h-4" />
                </button>
                {item.image && <img src={item.image} alt={item.name} className="w-full h-[250px] object-cover rounded-t-2xl" onError={e => (e.currentTarget.style.display = 'none')} />}
                <div className="p-7">
                    <h2 className="text-xl font-bold text-white mb-1">{item.name}</h2>
                    <p className="text-sm text-purple-400 mb-3">{item.launch_service_provider?.name} • {item.rocket?.configuration?.name}</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {item.status && <span className="text-[11px] px-2 py-0.5 rounded-full border bg-sky-500/20 text-sky-400 border-sky-500/40">{item.status.name}</span>}
                        {item.mission?.type && <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">{item.mission.type}</span>}
                        {item.mission?.orbit?.name && <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">{item.mission.orbit.name}</span>}
                    </div>
                    {item.net && (() => {
                        const d = new Date(item.net); return !isNaN(d.getTime()) ? (
                            <p className="text-sm text-zinc-400 mb-3 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        ) : null
                    })()}
                    {item.pad && <p className="text-sm text-zinc-400 mb-4 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{item.pad.name} — {item.pad.location?.name}</p>}
                    {item.mission && (
                        <div className="mb-4">
                            <h3 className="text-sm font-bold text-purple-400 mb-2">Mission: {item.mission.name}</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">{item.mission.description || 'Detailed mission description not available.'}</p>
                        </div>
                    )}
                    <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 border-l-4 border-l-purple-500/50">
                        <p className="text-xs text-zinc-500 mb-2">🚀 Data sourced from Launch Library 2</p>
                        <a href="https://thespacedevs.com/" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/25 text-xs font-semibold hover:bg-purple-500/20 transition-colors">
                            <ExternalLink className="w-3 h-3" /> The Space Devs
                        </a>
                    </div>
                </div>
            </div>
        </div>
    )
}

/* ── Agency Info ── */
const AGENCY_INFO: Record<string, { icon: string; name: string; tagline: string; gradient: string; border: string; stats: { v: string; l: string }[]; missions: AgencyMission[] }> = {
    isro: {
        icon: '🇮🇳', name: 'Indian Space Research Organisation (ISRO)',
        tagline: 'Founded 1969 • One of the world\'s most cost-effective space agencies',
        gradient: 'from-purple-500/10 to-sky-500/5', border: 'border-purple-500/20',
        stats: [{ v: '24', l: 'Missions' }, { v: '7', l: 'Launchers' }, { v: '4th', l: 'Moon Landing' }, { v: '1st', l: 'Mars (Asia)' }],
        missions: [
            { name: 'Chandrayaan-3', description: 'Lunar lander', summary: 'India\'s successful Moon landing mission (2023). Vikram lander and Pragyan rover studied the lunar south pole.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Chandrayaan-3_Mission.webp/300px-Chandrayaan-3_Mission.webp.png' },
            { name: 'Mars Orbiter Mission', description: 'Mars orbiter', summary: 'India\'s first interplanetary mission (2013). Made India the first Asian nation to reach Mars orbit.' },
            { name: 'Aditya-L1', description: 'Solar observatory', summary: 'India\'s first space-based observatory to study the Sun, positioned at Lagrange point L1.' },
            { name: 'NISAR', description: 'Earth observation', summary: 'NASA-ISRO joint SAR satellite for monitoring Earth surface changes, deformation, and ice sheet dynamics.' },
            { name: 'Gaganyaan', description: 'Human spaceflight', summary: 'India\'s first crewed orbital spacecraft program, expected to send astronauts to low Earth orbit.' },
            { name: 'NavIC', description: 'Navigation', summary: 'Indian Regional Navigation Satellite System providing accurate position information to users in India and surrounding region.' },
        ]
    },
    nasa: {
        icon: '🚀', name: 'National Aeronautics and Space Administration (NASA)',
        tagline: 'Founded 1958 • Pioneering the future in space exploration',
        gradient: 'from-sky-500/10 to-purple-500/5', border: 'border-sky-500/20',
        stats: [{ v: '24', l: 'Missions' }, { v: '3', l: 'Launchers' }, { v: '12', l: 'Moon Walkers' }, { v: '5', l: 'Mars Rovers' }],
        missions: [
            { name: 'Artemis Program', description: 'Lunar exploration', summary: 'NASA\'s program to return humans to the Moon and establish a sustained presence, paving the way to Mars.' },
            { name: 'James Webb Space Telescope', description: 'Space telescope', summary: 'The most powerful space telescope ever built, observing the universe in infrared from L2.', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/JWST_spacecraft_model_2.png/300px-JWST_spacecraft_model_2.png' },
            { name: 'Perseverance Rover', description: 'Mars rover', summary: 'Mars 2020 rover exploring Jezero Crater, searching for signs of ancient microbial life and collecting samples.' },
            { name: 'Parker Solar Probe', description: 'Solar mission', summary: 'Flying closer to the Sun than any previous spacecraft, studying the solar corona and wind.' },
            { name: 'Europa Clipper', description: 'Jupiter mission', summary: 'Mission to investigate Jupiter\'s moon Europa and its potential habitability.' },
        ]
    },
    spacex: {
        icon: '🧑‍🚀', name: 'SpaceX',
        tagline: 'Founded 2002 by Elon Musk • Making life multi-planetary',
        gradient: 'from-purple-500/10 to-red-500/5', border: 'border-purple-500/20',
        stats: [{ v: '11', l: 'Programs' }, { v: '3', l: 'Rockets' }, { v: '200+', l: 'Launches' }, { v: '6000+', l: 'Starlinks' }],
        missions: [
            { name: 'Starship', description: 'Super heavy launch vehicle', summary: 'The most powerful rocket ever built, designed for missions to Mars and beyond. Fully reusable two-stage system.' },
            { name: 'Falcon 9', description: 'Reusable orbital rocket', summary: 'World\'s first orbital-class reusable rocket. Workhorse for crew and cargo missions to the ISS.' },
            { name: 'Starlink', description: 'Satellite internet', summary: 'Constellation of 6,000+ satellites providing worldwide broadband internet from low Earth orbit.' },
            { name: 'Dragon', description: 'Crew spacecraft', summary: 'First commercially built and operated spacecraft to carry humans to the International Space Station.' },
            { name: 'Falcon Heavy', description: 'Heavy lift vehicle', summary: 'Most powerful operational rocket with 3 reusable boosters. Used for heavy payloads to deep space.' },
        ]
    }
}

/* ── Main Missions Page ── */
export default function MissionsPage() {
    const [activeTab, setActiveTab] = useState('upcoming')
    const [upcoming, setUpcoming] = useState<Launch[] | null>(null)
    const [previous, setPrevious] = useState<Launch[] | null>(null)

    // Agency specific data
    const [agencyLaunches, setAgencyLaunches] = useState<{ upcoming: Launch[], previous: Launch[] } | null>(null)
    const [agencyLoading, setAgencyLoading] = useState(false)

    const [selectedItem, setSelectedItem] = useState<Launch | null>(null)
    const [loading, setLoading] = useState(true)

    // Initial load for main tabs
    useEffect(() => {
        async function load() {
            const safe = async (u: string) => { try { const r = await fetch(u); if (!r.ok) return null; return await r.json() } catch { return null } }
            const [u, p] = await Promise.all([
                safe('/api/launches/upcoming?limit=12'),
                safe('/api/launches/previous?limit=12'),
            ])
            setUpcoming(u?.results || [])
            setPrevious(p?.results || [])
            setLoading(false)
        }
        load()
    }, [])

    // Load agency data when tab changes
    useEffect(() => {
        if (['isro', 'nasa', 'spacex'].includes(activeTab)) {
            async function loadAgency() {
                setAgencyLoading(true)
                setAgencyLaunches(null)
                const searchTerm = activeTab === 'isro' ? 'ISRO' : activeTab === 'nasa' ? 'NASA' : 'SpaceX'

                const safe = async (u: string) => { try { const r = await fetch(u); if (!r.ok) return null; return await r.json() } catch { return null } }
                const [u, p] = await Promise.all([
                    safe(`/api/launches/upcoming?limit=6&search=${searchTerm}`),
                    safe(`/api/launches/previous?limit=6&search=${searchTerm}`),
                ])

                setAgencyLaunches({
                    upcoming: u?.results || [],
                    previous: p?.results || []
                })
                setAgencyLoading(false)
            }
            loadAgency()
        }
    }, [activeTab])

    const TABS = [
        { id: 'upcoming', label: '🚀 Upcoming Launches' },
        { id: 'previous', label: '📜 Past Launches' },
        { id: 'isro', label: '🇮🇳 ISRO' },
        { id: 'nasa', label: '🔭 NASA' },
        { id: 'spacex', label: '🧑‍🚀 SpaceX' },
    ]

    const agency = AGENCY_INFO[activeTab]

    return (
        <div className="p-6 space-y-5 animate-in fade-in max-w-[1400px] mx-auto">
            <div className="mb-2">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">🚀 Missions & Launches</h1>
                <p className="text-zinc-400 text-sm mt-1">What humans are doing in space — launches and missions from top space agencies</p>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1.5 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1.5">
                {TABS.map(tab => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={`flex-shrink-0 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === tab.id
                            ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* UPCOMING / PREVIOUS MAIN TABS */}
            {(activeTab === 'upcoming' || activeTab === 'previous') && (
                <>
                    <div className={`bg-gradient-to-br ${activeTab === 'upcoming' ? 'from-purple-500/10 to-sky-500/5 border-purple-500/20' : 'from-purple-500/10 to-sky-500/5 border-purple-500/20'} border rounded-2xl p-5`}>
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">{activeTab === 'upcoming' ? '🚀' : '📜'}</span>
                            <div>
                                <h2 className="text-lg font-bold text-white">{activeTab === 'upcoming' ? 'Upcoming Launches' : 'Past Launches'}</h2>
                                <p className="text-xs text-zinc-400">{activeTab === 'upcoming' ? 'Live data from Launch Library 2 — all agencies worldwide' : 'Recent completed launches from all agencies'}</p>
                            </div>
                            <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">
                                {(activeTab === 'upcoming' ? upcoming : previous)?.length || 0} launches
                            </span>
                        </div>
                    </div>
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl h-[280px] animate-pulse" />)}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {((activeTab === 'upcoming' ? upcoming : previous) || []).map((l, i) => (
                                <LaunchCard key={l.id || i} item={l} onView={setSelectedItem} />
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* AGENCY TABS */}
            {agency && (
                <div className="space-y-8">
                    {/* Hero Section */}
                    <div className={`bg-gradient-to-br ${agency.gradient} border ${agency.border} rounded-2xl p-6`}>
                        <div className="flex items-center gap-4 mb-4">
                            <span className="text-4xl">{agency.icon}</span>
                            <div>
                                <h2 className="text-xl font-bold text-white mb-1">{agency.name}</h2>
                                <p className="text-sm text-zinc-400">{agency.tagline}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-4">
                            {agency.stats.map((s, i) => (
                                <div key={i} className="bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-center min-w-[80px]">
                                    <div className="text-xl font-bold text-white">{s.v}</div>
                                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider">{s.l}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Agency Specific Feed */}
                    {agencyLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[1, 2, 3].map(i => <div key={i} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl h-[280px] animate-pulse" />)}
                        </div>
                    ) : agencyLaunches ? (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">

                            {/* Upcoming for Agency */}
                            {agencyLaunches.upcoming.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                                        🚀 Upcoming Missions <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">{agencyLaunches.upcoming.length}</span>
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                        {agencyLaunches.upcoming.map((l, i) => (
                                            <LaunchCard key={l.id || i} item={l} onView={setSelectedItem} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Past for Agency */}
                            {agencyLaunches.previous.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
                                        📜 Recent Missions <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">{agencyLaunches.previous.length}</span>
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                        {agencyLaunches.previous.map((l, i) => (
                                            <LaunchCard key={l.id || i} item={l} onView={setSelectedItem} />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {agencyLaunches.upcoming.length === 0 && agencyLaunches.previous.length === 0 && (
                                <p className="text-zinc-500 text-center py-10">No launch data found for this agency.</p>
                            )}
                        </div>
                    ) : null}
                </div>
            )}

            <DetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
        </div>
    )
}
