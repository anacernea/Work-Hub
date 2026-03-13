import {BrowserRouter as Router, Routes, Route, Navigate, useLocation} from 'react-router-dom';
import Login from './pages/login/Login';
import AdminUserDays from "./pages/admin/AdminUserDays";
import ChangePassword from "./pages/login/ChangePassword";
import Dashboard from "./pages/Dashboard";
import TeamCalendar from "./pages/TeamCalendar";
import AdminUsers from "./pages/admin/AdminUsers";
import {Navbar} from "./components/Navbar";

function AppLayout() {
    const location = useLocation();
    const hideNavbar = location.pathname === "/login";

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            {!hideNavbar && <Navbar />}

            <main className="flex-grow container mx-auto px-24 py-8">
                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/admin/user-days" element={<AdminUserDays />} />
                    <Route path="/admin/users" element={<AdminUsers />} />
                    <Route path="/change-password" element={<ChangePassword />} />
                    <Route path="/team-calendar" element={<TeamCalendar />} />
                </Routes>
            </main>

            <footer className="bg-gray-100 py-4 text-center text-sm text-gray-600">
                &copy; 2025 GBA. Toate drepturile rezervate.
            </footer>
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