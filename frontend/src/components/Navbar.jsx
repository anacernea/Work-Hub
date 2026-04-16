import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Calendar, Users, File, LogOut, X, ChevronRight, CheckSquare, UsersRound, BarChart2, Settings, UserCircle} from "lucide-react";
import { useEffect, useState } from "react";
import logo from "../assets/img/logo nou.png";

export function Navbar({ collapsed, onToggle }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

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
    const isManager = user.profile === "MANAGER";
    const isAdminManager = user.profile === "ADMIN_MANAGER";

    const isActiveExact = (path) => location.pathname === path;
    const isDashboardActive = location.pathname === "/dashboard" || location.pathname === "/";

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        setUser(null);
        navigate("/login", { replace: true });
    };

    const NavItem = ({ to, icon: Icon, label, active }) => (
        <Link
            to={to}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg mx-2 transition-colors ${
                active
                    ? "bg-[#a40433] text-white font-medium"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
        >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="text-base">{label}</span>}
        </Link>
    );

    return (
        <aside
            className={`flex flex-col bg-white border-r border-gray-200 h-screen sticky top-0 transition-all duration-300 ${
                collapsed ? "w-16" : "w-60"
            } shrink-0`}
        >
            {/* Header: logo + close button */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
                {!collapsed && (
                    <Link to="/dashboard" className="flex items-center">
                        <img src={logo} alt="logo" className="h-8 w-auto" />
                        <span className="sr-only">Work Hub</span>
                    </Link>
                )}
                <button
                    onClick={onToggle}
                    className={`p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors ${
                        collapsed ? "mx-auto" : ""
                    }`}
                    title={collapsed ? "Deschide meniu" : "Închide meniu"}
                >
                    {collapsed ? (
                        <ChevronRight className="h-5 w-5" />
                    ) : (
                        <X className="h-5 w-5" />
                    )}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-3 flex flex-col gap-1 font-bold">
                <NavItem
                    to="/dashboard"
                    icon={Home}
                    label="Dashboard"
                    active={isDashboardActive}
                />
                <NavItem
                    to="/team-calendar"
                    icon={Calendar}
                    label="Calendar Echipă"
                    active={isActiveExact("/team-calendar")}
                />

                {(isManager || isAdminManager) && (
                    <>
                        {!collapsed && (
                            <p className="px-6 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                                Manager
                            </p>
                        )}
                        {collapsed && <div className="my-2 border-t border-gray-100" />}

                        <NavItem
                            to="/manager/approvals"
                            icon={CheckSquare}
                            label="Aprobări"
                            active={isActiveExact("/manager/approvals")}
                        />
                        <NavItem
                            to="/manager/team"
                            icon={UsersRound}
                            label="Echipă"
                            active={isActiveExact("/manager/team")}
                        />
                        <NavItem
                            to="/manager/reports"
                            icon={BarChart2}
                            label="Rapoarte Echipă"
                            active={isActiveExact("/manager/reports")}
                        />
                    </>
                )}

                {(isAdmin || isAdminManager)&& (
                    <>
                        {!collapsed && (
                            <p className="px-6 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                                Admin
                            </p>
                        )}
                        {collapsed && <div className="my-2 border-t border-gray-100" />}

                        <NavItem
                            to="/admin/user-days"
                            icon={File}
                            label="Zile concediu"
                            active={isActiveExact("/admin/user-days")}
                        />
                        <NavItem
                            to="/admin/users"
                            icon={Users}
                            label="Angajați"
                            active={isActiveExact("/admin/users")}
                        />
                        <NavItem
                            to="/admin/teams"
                            icon={UsersRound}
                            label="Echipe"
                            active={isActiveExact("/admin/teams")}
                        />
                        <NavItem
                            to="/admin/reports"
                            icon={BarChart2}
                            label="Rapoarte"
                            active={isActiveExact("/admin/reports")}
                        />
                        <NavItem
                            to="/admin/settings"
                            icon={Settings}
                            label="Setări"
                            active={isActiveExact("/admin/settings")}
                        />
                    </>
                )}
            </nav>

            {/* Logout */}
            <div className="border-t border-gray-100 py-3 font-bold">
                <NavItem
                    to="/profile"
                    icon={UserCircle}
                    label="Profil"
                    active={isActiveExact("/profile")}
                />
                <button
                    onClick={handleLogout}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg mx-2 w-[calc(100%-1rem)] text-gray-600 hover:bg-gray-100 hover:text-red-600 transition-colors`}
                >
                    <LogOut className="h-5 w-5 shrink-0" />
                    {!collapsed && <span className="text-base">Logout</span>}
                </button>
            </div>
        </aside>
    );
}
