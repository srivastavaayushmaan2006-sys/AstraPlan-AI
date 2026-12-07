interface Props {
    missionTime: number;
    altitude: number;
    velocity: number;
    fuel: number;
    stage: number;
    status: string;
    satelliteDeployed: boolean;
    deploymentProgress: number;
}

export default function TelemetryPanel({
    missionTime,
    altitude,
    velocity,
    fuel,
    stage,
    status,
    satelliteDeployed,
    deploymentProgress,
}: Props) {

    return (

        <div className="bg-slate-900 rounded-xl shadow-xl p-6">

            <h2 className="text-2xl font-bold text-cyan-400 mb-6">
                🚀 Live Telemetry
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

                {/* Mission Time */}

                <div>

                    <p className="text-gray-400">
                        Mission Time
                    </p>

                    <p className="text-2xl font-bold">
                        T+{missionTime.toFixed(0)}s
                    </p>

                </div>

                {/* Altitude */}

                <div>

                    <p className="text-gray-400">
                        Altitude
                    </p>

                    <p className="text-2xl font-bold">
                        {altitude.toFixed(1)} km
                    </p>

                </div>

                {/* Velocity */}

                <div>

                    <p className="text-gray-400">
                        Velocity
                    </p>

                    <p className="text-2xl font-bold">
                        {velocity.toFixed(2)} km/s
                    </p>

                </div>

                {/* Fuel */}

                <div>

                    <p className="text-gray-400">
                        Fuel
                    </p>

                    <p className="text-2xl font-bold">
                        {fuel.toFixed(0)}%
                    </p>

                </div>

                {/* Stage */}

                <div>

                    <p className="text-gray-400">
                        Stage
                    </p>

                    <p className="text-2xl font-bold">
                        {stage}
                    </p>

                </div>

                {/* Booster */}

                <div>

                    <p className="text-gray-400">
                        Booster
                    </p>

                    <p className="text-2xl font-bold">

                        {stage === 1
                            ? "Attached"
                            : "Separated"}

                    </p>

                </div>

                {/* Payload */}

                <div>

                    <p className="text-gray-400">
                        Payload
                    </p>

                    <p className="text-2xl font-bold">

                        {satelliteDeployed
                            ? "Deployed"
                            : deploymentProgress > 0
                            ? "Deploying"
                            : "Onboard"}

                    </p>

                </div>

                {/* Status */}

                <div>

                    <p className="text-gray-400">
                        Status
                    </p>

                    <p className="text-xl font-bold text-green-400">
                        {status}
                    </p>

                </div>

            </div>

        </div>

    );

}
