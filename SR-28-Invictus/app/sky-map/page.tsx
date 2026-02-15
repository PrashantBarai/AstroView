'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import * as Astronomy from 'astronomy-engine'
import { Compass, Moon as MoonIcon, Star, Eye, EyeOff, Play, Pause, RotateCcw, ExternalLink, X, Search } from 'lucide-react'

/* ─── Constants ─── */
const BODIES = [
    { id: 'Sun', label: 'Sun', emoji: '☀️', color: '#FFD93D', glow: '#FFD93D50', size: 28, type: 'star', wiki: 'https://en.wikipedia.org/wiki/Sun', dist: '149.6M km', desc: 'Our nearest star — 150 million km away. Never look directly at the Sun!' },
    { id: 'Moon', label: 'Moon', emoji: '🌙', color: '#C8D6E5', glow: '#C8D6E540', size: 24, type: 'satellite', wiki: 'https://en.wikipedia.org/wiki/Moon', dist: '384,400 km', desc: "Earth's only natural satellite. Orbits at ~384,400 km distance." },
    { id: 'Mercury', label: 'Mercury', emoji: '☿', color: '#B0B0B0', glow: '#B0B0B040', size: 10, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Mercury_(planet)', mag: '-1.9 to +5.5', desc: 'Smallest planet, closest to the Sun. Very hard to spot — look near horizon at dawn/dusk.' },
    { id: 'Venus', label: 'Venus', emoji: '♀', color: '#F5E6CA', glow: '#F5E6CA50', size: 16, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Venus', mag: '-4.9 to -3.8', desc: 'The "Morning/Evening Star." Brightest planet — impossible to miss when visible!' },
    { id: 'Mars', label: 'Mars', emoji: '♂', color: '#E06050', glow: '#E0605050', size: 12, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Mars', mag: '-2.9 to +1.8', desc: 'The Red Planet. Look for its distinctive orange-red color among the stars.' },
    { id: 'Jupiter', label: 'Jupiter', emoji: '♃', color: '#D4A574', glow: '#D4A57450', size: 20, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Jupiter', mag: '-2.9 to -1.6', desc: 'Largest planet. Very bright — binoculars can show its 4 Galilean moons!' },
    { id: 'Saturn', label: 'Saturn', emoji: '♄', color: '#E8D5A0', glow: '#E8D5A040', size: 18, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Saturn', mag: '-0.5 to +1.1', desc: 'The Ringed Planet. A small telescope reveals its spectacular ring system.' },
    { id: 'Uranus', label: 'Uranus', emoji: '⛢', color: '#7EC8C8', glow: '#7EC8C840', size: 10, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Uranus', mag: '+5.3 to +5.9', desc: 'Ice giant. Barely visible to the naked eye as a faint blue-green dot.' },
    { id: 'Neptune', label: 'Neptune', emoji: '♆', color: '#5B8DEF', glow: '#5B8DEF40', size: 10, type: 'planet', wiki: 'https://en.wikipedia.org/wiki/Neptune', mag: '+7.7 to +8.0', desc: 'Farthest planet. Only visible through a telescope. Deep blue color.' },
]

const CONSTELLATIONS = [
    { id: 'Orion', name: 'Orion', season: 'Winter', stars: 7, emoji: '🏹', wiki: 'https://en.wikipedia.org/wiki/Orion_(constellation)', desc: "The Hunter — look for the three stars of Orion's Belt.", ra: 5.5, dec: 5 },
    { id: 'UrsaMajor', name: 'Ursa Major', season: 'All year (N)', stars: 7, emoji: '🐻', wiki: 'https://en.wikipedia.org/wiki/Ursa_Major', desc: 'Contains the Big Dipper. Pointer stars aim at Polaris.', ra: 11, dec: 50 },
    { id: 'Scorpius', name: 'Scorpius', season: 'Summer', stars: 18, emoji: '🦂', wiki: 'https://en.wikipedia.org/wiki/Scorpius', desc: 'Bright red Antares at its heart. Best seen low in South.', ra: 16.5, dec: -26 },
    { id: 'Cassiopeia', name: 'Cassiopeia', season: 'All year (N)', stars: 5, emoji: '💫', wiki: 'https://en.wikipedia.org/wiki/Cassiopeia_(constellation)', desc: 'Distinctive W-shape. Circumpolar from northern latitudes.', ra: 1, dec: 60 },
    { id: 'Leo', name: 'Leo', season: 'Spring', stars: 9, emoji: '🦁', wiki: 'https://en.wikipedia.org/wiki/Leo_(constellation)', desc: 'The Lion. Look for the reversed question mark "sickle".', ra: 10.5, dec: 15 },
    { id: 'Cygnus', name: 'Cygnus', season: 'Summer', stars: 9, emoji: '🦢', wiki: 'https://en.wikipedia.org/wiki/Cygnus_(constellation)', desc: 'The Swan / Northern Cross. Contains bright Deneb.', ra: 20.5, dec: 42 },
    { id: 'Gemini', name: 'Gemini', season: 'Winter', stars: 8, emoji: '👯', wiki: 'https://en.wikipedia.org/wiki/Gemini_(constellation)', desc: 'The Twins — bright stars Castor and Pollux.', ra: 7, dec: 20 },
    { id: 'Lyra', name: 'Lyra', season: 'Summer', stars: 5, emoji: '🎵', wiki: 'https://en.wikipedia.org/wiki/Lyra', desc: 'Contains Vega — one of the brightest stars in our sky.', ra: 18.6, dec: 39 },
    { id: 'Taurus', name: 'Taurus', season: 'Winter', stars: 14, emoji: '🐂', wiki: 'https://en.wikipedia.org/wiki/Taurus_(constellation)', desc: 'The Bull. Look for the red star Aldebaran and Pleiades cluster.', ra: 4.5, dec: 16 },
    { id: 'Pegasus', name: 'Pegasus', season: 'Autumn', stars: 10, emoji: '🐴', wiki: 'https://en.wikipedia.org/wiki/Pegasus_(constellation)', desc: 'The Winged Horse. Look for the Great Square of Pegasus.', ra: 23, dec: 20 },
    { id: 'Andromeda', name: 'Andromeda', season: 'Autumn', stars: 16, emoji: '⛓️', wiki: 'https://en.wikipedia.org/wiki/Andromeda_(constellation)', desc: 'The Chained Maiden. Home to the Andromeda Galaxy (M31).', ra: 1, dec: 40 },
    { id: 'Aquila', name: 'Aquila', season: 'Summer', stars: 10, emoji: '🦅', wiki: 'https://en.wikipedia.org/wiki/Aquila_(constellation)', desc: 'The Eagle. Contains bright star Altair.', ra: 19.8, dec: 3 },
]

const DEEP_SKY = [
    { id: 'Pleiades', name: 'Pleiades', type: 'dso' as const, label: 'M45', emoji: '✨', wiki: 'https://en.wikipedia.org/wiki/Pleiades', desc: 'The Seven Sisters. A stunning open star cluster in Taurus.', ra: 3.8, dec: 24, color: '#4cc9f0', size: 14 },
    { id: 'AndromedaG', name: 'Andromeda G', type: 'dso' as const, label: 'M31', emoji: '🌀', wiki: 'https://en.wikipedia.org/wiki/Andromeda_Galaxy', desc: 'Andromeda Galaxy. The nearest major galaxy to the Milky Way.', ra: 0.7, dec: 41, color: '#a0a0a0', size: 16 },
    { id: 'OrionNeb', name: 'Orion Neb', type: 'dso' as const, label: 'M42', emoji: '🌫️', wiki: 'https://en.wikipedia.org/wiki/Orion_Nebula', desc: 'Orion Nebula. A stellar nursery visible to the naked eye.', ra: 5.6, dec: -5.4, color: '#ff99cc', size: 14 },
    { id: 'Beehive', name: 'Beehive', type: 'dso' as const, label: 'M44', emoji: '🐝', wiki: 'https://en.wikipedia.org/wiki/Beehive_Cluster', desc: 'Beehive Cluster. Open cluster in Cancer.', ra: 8.7, dec: 19, color: '#ffd700', size: 12 },
]

/* ─── Helpers ─── */
interface SkyBody { id: string; label?: string; name?: string; emoji: string; color?: string; glow?: string; size?: number; type: string; wiki?: string; dist?: string; desc: string; mag?: string; ra?: number; dec?: number }
interface SkyPos { alt: number; az: number; visible: boolean; type: string; ra?: string; dec?: string; mag?: string | null }

function getMoonPhase(frac: number) {
    if (frac < 0.03 || frac > 0.97) return '🌑 New Moon'
    if (frac < 0.22) return '🌒 Waxing Crescent'
    if (frac < 0.28) return '🌓 First Quarter'
    if (frac < 0.47) return '🌔 Waxing Gibbous'
    if (frac < 0.53) return '🌕 Full Moon'
    if (frac < 0.72) return '🌖 Waning Gibbous'
    if (frac < 0.78) return '🌗 Last Quarter'
    return '🌘 Waning Crescent'
}

function directionName(az: number) {
    if (az < 22.5 || az > 337.5) return 'North'
    if (az < 67.5) return 'NE'; if (az < 112.5) return 'East'
    if (az < 157.5) return 'SE'; if (az < 202.5) return 'South'
    if (az < 247.5) return 'SW'; if (az < 292.5) return 'West'
    return 'NW'
}

function heightDesc(alt: number) {
    if (alt > 70) return 'near zenith (straight up)'; if (alt > 45) return 'high in the sky'
    if (alt > 20) return 'mid-sky'; if (alt > 10) return 'low in the sky'
    return 'very close to the horizon'
}

function formatRA(raHours: number) { const h = Math.floor(raHours); const m = Math.floor((raHours - h) * 60); return `${h}h ${m}m` }
function formatDec(decDeg: number) { const d = Math.floor(Math.abs(decDeg)); const m = Math.floor((Math.abs(decDeg) - d) * 60); return `${decDeg >= 0 ? '+' : '-'}${d}° ${m}'` }

function computeAll(date: Date, lat: number, lng: number): Record<string, SkyPos> & { _moonFrac?: number } {
    const obs = new Astronomy.Observer(lat, lng, 0)
    const out: Record<string, SkyPos> & { _moonFrac?: number } = {}

    for (const b of BODIES) {
        try {
            const equ = Astronomy.Equator(b.id as Astronomy.Body, date, obs, true, true)
            const h = Astronomy.Horizon(date, obs, equ.ra, equ.dec, 'normal')
            let mag: number | null = null
            if (b.id !== 'Sun' && b.id !== 'Moon') { try { mag = Astronomy.Illumination(b.id as Astronomy.Body, date).mag } catch { } }
            out[b.id] = { alt: h.altitude, az: h.azimuth, visible: h.altitude > -0.83, type: 'body', ra: formatRA(equ.ra), dec: formatDec(equ.dec), mag: mag ? mag.toFixed(1) : null }
        } catch { out[b.id] = { alt: -90, az: 0, visible: false, type: 'body' } }
    }

    const fixedObjects = [...CONSTELLATIONS, ...DEEP_SKY]
    for (const c of fixedObjects) {
        try {
            const ra = c.ra; const dec = c.dec
            const siderial = Astronomy.SiderealTime(date); const lst = siderial + lng / 15; const ha = (lst - ra) * 15
            const dRad = dec * Math.PI / 180; const lRad = lat * Math.PI / 180; const hRad = ha * Math.PI / 180
            const altRad = Math.asin(Math.sin(dRad) * Math.sin(lRad) + Math.cos(dRad) * Math.cos(lRad) * Math.cos(hRad))
            const alt = altRad * 180 / Math.PI
            const azCos = (Math.sin(dRad) - Math.sin(altRad) * Math.sin(lRad)) / (Math.cos(altRad) * Math.cos(lRad))
            let az = Math.acos(Math.max(-1, Math.min(1, azCos))) * 180 / Math.PI
            if (Math.sin(hRad) > 0) az = 360 - az
            out[c.id] = { alt, az, visible: alt > -5, type: ('type' in c && c.type === 'dso') ? 'dso' : 'constellation', ra: formatRA(c.ra), dec: formatDec(c.dec) }
        } catch { out[c.id] = { alt: -90, az: 0, visible: false, type: 'constellation' } }
    }

    try { out._moonFrac = Astronomy.MoonPhase(date) / 360 } catch { out._moonFrac = 0 }
    return out
}

function computeRiseSet(date: Date, lat: number, lng: number) {
    const obs = new Astronomy.Observer(lat, lng, 0)
    const rs: Record<string, { rise: Date | null; set: Date | null }> = {}
    for (const n of ['Sun', 'Moon', 'Venus', 'Mars', 'Jupiter', 'Saturn']) {
        try {
            const rise = Astronomy.SearchRiseSet(n as Astronomy.Body, obs, 1, date, 1)
            const set = Astronomy.SearchRiseSet(n as Astronomy.Body, obs, -1, date, 1)
            rs[n] = { rise: rise?.date || null, set: set?.date || null }
        } catch { rs[n] = { rise: null, set: null } }
    }
    return rs
}

/* ─── Object Reading View ─── */
function ObjectReadingView({ item, pos, riseSet, onClose }: { item: SkyBody; pos: SkyPos; riseSet: Record<string, { rise: Date | null; set: Date | null }>; onClose: () => void }) {
    if (!item || !pos) return null
    const isBody = item.type === 'star' || item.type === 'planet' || item.type === 'satellite'
    const rs = riseSet?.[item.id]

    return (
        <div className="bg-white/[0.03] border border-purple-500/20 rounded-2xl p-5 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl" style={{ boxShadow: `0 0 25px ${item.glow || 'rgba(168,85,247,0.2)'}` }}>
                        {item.emoji}
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">{item.label || item.name}</h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: isBody ? item.color : '#a78bfa' }}>
                                {isBody ? item.type : item.type === 'dso' ? 'Deep Sky Object' : 'Constellation'}
                            </span>
                        </div>
                    </div>
                </div>
                <button onClick={onClose} className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                </button>
            </div>

            <p className="text-sm text-white/80 italic mb-4 leading-relaxed">&ldquo;{item.desc}&rdquo;</p>

            <div className="grid grid-cols-2 gap-2.5 mb-3">
                <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Altitude</div>
                    <div className="text-lg font-bold text-purple-400">{pos.alt.toFixed(1)}°</div>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                    <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Azimuth</div>
                    <div className="text-lg font-bold text-purple-400">{pos.az.toFixed(1)}°</div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
                <div className="bg-black/20 rounded-xl p-2.5 border border-white/[0.03]">
                    <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Right Ascension</div>
                    <div className="text-sm font-bold text-white">{pos.ra || '--'}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-2.5 border border-white/[0.03]">
                    <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Declination</div>
                    <div className="text-sm font-bold text-white">{pos.dec || '--'}</div>
                </div>
                {(item.mag || pos.mag) && (
                    <div className="bg-black/20 rounded-xl p-2.5 border border-white/[0.03]">
                        <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Magnitude</div>
                        <div className="text-sm font-bold text-yellow-400">{pos.mag || item.mag}</div>
                    </div>
                )}
                {item.dist && (
                    <div className="bg-black/20 rounded-xl p-2.5 border border-white/[0.03]">
                        <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-0.5">Distance</div>
                        <div className="text-sm font-bold text-purple-400">{item.dist}</div>
                    </div>
                )}
            </div>

            <div className={`rounded-xl p-3.5 border mb-4 ${pos.alt > 0 ? 'bg-purple-500/[0.08] border-purple-500/20' : 'bg-red-500/[0.08] border-red-500/20'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-2 h-2 rounded-full ${pos.alt > 0 ? 'bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.6)]' : 'bg-red-400'}`} />
                    <span className={`text-xs font-bold tracking-wider ${pos.alt > 0 ? 'text-purple-400' : 'text-red-400'}`}>
                        {pos.alt > 0 ? 'VISIBLE IN YOUR SKY' : 'BELOW HORIZON'}
                    </span>
                </div>
                {pos.alt > 0 && (
                    <p className="text-xs text-white/70 flex items-center gap-1.5">
                        <Compass className="w-3 h-3 text-purple-400" />
                        Face <strong>{directionName(pos.az)}</strong> and look <strong>{heightDesc(pos.alt)}</strong>.
                    </p>
                )}
            </div>

            {rs && (
                <div className="flex justify-between py-3 border-t border-white/10 mb-4">
                    <div>
                        <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-1">Rise Time</div>
                        <div className="text-sm font-bold text-white flex items-center gap-1.5">
                            ☀️ {rs.rise ? new Date(rs.rise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-1">Set Time</div>
                        <div className="text-sm font-bold text-white flex items-center gap-1.5 justify-end">
                            {rs.set ? new Date(rs.set).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'} 🌙
                        </div>
                    </div>
                </div>
            )}

            {item.wiki && (
                <a href={item.wiki} target="_blank" rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-white text-xs font-bold hover:bg-white/[0.06] hover:border-purple-500/30 transition-all">
                    <ExternalLink className="w-3.5 h-3.5" /> Read More on Wikipedia
                </a>
            )}
        </div>
    )
}

/* ─── Main Sky Map ─── */
export default function SkyMapPage() {
    const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null)
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [timeOffset, setTimeOffset] = useState(0)
    const [locStatus, setLocStatus] = useState('requesting')
    const [isAnimating, setIsAnimating] = useState(false)
    const [showPlanets, setShowPlanets] = useState(true)
    const [showConstellations, setShowConstellations] = useState(true)
    const [showDSO, setShowDSO] = useState(true)
    const [viewBelow, setViewBelow] = useState(false)
    const animRef = useRef<number | null>(null)

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                p => { setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocStatus('ok') },
                () => { setLoc({ lat: 28.6139, lng: 77.209 }); setLocStatus('default') }
            )
        } else { setLoc({ lat: 28.6139, lng: 77.209 }); setLocStatus('default') }
    }, [])

    useEffect(() => {
        if (!isAnimating) { if (animRef.current) cancelAnimationFrame(animRef.current); return }
        let last = performance.now()
        const tick = (now: number) => {
            const dt = (now - last) / 1000; last = now
            setTimeOffset(prev => { const next = prev + dt * 0.5; return next > 12 ? -12 : next })
            animRef.current = requestAnimationFrame(tick)
        }
        animRef.current = requestAnimationFrame(tick)
        return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
    }, [isAnimating])

    const viewDate = useMemo(() => { const d = new Date(); d.setMinutes(d.getMinutes() + timeOffset * 60); return d }, [timeOffset])
    const positions = useMemo(() => { if (!loc) return {} as Record<string, SkyPos>; try { return computeAll(viewDate, loc.lat, loc.lng) } catch { return {} as Record<string, SkyPos> } }, [loc, viewDate])
    const riseSet = useMemo(() => loc ? computeRiseSet(new Date(), loc.lat, loc.lng) : {}, [loc])

    const allItems: SkyBody[] = useMemo(() => [...BODIES, ...CONSTELLATIONS.map(c => ({ ...c, type: 'constellation' })), ...DEEP_SKY], [])
    const domeItems = useMemo(() => {
        const items: SkyBody[] = []
        if (showPlanets) items.push(...BODIES)
        if (showConstellations) items.push(...CONSTELLATIONS.map(c => ({ ...c, type: 'constellation' })))
        if (showDSO) items.push(...DEEP_SKY)
        return items
    }, [showPlanets, showConstellations, showDSO])

    const selectedItem = selectedId ? allItems.find(i => i.id === selectedId) : null
    const selectedPos = selectedId ? positions[selectedId] : null
    const onSelect = useCallback((id: string) => setSelectedId(prev => prev === id ? null : id), [])

    const timeLabel = timeOffset === 0
        ? `Now · ${viewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        : `${timeOffset > 0 ? '+' : ''}${timeOffset.toFixed(1)}h · ${viewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`

    return (
        <div className="p-6 space-y-5 animate-in fade-in max-w-[1400px] mx-auto">
            {/* Header + Filters */}
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">🗺️ Interactive Sky Map</h1>
                    <p className="text-zinc-400 text-sm mt-1">Real-time planet & star positions calculated for your location</p>
                </div>
                <div className="flex gap-1.5 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1.5">
                    {[
                        { key: 'planets', active: showPlanets, toggle: () => setShowPlanets(!showPlanets), icon: '🪐', label: showPlanets ? 'Planets' : 'Off' },
                        { key: 'constellations', active: showConstellations, toggle: () => setShowConstellations(!showConstellations), icon: '⭐', label: showConstellations ? 'Stars' : 'Off' },
                        { key: 'dso', active: showDSO, toggle: () => setShowDSO(!showDSO), icon: '🔭', label: showDSO ? 'Deep Sky' : 'Off' },
                        { key: 'below', active: viewBelow, toggle: () => setViewBelow(!viewBelow), icon: '👁️', label: viewBelow ? 'Below' : 'Hidden' },
                    ].map(f => (
                        <button key={f.key} onClick={f.toggle}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${f.active ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'text-zinc-500 hover:text-white hover:bg-white/5 border border-transparent'}`}>
                            <span>{f.icon}</span> {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Grid: Dome + Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5" style={{ alignItems: 'start' }}>
                {/* Dome */}
                <div className="lg:col-span-3 space-y-4">
                    <div className="relative w-full aspect-square bg-black/40 rounded-2xl border border-white/[0.08] overflow-hidden"
                        onClick={() => setSelectedId(null)}>
                        {/* Grid circles */}
                        {[0, 30, 60].map(alt => {
                            const rPct = ((90 - alt) / 90) * 50
                            return <div key={alt} className="absolute rounded-full border border-white/[0.04] pointer-events-none" style={{ top: `${50 - rPct}%`, left: `${50 - rPct}%`, width: `${rPct * 2}%`, height: `${rPct * 2}%` }}>
                                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] text-white/10">{alt}°</span>
                            </div>
                        })}
                        {/* Horizon */}
                        <div className="absolute inset-0 rounded-full border-2 border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.1)]" />
                        {/* Crosshairs */}
                        <div className="absolute top-1/2 left-[2%] right-[2%] h-px bg-white/5 pointer-events-none" />
                        <div className="absolute left-1/2 top-[2%] bottom-[2%] w-px bg-white/5 pointer-events-none" />
                        {/* Compass */}
                        {[{ l: 'N', t: '2%', left: '50%', tx: '-50%', ty: '0', c: 'text-purple-400' }, { l: 'S', t: '96%', left: '50%', tx: '-50%', ty: '-100%', c: 'text-white/30' }, { l: 'E', t: '49%', left: '97%', tx: '-100%', ty: '-50%', c: 'text-white/30' }, { l: 'W', t: '49%', left: '3%', tx: '0', ty: '-50%', c: 'text-white/30' }].map((c, i) => (
                            <span key={i} className={`absolute font-bold text-sm pointer-events-none ${c.c}`} style={{ top: c.t, left: c.left, transform: `translate(${c.tx}, ${c.ty})` }}>{c.l}</span>
                        ))}

                        {/* Objects */}
                        {domeItems.map(item => {
                            const id = item.id
                            const p = positions[id]
                            if (!p) return null
                            const isBelow = p.alt < 0
                            if (isBelow && !viewBelow) return null
                            if (p.alt < -50) return null

                            const rNorm = isBelow ? 1.0 + (Math.abs(p.alt) / 90) * 0.4 : (90 - p.alt) / 90
                            const azRad = p.az * Math.PI / 180
                            const left = 50 + rNorm * Math.sin(azRad) * 45
                            const top = 50 - rNorm * Math.cos(azRad) * 45
                            if (isNaN(left) || isNaN(top)) return null

                            const isSel = selectedId === id
                            const isConst = item.type === 'constellation'
                            const isDSOItem = item.type === 'dso'
                            const sz = (isConst || isDSOItem) ? (item.size || 24) : (item.size || 16)

                            return (
                                <div key={id} onClick={e => { e.stopPropagation(); onSelect(id) }}
                                    className="absolute flex flex-col items-center cursor-pointer transition-all duration-300"
                                    style={{
                                        top: `${top}%`, left: `${left}%`, transform: 'translate(-50%,-50%)',
                                        zIndex: isSel ? 20 : isBelow ? 5 : 10,
                                        opacity: isBelow ? 0.3 : isSel ? 1 : 0.85,
                                        filter: isBelow ? 'grayscale(0.6)' : 'none',
                                    }}>
                                    {!isConst && !isDSOItem && (
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] rounded-full pointer-events-none transition-all"
                                            style={{ width: isSel ? sz * 1.2 : sz * 0.6, height: isSel ? sz * 1.2 : sz * 0.6, background: `radial-gradient(circle, ${item.color || '#fff'}40 0%, transparent 70%)` }} />
                                    )}
                                    <div className="relative transition-all" style={{
                                        fontSize: (isConst || isDSOItem) ? '1rem' : `${Math.max(0.9, sz / 14)}rem`,
                                        filter: isSel ? `drop-shadow(0 0 8px ${item.glow || '#a78bfa'})` : 'none',
                                        transform: isSel ? 'scale(1.3)' : 'scale(1)',
                                    }}>
                                        {item.emoji}
                                    </div>
                                    <div className="text-[10px] font-semibold mt-0.5 whitespace-nowrap pointer-events-none" style={{
                                        color: isSel ? '#fff' : isBelow ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.6)',
                                        textShadow: '0 1px 3px rgba(0,0,0,0.95)',
                                    }}>
                                        {item.label || item.name}
                                    </div>
                                    {isSel && <div className="text-[9px] text-purple-400 pointer-events-none whitespace-nowrap">Alt {p.alt.toFixed(0)}° · Az {p.az.toFixed(0)}°</div>}
                                </div>
                            )
                        })}

                        {/* Location badge */}
                        {loc && <div className="absolute top-3 right-3 bg-black/50 px-2 py-1 rounded text-[11px] text-white/40">{loc.lat.toFixed(1)}°, {loc.lng.toFixed(1)}°</div>}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                            <Compass className="w-4 h-4 text-purple-400" />
                            <span className="font-bold text-sm text-white">Your Sky</span>
                        </div>
                    </div>

                    {/* Time Controls */}
                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-3 flex items-center gap-3">
                        <button onClick={() => setIsAnimating(!isAnimating)}
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-black font-bold transition-all cursor-pointer ${isAnimating ? 'bg-red-400' : 'bg-purple-400'}`}>
                            {isAnimating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <div className="flex-1">
                            <input type="range" min={-12} max={12} step={0.25} value={timeOffset}
                                onChange={e => { setTimeOffset(parseFloat(e.target.value)); setIsAnimating(false) }}
                                className="w-full h-1 accent-purple-500 rounded-full" />
                            <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
                                <span>-12h</span>
                                <span className="text-purple-400 font-semibold">{timeLabel}</span>
                                <span>+12h</span>
                            </div>
                        </div>
                        <button onClick={() => { setTimeOffset(0); setIsAnimating(false) }}
                            className="h-8 px-3 rounded-lg bg-white/5 border border-white/10 text-zinc-400 text-xs font-semibold hover:text-white transition cursor-pointer">
                            <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="lg:col-span-2 space-y-4 min-w-0">
                    {/* Reading View */}
                    {selectedId && selectedItem && selectedPos ? (
                        <ObjectReadingView item={selectedItem} pos={selectedPos} riseSet={riseSet} onClose={() => setSelectedId(null)} />
                    ) : (
                        <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 text-center">
                            <Star className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
                            <div className="text-sm font-semibold text-white">Select an object</div>
                            <p className="text-xs text-zinc-500 mt-2">Click any item on the dome to view detailed astronomical data and location guides.</p>
                        </div>
                    )}

                    {/* Moon Phase */}
                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white mb-3"><MoonIcon className="w-4 h-4 text-purple-400" /> Moon Phase</div>
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">{getMoonPhase(((positions as Record<string, SkyPos> & { _moonFrac?: number })._moonFrac) || 0).split(' ')[0]}</span>
                            <div>
                                <div className="font-bold text-white text-base mb-0.5">{getMoonPhase(((positions as Record<string, SkyPos> & { _moonFrac?: number })._moonFrac) || 0).split(' ').slice(1).join(' ')}</div>
                                <div className="text-xs text-zinc-400">Illumination: {(((positions as Record<string, SkyPos> & { _moonFrac?: number })._moonFrac || 0) < 0.5 ? ((positions as Record<string, SkyPos> & { _moonFrac?: number })._moonFrac || 0) * 2 * 100 : (1 - ((positions as Record<string, SkyPos> & { _moonFrac?: number })._moonFrac || 0)) * 2 * 100).toFixed(0)}%</div>
                            </div>
                        </div>
                    </div>

                    {/* Objects List */}
                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden">
                        <div className="p-3 border-b border-white/5 flex items-center justify-between">
                            <div className="text-sm font-semibold text-white flex items-center gap-2"><Star className="w-4 h-4 text-purple-400" /> Sky Objects</div>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400">
                                {[showPlanets && '🪐', showConstellations && '⭐', showDSO && '🔭'].filter(Boolean).join(' ') || 'None'}
                            </span>
                        </div>
                        <div className="max-h-[400px] overflow-y-auto">
                            {/* Planets Rise/Set */}
                            {showPlanets && (
                                <>
                                    {(showConstellations || showDSO) && (
                                        <div className="px-4 py-1.5 bg-yellow-500/5 border-b border-yellow-500/10 flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider">☀️ Rise & Set Times</span>
                                            <span className="text-[10px] text-zinc-600 ml-auto">Next 24h</span>
                                        </div>
                                    )}
                                    {['Sun', 'Moon', 'Venus', 'Mars', 'Jupiter', 'Saturn'].map(name => {
                                        const body = BODIES.find(b => b.id === name)
                                        const times = riseSet[name]
                                        const isAbove = (positions[name] as SkyPos)?.alt > 0
                                        return (
                                            <div key={name} onClick={() => onSelect(name)}
                                                className={`flex items-center px-4 py-2 cursor-pointer border-b border-white/[0.03] transition-colors ${selectedId === name ? 'bg-purple-500/10' : 'hover:bg-white/[0.03]'}`}>
                                                <span className="text-base w-6 mr-2">{body?.emoji}</span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-semibold text-white">{name}</div>
                                                    <div className="text-[10px] text-zinc-500 flex gap-2">
                                                        {times?.rise && <span>🌅 {new Date(times.rise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                                        {times?.set && <span>🌇 {new Date(times.set).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                                                    </div>
                                                </div>
                                                <div className={`w-1.5 h-1.5 rounded-full ${isAbove ? 'bg-purple-400 shadow-[0_0_5px_rgba(168,85,247,0.6)]' : 'bg-zinc-700'}`} />
                                            </div>
                                        )
                                    })}
                                </>
                            )}

                            {/* Constellations */}
                            {showConstellations && (
                                <>
                                    {(showPlanets || showDSO) && (
                                        <div className="px-4 py-1.5 bg-sky-500/5 border-b border-sky-500/10 border-t border-t-white/5 flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">⭐ Constellations</span>
                                            <span className="text-[10px] text-zinc-600 ml-auto">{CONSTELLATIONS.length} patterns</span>
                                        </div>
                                    )}
                                    {CONSTELLATIONS.map(c => {
                                        const p = positions[c.id] as SkyPos
                                        const isAbove = p?.alt > 0
                                        return (
                                            <div key={c.id} onClick={() => onSelect(c.id)}
                                                className={`flex items-center px-4 py-2 cursor-pointer border-b border-white/[0.03] transition-colors ${selectedId === c.id ? 'bg-purple-500/10' : 'hover:bg-white/[0.03]'}`}>
                                                <span className="text-base w-6 mr-2">{c.emoji}</span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-semibold text-white">{c.name}</div>
                                                    <div className="text-[10px] text-zinc-500 flex gap-2">
                                                        <span>🌌 {c.season}</span><span>⭐ {c.stars} stars</span>
                                                        {p && <span className={isAbove ? 'text-purple-400' : ''}>Alt {p.alt.toFixed(0)}°</span>}
                                                    </div>
                                                </div>
                                                <div className={`w-1.5 h-1.5 rounded-full ${isAbove ? 'bg-purple-400 shadow-[0_0_5px_rgba(168,85,247,0.6)]' : 'bg-zinc-700'}`} />
                                            </div>
                                        )
                                    })}
                                </>
                            )}

                            {/* Deep Sky */}
                            {showDSO && (
                                <>
                                    {(showPlanets || showConstellations) && (
                                        <div className="px-4 py-1.5 bg-white/[0.03] border-b border-white/5 border-t border-t-white/5 flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">🔭 Deep Sky Objects</span>
                                            <span className="text-[10px] text-zinc-600 ml-auto">{DEEP_SKY.length} objects</span>
                                        </div>
                                    )}
                                    {DEEP_SKY.map(d => {
                                        const p = positions[d.id] as SkyPos
                                        const isAbove = p?.alt > 0
                                        return (
                                            <div key={d.id} onClick={() => onSelect(d.id)}
                                                className={`flex items-center px-4 py-2 cursor-pointer border-b border-white/[0.03] transition-colors ${selectedId === d.id ? 'bg-purple-500/10' : 'hover:bg-white/[0.03]'}`}>
                                                <span className="text-base w-6 mr-2">{d.emoji}</span>
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-xs font-semibold text-white">{d.name} <span className="text-purple-400 text-[10px]">{d.label}</span></div>
                                                    <div className="text-[10px] text-zinc-500 truncate">{d.desc.slice(0, 55)}…</div>
                                                </div>
                                                <div className={`w-1.5 h-1.5 rounded-full ${isAbove ? 'bg-purple-400 shadow-[0_0_5px_rgba(168,85,247,0.6)]' : 'bg-zinc-700'}`} />
                                            </div>
                                        )
                                    })}
                                </>
                            )}

                            {!showPlanets && !showConstellations && !showDSO && (
                                <div className="p-6 text-center text-zinc-500 text-sm">Toggle a filter above to see sky objects here.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
