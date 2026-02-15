'use client'

const NASA_API_KEY = process.env.NEXT_PUBLIC_NASA_API_KEY || 'uQlKm7pjqhI5gDaK5Su6cxi44uaPnUp1TrwcW6j9'

const NOAA_BASE = 'https://services.swpc.noaa.gov'
const NASA_BASE = 'https://api.nasa.gov'

async function safeFetch(url: string) {
    try {
        const res = await fetch(url, { next: { revalidate: 300 } })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return await res.json()
    } catch (e) {
        console.error(`[API] Failed: ${url.split('?')[0]}`, e)
        return null
    }
}

// ── NOAA Space Weather ──
export async function getSolarWind() {
    return safeFetch(`${NOAA_BASE}/products/solar-wind/plasma-5-minute.json`)
}

export async function getKpIndex() {
    return safeFetch(`${NOAA_BASE}/products/noaa-planetary-k-index.json`)
}

// ── NASA DONKI ──
export async function getCME() {
    const end = new Date().toISOString().split('T')[0]
    const start = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
    return safeFetch(`${NASA_BASE}/DONKI/CME?startDate=${start}&endDate=${end}&api_key=${NASA_API_KEY}`)
}

export async function getAPOD() {
    return safeFetch(`${NASA_BASE}/planetary/apod?api_key=${NASA_API_KEY}`)
}

export async function getGeomagneticStorms() {
    const end = new Date().toISOString().split('T')[0]
    const start = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
    return safeFetch(`${NASA_BASE}/DONKI/GST?startDate=${start}&endDate=${end}&api_key=${NASA_API_KEY}`)
}
