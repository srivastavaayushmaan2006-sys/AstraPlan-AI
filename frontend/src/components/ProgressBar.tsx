interface Props {
    label: string;
    value: number;
    max?: number;
    color?: string;
}

export default function ProgressBar({
    label,
    value,
    max = 100,
    color = "bg-cyan-500",
}: Props) {

    const percentage = Math.min((value / max) * 100, 100);

    return (
        <div className="bg-slate-900 rounded-xl p-6 shadow-xl">

            <div className="flex justify-between mb-2">

                <span className="font-semibold">
                    {label}
                </span>

                <span>
                    {value}%
                </span>

            </div>

            <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">

                <div
                    className={`${color} h-4 transition-all duration-700`}
                    style={{
                        width: `${percentage}%`,
                    }}
                />

            </div>

        </div>
    );
}