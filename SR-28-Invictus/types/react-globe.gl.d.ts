declare module 'react-globe.gl' {
    import { FC, ForwardRefExoticComponent, RefAttributes } from 'react';

    export interface GlobeMethods {
        controls: () => any;
        pointOfView: (coords: { lat?: number; lng?: number; altitude?: number }, ms?: number) => void;
        pauseAnimation: () => void;
        resumeAnimation: () => void;
    }

    export interface GlobeProps {
        ref?: any;
        globeImageUrl?: string;
        bumpImageUrl?: string;
        backgroundImageUrl?: string;
        width?: number;
        height?: number;
        backgroundColor?: string;
        animateIn?: boolean;

        objectsData?: any[];
        objectLat?: string | ((d: any) => number);
        objectLng?: string | ((d: any) => number);
        objectAltitude?: string | ((d: any) => number);
        objectLabel?: string | ((d: any) => string);
        objectColor?: string | ((d: any) => string);
        objectRadius?: string | ((d: any) => number);
        onObjectClick?: (d: any, event: any) => void;

        [key: string]: any;
    }

    const Globe: ForwardRefExoticComponent<GlobeProps & RefAttributes<GlobeMethods>>;
    export default Globe;
}
