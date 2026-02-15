import { NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour

export async function GET() {
    const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';
    const url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`;

    try {
        const res = await fetch(url);

        if (!res.ok) {
            throw new Error(`NASA API error: ${res.status}`);
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('APOD API Error:', error);
        // Fallback for demo
        return NextResponse.json({
            title: "Carina Nebula (Mock Fallback)",
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Carina_Nebula_by_JWST.jpg/2560px-Carina_Nebula_by_JWST.jpg",
            media_type: "image",
            explanation: "The Carina Nebula is a large complex area of bright and dark nebulosity in the constellation Carina, and is located in the Carina–Sagittarius Arm. The nebula is approximately 8,500 light-years from Earth."
        });
    }
}
