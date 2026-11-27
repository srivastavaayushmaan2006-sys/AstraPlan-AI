import { useCallback } from "react";

import {
    getApod,
    getEarthImageryUrl,
    getEpicEarthImages,
    getMarsWeather,
    getNearEarthObjects,
    searchNasaImageLibrary,
} from "../../services/nasa/nasaService";
import type { EarthImageryOptions } from "../../types/nasa";
import useNasaQuery from "./useNasaQuery";

export function useApod(date?: string) {
    const fetcher = useCallback(() => getApod(date), [date]);

    return useNasaQuery(`apod:${date ?? "today"}`, fetcher);
}

export function useEarthImagery(options?: EarthImageryOptions) {
    const latitude = options?.latitude;
    const longitude = options?.longitude;
    const date = options?.date;
    const enabled = latitude !== undefined && longitude !== undefined;
    const fetcher = useCallback(
        () =>
            latitude !== undefined && longitude !== undefined
                ? getEarthImageryUrl({ latitude, longitude, date })
                : Promise.reject(new Error("Earth coordinates are required.")),
        [date, latitude, longitude]
    );
    const key = enabled
        ? `earth:${latitude}:${longitude}:${date ?? "today"}`
        : "earth:disabled";

    return useNasaQuery(key, fetcher, enabled);
}

export function useMarsWeather() {
    const fetcher = useCallback(() => getMarsWeather(), []);

    return useNasaQuery("mars-weather", fetcher);
}

export function useNearEarthObjects(startDate?: string, endDate?: string) {
    const fetcher = useCallback(
        () => getNearEarthObjects(startDate, endDate),
        [endDate, startDate]
    );

    return useNasaQuery(`neo:${startDate ?? "today"}:${endDate ?? "today"}`, fetcher);
}

export function useEpicEarthImages() {
    const fetcher = useCallback(() => getEpicEarthImages(), []);

    return useNasaQuery("epic-earth-images", fetcher);
}

export function useNasaImageLibrary(query: string, enabled = true) {
    const hasQuery = enabled && query.trim().length > 0;
    const fetcher = useCallback(() => searchNasaImageLibrary(query), [query]);

    return useNasaQuery(`image-library:${query}`, fetcher, hasQuery);
}
