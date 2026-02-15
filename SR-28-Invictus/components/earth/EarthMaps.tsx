'use client'

import { useEffect, useState, useMemo } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

/* ── Temperature Map ── */
export function TemperatureMap() {
    const [userPos, setUserPos] = useState<{ lat: number; lon: number } | null>(null)
    const [anomaly, setAnomaly] = useState<number | null>(null)
    const [source, setSource] = useState<'REAL' | 'DEMO'>('DEMO')

    useEffect(() => {
        // Try geolocation, fallback to Mumbai
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                pos => { setUserPos({ lat: pos.coords.latitude, lon: pos.coords.longitude }); setSource('REAL') },
                () => { setUserPos({ lat: 19.076, lon: 72.877 }); setSource('DEMO') }
            )
        } else {
            setUserPos({ lat: 19.076, lon: 72.877 }); setSource('DEMO')
        }
    }, [])

    useEffect(() => {
        if (!userPos) return
        // Get current temperature and compare with average for anomaly
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${userPos.lat}&longitude=${userPos.lon}&current=temperature_2m&timezone=auto`)
            .then(r => r.json())
            .then(d => {
                const temp = d?.current?.temperature_2m || 0
                setAnomaly(+(temp - 25).toFixed(1)) // Approx anomaly from 25°C baseline
            })
            .catch(() => setAnomaly(1.2))
    }, [userPos])

    const getColor = (a: number) => a > 2 ? '#7f1d1d' : a > 1.5 ? '#b91c1c' : a > 1 ? '#ef4444' : '#fbbf24'

    if (!userPos) return <div className="h-full w-full flex items-center justify-center bg-zinc-900 text-zinc-500 text-sm">Loading map...</div>

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 relative">
            <div className="absolute top-3 right-3 z-[400] bg-zinc-900/80 backdrop-blur border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${source === 'REAL' ? 'bg-emerald-500 animate-pulse' : 'bg-yellow-500'}`} />
                <span className="text-[11px] font-medium text-white">{source === 'REAL' ? 'LIVE DATA' : 'DEMO MODE'}</span>
            </div>
            <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {anomaly !== null && (
                    <CircleMarker center={[userPos.lat, userPos.lon]}
                        pathOptions={{ color: getColor(anomaly), fillColor: getColor(anomaly), fillOpacity: 0.6, weight: 1 }}
                        radius={10 + Math.abs(anomaly) * 5}>
                        <Popup><div className="text-sm font-bold">{source === 'REAL' ? 'Your Location' : 'Mumbai'}</div>
                            <div className="text-xs">Anomaly: {anomaly > 0 ? '+' : ''}{anomaly}°C</div></Popup>
                    </CircleMarker>
                )}
            </MapContainer>
        </div>
    )
}

/* ── Storm Map ── */
export function StormMap() {
    interface StormData { id: string; name: string; category: number; windSpeed: number; path: [number, number][]; projectedPath: [number, number][] }
    const [storms, setStorms] = useState<StormData[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // Try EONET for storms
        fetch('https://eonet.gsfc.nasa.gov/api/v3/events?category=severeStorms&limit=5&status=open')
            .then(r => r.json())
            .then(d => {
                if (d.events && d.events.length > 0) {
                    setStorms(d.events.map((e: { id: string; title: string; geometry: { coordinates: number[] }[] }) => ({
                        id: e.id, name: e.title, category: 1, windSpeed: 100, // EONET doesn't provide wind/cat, estimated
                        path: e.geometry.map((g: { coordinates: number[] }) => [g.coordinates[1], g.coordinates[0]] as [number, number]),
                        projectedPath: [] as [number, number][]
                    })))
                } else {
                    setStorms([])
                }
            })
            .catch(e => console.error("Storm API Error", e))
            .finally(() => setLoading(false))
    }, [])

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 relative">
            <div className="absolute top-3 right-3 z-[400] bg-zinc-900/80 backdrop-blur border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${storms.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-zinc-500'}`} />
                <span className="text-[11px] font-medium text-white">LIVE DATA (NASA EONET)</span>
            </div>
            {loading && <div className="absolute inset-0 z-[500] flex items-center justify-center bg-black/50 text-white text-xs">Loading...</div>}
            {!loading && storms.length === 0 && <div className="absolute inset-0 z-[500] flex items-center justify-center text-white/50 text-sm pointer-events-none">No active severe storms detected globally.</div>}

            <MapContainer center={[20, -60]} zoom={2} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {storms.map(s => (
                    <div key={s.id}>
                        {s.path.length > 1 && <Polyline positions={s.path} pathOptions={{ color: '#fbbf24', weight: 3, opacity: 0.7, dashArray: '5, 5' }} />}
                        {s.path.length > 0 && (
                            <CircleMarker center={s.path[s.path.length - 1]}
                                pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 1 }} radius={8}>
                                <Popup><div className="font-bold">{s.name}</div>
                                    <div className="text-xs">Active Event</div></Popup>
                            </CircleMarker>
                        )}
                    </div>
                ))}
            </MapContainer>
        </div>
    )
}

