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

    return (
        <form
            className="panel panel-pad"
            onSubmit={(event) => {
                event.preventDefault();
                void generateMission();
            }}
        >
            <div className="panel-title"><div><h3>Mission parameters</h3><p>Define the initial planning envelope</p></div><span className="eyebrow">01 / 03</span></div>

            <div className="space-y-5">
                <div className="field">
                    <label>Mission type</label>

                    <select
                        className=""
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

                <div className="field">
                    <label>Payload mass · kg</label>

                    <input
                        className=""
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={payloadMass}
                        onChange={(event) =>
                            setPayloadMass(Number(event.target.value))
                        }
                    />
                </div>

                <div className="field">
                    <label>Budget ceiling · USD</label>

                    <input
                        className=""
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={budget}
                        onChange={(event) =>
                            setBudget(Number(event.target.value))
                        }
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="primary-button"
                >
                    {isSubmitting
                        ? "Running mission analysis..."
                        : "Generate mission analysis"}
                </button>

                {error && (
                    <p className="error-box" role="alert">
                        {error}
                    </p>
                )}
            </div>
        </form>
    );
}
