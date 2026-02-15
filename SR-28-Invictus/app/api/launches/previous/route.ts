import { NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour for past events

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const search = searchParams.get('search') || '';

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second timeout

        const query = search ? `&search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`https://ll.thespacedevs.com/2.2.0/launch/previous/?limit=${limit}&mode=detailed${query}`, {
            headers: {
                'User-Agent': 'Stargazer/1.0 (edu-project)'
            },
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!res.ok) {
            throw new Error(`External API error: ${res.status}`);
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (error) {
        console.error('Previous Launch API Error:', error);
        // Fallback to mock data for demo stability
        const allMocks = [
            {
                id: 'mock-prev-1', name: 'Crew-8', status: { name: 'Launch Successful' },
                net: new Date(Date.now() - 86400000 * 2).toISOString(),
                launch_service_provider: { name: 'SpaceX' },
                rocket: { configuration: { name: 'Falcon 9' } },
                pad: { name: 'LC-39A', location: { name: 'Kennedy Space Center, FL, USA' } },
                mission: { name: 'Crew-8', description: 'Crew rotation mission to the International Space Station.', type: 'Human Exploration' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Crew-8_launch_%28NHQ202403030018%29.jpg',
                success: true
            },
            {
                id: 'mock-prev-2', name: 'INSAT-3DS', status: { name: 'Launch Successful' },
                net: new Date(Date.now() - 86400000 * 10).toISOString(),
                launch_service_provider: { name: 'ISRO' },
                rocket: { configuration: { name: 'GSLV-F14' } },
                pad: { name: 'SDSC SHAR', location: { name: 'Sriharikota, India' } },
                mission: { name: 'INSAT-3DS', description: 'Meteorological satellite for enhanced weather monitoring.', type: 'Earth Science' },
                image: 'https://www.isro.gov.in/media_isro/image/index/GSLV-F14/GSLVF14_Lift_off_View3.jpg',
                success: true
            },
            {
                id: 'mock-prev-3', name: 'Mars 2020', status: { name: 'Launch Successful' },
                net: new Date('2020-07-30').toISOString(),
                launch_service_provider: { name: 'NASA' },
                rocket: { configuration: { name: 'Atlas V' } },
                pad: { name: 'SLC-41', location: { name: 'Cape Canaveral' } },
                mission: { name: 'Mars 2020', description: 'Perseverance rover mission to Mars.', type: 'Planetary Science' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Mars_2020_Launch_from_Cape_Canaveral_Air_Force_Station.jpg/1280px-Mars_2020_Launch_from_Cape_Canaveral_Air_Force_Station.jpg',
                success: true
            }
        ];

        let results = allMocks;
        if (search) {
            const s = search.toLowerCase();
            results = allMocks.filter(m =>
                m.name.toLowerCase().includes(s) ||
                m.launch_service_provider.name.toLowerCase().includes(s)
            );
        }

        return NextResponse.json({ results });
    }
}
