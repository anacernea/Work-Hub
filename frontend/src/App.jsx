import {BrowserRouter as Router, Routes, Route, useLocation} from 'react-router-dom';
import { useState } from 'react';
import Login from './pages/login/Login';
import AdminSettings from "./pages/admin/AdminSettings";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Register from "./pages/login/Register";
import Dashboard from "./pages/Dashboard";
import TeamCalendar from "./pages/TeamCalendar";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerTeam from "./pages/manager/ManagerTeam";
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
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/admin/settings" element={<AdminSettings />} />
                            <Route path="/admin/dashboard" element={<AdminDashboard />} />
                            <Route path="/team-calendar" element={<TeamCalendar />} />
                            <Route path="/manager/dashboard" element={<ManagerDashboard />} />
                            <Route path="/manager/team" element={<ManagerTeam />} />
                            <Route path="/profile" element={<UserProfile />} />
                        </Routes>
                    </main>

                    <footer className="bg-gray-100 py-4 text-center text-sm text-gray-600">
                        Concediu Plus &copy; 2026 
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
