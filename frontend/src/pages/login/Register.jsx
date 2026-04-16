import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Notification } from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import { mainColor } from "../../utils/colorsUtils";
import { addCompany } from "../../api/CompanyApi";

export default function Register() {
    const [companyName, setCompanyName] = useState('')
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState(null)
    const navigate = useNavigate()

    const handleSubmit = async e => {
        e.preventDefault()

        try {
            const body = {
                company: { name: companyName },
                user: { firstName, lastName, email },
                password,
            }
            await addCompany(body)

            setMessage({ text: 'Compania a fost înregistrată cu succes!', type: 'success' })
            setTimeout(() => navigate('/login'), 2000)
        } catch (error) {
            console.error('Eroare înregistrare:', error)
            if (error.message.includes('Failed to fetch')) {
                setMessage({ text: 'Eroare la conectare la server.', type: 'error' })
            } else {
                setMessage({ text: 'Înregistrarea a eșuat. Verificați datele introduse.', type: 'error' })
            }
        }
    }

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 4000)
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
            <p className="text-gray-500 mb-8 text-sm">Înregistrează organizația ta</p>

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
                        <label className="text-sm font-medium text-gray-700">Nume companie</label>
                        <input
                            type="text"
                            placeholder="Ex: Acme SRL"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={companyName}
                            onChange={e => setCompanyName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Prenume</label>
                        <input
                            type="text"
                            placeholder="Ex: Ion"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={firstName}
                            onChange={e => setFirstName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-gray-700">Nume</label>
                        <input
                            type="text"
                            placeholder="Ex: Popescu"
                            className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 focus:border-[#a40433] transition"
                            value={lastName}
                            onChange={e => setLastName(e.target.value)}
                            required
                        />
                    </div>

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
                        <label className="text-sm font-medium text-gray-700">Parolă</label>
                        <input
                            type="password"
                            placeholder="••••••••"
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
                        Înregistrează organizația
                    </button>
                </form>

                <div className="mt-5 pt-5 border-t border-gray-100 text-center">
                    <button
                        onClick={() => navigate('/login')}
                        className="text-sm text-[#a40433] hover:text-[#87032a] transition-colors"
                    >
                        Ai deja un cont? Autentifică-te
                    </button>
                </div>
            </div>
        </div>
    )
}
