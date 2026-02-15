import { NextResponse } from 'next/server';

export const revalidate = 300; // Cache for 5 minutes

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const search = searchParams.get('search') || '';

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second timeout

        const query = search ? `&search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=${limit}&mode=detailed${query}`, {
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
        console.error('Launch API Error:', error);

        // Mock Data Dictionary
        const allMocks = [
            {
                id: 'mock-1', name: 'Starlink Group 6-50', status: { name: 'Go for Launch' },
                net: new Date(Date.now() + 86400000).toISOString(),
                launch_service_provider: { name: 'SpaceX' },
                rocket: { configuration: { name: 'Falcon 9 Block 5' } },
                pad: { name: 'SLC-40', location: { name: 'Cape Canaveral SFS, FL, USA' } },
                mission: { name: 'Starlink', description: 'Batch of Starlink satellites for the mega-constellation.', type: 'Communications' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/9/92/Falcon_9_Block_5_launch_of_JCSAT-18_%26_Kacific-1_%2849247605948%29.jpg'
            },
            {
                id: 'mock-2', name: 'Artemis II', status: { name: 'TBD' },
                net: new Date(Date.now() + 86400000 * 30).toISOString(),
                launch_service_provider: { name: 'NASA' },
                rocket: { configuration: { name: 'SLS Block 1' } },
                pad: { name: 'LC-39B', location: { name: 'Kennedy Space Center, FL, USA' } },
                mission: { name: 'Artemis II', description: 'First crewed mission of the Artemis program, orbiting the Moon.', type: 'Human Exploration' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Artemis_I_launch_%28NHQ202211160017%29.jpg/1280px-Artemis_I_launch_%28NHQ202211160017%29.jpg'
            },
            {
                id: 'mock-3', name: 'GaganYaan G1', status: { name: 'Go for Launch' },
                net: new Date(Date.now() + 86400000 * 15).toISOString(),
                launch_service_provider: { name: 'ISRO' },
                rocket: { configuration: { name: 'LVM3' } },
                pad: { name: 'SDSC SHAR', location: { name: 'Sriharikota, India' } },
                mission: { name: 'GaganYaan', description: 'Uncrewed flight test for India\'s human spaceflight program.', type: 'Test Flight' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Chandrayaan-3_Mission.webp/300px-Chandrayaan-3_Mission.webp.png'
            },
            {
                id: 'mock-4', name: 'Euclid', status: { name: 'Go for Launch' },
                net: new Date(Date.now() + 86400000 * 5).toISOString(),
                launch_service_provider: { name: 'ESA' }, // generic
                rocket: { configuration: { name: 'Falcon 9' } },
                pad: { name: 'SLC-40', location: { name: 'Cape Canaveral' } },
                mission: { name: 'Euclid', description: 'Dark energy explorer.', type: 'Astrophysics' },
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Falcon_9_Flight_77_Launch_%2850967347953%29.jpg/1280px-Falcon_9_Flight_77_Launch_%2850967347953%29.jpg'
            }
        ];

        // Filter mocks based on search
        let results = allMocks;
        if (search) {
            const s = search.toLowerCase();
            results = allMocks.filter(m =>
                m.name.toLowerCase().includes(s) ||
                m.launch_service_provider.name.toLowerCase().includes(s) ||
                m.mission.description.toLowerCase().includes(s)
            );
        }

        return NextResponse.json({ results });
    }
}
