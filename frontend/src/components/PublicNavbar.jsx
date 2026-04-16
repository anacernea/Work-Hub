import { Link, useLocation } from "react-router-dom";

export function PublicNavbar() {
    const location = useLocation();

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="container mx-auto px-12 py-6">
                <div className="flex items-center justify-between">
                    <Link
                        to="/"
                        className="text-2xl font-light"
                        style={{ fontFamily: "Calibri, sans-serif", color: "#a40433" }}
                    >
                        Concediu Plus
                    </Link>

                    <div className="flex items-center gap-8">
                        <Link
                            to="/login"
                            className={`text-base transition-colors ${
                                location.pathname === "/login"
                                    ? "text-[#a40433] font-medium"
                                    : "text-gray-600 hover:text-[#a40433]"
                            }`}
                        >
                            Autentificare
                        </Link>
                        <Link
                            to="/register"
                            className={`text-base transition-colors ${
                                location.pathname === "/register"
                                    ? "text-[#a40433] font-medium"
                                    : "text-gray-600 hover:text-[#a40433]"
                            }`}
                        >
                            Înregistrare organizație
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}
