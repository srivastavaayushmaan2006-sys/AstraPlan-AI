export interface ApodResponse {
    date: string;
    explanation: string;
    hdurl?: string;
    media_type: "image" | "video" | string;
    title: string;
    url: string;
}

export interface MarsWeatherSol {
    AT?: { av?: number };
    HWS?: { av?: number };
    PRE?: { av?: number };
    Season?: string;
}

export interface MarsWeatherResponse {
    sol_keys: string[];
    [sol: string]: MarsWeatherSol | string[] | undefined;
}

export interface NearEarthObject {
    id: string;
    name: string;
    is_potentially_hazardous_asteroid: boolean;
    estimated_diameter: {
        meters: {
            estimated_diameter_min: number;
            estimated_diameter_max: number;
        };
    };
}

export interface NearEarthObjectFeed {
    element_count: number;
    near_earth_objects: Record<string, NearEarthObject[]>;
}

export interface EpicImage {
    identifier: string;
    caption: string;
    image: string;
    date: string;
    imageUrl: string;
}

export interface NasaImageLibraryItem {
    data: Array<{
        nasa_id: string;
        title: string;
        description?: string;
        date_created?: string;
        media_type: "image" | "video" | "audio";
    }>;
    links?: Array<{
        href: string;
        rel: string;
        render?: string;
    }>;
}

export interface NasaImageLibraryResponse {
    collection: {
        items: NasaImageLibraryItem[];
        metadata: {
            total_hits: number;
        };
    };
}

export interface EarthImageryOptions {
    latitude: number;
    longitude: number;
    date?: string;
}
