import { useEffect, useState } from "react";

import {
    useApod,
    useEarthImagery,
    useEpicEarthImages,
    useMarsWeather,
    useNasaImageLibrary,
    useNearEarthObjects,
} from "../hooks/nasa/useNasaData";
import type { MarsWeatherSol } from "../types/nasa";
import type { MissionResponse } from "../types/mission";

interface Props {
    mission: MissionResponse;
}

interface DataCardProps {
    title: string;
    isLoading: boolean;
    error: string | null;
    children: React.ReactNode;
}

function DataCard({ title, isLoading, error, children }: DataCardProps) {
    return (
        <div className="rounded-lg bg-slate-800 p-4">
            <h3 className="mb-2 font-semibold text-cyan-300">{title}</h3>
            {isLoading && <p className="text-sm text-gray-400">Loading NASA data…</p>}
            {error && (
                <p className="text-sm text-amber-300">
                    NASA data is unavailable right now.
                </p>
            )}
            {!isLoading && !error && children}
        </div>
    );
}

function getLatestMarsWeather(
    solKeys: string[] | undefined,
    weather: Record<string, MarsWeatherSol | string[] | undefined> | undefined
): MarsWeatherSol | undefined {
    const latestSol = solKeys?.at(-1);
    const latestWeather = latestSol ? weather?.[latestSol] : undefined;

    return latestWeather && !Array.isArray(latestWeather)
        ? latestWeather
        : undefined;
}

export default function NasaDataPanel({ mission }: Props) {
    const apod = useApod();
    const earthImagery = useEarthImagery({
        latitude: mission.latitude,
        longitude: mission.longitude,
    });
    const marsWeather = useMarsWeather();
    const nearEarthObjects = useNearEarthObjects();
    const epicImages = useEpicEarthImages();
    const imageLibrary = useNasaImageLibrary(mission.mission_type);
    const latestMarsWeather = getLatestMarsWeather(
        marsWeather.data?.sol_keys,
        marsWeather.data ?? undefined
    );
    const epicImage = epicImages.data?.[0];
    const libraryImage = imageLibrary.data?.collection.items[0];
    const [earthImageFailed, setEarthImageFailed] = useState(false);

    useEffect(() => {
        setEarthImageFailed(false);
    }, [earthImagery.data]);

    return (
        <section className="mt-8 rounded-xl bg-slate-900 p-6 shadow-xl">
            <h2 className="mb-6 text-2xl font-bold text-cyan-400">
                NASA Mission Data
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                <DataCard title="Astronomy Picture of the Day" {...apod}>
                    <p className="font-medium">{apod.data?.title}</p>
                    <p className="mt-1 text-sm text-gray-400">{apod.data?.date}</p>
                </DataCard>

                <DataCard title="Earth Imagery" {...earthImagery}>
                    {earthImageFailed ? (
                        <p className="text-sm text-amber-300">
                            NASA imagery is unavailable right now.
                        </p>
                    ) : earthImagery.data ? (
                        <img
                            className="h-32 w-full rounded object-cover"
                            src={earthImagery.data}
                            alt="NASA Earth imagery near the selected launch site"
                            onError={() => setEarthImageFailed(true)}
                        />
                    ) : null}
                </DataCard>

                <DataCard title="Mars Weather" {...marsWeather}>
                    <p className="text-sm">
                        {latestMarsWeather?.AT?.av?.toFixed(1) ?? "—"}°C · {" "}
                        {latestMarsWeather?.PRE?.av?.toFixed(0) ?? "—"} Pa
                    </p>
                </DataCard>

                <DataCard title="Near-Earth Objects" {...nearEarthObjects}>
                    <p className="text-sm">
                        {nearEarthObjects.data?.element_count ?? 0} close approaches today
                    </p>
                </DataCard>

                <DataCard title="EPIC Earth Images" {...epicImages}>
                    {epicImage ? (
                        <>
                            <img
                                className="mb-2 h-24 w-full rounded object-cover"
                                src={epicImage.imageUrl}
                                alt={epicImage.caption}
                            />
                            <p className="text-sm">{epicImage.caption}</p>
                        </>
                    ) : (
                        <p className="text-sm">No recent image</p>
                    )}
                </DataCard>

                <DataCard title="NASA Image Library" {...imageLibrary}>
                    <p className="text-sm">{libraryImage?.data[0]?.title ?? "No matching image"}</p>
                </DataCard>
            </div>
        </section>
    );
}
