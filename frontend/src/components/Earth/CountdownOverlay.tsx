interface Props {
    countdown: number;
    visible: boolean;
}

export default function CountdownOverlay({
    countdown,
    visible,
}: Props) {

    if (!visible) return null;

    return (

        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 pointer-events-none">

            <div className="text-center">

                <h1 className="text-8xl font-black text-white animate-pulse">

                    T-{countdown}

                </h1>

                <p className="text-xl mt-4 text-cyan-300">

                    Launch Sequence Initiated

                </p>

            </div>

        </div>

    );

}