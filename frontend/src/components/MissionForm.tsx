import { useEffect } from "react";

import useMissionPlanner from "../hooks/useMissionPlanner";
import type { MissionResponse, MissionType } from "../types/mission";

interface Props {
    onMissionGenerated: (mission: MissionResponse) => void;
}

export default function MissionForm({ onMissionGenerated }: Props) {
    const {
        missionType,
        setMissionType,
        payloadMass,
        setPayloadMass,
        budget,
        setBudget,
        isSubmitting,
        error,
        generateMission,
    } = useMissionPlanner({ onMissionGenerated });

    useEffect(() => {
        if (error) {
            alert(error);
        }
    }, [error]);

    return (
        <form
            className="bg-slate-900 rounded-xl p-8 shadow-xl w-[420px]"
            onSubmit={(event) => {
                event.preventDefault();
                void generateMission();
            }}
        >
            <h2 className="text-3xl font-bold mb-8 text-center">
                {"\u{1F680} Mission Planner"}
            </h2>

            <div className="space-y-5">
                <div>
                    <label className="block mb-2 font-semibold">
                        Mission Type
                    </label>

                    <select
                        className="w-full p-3 rounded-lg text-black"
                        value={missionType}
                        onChange={(event) =>
                            setMissionType(event.target.value as MissionType)
                        }
                    >
                        <option>Earth Observation</option>
                        <option>Communication</option>
                        <option>Navigation</option>
                    </select>
                </div>

                <div>
                    <label className="block mb-2 font-semibold">
                        Payload (kg)
                    </label>

                    <input
                        className="w-full p-3 rounded-lg text-black"
                        type="number"
                        value={payloadMass}
                        onChange={(event) =>
                            setPayloadMass(Number(event.target.value))
                        }
                    />
                </div>

                <div>
                    <label className="block mb-2 font-semibold">
                        Budget ($)
                    </label>

                    <input
                        className="w-full p-3 rounded-lg text-black"
                        type="number"
                        value={budget}
                        onChange={(event) =>
                            setBudget(Number(event.target.value))
                        }
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-cyan-500 hover:bg-cyan-600 transition rounded-lg py-3 font-bold text-lg disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {isSubmitting
                        ? "Generating Mission..."
                        : "\u{1F680} Generate Mission"}
                </button>
            </div>
        </form>
    );
}
