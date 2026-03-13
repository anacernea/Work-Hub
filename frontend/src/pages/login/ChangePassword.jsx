import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import {Notification} from "@mantine/core";
import {IconCheck, IconX} from "@tabler/icons-react";

export default function ChangePassword(){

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
                { method: 'PUT'}
            );

            if (!response.ok) {
                throw new Error('Email sau parolă incorecte!');
            }

            setMessage({ text: 'Parola a fost modificată!', type: 'success' });
            setTimeout(() => {
                navigate('/login');
            }, 3000);

        } catch (error) {
            console.error('Eroare:', error);
            setMessage({text: 'Email sau parolă temporară incorectă sau parola temporară a fost deja modificată!', type: 'error'});
        }
    }

    return (
        <div className="flex flex-col items-center justify-start overflow-hidden pt-16">
            <h1
                className="mb-8 text-center"
                style={{
                    fontFamily: 'Calibri, sans-serif',
                    fontSize: '50px',
                    color: '#a40433',
                    fontWeight: 'normal',
                }}
            >
                Global Business Associates
            </h1>

            {message && (
                <Notification
                    icon={message.type === "success" ? <IconCheck size={20} /> : <IconX size={20} />}
                    color={message.type === "success" ? "teal" : "red"}
                    withCloseButton
                    onClose={() => setMessage(null)}
                >
                    {message.text}
                </Notification>
            )}

            <section className="max-w-md w-full p-6 border rounded shadow bg-white">
                <h2 className="text-2xl font-bold mb-6 text-center">Schimbă parola temporară</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <input
                        type="email"
                        placeholder="Email"
                        className="border px-4 py-2 rounded"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Parolă temporară"
                        className="border px-4 py-2 rounded"
                        value={temporaryPassword}
                        onChange={e => setTemporaryPassword(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Parolă nouă"
                        className="border px-4 py-2 rounded"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        className="bg-[#a40433] text-white py-2 rounded hover:bg-[#87032a] transition"
                    >
                        Schimbă parola
                    </button>

                </form>

                <button
                    onClick={() => navigate('/login')}
                    className="mt-4 text-[#a40433] underline text-sm hover:text-[#87032a] block mx-auto"
                >
                    Înapoi la pagina de autentificare
                </button>
            </section>

        </div>
    )
}