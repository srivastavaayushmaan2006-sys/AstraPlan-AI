interface Props {
    onClick: () => void;
}

export default function MissionReportButton({
    onClick,
}: Props) {

    return (

        <button
            onClick={onClick}
            className="bg-cyan-500 hover:bg-cyan-600 transition px-6 py-3 rounded-lg font-semibold"
        >
            📄 View Mission Report
        </button>

    );

}