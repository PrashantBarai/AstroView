'use client'

import React, { useEffect, useRef, useMemo } from 'react'
import Globe, { GlobeMethods } from 'react-globe.gl'
import { SatellitePosition } from '@/hooks/useSatelliteGroup'
import { getGroupColor } from '@/data/satellites'

interface Earth3DProps {
    positions: SatellitePosition[]
    onSatelliteClick: (sat: SatellitePosition) => void
    selectedSatId: string | null
}

const Earth3D: React.FC<Earth3DProps> = ({ positions, onSatelliteClick, selectedSatId }) => {
    const globeEl = useRef<GlobeMethods>(null)

    useEffect(() => {
        if (globeEl.current) {
            globeEl.current.controls().autoRotate = true
            globeEl.current.controls().autoRotateSpeed = 0.5
        }
    }, [])

    // Memoize points data to avoid unnecessary re-renders
    const pointsData = useMemo(() => positions.map(pos => ({
        ...pos,
        color: pos.id === selectedSatId ? '#ffffff' : getGroupColor(pos.group),
        radius: pos.id === selectedSatId ? 1.5 : 0.5,
        altNormalized: pos.alt / 6371 * 0.5 // Scale altitude for visualization
    })), [positions, selectedSatId])

    return (
        <div className="w-full h-full relative bg-black rounded-xl overflow-hidden earth-3d-container">
            <Globe
                ref={globeEl}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                width={800} // Approximate width, will be responsive via container CSS usually but globe needs explicit width often or resize handling
                height={600}

                objectsData={pointsData}
                objectLat="lat"
                objectLng="lng"
                objectAltitude="altNormalized"
                objectLabel={(obj: any) => `${obj.group}: ${obj.id}`}
                // @ts-ignore
                objectColor="color"
                // @ts-ignore
                objectRadius="radius"
                onObjectClick={(obj: any, event: any) => onSatelliteClick(obj)}
            />
            <style jsx global>{`
                .earth-3d-container canvas {
                    outline: none;
                }
            `}</style>
        </div>
    )
}

export default Earth3D
