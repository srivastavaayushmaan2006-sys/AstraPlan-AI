interface Props {
    score: number;
}

export default function ScoreCard({ score }: Props) {
    let color = "text-red-500";
    let status = "Needs Improvement";

    if (score >= 90) {
        color = "text-green-400";
        status = "Excellent";
    } else if (score >= 70) {
        color = "text-yellow-400";
        status = "Good";
    } else if (score >= 50) {
        color = "text-orange-400";
        status = "Average";
    }

    return (
        <div className="bg-slate-900 rounded-xl p-8 shadow-xl">

            <div className="flex justify-between items-center mb-6">

                <h2 className="text-2xl font-bold">
                    🎯 Mission Score
                </h2>

                <span className={`font-bold ${color}`}>
                    {status}
                </span>

            </div>

            <div className="text-center">

                <p className={`text-7xl font-extrabold ${color}`}>
                    {score}
                </p>

                <p className="text-gray-400 mt-2">
                    out of 100
                </p>

            </div>

            {/* Progress Bar */}

            <div className="mt-8">

                <div className="w-full h-4 bg-slate-700 rounded-full overflow-hidden">

                    <div
                        className="h-full bg-cyan-500 transition-all duration-700"
                        style={{
                            width: `${score}%`,
                        }}
                    />

                </div>

            </div>

        </div>
    );
}