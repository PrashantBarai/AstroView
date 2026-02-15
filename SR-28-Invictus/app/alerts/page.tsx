'use client'

import { useState } from 'react'
import { Bell, CheckCircle, Clock, Trash2, Settings, Star, Sun, Rocket, Globe2, ChevronDown, ChevronUp, Filter } from 'lucide-react'

// Default alerts from astroview
const defaultAlerts = [
    { id: 1, type: 'sky-event', title: 'Perseid Meteor Shower Peak', body: 'Peak viewing tonight between midnight and dawn. Up to 100 meteors/hour expected.', timestamp: new Date(Date.now() - 86400000).toISOString(), read: false, category: 'astronomy' },
    { id: 2, type: 'space-weather', title: 'Minor Geomagnetic Storm Watch', body: 'Kp index expected to reach 4. Aurora may be visible at higher latitudes tonight.', timestamp: new Date(Date.now() - 2 * 86400000).toISOString(), read: true, category: 'space-weather' },
    { id: 3, type: 'launch', title: 'SpaceX Falcon 9 Launch Tomorrow', body: 'Starlink Group 7-9 launch scheduled for 2:30 AM UTC from Cape Canaveral.', timestamp: new Date(Date.now() - 3 * 86400000).toISOString(), read: true, category: 'missions' },
    { id: 4, type: 'earth-event', title: 'Severe Storm Detected — Bay of Bengal', body: 'EONET tracking: Cyclone forming in Bay of Bengal. Satellite monitoring active.', timestamp: new Date(Date.now() - 5 * 86400000).toISOString(), read: true, category: 'climate' },
    { id: 5, type: 'sky-event', title: 'ISS Visible Tonight', body: 'The ISS will pass over your location at 8:42 PM, visible for 4 minutes. Look NW to SE.', timestamp: new Date(Date.now() - 7 * 86400000).toISOString(), read: true, category: 'astronomy' },
]

const alertIcons: Record<string, any> = {
    'sky-event': Star,
    'space-weather': Sun,
    'launch': Rocket,
    'earth-event': Globe2,
}

const alertColors: Record<string, string> = {
    'sky-event': 'text-purple-400',
    'space-weather': 'text-yellow-400',
    'launch': 'text-emerald-400',
    'earth-event': 'text-blue-400',
}

