'use client'

import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { SatellitePosition, SatellitePath } from '@/hooks/useSatelliteGroup'
import { getGroupColor } from '@/data/satellites'

// Fix default marker icon
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
})
L.Marker.prototype.options.icon = DefaultIcon

const getIcon = (isSelected: boolean, color: string) => {
    return L.divIcon({
        className: 'custom-sat-icon',
        html: `<div style="background-color: ${color}; width: ${isSelected ? '16px' : '10px'}; height: ${isSelected ? '16px' : '10px'}; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px ${color};"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    })
}

const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
    const map = useMap()
    useEffect(() => { map.setView([lat, lng]) }, [lat, lng, map])
    return null
}

interface SatelliteMapProps {
    positions: SatellitePosition[]
    selectedSatId: string | null
    onSatelliteClick: (id: string) => void
    path: SatellitePath[]
}

const SatelliteMap = ({ positions, selectedSatId, onSatelliteClick, path }: SatelliteMapProps) => {
    const polylinePositions = path.map(p => [p.lat, p.lng] as [number, number])
    const selectedSat = positions.find(p => p.id === selectedSatId)

    return (
        <MapContainer
            center={[20, 78]}
            zoom={3}
            style={{ height: '100%', width: '100%', background: '#0a0a0a' }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {selectedSatId && polylinePositions.length > 0 && (
                <Polyline
                    positions={polylinePositions}
                    pathOptions={{ color: '#8b5cf6', weight: 2, opacity: 0.7, dashArray: '5, 10' }}
                />
            )}
            {positions.map(pos => (
                <Marker
                    key={pos.id}
                    position={[pos.lat, pos.lng]}
                    icon={getIcon(pos.id === selectedSatId, getGroupColor(pos.group))}
                    eventHandlers={{ click: () => onSatelliteClick(pos.id) }}
                >
                    <Popup>
                        <strong>{pos.group}</strong><br />
                        Lat: {pos.lat.toFixed(2)}, Lng: {pos.lng.toFixed(2)}<br />
                        Alt: {pos.alt.toFixed(0)} km
                    </Popup>
                </Marker>
            ))}
            {selectedSat && <RecenterMap lat={selectedSat.lat} lng={selectedSat.lng} />}
        </MapContainer>
    )
}

export default SatelliteMap
