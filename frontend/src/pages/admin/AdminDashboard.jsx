import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IconUsers, IconUser, IconX } from "@tabler/icons-react";
import { getTeams } from "../../api/CompanyApi";
import { getActiveUsers } from "../../api/UserApi";
import { getLeaveTypes } from "../../api/LeaveApi";
import { getLeaveTypeColor } from "../../utils/colorsUtils";

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [teams, setTeams] = useState([]);
    const [users, setUsers] = useState([]);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [roadmapDismissed, setRoadmapDismissed] = useState(
        () => localStorage.getItem("roadmap_dismissed") === "true"
    );

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) { navigate("/login", { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true }); return;
        }
        Promise.all([getTeams(), getActiveUsers(), getLeaveTypes()])
            .then(([t, u, lt]) => { setTeams(t); setUsers(u); setLeaveTypes(lt); })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [navigate]);

    const membersOf = (teamId) => users.filter(u => u.team?.teamId === teamId);

    const dismissRoadmap = () => {
        localStorage.setItem("roadmap_dismissed", "true");
        setRoadmapDismissed(true);
    };

    const openRoadmap = () => {
        localStorage.setItem("roadmap_dismissed", "false");
        setRoadmapDismissed(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <span className="text-sm text-gray-400">Se încarcă...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">

            <div className="flex justify-between items-center px-6 pt-6 pb-6">
                <h1 className="text-3xl font-bold text-[#a40433]">
                    {user.company?.name}
                </h1>
                {roadmapDismissed && (
                    <button
                        onClick={openRoadmap}
                        className="w-7 h-7 rounded-full border border-gray-300 bg-white text-gray-500 hover:text-[#a40433] hover:border-[#a40433] transition-colors text-sm font-semibold flex items-center justify-center shadow-sm"
                        aria-label="Ajutor configurare"
                    >
                        ?
                    </button>
                )}
            </div>

            {!roadmapDismissed && (
                <div className="mx-6 mb-2 bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5 relative">
                    <button
                        onClick={dismissRoadmap}
                        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"
                        aria-label="Închide"
                    >
                        <IconX size={16} />
                    </button>

                    <p className="font-semibold text-gray-800 mb-3">Bine ai venit pe platforma Concediu Plus!</p>
                    <p className="text-sm text-gray-500 mb-6">Urmează acești pași pentru a configura datele organizației.</p>

                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-20">

                        <div className="flex flex-col gap-1.5">
                            <p className="text-sm text-gray-500 mb-3">1. Pentru început, configurează regulile principale:</p>
                            <Link to="/admin/settings?tab=general" className="text-sm text-[#a40433] hover:underline">
                                Configurează setările companiei
                            </Link>
                            <Link to="/admin/settings?tab=leaveTypes" className="text-sm text-[#a40433] hover:underline">
                                Configurează tipurile de concediu
                            </Link>
                            <Link to="/admin/settings?tab=freeDays" className="text-sm text-[#a40433] hover:underline">
                                Configurează zilele libere
                            </Link>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <p className="text-sm text-gray-500 mb-3">2. Odată ce ai configurat sistemul, adaugă date:</p>
                            <Link to="/admin/settings?tab=employees" className="text-sm text-[#a40433] hover:underline">
                                Adaugă angajați
                            </Link>
                            <Link to="/admin/settings?tab=teams" className="text-sm text-[#a40433] hover:underline">
                                Adaugă echipe
                            </Link>
                        </div>

                        <div className="flex flex-col gap-1.5 text-gray-500">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Observații</p>
                            <p className="text-sm">Un angajat poate avea cererile aprobate automat sau de către managerul echipei din care face parte.</p>
                            <p className="text-sm">Toți angajații care au nevoie de aprobare pentru cereri de concediu trebuie sa aparțină unei echipe.</p>
                            <p className="text-sm">Un angajat poate sa fie managerul unei echipe doar dacă are rolul de manager.</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="px-6 py-6 flex flex-col gap-10">

                {/* ECHIPE */}
                <section>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
                        Echipe
                    </p>
                    {teams.length === 0 ? (
                        <p className="text-sm text-gray-400">Nu există echipe.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {teams.map(team => {
                                const members = membersOf(team.teamId);
                                return (
                                    <div
                                        key={team.teamId}
                                        className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                                                {team.name}
                                            </h3>
                                        </div>

                                        <div>
                                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                Manager
                                            </span>
                                            <p className="text-sm text-gray-700 mt-0.5">
                                                {team.manager
                                                    ? `${team.manager.firstName} ${team.manager.lastName}`
                                                    : <span className="italic text-gray-400">Fără manager</span>}
                                            </p>
                                        </div>

                                        <div>
                                            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                Membri ({members.length})
                                            </span>
                                            {members.length === 0 ? (
                                                <p className="text-sm text-gray-400 italic mt-0.5">Niciun membru</p>
                                            ) : (
                                                <ul className="mt-2 flex flex-col gap-1.5">
                                                    {members.map(m => (
                                                        <li key={m.userId} className="flex items-center gap-2">
                                                            <div className="w-5 h-5 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                                                <IconUser size={11} className="text-gray-500" />
                                                            </div>
                                                            <span className="text-sm text-gray-700">
                                                                {m.firstName} {m.lastName}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <hr className="border-gray-200" />

                {/* TIPURI DE CONCEDIU */}
                <section>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
                        Tipuri de concediu
                    </p>
                    {leaveTypes.length === 0 ? (
                        <p className="text-sm text-gray-400">Nu există tipuri de concediu.</p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {leaveTypes.map(lt => {
                                const color = getLeaveTypeColor(
                                    lt.leaveTypeId,
                                    lt.leaveTypeTemplate?.leaveTypeTemplateId
                                );
                                const isActive = lt.status === "ACTIV";
                                return (
                                    <div
                                        key={lt.leaveTypeId}
                                        className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="inline-block w-3 h-3 rounded-full shrink-0"
                                                style={{backgroundColor: color}}
                                            />
                                            

                                            <h3 className="font-semibold text-gray-900 text-sm leading-tight">
                                                {lt.name}
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                            <div>
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    Zile implicite
                                                </span>
                                                <p className="text-sm text-gray-700 mt-0.5">
                                                    {lt.defaultDays ?? "—"}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    Status
                                                </span>
                                                <p className="text-sm text-gray-700 mt-0.5">
                                                    {isActive ? "Activ" : "Inactiv"}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    Reportare
                                                </span>
                                                <p className="text-sm text-gray-700 mt-0.5">
                                                    {lt.allowsCarryover ? "Da" : "Nu"}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
                                                    Urmărire zile
                                                </span>
                                                <p className="text-sm text-gray-700 mt-0.5">
                                                    {lt.requiresTracking ? "Da" : "Nu"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

            </div>
        </div>
    );
}
