interface Props {
    title: string;
    value: string;
    icon: string;
}

export default function InfoCard({
    title,
    value,
    icon,
}: Props) {

    return (

        <div className="bg-slate-900 rounded-xl p-6 shadow-xl flex flex-col justify-center">

            <h3 className="text-gray-400 mb-2">
                {icon} {title}
            </h3>

            <p className="text-2xl font-bold">
                {value}
            </p>

        </div>

    );

}