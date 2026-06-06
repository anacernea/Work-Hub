import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Notification } from "@mantine/core";
import { IconCheck, IconX, IconInfoCircle } from "@tabler/icons-react";
import { mainColor } from "../../utils/colorsUtils";

const PASSWORD_RULES = [
    { label: 'Minimum 8 caractere', test: p => p.length >= 8 },
    { label: 'Cel puțin o literă mare', test: p => /[A-Z]/.test(p) },
    { label: 'Cel puțin o literă mică', test: p => /[a-z]/.test(p) },
    { label: 'Cel puțin un caracter special', test: p => /[^A-Za-z0-9]/.test(p) },
]

export default function ResetPassword() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const navigate = useNavigate()

    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState(null)

    const passwordValid = PASSWORD_RULES.every(r => r.test(newPassword))

    useEffect(() => {
        if (!token) {
            setMessage({ text: 'Link de resetare invalid.', type: 'error' })
        }
    }, [token])

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 5000)
            return () => clearTimeout(timer)
        }
    }, [message])

    const handleSubmit = async e => {
        e.preventDefault()

        if (!passwordValid) {
            setMessage({ text: 'Parola nu respectă cerințele de securitate.', type: 'error' })
            return
        }

        if (newPassword !== confirmPassword) {
            setMessage({ text: 'Parolele nu coincid.', type: 'error' })
            return
        }

        setLoading(true)
        try {
            const response = await fetch(`http://localhost:8080/GBALeave/api/v1/resetPassword/${encodeURIComponent(token)}/${encodeURIComponent(newPassword)}`, {
                method: 'POST',
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.message || 'Eroare la resetarea parolei.')
            }

            setMessage({ text: 'Parola a fost resetată cu succes!', type: 'success' })
            setTimeout(() => navigate('/login'), 3000)
        } catch (error) {
            setMessage({ text: error.message, type: 'error' })
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-[calc(100vh-57px)] bg-gray-50 flex flex-col items-center justify-center px-6 py-16">
            <h1
                className="mb-2 text-center text-5xl font-light"
                style={{ fontFamily: 'Calibri, sans-serif', color: mainColor }}
            >
                Concediu Plus
            </h1>
            <p className="text-gray-500 mb-8 text-sm">Setează o parolă nouă</p>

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
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Parolă nouă</label>
                        <input
                            type="password"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            required
                        />
                        <div className="border rounded-lg px-3 py-2 mt-0.5">
                            <p className="text-xs font-medium mb-1 flex items-center gap-1">
                                <IconInfoCircle size={13} /> Cerințe parolă:
                            </p>
                            <ul className="space-y-0.5">
                                {PASSWORD_RULES.map(rule => {
                                    const met = newPassword.length > 0 && rule.test(newPassword)
                                    return (
                                        <li key={rule.label} className={`text-xs flex items-center gap-1 ${met ? 'text-green-600' : 'text-gray-500'}`}>
                                            {met ? <IconCheck size={11} /> : <span className="w-[11px] text-center">•</span>}
                                            {rule.label}
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Confirmă parola</label>
                        <input
                            type="password"
                            className={`border px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition ${
                                confirmPassword && confirmPassword !== newPassword ? 'border-red-300' : 'border-gray-200'
                            }`}
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            required
                        />
                        {confirmPassword && confirmPassword !== newPassword && (
                            <p className="text-xs text-red-500">Parolele nu coincid.</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !token}
                        className="mt-1 bg-[#a40433] text-white py-2.5 rounded-lg font-semibold hover:bg-[#87032a] transition-colors disabled:opacity-60"
                    >
                        {loading ? 'Se salvează...' : 'Salvează parola'}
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
