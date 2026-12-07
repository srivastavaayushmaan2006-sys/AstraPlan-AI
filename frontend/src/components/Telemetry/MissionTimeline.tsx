interface Props {
    missionTime: number;
}

const events = [
    { time: 0, label: "🚀 Ignition" },
    { time: 5, label: "🔥 Liftoff" },
    { time: 15, label: "💨 Max-Q" },
    { time: 30, label: "💥 Stage Separation" },
    { time: 45, label: "🚀 Second Stage Ignition" },
    { time: 60, label: "🌍 Orbit Insertion" },
    { time: 90, label: "🛰 Satellite Deployment" },
    { time: 120, label: "✅ Mission Complete" },
];

export default function MissionTimeline({
    missionTime,
}: Props) {

    return (

        <div className="bg-slate-900 rounded-xl shadow-xl p-6">

            <h2 className="text-2xl font-bold text-cyan-400 mb-6">
                🛰 Mission Timeline
            </h2>

            <div className="space-y-3">

                {events.map((event, index) => {

                    const completed = missionTime >= event.time;

                    const nextEvent =
                        index < events.length - 1
                            ? events[index + 1].time
                            : Infinity;

                    const active =
                        missionTime >= event.time &&
                        missionTime < nextEvent;

                    return (

                        <div
                            key={event.time}
                            className={`flex items-center gap-4 p-4 rounded-lg transition-all duration-300 border ${
                                active
                                    ? "bg-cyan-500/20 border-cyan-400 shadow-lg"
                                    : completed
                                    ? "bg-green-500/20 border-green-500"
                                    : "bg-slate-800 border-slate-700"
                            }`}
                        >

                            <div className="text-2xl">

                                {completed ? "✅" : "⏳"}

                            </div>

                            <div className="flex-1">

                                <p className="font-semibold text-lg">

                                    {event.label}

                                </p>

                                <p className="text-sm text-gray-400">

                                    T+{event.time}s

                                </p>

                            </div>

                            {active && (

                                <span className="px-3 py-1 rounded-full bg-cyan-500 text-white text-xs font-bold animate-pulse">

                                    LIVE

                                </span>

                            )}

                        </div>

                    );

                })}

            </div>

        </div>

    );

}
