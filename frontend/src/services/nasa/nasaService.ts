import { getCachedOrFetch } from "./cache";
import {
    nasaApiClient,
    nasaImageLibraryClient,
    NASA_API_KEY,
} from "./nasaClient";
import type {
    ApodResponse,
    EarthImageryOptions,
    EpicImage,
    MarsWeatherResponse,
    NasaImageLibraryResponse,
    NearEarthObjectFeed,
} from "../../types/nasa";

const HOUR = 60 * 60 * 1000;

function toDateString(date: Date): string {
    return date.toISOString().slice(0, 10);
}

export function getApod(date?: string): Promise<ApodResponse> {
    const cacheKey = `nasa:apod:${date ?? "today"}`;

    return getCachedOrFetch(cacheKey, 24 * HOUR, async () => {
        const response = await nasaApiClient.get<ApodResponse>(
            "/planetary/apod",
            { params: { api_key: NASA_API_KEY, date } }
        );

        return response.data;
    });
}

export function getEarthImageryUrl({
    latitude,
    longitude,
    date = toDateString(new Date()),
}: EarthImageryOptions): Promise<string> {
    const cacheKey = `nasa:earth:${latitude}:${longitude}:${date}`;

    return getCachedOrFetch(cacheKey, HOUR, async () => {
        const padding = 1.25;
        const bbox = [
            longitude - padding,
            latitude - padding,
            longitude + padding,
            latitude + padding,
        ].join(",");
        const params = new URLSearchParams({
            SERVICE: "WMS",
            REQUEST: "GetMap",
            VERSION: "1.3.0",
            LAYERS: "MODIS_Terra_CorrectedReflectance_TrueColor",
            FORMAT: "image/jpeg",
            TRANSPARENT: "FALSE",
            HEIGHT: "512",
            WIDTH: "512",
            CRS: "EPSG:4326",
            BBOX: bbox,
            TIME: date,
        });

        return `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?${params.toString()}`;
    });
}

export function getMarsWeather(): Promise<MarsWeatherResponse> {
    return getCachedOrFetch("nasa:mars-weather", HOUR, async () => {
        const response = await nasaApiClient.get<MarsWeatherResponse>(
            "/insight_weather/",
            {
                params: {
                    api_key: NASA_API_KEY,
                    feedtype: "json",
                    ver: "1.0",
                },
            }
        );

        return response.data;
    });
}

export function getNearEarthObjects(
    startDate = toDateString(new Date()),
    endDate = startDate
): Promise<NearEarthObjectFeed> {
    const cacheKey = `nasa:neo:${startDate}:${endDate}`;

    return getCachedOrFetch(cacheKey, 15 * 60 * 1000, async () => {
        const response = await nasaApiClient.get<NearEarthObjectFeed>(
            "/neo/rest/v1/feed",
            {
                params: {
                    api_key: NASA_API_KEY,
                    start_date: startDate,
                    end_date: endDate,
                },
            }
        );

        return response.data;
    });
}

export function getEpicEarthImages(): Promise<EpicImage[]> {
    return getCachedOrFetch("nasa:epic:natural", HOUR, async () => {
        const response = await nasaApiClient.get<Omit<EpicImage, "imageUrl">[]>(
            "/EPIC/api/natural",
            { params: { api_key: NASA_API_KEY } }
        );

        return response.data.map((image) => {
            const [date] = image.date.split(" ");
            const [year, month, day] = date.split("-");

            return {
                ...image,
                imageUrl:
                    "https://api.nasa.gov/EPIC/archive/natural/" +
                    `${year}/${month}/${day}/png/${image.image}.png?api_key=${NASA_API_KEY}`,
            };
        });
    });
}

export function searchNasaImageLibrary(
    query: string
): Promise<NasaImageLibraryResponse> {
    const normalizedQuery = query.trim();
    const cacheKey = `nasa:image-library:${normalizedQuery.toLowerCase()}`;

    return getCachedOrFetch(cacheKey, HOUR, async () => {
        const response = await nasaImageLibraryClient.get<NasaImageLibraryResponse>(
            "/search",
            {
                params: {
                    q: normalizedQuery,
                    media_type: "image",
                },
            }
        );

        return response.data;
    });
}
