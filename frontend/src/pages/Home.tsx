import { useState } from "react";

import Navbar from "../components/Navbar";
import MissionForm from "../components/MissionForm";
import MissionResult from "../components/MissionResult";

import EarthGlobe from "../components/Earth/EarthGlobe";

import type { MissionResponse } from "../types/mission";

export default function Home() {

    const [mission, setMission] =
        useState<MissionResponse | null>(null);

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            <Navbar />

            <div className="max-w-7xl mx-auto px-8 py-10">

                <div className="mb-10">

                    <h1 className="text-5xl font-bold">
                        🚀 AstraPlan
                    </h1>

                    <p className="text-gray-400 mt-3 text-lg">
                        Plan, validate, and optimize space missions using AstraPlan.
                    </p>

                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 items-start">

                    <MissionForm
                        onMissionGenerated={(data) => {
                            console.log(
                                "MISSION DATA:",
                                data
                            );

                            setMission(data);
                        }}
                    />

                    <MissionResult
                        mission={mission}
                    />

                </div>

                {/* 🌍 EARTH TEST */}

                <div className="mt-14">

                    <h2 className="text-3xl font-bold mb-6">
                        🌍 Mission Visualization
                    </h2>

                    <EarthGlobe
                        latitude={mission?.latitude}
                        longitude={mission?.longitude}
                        orbit={mission?.target_orbit}
                    />

                </div>

            </div>

        </div>
    );
}