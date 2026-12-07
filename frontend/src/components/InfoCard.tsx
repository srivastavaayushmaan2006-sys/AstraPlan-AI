interface Props { title: string; value: string; icon: string; }
export default function InfoCard({ title, value }: Props) {
    return <div className="panel metric-card"><div className="metric-label">{title}</div><div className="metric-value">{value}</div></div>;
}
