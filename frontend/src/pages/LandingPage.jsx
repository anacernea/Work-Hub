import { Link } from "react-router-dom";
import { Calendar, CheckSquare, BarChart2, Users } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-[calc(100vh-57px)]">
            <section className="flex flex-col items-center justify-center text-center px-6 py-24 bg-gray-50 flex-1">
                <h1
                    className="text-5xl font-light mb-4"
                    style={{ fontFamily: "Calibri, sans-serif", color: "#a40433" }}
                >
                    Concediu Plus
                </h1>
                <p className="text-lg text-gray-600 max-w-xl mb-8">
                    Platforma modernă pentru gestionarea concediilor și a echipelor din organizația ta.
                </p>
                <div className="flex gap-4">
                    <Link
                        to="/login"
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                        Autentifică-te
                    </Link>
                    <Link
                        to="/register"
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                        Înregistrează organizația ta
                    </Link>

                </div>
            </section>

            {/* Features */}
            <section className="py-16 px-6 bg-white">
                <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    <FeatureCard
                        icon={<Users className="h-8 w-8 text-[#a40433]" />}
                        title="Gestionare Echipe"
                        description="Administrează echipele și angajații dintr-un singur loc."
                    />
                    <FeatureCard
                        icon={<Calendar className="h-8 w-8 text-[#a40433]" />}
                        title="Calendar Echipă"
                        description="Vizualizează disponibilitatea colegilor în timp real."
                    />
                    <FeatureCard
                        icon={<CheckSquare className="h-8 w-8 text-[#a40433]" />}
                        title="Aprobare Rapidă"
                        description="Managerii pot aproba sau respinge cererile cu un singur click."
                    />
                    <FeatureCard
                        icon={<BarChart2 className="h-8 w-8 text-[#a40433]" />}
                        title="Rapoarte"
                        description="Statistici și rapoarte detaliate despre utilizarea zilelor de concediu."
                    />
                </div>
            </section>
        </div>
    );
}

function FeatureCard({ icon, title, description }) {
    return (
        <div className="flex flex-col items-center text-center gap-3 p-6 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
            {icon}
            <h3 className="font-semibold text-gray-800">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
        </div>
    );
}
