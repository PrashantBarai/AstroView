'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'

/* Dynamic imports to prevent SSR issues with Leaflet */
const TemperatureMap = dynamic(() => import('@/components/earth/EarthMaps').then(m => m.TemperatureMap), { ssr: false, loading: () => <MapSkeleton /> })
const StormMap = dynamic(() => import('@/components/earth/EarthMaps').then(m => m.StormMap), { ssr: false, loading: () => <MapSkeleton /> })
const WildfireMap = dynamic(() => import('@/components/earth/EarthMaps').then(m => m.WildfireMap), { ssr: false, loading: () => <MapSkeleton /> })
const RainfallMap = dynamic(() => import('@/components/earth/EarthMaps').then(m => m.RainfallMap), { ssr: false, loading: () => <MapSkeleton /> })
const NDVIMap = dynamic(() => import('@/components/earth/EarthMaps').then(m => m.NDVIMap), { ssr: false, loading: () => <MapSkeleton /> })

function MapSkeleton() {
    return <div className="h-full w-full flex items-center justify-center bg-zinc-900/50 border border-white/10 rounded-xl text-zinc-500 text-sm animate-pulse">Loading Map...</div>
}

const SECTIONS = [
    { id: 'climate', label: '🌡️ Climate', color: 'text-blue-400' },
    { id: 'agriculture', label: '🌾 Agriculture', color: 'text-green-400' },
    { id: 'disaster', label: '🔥 Disaster', color: 'text-orange-400' },
]

