import type { MissionResponse } from "../types/mission";
import InfoCard from "./InfoCard";
import ScoreCard from "./ScoreCard";

interface Props {
    mission: MissionResponse | null;
}

export default function MissionResult({ mission }: Props) {

    if (!mission) {
        return (
            <div className="bg-slate-900 rounded-xl p-8 w-[550px] shadow-xl flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-3">
                        🚀 No Mission Generated
                    </h2>

                    <p className="text-gray-400">
                        Fill out the mission planner and click
                        <br />
                        <span className="text-cyan-400 font-semibold">
                            Generate Mission
                        </span>
                        {" "}to begin.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-[550px]">

            <h2 className="text-3xl font-bold mb-6">
                🚀 Mission Results
            </h2>

            {/* Basic Mission Information */}
            <div className="grid grid-cols-2 gap-4">

                <InfoCard
                    title="Rocket"
                    value={mission.recommended_vehicle}
                    icon="🚀"
                />

                <InfoCard
                    title="Orbit"
                    value={mission.target_orbit}
                    icon="🌍"
                />

                <InfoCard
                    title="Launch Site"
                    value={mission.launch_site}
                    icon="📍"
                />

                <InfoCard
                    title="Weather"
                    value={mission.weather}
                    icon="☁️"
                />

                <InfoCard
                    title="Provider"
                    value={mission.provider}
                    icon="🏢"
                />

                <InfoCard
                    title="Reliability"
                    value={`${(mission.reliability * 100).toFixed(0)}%`}
                    icon="✅"
                />

                <InfoCard
                    title="Estimated Cost"
                    value={`$${mission.estimated_cost_usd.toLocaleString()}`}
                    icon="💰"
                />

                <InfoCard
                    title="Vehicle Score"
                    value={`${mission.vehicle_score}`}
                    icon="📊"
                />

            </div>

            {/* Mission Score */}
            <div className="mt-6">
                <ScoreCard
                    score={mission.mission_score}
                />
            </div>

            {/* Payload Information */}
            <div className="mt-6 bg-slate-900 rounded-xl p-6 shadow-xl">

                <h3 className="text-xl font-bold text-cyan-400 mb-4">
                    📦 Payload Analysis
                </h3>

                <div className="grid grid-cols-2 gap-4 text-sm">

                    <div>
                        <p className="text-gray-400">
                            Payload
                        </p>
                        <p className="text-lg">
                            {mission.payload_mass_kg.toLocaleString()} kg
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-400">
                            Capacity
                        </p>
                        <p className="text-lg">
                            {mission.payload_capacity_kg.toLocaleString()} kg
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-400">
                            Payload Margin
                        </p>
                        <p className="text-lg">
                            {mission.payload_margin_kg.toLocaleString()} kg
                        </p>
                    </div>

                    <div>
                        <p className="text-gray-400">
                            Utilization
                        </p>
                        <p className="text-lg">
                            {(mission.payload_utilization * 100).toFixed(1)}%
                        </p>
                    </div>

                </div>
            </div>

            {/* Recommendation Explanation */}
            <div className="mt-6 bg-slate-900 rounded-xl p-6 shadow-xl">

                <h3 className="text-xl font-bold text-cyan-400 mb-4">
                    🧠 Why This Rocket?
                </h3>

                <ul className="space-y-2">

                    {mission.recommendation_reasons.map(
                        (reason, index) => (
                            <li
                                key={index}
                                className="text-gray-300"
                            >
                                ✓ {reason}
                            </li>
                        )
                    )}

                </ul>

            </div>

            {/* Score Breakdown */}
            <div className="mt-6 bg-slate-900 rounded-xl p-6 shadow-xl">

                <h3 className="text-xl font-bold text-cyan-400 mb-4">
                    📊 Vehicle Score Breakdown
                </h3>

                <div className="space-y-3">

                    <div className="flex justify-between">
                        <span>Payload suitability</span>
                        <span>{mission.score_breakdown.payload}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Orbit compatibility</span>
                        <span>{mission.score_breakdown.orbit}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Reliability</span>
                        <span>{mission.score_breakdown.reliability}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Cost efficiency</span>
                        <span>{mission.score_breakdown.cost}</span>
                    </div>

                    <div className="flex justify-between">
                        <span>Reusability</span>
                        <span>{mission.score_breakdown.reusability}</span>
                    </div>

                </div>
            </div>

            {/* Alternative Vehicles */}
            {mission.alternatives.length > 0 && (
                <div className="mt-6 bg-slate-900 rounded-xl p-6 shadow-xl">

                    <h3 className="text-xl font-bold text-cyan-400 mb-4">
                        🔄 Alternative Vehicles
                    </h3>

                    <div className="space-y-4">

                        {mission.alternatives.map(
                            (alternative, index) => (
                                <div
                                    key={index}
                                    className="border border-slate-700 rounded-lg p-4"
                                >

                                    <div className="flex justify-between items-center">

                                        <div>
                                            <p className="font-bold text-lg">
                                                {alternative.vehicle}
                                            </p>

                                            <p className="text-gray-400 text-sm">
                                                {alternative.provider}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-cyan-400 font-bold">
                                                {alternative.score}
                                            </p>

                                            <p className="text-gray-400 text-sm">
                                                Score
                                            </p>
                                        </div>

                                    </div>

                                    <div className="grid grid-cols-2 gap-3 mt-4 text-sm">

                                        <div>
                                            <span className="text-gray-400">
                                                Cost
                                            </span>
                                            <p>
                                                ${alternative.launch_cost_usd.toLocaleString()}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">
                                                Reliability
                                            </span>
                                            <p>
                                                {(alternative.reliability * 100).toFixed(0)}%
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">
                                                Capacity
                                            </span>
                                            <p>
                                                {alternative.payload_capacity_kg.toLocaleString()} kg
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-gray-400">
                                                Reusable
                                            </span>
                                            <p>
                                                {alternative.reusable}
                                            </p>
                                        </div>

                                    </div>

                                </div>
                            )
                        )}

                    </div>

                </div>
            )}

        </div>
    );
}