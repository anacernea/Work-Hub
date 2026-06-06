import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Notification } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import { mainColor } from "../../utils/colorsUtils";

export default function ForgotPassword() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState(null)
    const navigate = useNavigate()

    const handleSubmit = async e => {
        e.preventDefault()
        setLoading(true)
        try {
            await fetch(`http://localhost:8080/GBALeave/api/v1/requestPasswordReset/${encodeURIComponent(email)}`, {
                method: 'POST',
            })
        } catch (_) {
        } finally {
            setLoading(false)
            setMessage({ text: 'Dacă adresa de email există, vei primi un link de resetare.', type: 'success' })
        }
    }

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 6000)
            return () => clearTimeout(timer)
        }
    }, [message])

    return (
        <div className="min-h-[calc(100vh-57px)] bg-gray-50 flex flex-col items-center justify-center px-6 py-16">
            <h1
                className="mb-2 text-center text-5xl font-light"
                style={{ fontFamily: 'Calibri, sans-serif', color: mainColor }}
            >
                Concediu Plus
            </h1>
            <p className="text-gray-500 mb-8 text-sm">Resetare parolă</p>

            {message && (
                <div className="w-full max-w-md mb-4">
                    <Notification
                        icon={message.type === 'success' ? <IconCheck size={20} /> : <IconX size={20} />}
                        color={message.type === 'success' ? 'teal' : 'red'}
                        withCloseButton
                        onClose={() => setMessage(null)}
                    >
                        {message.text}
                    </Notification>
                </div>
            )}

            <div className="w-full max-w-md bg-white rounded-xl border border-gray-100 shadow-sm p-8">
                <p className="text-sm text-gray-600 mb-5">
                    Introdu adresa de email și vei primi un link de resetare a parolei.
                </p>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-1 bg-[#a40433] text-white py-2.5 rounded-lg font-semibold hover:bg-[#87032a] transition-colors disabled:opacity-60"
                    >
                        {loading ? 'Se trimite...' : 'Trimite'}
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
