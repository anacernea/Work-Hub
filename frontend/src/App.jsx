import {BrowserRouter as Router, Routes, Route, Navigate, useLocation} from 'react-router-dom';
import { useState } from 'react';
import Login from './pages/login/Login';
import AdminUserDays from "./pages/admin/AdminUserDays";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminTeams from "./pages/admin/AdminTeams";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import ChangePassword from "./pages/login/ChangePassword";
import Dashboard from "./pages/Dashboard";
import TeamCalendar from "./pages/TeamCalendar";
import ManagerApprovals from "./pages/manager/ManagerApprovals";
import ManagerTeam from "./pages/manager/ManagerTeam";
import ManagerReports from "./pages/manager/ManagerReports";
import UserProfile from "./pages/UserProfile";
import {Navbar} from "./components/Navbar";

function AppLayout() {
    const location = useLocation();
    const hideNavbar = location.pathname === "/login" || location.pathname === "/change-password";
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className="flex min-h-screen bg-gray-50">
            {!hideNavbar && (
                <Navbar
                    collapsed={sidebarCollapsed}
                    onToggle={() => setSidebarCollapsed((c) => !c)}
                />
            )}

            <div className="flex flex-col flex-1 min-w-0">
                <main className="flex-grow px-10 py-8">
                    <Routes>
                        <Route path="/" element={<Navigate to="/login" replace />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/admin/user-days" element={<AdminUserDays />} />
                        <Route path="/admin/users" element={<AdminUsers />} />
                        <Route path="/admin/teams" element={<AdminTeams />} />
                        <Route path="/admin/reports" element={<AdminReports />} />
                        <Route path="/admin/settings" element={<AdminSettings />} />
                        <Route path="/change-password" element={<ChangePassword />} />
                        <Route path="/team-calendar" element={<TeamCalendar />} />
                        <Route path="/manager/approvals" element={<ManagerApprovals />} />
                        <Route path="/manager/team" element={<ManagerTeam />} />
                        <Route path="/manager/reports" element={<ManagerReports />} />
                        <Route path="/profile" element={<UserProfile />} />
                    </Routes>
                </main>

                <footer className="bg-gray-100 py-4 text-center text-sm text-gray-600">
                    &copy; 2026 Work Hub. Toate drepturile rezervate.
                </footer>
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