/* ── Wildfire Map ── */
export function WildfireMap() {
    interface Fire { id: string; lat: number; lng: number; title: string }
    const [fires, setFires] = useState<Fire[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetch('https://eonet.gsfc.nasa.gov/api/v3/events?category=wildfires&limit=50&status=open')
            .then(r => r.json())
            .then(d => {
                if (d.events && d.events.length > 0) {
                    setFires(d.events.map((e: { id: string; title: string; geometry: { coordinates: number[] }[] }) => ({
                        id: e.id, lat: e.geometry[0]?.coordinates[1] || 0,
                        lng: e.geometry[0]?.coordinates[0] || 0,
                        title: e.title
                    })))
                }
            })
            .catch(e => console.error("Fire API Error", e))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return <div className="h-full w-full flex items-center justify-center bg-zinc-900 text-zinc-500 text-sm">Loading Fire Data...</div>

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 relative">
            <div className="absolute top-3 right-3 z-[400] bg-zinc-900/80 backdrop-blur border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${fires.length > 0 ? 'bg-orange-500 animate-pulse' : 'bg-zinc-500'}`} />
                <span className="text-[11px] font-medium text-white">LIVE DATA (NASA EONET)</span>
            </div>
            <MapContainer center={[0, 0]} zoom={2} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {fires.map(f => (
                    <CircleMarker key={f.id} center={[f.lat, f.lng]}
                        pathOptions={{ color: '#d97706', fillColor: '#ef4444', fillOpacity: 0.8, weight: 1 }}
                        radius={3}>
                        <Popup>
                            <div className="font-bold text-xs">{f.title}</div>
                            <div className="text-[10px] text-zinc-500">Lat: {f.lat.toFixed(2)}, Lng: {f.lng.toFixed(2)}</div>
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    )
}

/* ── Rainfall Map ── */
export function RainfallMap() {
    interface RainSpot { lat: number; lng: number; intensity: number; label: string }
    const [spots, setSpots] = useState<RainSpot[]>([])

    useEffect(() => {
        // Fetch rainfall data for major locations
        const locs = [
            { lat: 28.6, lng: 77.2, label: 'Delhi' },
            { lat: 19.1, lng: 72.9, label: 'Mumbai' },
            { lat: 12.9, lng: 77.6, label: 'Bengaluru' },
            { lat: 22.5, lng: 88.3, label: 'Kolkata' },
            { lat: 51.5, lng: -0.1, label: 'London' },
            { lat: 40.7, lng: -74.0, label: 'New York' },
            { lat: 35.7, lng: 139.7, label: 'Tokyo' },
            { lat: 1.3, lng: 103.8, label: 'Singapore' },
            { lat: -33.9, lng: 151.2, label: 'Sydney' },
            { lat: -23.5, lng: -46.6, label: 'São Paulo' },
        ]
        Promise.all(locs.map(l =>
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${l.lat}&longitude=${l.lng}&current=precipitation&timezone=auto`)
                .then(r => r.json())
                .then(d => ({ ...l, intensity: d?.current?.precipitation || 0 }))
                .catch(() => ({ ...l, intensity: 0 }))
        )).then(setSpots)
    }, [])

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 relative">
            <div className="absolute top-3 right-3 z-[400] bg-zinc-900/80 backdrop-blur border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-[11px] font-medium text-white">LIVE PRECIPITATION</span>
            </div>
            <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {spots.map((s, i) => (
                    <CircleMarker key={i} center={[s.lat, s.lng]}
                        pathOptions={{ color: '#3b82f6', fillColor: s.intensity > 0 ? '#3b82f6' : 'transparent', fillOpacity: 0.6, weight: s.intensity > 0 ? 1 : 0 }}
                        radius={s.intensity > 0 ? 4 + s.intensity * 2 : 0}>
                        {s.intensity > 0 && (
                            <Popup><div className="font-bold">{s.label}</div>
                                <div className="text-xs">Rain: {s.intensity.toFixed(1)} mm</div></Popup>
                        )}
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    )
}

/* ── Soil Moisture Map (replacing static NDVI) ── */
export function NDVIMap() {
    interface MoisturePoint { lat: number; lng: number; moisture: number; label: string }
    const [points, setPoints] = useState<MoisturePoint[]>([])

    useEffect(() => {
        const regions = [
            { lat: 28.6, lng: 77.2, label: 'Northern India' },
            { lat: 22.0, lng: 79.0, label: 'Central India' },
            { lat: 0, lng: 25, label: 'Congo Basin' },
            { lat: -3, lng: -60, label: 'Amazon Rainforest' },
            { lat: 50, lng: 10, label: 'Central Europe' },
            { lat: 35, lng: -100, label: 'US Great Plains' },
            { lat: -25, lng: 135, label: 'Australian Outback' },
            { lat: 55, lng: 73, label: 'West Siberia' },
            { lat: 10, lng: 106, label: 'Mekong Delta' },
        ]

        Promise.all(regions.map(r =>
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lng}&current=soil_moisture_0_to_1cm&timezone=auto`)
                .then(res => res.json())
                .then(data => ({
                    ...r,
                    moisture: data.current?.soil_moisture_0_to_1cm || 0
                }))
                .catch(() => ({ ...r, moisture: 0 }))
        )).then(setPoints)
    }, [])

    const getColor = (m: number) => m > 0.4 ? '#15803d' : m > 0.3 ? '#22c55e' : m > 0.15 ? '#eab308' : '#ef4444'

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-white/10 relative">
            <div className="absolute top-3 right-3 z-[400] bg-zinc-900/80 backdrop-blur border border-white/10 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[11px] font-medium text-white">LIVE SOIL MOISTURE</span>
            </div>
            <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {points.map((p, i) => (
                    <CircleMarker key={i} center={[p.lat, p.lng]}
                        pathOptions={{ color: getColor(p.moisture), fillColor: getColor(p.moisture), fillOpacity: 0.6, weight: 1 }}
                        radius={12}>
                        <Popup><div className="font-bold">{p.label}</div>
                            <div className="text-xs">Soil Moisture: {p.moisture.toFixed(2)} m³/m³</div>
                        </Popup>
                    </CircleMarker>
                ))}
            </MapContainer>
        </div>
    )
}
