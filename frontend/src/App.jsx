import {BrowserRouter as Router, Routes, Route, useLocation} from 'react-router-dom';
import { useState } from 'react';
import Login from './pages/login/Login';
import AdminUserDays from "./pages/admin/AdminUserDays";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminTeams from "./pages/admin/AdminTeams";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import ChangePassword from "./pages/login/ChangePassword";
import Register from "./pages/login/Register";
import Dashboard from "./pages/Dashboard";
import TeamCalendar from "./pages/TeamCalendar";
import ManagerApprovals from "./pages/manager/ManagerApprovals";
import ManagerTeam from "./pages/manager/ManagerTeam";
import ManagerReports from "./pages/manager/ManagerReports";
import UserProfile from "./pages/UserProfile";
import LandingPage from "./pages/LandingPage";
import {Navbar} from "./components/Navbar";
import {PublicNavbar} from "./components/PublicNavbar";

const PUBLIC_PATHS = ["/", "/login", "/register", "/change-password"];

function AppLayout() {
    const location = useLocation();
    const isPublic = PUBLIC_PATHS.includes(location.pathname);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {isPublic && <PublicNavbar />}

            <div className="flex flex-1 min-h-0">
                {!isPublic && (
                    <Navbar
                        collapsed={sidebarCollapsed}
                        onToggle={() => setSidebarCollapsed((c) => !c)}
                    />
                )}

                <div className="flex flex-col flex-1 min-w-0">
                    <main className={`flex-grow ${!isPublic ? "px-10 py-8" : ""}`}>
                        <Routes>
                            <Route path="/" element={<LandingPage />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/change-password" element={<ChangePassword />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/admin/user-days" element={<AdminUserDays />} />
                            <Route path="/admin/users" element={<AdminUsers />} />
                            <Route path="/admin/teams" element={<AdminTeams />} />
                            <Route path="/admin/reports" element={<AdminReports />} />
                            <Route path="/admin/settings" element={<AdminSettings />} />
                            <Route path="/team-calendar" element={<TeamCalendar />} />
                            <Route path="/manager/approvals" element={<ManagerApprovals />} />
                            <Route path="/manager/team" element={<ManagerTeam />} />
                            <Route path="/manager/reports" element={<ManagerReports />} />
                            <Route path="/profile" element={<UserProfile />} />
                        </Routes>
                    </main>

                    <footer className="bg-gray-100 py-4 text-center text-sm text-gray-600">
                        &copy; 2026 Concediu Plus. Toate drepturile rezervate.
                    </footer>
                </div>
            </div>
        </div>
    );
}

export default function App() {
    return (
        <Router>
            <AppLayout />
        </Router>
    );
}