export default function EarthInsightsPage() {
    const [section, setSection] = useState('climate')
    const [climateTab, setClimateTab] = useState('temp')
    const [agriTab, setAgriTab] = useState('rainfall')

    return (
        <div className="p-6 h-[calc(100vh-32px)] flex flex-col animate-in fade-in max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between flex-shrink-0 mb-5">
                <div>
                    <h1 className="text-3xl font-bold text-white">🌍 Earth Insights</h1>
                    <p className="text-zinc-400 text-sm mt-1">Live satellite data • Climate • Agriculture • Disasters</p>
                </div>
                {/* Section Tabs */}
                <div className="flex bg-white/[0.03] border border-white/[0.08] p-1 rounded-xl">
                    {SECTIONS.map(s => (
                        <button key={s.id} onClick={() => setSection(s.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${section === s.id
                                ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-500 hover:text-white'}`}>
                            {s.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ═══════════════ CLIMATE ═══════════════ */}
            {section === 'climate' && (
                <div className="flex-1 flex flex-col min-h-0 gap-5">
                    {/* Sub-tabs */}
                    <div className="flex gap-1.5 flex-shrink-0">
                        {[{ id: 'temp', label: 'Global Temperature' }, { id: 'storm', label: 'Storm Tracking' }].map(t => (
                            <button key={t.id} onClick={() => setClimateTab(t.id)}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${climateTab === t.id
                                    ? 'bg-white/10 text-white border-white/15' : 'text-zinc-500 border-transparent hover:text-white hover:bg-white/5'}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-0">
                        {/* Map Area */}
                        <div className="lg:col-span-2 flex flex-col gap-5 overflow-hidden">
                            {climateTab === 'temp' && (
                                <>
                                    <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 flex-1 min-h-[300px] flex flex-col">
                                        <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Critical Heat Anomalies</h3>
                                        <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
                                            <TemperatureMap />
                                        </div>
                                    </div>
                                </>
                            )}
                            {climateTab === 'storm' && (
                                <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 h-full flex flex-col">
                                    <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Active Hurricane/Typhoon Tracker</h3>
                                    <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
                                        <StormMap />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Analysis */}
                        <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-5 overflow-y-auto">
                            <h3 className="text-lg font-semibold mb-4 text-blue-400">Analysis & Impact</h3>
                            {climateTab === 'temp' ? (
                                <div className="space-y-5 text-sm text-zinc-300">
                                    <section>
                                        <h4 className="font-bold text-white mb-2">What is a Temperature Anomaly?</h4>
                                        <p>A temperature anomaly is the departure from a reference value or long-term average. A positive anomaly indicates warmer-than-normal observed temperatures.</p>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Why +1.2°C Matters</h4>
                                        <p>Global temperatures have risen by approximately 1.2°C since the pre-industrial era. This seemingly small shift destabilizes global weather patterns, accelerates ice melt, and intensifies extreme weather events.</p>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Data Source</h4>
                                        <p className="text-zinc-500">Temperature data from Open-Meteo API. Map shows current conditions at your location (or Mumbai as fallback).</p>
                                    </section>
                                </div>
                            ) : (
                                <div className="space-y-5 text-sm text-zinc-300">
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Projected Path Accuracy</h4>
                                        <p>Storm tracks show the probable path of the storm center. Red lines indicate future projections based on current atmospheric models.</p>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Category Scale (Saffir-Simpson)</h4>
                                        <ul className="list-disc pl-4 space-y-1">
                                            <li><span className="text-yellow-400">Cat 1-2:</span> Dangerous winds (119-177 km/h)</li>
                                            <li><span className="text-orange-500">Cat 3-4:</span> Major damage (178-251 km/h)</li>
                                            <li><span className="text-red-500">Cat 5:</span> Catastrophic (&gt;252 km/h)</li>
                                        </ul>
                                    </section>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════ AGRICULTURE ═══════════════ */}
            {section === 'agriculture' && (
                <div className="flex-1 flex flex-col min-h-0 gap-5">
                    <div className="flex gap-1.5 flex-shrink-0">
                        {[{ id: 'rainfall', label: 'Rainfall Data' }, { id: 'health', label: 'Crop Health (Soil Moisture)' }].map(t => (
                            <button key={t.id} onClick={() => setAgriTab(t.id)}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${agriTab === t.id
                                    ? 'bg-white/10 text-white border-white/15' : 'text-zinc-500 border-transparent hover:text-white hover:bg-white/5'}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-0">
                        <div className="lg:col-span-2 flex flex-col gap-5 overflow-hidden">
                            {agriTab === 'rainfall' && (
                                <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 h-full flex flex-col">
                                    <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Regional Precipitation Intensity</h3>
                                    <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
                                        <RainfallMap />
                                    </div>
                                </div>
                            )}
                            {agriTab === 'health' && (
                                <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 h-full flex flex-col">
                                    <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Global Soil Moisture Index</h3>
                                    <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
                                        <NDVIMap />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-5 overflow-y-auto">
                            <h3 className="text-lg font-semibold mb-4 text-green-400">Agricultural Insight</h3>
                            {agriTab === 'rainfall' ? (
                                <div className="space-y-5 text-sm text-zinc-300">
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Satellite Rainfall Estimation</h4>
                                        <p>Using GPM (Global Precipitation Measurement) data, we track rainfall intensity across key agricultural regions. Blue zones indicate active precipitation.</p>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Crop Impact</h4>
                                        <p>Consistent rainfall is critical for early-stage crop development. Excessive rain may indicate flood risk, while prolonged absence suggests drought onset.</p>
                                    </section>
                                </div>
                            ) : (
                                <div className="space-y-5 text-sm text-zinc-300">
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Volumetric Soil Moisture</h4>
                                        <p>Measures the water content in the top 0-1cm of soil. This is a key indicator for crop irrigation needs and drought monitoring.</p>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Formula</h4>
                                        <code className="block bg-zinc-950 p-2 rounded text-xs font-mono text-green-300">m³/m³ (Volume Fraction)</code>
                                    </section>
                                    <section>
                                        <h4 className="font-bold text-white mb-2">Legend</h4>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-700" /><span className="text-xs">High Moisture (&gt;0.4)</span></div>
                                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-yellow-400" /><span className="text-xs">Moderate (0.2 - 0.4)</span></div>
                                            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-red-500" /><span className="text-xs">Dry / Stress (&lt;0.2)</span></div>
                                        </div>
                                    </section>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════ DISASTER ═══════════════ */}
            {section === 'disaster' && (
                <div className="flex-1 flex flex-col min-h-0 gap-5">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-0">
                        <div className="lg:col-span-2 bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-4 min-h-[500px] flex flex-col">
                            <h3 className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Global Wildfire Tracker (NASA EONET)</h3>
                            <div className="flex-1 min-h-0 rounded-lg overflow-hidden">
                                <WildfireMap />
                            </div>
                        </div>

                        <div className="bg-zinc-900/50 border border-white/[0.08] rounded-2xl p-5 overflow-y-auto">
                            <h3 className="text-lg font-semibold mb-4 text-orange-400">Impact Assessment</h3>
                            <div className="space-y-5 text-sm text-zinc-300">
                                <section>
                                    <h4 className="font-bold text-white mb-2">Real-Time Heat Alerts</h4>
                                    <p>Data is sourced from MODIS and VIIRS satellites which detect thermal anomalies. Clusters of red points indicate probable active fires.</p>
                                </section>
                                <section>
                                    <h4 className="font-bold text-white mb-2">Why It Matters</h4>
                                    <p>Wildfires release massive amounts of CO2 and destroy biodiversity. Early detection allows for faster response and evacuation.</p>
                                </section>
                                <div className="pt-4 border-t border-white/10">
                                    <div className="flex items-center gap-2 mb-2"><span className="w-3 h-3 rounded-full bg-red-500" /><span className="text-xs">High Confidence Fire</span></div>
                                    <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-400" /><span className="text-xs">Nominal Confidence Fire</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
