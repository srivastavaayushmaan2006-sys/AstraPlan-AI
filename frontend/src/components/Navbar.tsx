export default function Navbar() {
    return (
        <nav className="bg-slate-900 border-b border-slate-800 shadow-lg">

            <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">

                <div>

                    <h1 className="text-3xl font-bold text-cyan-400">
                        🚀 AstraPlan AI
                    </h1>

                    <p className="text-gray-400 text-sm mt-1">
                        Intelligent Mission Planning System
                    </p>

                </div>

                <div className="flex items-center gap-3">

                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>

                    <span className="text-green-400 font-semibold">
                        Mission Control Online
                    </span>

                </div>

            </div>

        </nav>
    );
}