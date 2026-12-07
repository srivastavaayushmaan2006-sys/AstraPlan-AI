import type { MissionResponse } from "../types/mission";

interface Props {
    mission: MissionResponse;
}

interface MetricProps {
    label: string;
    value: string;
    ratio: number;
    tone?: "cyan" | "green" | "amber";
}

function Metric({ label, value, ratio, tone = "cyan" }: MetricProps) {
    const safeRatio = Math.min(Math.max(ratio, 0), 1);
    const color = {
        cyan: "bg-cyan-400",
        green: "bg-emerald-400",
        amber: "bg-amber-400",
    }[tone];

    return (
        <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
            <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-400">{label}</span>
                <span className="font-semibold text-white">{value}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                <div className={`h-full ${color}`} style={{ width: `${safeRatio * 100}%` }} />
            </div>
        </div>
    );
}

export default function MissionAnalytics({ mission }: Props) {
    const budgetRatio = mission.estimated_cost_usd / mission.budget;
    const budgetRemaining = mission.budget - mission.estimated_cost_usd;
    const feasibility = mission.launch_allowed && budgetRemaining >= 0;

    return (
        <section className="panel panel-pad section-gap">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-xl font-bold text-cyan-300">Mission analytics</h3>
                    <p className="mt-1 text-sm text-slate-400">
                        Planning indicators derived from the project dataset; not flight-certified measurements.
                    </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${feasibility ? "bg-emerald-950 text-emerald-300" : "bg-amber-950 text-amber-300"}`}>
                    {feasibility ? "Dataset-feasible" : "Constraint identified"}
                </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Metric
                    label="Budget utilization"
                    value={`${(budgetRatio * 100).toFixed(1)}%`}
                    ratio={budgetRatio}
                    tone={budgetRatio <= 1 ? "green" : "amber"}
                />
                <Metric
                    label="Payload utilization"
                    value={`${(mission.payload_utilization * 100).toFixed(1)}%`}
                    ratio={mission.payload_utilization}
                    tone="cyan"
                />
                <Metric
                    label="Reliability estimate"
                    value={`${(mission.reliability * 100).toFixed(0)}%`}
                    ratio={mission.reliability}
                    tone="green"
                />
                <Metric
                    label="Mission score"
                    value={`${mission.mission_score}/100`}
                    ratio={mission.mission_score / 100}
                    tone="cyan"
                />
            </div>

            <p className="mt-5 text-sm text-slate-300">
                Weather assessment: <span className="font-semibold">{mission.weather}</span>
                {budgetRemaining >= 0
                    ? ` · Estimated budget remaining: $${budgetRemaining.toLocaleString()}.`
                    : ` · Estimated budget overrun: $${Math.abs(budgetRemaining).toLocaleString()}.`}
            </p>
        </section>
    );
}
