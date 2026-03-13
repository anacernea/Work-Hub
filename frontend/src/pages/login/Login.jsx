import {useEffect, useState} from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {Notification} from "@mantine/core";
import {IconCheck, IconX} from "@tabler/icons-react";
import {mainColor} from "../../utils/colorsUtils";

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
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Date de autentificare invalide!');
            }

            const { user, token } = await response.json();

            if (user && user.userId) {
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('token', token);
                if(user.temporaryPassword)
                {
                    console.log(user.temporaryPassword);
                    setMessage({text: 'Este recomandat sa schimbi parola temporară!', type: 'success'});
                    setTimeout(() => {
                        navigate('/dashboard');
                    }, 2000);
                }
                else{
                    navigate('/dashboard', { replace: true });
                }
            }

        } catch (error) {
            console.error('Eroare autentificare:', error);
            if (error.message.includes('Failed to fetch')) {
                setMessage({text: 'Eroare la conectare la server.', type: 'error'});
            } else {
                setMessage({text: 'Date de autentificare invalide!', type: 'error'});
            }
        }
    }

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 4000);

            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="flex flex-col items-center justify-start overflow-hidden pt-16">
           <h1
                className="mb-8 text-center"
                style={{
                    fontFamily: 'Calibri, sans-serif',
                    fontSize: '50px',
                    color: mainColor,
                    fontWeight: 'normal',
                }}
            >
                Global Business Associates
            </h1>

            {message && (
                <div className="mt-4 max-w-md w-full">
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

            <section className="max-w-md w-full p-6 border rounded shadow bg-white">
                <h2 className="text-2xl font-bold mb-6 text-center">Autentificare</h2>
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
                        placeholder="Parolă"
                        className="border px-4 py-2 rounded"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                    <button
                        type="submit"
                        className="bg-[#a40433] text-white py-2 rounded hover:bg-[#87032a] transition"
                    >
                        Loghează-te
                    </button>

                </form>

                <button
                    onClick={() => navigate('/change-password')}
                    className="mt-4 text-[#a40433] underline text-sm hover:text-[#87032a] block mx-auto"
                >
                    Schimbă parola temporară
                </button>


            </section>

        </div>

    )

}
