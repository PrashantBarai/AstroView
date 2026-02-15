'use client'

import { useState, useEffect, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Satellite, Moon, Star, MapPin, Radio, Activity } from 'lucide-react'
import { useSatelliteGroup } from '@/hooks/useSatelliteGroup'
import { SATELLITE_GROUPS, getGroupColor } from '@/data/satellites'
import meteorShowers from '@/data/meteorShowers.json'
import eclipses from '@/data/eclipses.json'

// Leaflet must be dynamically imported (no SSR)
const SatelliteMap = dynamic(() => import('@/components/satellite/SatelliteMap'), { ssr: false })
// Earth3D must be dynamically imported (no SSR)
const Earth3D = dynamic(() => import('@/components/satellite/Earth3D'), { ssr: false })

export default function SkyEventsPage() {
    const { positions, getPath } = useSatelliteGroup(SATELLITE_GROUPS)
    const [selectedSatId, setSelectedSatId] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<'tracker' | 'lunar' | 'meteors'>('tracker')
    const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d')

    const selectedSat = selectedSatId ? positions.find(p => p.id === selectedSatId) : null
    const selectedStatic = selectedSatId ? SATELLITE_GROUPS.find(s => s.id === selectedSatId) : null
    const path = useMemo(() => selectedSatId ? getPath(selectedSatId) : [], [selectedSatId, positions])

    const sortedShowers = [...meteorShowers].sort((a, b) =>
        new Date(a.peakDate).getTime() - new Date(b.peakDate).getTime()
    )

    const tabs = [
        { id: 'tracker' as const, label: 'Satellite Tracker', icon: Satellite },
        { id: 'lunar' as const, label: 'Lunar & Eclipses', icon: Moon },
        { id: 'meteors' as const, label: 'Meteor Showers', icon: Star },
    ]

    return (
        <div className="min-h-screen bg-background p-6 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
                        <Satellite className="h-8 w-8 text-primary" />
                        Sky Events
                    </h1>
                    <p className="text-muted-foreground">
                        Real-time satellite tracking, lunar phases, eclipses, and meteor showers
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 border-b border-border pb-3">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-muted'
                                }`}
                        >
                            <tab.icon className="h-4 w-4" />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Satellite Tracker Tab */}
                {activeTab === 'tracker' && (
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2 space-y-4">
                            {/* View Toggle */}
                            <div className="flex justify-end">
                                <div className="bg-muted p-1 rounded-lg flex text-xs font-medium">
                                    <button
                                        onClick={() => setViewMode('2d')}
                                        className={`px-3 py-1.5 rounded-md transition-all ${viewMode === '2d' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                    >
                                        2D Map
                                    </button>
                                    <button
                                        onClick={() => setViewMode('3d')}
                                        className={`px-3 py-1.5 rounded-md transition-all ${viewMode === '3d' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                    >
                                        3D Globe
                                    </button>
                                </div>
                            </div>

                            <Card className="border-border bg-card overflow-hidden relative" style={{ height: '500px' }}>
                                {viewMode === '2d' ? (
                                    <SatelliteMap
                                        positions={positions}
                                        selectedSatId={selectedSatId}
                                        onSatelliteClick={setSelectedSatId}
                                        path={path}
                                    />
                                ) : (
                                    <Earth3D
                                        positions={positions}
                                        selectedSatId={selectedSatId}
                                        onSatelliteClick={(sat) => setSelectedSatId(sat.id)}
                                    />
                                )}
                            </Card>
                        </div>
                        <div className="space-y-4">
                            {/* Satellite Info */}
                            {selectedSat && selectedStatic ? (
                                <Card className="p-5 border-border bg-card">
                                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                                        <Radio className="h-5 w-5" style={{ color: getGroupColor(selectedSat.group) }} />
                                        {selectedStatic.name}
                                    </h3>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-muted-foreground">Group</span><span className="text-foreground">{selectedSat.group}</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Latitude</span><span className="text-foreground">{selectedSat.lat.toFixed(4)}°</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Longitude</span><span className="text-foreground">{selectedSat.lng.toFixed(4)}°</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Altitude</span><span className="text-foreground">{selectedSat.alt.toFixed(1)} km</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Velocity</span><span className="text-foreground">{selectedSat.velocity.toFixed(2)} km/s</span></div>
                                    </div>
                                </Card>
                            ) : (
                                <Card className="p-5 border-border bg-card">
                                    <p className="text-sm text-muted-foreground">
                                        Click a satellite on the map to see details.
                                    </p>
                                    <p className="text-xs text-muted-foreground/60 mt-2">
                                        Tracking <strong className="text-foreground">{positions.length}</strong> active satellites.
                                    </p>
                                </Card>
                            )}

                            {/* Satellite List */}
                            <Card className="p-4 border-border bg-card max-h-80 overflow-y-auto">
                                <h4 className="text-sm font-semibold text-muted-foreground mb-3">All Satellites</h4>
                                <div className="space-y-1">
                                    {SATELLITE_GROUPS.map(sat => {
                                        const pos = positions.find(p => p.id === sat.id)
                                        return (
                                            <button
                                                key={sat.id}
                                                onClick={() => setSelectedSatId(sat.id)}
                                                className={`w-full text-left flex items-center gap-2 px-3 py-2 rounded-md text-xs transition-colors ${selectedSatId === sat.id ? 'bg-primary/20 text-foreground' : 'text-muted-foreground hover:bg-muted'
                                                    }`}
                                            >
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getGroupColor(sat.group) }} />
                                                <span className="flex-1 truncate">{sat.name}</span>
                                                {pos && <span className="text-[10px] opacity-60">{pos.alt.toFixed(0)} km</span>}
                                            </button>
                                        )
                                    })}
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                {/* Lunar & Eclipses Tab */}
                {activeTab === 'lunar' && (
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="p-6 border-border bg-card">
                            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                                <Moon className="h-5 w-5 text-amber-400" />
                                Upcoming Eclipses
                            </h3>
                            <div className="space-y-3">
                                {eclipses.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((eclipse, i) => {
                                    const daysLeft = Math.ceil((new Date(eclipse.date).getTime() - Date.now()) / 86400000)
                                    return (
                                        <div key={i} className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
                                            <div>
                                                <p className="text-sm font-medium text-foreground">{eclipse.type}</p>
                                                <p className="text-xs text-muted-foreground">{eclipse.date}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-muted-foreground">{eclipse.visibilityRegion}</p>
                                                {daysLeft > 0 && (
                                                    <Badge variant="outline" className="text-[10px] mt-1 border-primary/30 text-primary">
                                                        {daysLeft} days
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </Card>

                        <Card className="p-6 border-border bg-card">
                            <h3 className="text-lg font-semibold text-foreground mb-4">Moon Phase Info</h3>
                            <p className="text-sm text-muted-foreground">
                                Moon phase data is calculated in real-time using the SunCalc library.
                                Visit the Tonight&apos;s Sky page for personalized lunar visibility based on your location.
                            </p>
                        </Card>
                    </div>
                )}

                {/* Meteor Showers Tab */}
                {activeTab === 'meteors' && (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {sortedShowers.map(shower => {
                            const daysLeft = Math.ceil((new Date(shower.peakDate).getTime() - Date.now()) / 86400000)
                            const isPast = daysLeft < 0
                            return (
                                <Card key={shower.name} className={`p-5 border-border bg-card ${isPast ? 'opacity-50' : ''}`}>
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-semibold text-foreground">{shower.name}</h3>
                                        <Badge variant="outline" className="text-xs border-amber-500/30 text-amber-400">
                                            {shower.expectedRate}/hr
                                        </Badge>
                                    </div>
                                    <div className="space-y-1 text-sm text-muted-foreground">
                                        <p>Peak: {shower.peakDate}</p>
                                        <p>Radiant: {shower.radiant}</p>
                                    </div>
                                    <div className="mt-3">
                                        {isPast ? (
                                            <span className="text-xs text-muted-foreground/60">Passed</span>
                                        ) : (
                                            <span className="text-xs text-primary font-medium">{daysLeft} days until peak</span>
                                        )}
                                    </div>
                                </Card>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