export default function AlertsPage() {
    const [alerts, setAlerts] = useState(defaultAlerts)
    const [filter, setFilter] = useState('all')
    const [settings, setSettings] = useState({
        skyEvents: true,
        spaceWeather: true,
        launches: true,
        earthEvents: true,
        quietStart: '22:00',
        quietEnd: '07:00',
    })

    const markRead = (id: number) => setAlerts(a => a.map(al => al.id === id ? { ...al, read: true } : al))
    const deleteAlert = (id: number) => setAlerts(a => a.filter(al => al.id !== id))
    const markAllRead = () => setAlerts(a => a.map(al => ({ ...al, read: true })))

    const filtered = filter === 'all' ? alerts : filter === 'unread' ? alerts.filter(a => !a.read) : alerts.filter(a => a.category === filter)
    const unreadCount = alerts.filter(a => !a.read).length

    return (
        <div className="p-6 md:p-8 min-h-screen animate-in fade-in max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <Bell className="w-8 h-8 text-purple-500" />
                    Alerts & Notifications
                </h1>
                <p className="text-zinc-400 mt-2">Stay updated — customize what you want to know about</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Settings Panel */}
                <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 backdrop-blur-sm h-fit">
                    <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
                        <Settings className="w-5 h-5 text-purple-400" />
                        <h2 className="font-semibold text-white">Alert Preferences</h2>
                    </div>

                    <div className="space-y-4">
                        {[
                            { key: 'skyEvents', label: 'Sky Events', desc: 'Meteor showers, ISS passes, eclipses', icon: Star, color: 'text-purple-400' },
                            { key: 'spaceWeather', label: 'Space Weather', desc: 'Solar flares, geomagnetic storms', icon: Sun, color: 'text-yellow-400' },
                            { key: 'launches', label: 'Launches', desc: 'Upcoming rocket launches', icon: Rocket, color: 'text-emerald-400' },
                            { key: 'earthEvents', label: 'Earth Events', desc: 'Cyclones, wildfires, floods', icon: Globe2, color: 'text-blue-400' },
                        ].map((s) => (
                            <label key={s.key} className="flex items-start gap-3 cursor-pointer group p-2 hover:bg-white/5 rounded-lg transition-colors">
                                <div className="pt-0.5">
                                    <input
                                        type="checkbox"
                                        checked={(settings as any)[s.key]}
                                        onChange={e => setSettings({ ...settings, [s.key]: e.target.checked })}
                                        className="w-4 h-4 rounded border-white/20 bg-white/5 checked:bg-purple-500 transition-colors"
                                    />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 text-sm font-medium text-white mb-0.5">
                                        <s.icon className={`w-3.5 h-3.5 ${s.color}`} />
                                        {s.label}
                                    </div>
                                    <p className="text-xs text-zinc-500 group-hover:text-zinc-400 transition-colors">{s.desc}</p>
                                </div>
                            </label>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/5">
                        <p className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-zinc-400" /> Quiet Hours
                        </p>
                        <div className="flex items-center gap-3 text-sm">
                            <input
                                type="time"
                                value={settings.quietStart}
                                onChange={e => setSettings({ ...settings, quietStart: e.target.value })}
                                className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-purple-500/50"
                            />
                            <span className="text-zinc-500">to</span>
                            <input
                                type="time"
                                value={settings.quietEnd}
                                onChange={e => setSettings({ ...settings, quietEnd: e.target.value })}
                                className="bg-white/5 border border-white/10 rounded px-2 py-1 text-white focus:outline-none focus:border-purple-500/50"
                            />
                        </div>
                    </div>
                </div>

                {/* Alerts Feed */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-4 flex items-center justify-between backdrop-blur-sm">
                        <div className="flex items-center gap-2">
                            <h2 className="font-semibold text-white px-2">Alert History</h2>
                            {unreadCount > 0 && (
                                <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full border border-red-500/30">
                                    {unreadCount} new
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllRead}
                                className="text-xs font-medium text-purple-400 hover:text-purple-300 transition-colors px-2"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                        {['all', 'unread', 'astronomy', 'space-weather', 'missions', 'climate'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${filter === f
                                        ? 'bg-purple-500 text-white border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)]'
                                        : 'bg-white/5 text-zinc-400 border-white/10 hover:bg-white/10 hover:text-white'
                                    }`}
                            >
                                {f === 'all' ? 'All Alerts' : f.charAt(0).toUpperCase() + f.slice(1).replace('-', ' ')}
                            </button>
                        ))}
                    </div>

                    {/* Alert List */}
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {filtered.length > 0 ? (
                            filtered.map(a => {
                                const Icon = alertIcons[a.type] || Bell
                                const colorClass = alertColors[a.type] || 'text-zinc-400'
                                return (
                                    <div
                                        key={a.id}
                                        className={`group relative p-4 rounded-xl border transition-all duration-300 ${a.read
                                                ? 'bg-white/[0.01] border-white/5 hover:bg-white/[0.03]'
                                                : 'bg-purple-500/[0.05] border-purple-500/30 shadow-[inset_4px_0_0_0_rgba(168,85,247,0.5)]'
                                            }`}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className={`mt-1 p-2 rounded-lg bg-white/5 border border-white/5 ${colorClass}`}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-4 mb-1">
                                                    <h3 className={`font-medium text-sm ${a.read ? 'text-zinc-300' : 'text-white'}`}>
                                                        {a.title}
                                                    </h3>
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {!a.read && (
                                                            <button
                                                                onClick={() => markRead(a.id)}
                                                                className="p-1.5 text-purple-400 hover:bg-purple-500/10 rounded-lg transition-colors"
                                                                title="Mark as read"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => deleteAlert(a.id)}
                                                            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-zinc-400 leading-relaxed mb-3">{a.body}</p>
                                                <div className="flex items-center gap-3">
                                                    <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                                                        <Clock className="w-3 h-3" />
                                                        {new Date(a.timestamp).toLocaleDateString()}
                                                    </span>
                                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-400 uppercase tracking-wider">
                                                        {a.category}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle className="w-6 h-6 text-zinc-600" />
                                </div>
                                <p>No alerts found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
