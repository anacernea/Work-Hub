import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import gbaLogo from "../assets/img/gba.png";

export function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [adminOpen, setAdminOpen] = useState(false);
    const closeTimer = useRef(null);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem("user");
            setUser(storedUser ? JSON.parse(storedUser) : null);
        } catch {
            setUser(null);
        }
    }, [location.pathname]);
    if (!user) return null;

    const isAdmin = user.profile === "ADMIN";

    const isActiveExact = (path) => location.pathname === path;
    const isDashboardActive =
        location.pathname === "/dashboard" || location.pathname === "/";
    const isAdminActive = location.pathname.startsWith("/admin");

    const openAdmin = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        setAdminOpen(true);
    };

    const closeAdmin = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setAdminOpen(false), 150);
    };

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
        navigate("/login", { replace: true });
    };

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="container mx-auto px-12 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-12">
                        <Link to="/dashboard" className="flex items-center">
                            <img src={gbaLogo} alt="GBA" className="h-10 w-auto" />
                            <span className="sr-only">Global Business Associates</span>
                        </Link>

                        <div className="flex items-center gap-8">
                            <Link
                                to="/dashboard"
                                className={`transition-colors ${
                                    isDashboardActive
                                        ? "text-[#a40433] font-medium"
                                        : "text-gray-600 hover:text-[#a40433]"
                                }`}
                            >
                                Dashboard
                            </Link>

                            <Link
                                to="/team-calendar"
                                className={`transition-colors ${
                                    isActiveExact("/team-calendar")
                                        ? "text-[#a40433] font-medium"
                                        : "text-gray-600 hover:text-[#a40433]"
                                }`}
                            >
                                Calendar Echipă
                            </Link>

                            {isAdmin && (
                                <div
                                    className="relative py-2"
                                    onMouseEnter={openAdmin}
                                    onMouseLeave={closeAdmin}
                                >
                                    <button
                                        type="button"
                                        className={`flex items-center gap-1 transition-colors ${
                                            isAdminActive
                                                ? "text-[#a40433] font-medium"
                                                : "text-gray-600 hover:text-[#a40433]"
                                        }`}
                                        onClick={() => setAdminOpen((o) => !o)} // și click
                                    >
                                        Admin
                                        <ChevronDown className="h-4 w-4" />
                                    </button>

                                    {adminOpen && (
                                        <div className="
                                          absolute top-full mt-2
                                          right-0 sm:left-0 sm:right-auto
                                          bg-white border border-gray-200 rounded-md shadow-lg py-2
                                          min-w-[220px] z-50
                                          max-w-[calc(100vw-2rem)]
                                        ">
                                            <Link
                                                to="/admin/user-days"
                                                className={`block px-4 py-2 transition-colors ${
                                                    isActiveExact("/admin/user-days")
                                                        ? "bg-[#a40433] text-white"
                                                        : "hover:bg-gray-50 text-gray-700"
                                                }`}
                                                onClick={() => setAdminOpen(false)}
                                            >
                                                Informații zile concediu
                                            </Link>

                                            <Link
                                                to="/admin/users"
                                                className={`block px-4 py-2 transition-colors ${
                                                    isActiveExact("/admin/users")
                                                        ? "bg-[#a40433] text-white"
                                                        : "hover:bg-gray-50 text-gray-700"
                                                }`}
                                                onClick={() => setAdminOpen(false)}
                                            >
                                                Informații angajați
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        className="text-gray-600 hover:text-[#a40433] transition-colors"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}
