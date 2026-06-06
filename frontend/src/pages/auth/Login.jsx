import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Notification } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import { mainColor } from "../../utils/colorsUtils";

export default function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()
    const [message, setMessage] = useState(null);

    const handleSubmit = async e => {
        e.preventDefault()

        try {
            const response = await fetch(
                `http://localhost:8080/GBALeave/api/v1/getUserByEmailAndPassword/${encodeURIComponent(email)}/${encodeURIComponent(password)}`,
                {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                }
            );

            if (!response.ok) {
                throw new Error('Date de autentificare invalide!');
            }

            const { user, token } = await response.json();

            if (user && user.userId) {
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('token', token);
                if (user.temporaryPassword) {
                    setMessage({ text: 'Este recomandat să schimbi parola temporară!', type: 'success' });
                    setTimeout(() => {
                        if (user.profile === "ADMIN" || user.profile === "ADMIN_MANAGER")
                            navigate('/admin/dashboard', { replace: true });
                        else if (user.profile === "MANAGER")
                            navigate('/manager/dashboard', { replace: true });
                        else
                            navigate('/dashboard', { replace: true });
                    }, 2000);
                } else {
                    if(user.profile === "ADMIN" || user.profile === "ADMIN_MANAGER")
                        navigate('/admin/dashboard', { replace: true });
                    else if (user.profile === "MANAGER")
                        navigate('/manager/dashboard', { replace: true });
                    else
                        navigate('/dashboard', { replace: true });
                }
            }

        } catch (error) {
            console.error('Eroare autentificare:', error);
            if (error.message.includes('Failed to fetch')) {
                setMessage({ text: 'Eroare la conectare la server.', type: 'error' });
            } else {
                setMessage({ text: 'Date de autentificare invalide!', type: 'error' });
            }
        }
    }

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 4000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="min-h-[calc(100vh-57px)] bg-gray-50 flex flex-col items-center justify-center px-6 py-16">
            <h1
                className="mb-2 text-center text-5xl font-light"
                style={{ fontFamily: 'Calibri, sans-serif', color: mainColor }}
            >
                Concediu Plus
            </h1>
            <p className="text-gray-500 mb-8 text-sm">Autentifică-te în contul tău</p>

            {message && (
                <div className="w-full max-w-md mb-4">
                    <Notification
                        icon={message.type === "success" ? <IconCheck size={20} /> : <IconX size={20} />}
                        color={message.type === "success" ? "teal" : "red"}
                        withCloseButton
                        onClose={() => setMessage(null)}
                    >
                        {message.text}
                    </Notification>
                </div>
            )}

            <div className="w-full max-w-md bg-white rounded-xl border border-gray-100 shadow-sm p-8">
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            placeholder=""
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Parolă</label>
                        <input
                            type="password"
                            placeholder=""
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="mt-1 bg-[#a40433] text-white py-2.5 rounded-lg font-semibold hover:bg-[#87032a] transition-colors"
                    >
                        Autentifică-te
                    </button>

                    <div className="text-center">
                        <button
                            type="button"
                            onClick={() => navigate('/forgot-password')}
                            className="text-sm text-gray-500 hover:text-[#a40433] transition-colors"
                        >
                            Ai uitat parola?
                        </button>
                    </div>
                </form>

                <div className="mt-5 pt-5 border-t border-gray-100 text-center">
                    <button
                        onClick={() => navigate('/register')}
                        className="text-sm text-[#a40433] hover:text-[#87032a] transition-colors"
                    >
                        Nu ai un cont? Înregistrează-te
                    </button>
                </div>
            </div>
        </div>
    )
}
