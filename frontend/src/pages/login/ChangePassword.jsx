import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Notification } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";

export default function ChangePassword() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [temporaryPassword, setTemporaryPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState(null);

    const handleSubmit = async e => {
        e.preventDefault()

        try {
            const response = await fetch(
                `http://localhost:8080/GBALeave/api/v1/updatePassword/${encodeURIComponent(email)}/${encodeURIComponent(temporaryPassword)}/${encodeURIComponent(newPassword)}`,
                { method: 'PUT' }
            );

            if (!response.ok) {
                throw new Error('Email sau parolă incorecte!');
            }

            setMessage({ text: 'Parola a fost modificată!', type: 'success' });
            setTimeout(() => navigate('/login'), 3000);

        } catch (error) {
            console.error('Eroare:', error);
            setMessage({ text: 'Email sau parolă temporară incorectă sau parola temporară a fost deja modificată!', type: 'error' });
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
                style={{ fontFamily: 'Calibri, sans-serif', color: '#a40433' }}
            >
                Concediu Plus
            </h1>
            <p className="text-gray-500 mb-8 text-sm">Setează o nouă parolă pentru contul tău</p>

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
                            placeholder="adresa@email.com"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Parolă temporară</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={temporaryPassword}
                            onChange={e => setTemporaryPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Parolă nouă</label>
                        <input
                            type="password"
                            placeholder="••••••••"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="mt-1 bg-[#a40433] text-white py-2.5 rounded-lg font-semibold hover:bg-[#87032a] transition-colors"
                    >
                        Schimbă parola
                    </button>
                </form>

                <div className="mt-5 pt-5 border-t border-gray-100 text-center">
                    <button
                        onClick={() => navigate('/login')}
                        className="text-sm text-[#a40433] hover:text-[#87032a] transition-colors"
                    >
                        Înapoi la autentificare
                    </button>
                </div>
            </div>
        </div>
    )
}
