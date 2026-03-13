import {useEffect, useState} from 'react';
import { DataTable } from 'mantine-datatable';
import 'mantine-datatable/styles.layer.css';
import { Select } from '@mantine/core';
import {useNavigate} from "react-router-dom";

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const [users, setUsers] = useState(null);
    const varCurrentYear = 2026; //de schimbat in fiecare an
    const [years, setYears] = useState(null);
    const [selectedYear, setSelectedYear] = useState(null);

    useEffect(() =>
    {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== 'admin') {
            navigate('/login');
            return;
        }
        setUser(parsedUser);

        fetchYears();
        fetchData();

    }, [navigate]);

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [selectedYear]);

    const fetchYears = async () => {
        try{
            const response = await fetch(`http://localhost:8080/GBALeave/api/v1/getAllYears`);
            const data = await response.json();

            const yearOptions = data.map(year => ({
                value: year.toString(),
                label: year.toString(),
            }));

            setYears(yearOptions);
        }
        catch(error){
            console.error('Eroare fetch: ', error);
        }
    }

    const fetchData = async() =>{
        try{
            const responseUsers = await fetch(`http://localhost:8080/GBALeave/api/v1/getAllUsers`);
            const dataUsers = await responseUsers.json();

            const responseUserDays = await fetch(`http://localhost:8080/GBALeave/api/v1/getAllUserDays`);
            const dataUserDays = await responseUserDays.json();

            let dataYearHistory = [];
            if (selectedYear) {
                const responseYearHistory = await fetch(
                    `http://localhost:8080/GBALeave/api/v1/getAllUserDaysYearHistory/${selectedYear}`
                );
                dataYearHistory = await responseYearHistory.json();
            }
            else
            {
                const responseYearHistory = await fetch(
                    `http://localhost:8080/GBALeave/api/v1/getAllUserDaysYearHistory/${varCurrentYear}`
                );
                dataYearHistory = await responseYearHistory.json();
            }

            const combined = dataUsers.map((user) => {
                const userDays = dataUserDays.find(u => u.user.userId === user.userId);
                const userDaysHistory = dataYearHistory.find(u => u.user.userId === user.userId);

                //const current = userDaysHistory.currentYear;
                const current = (userDaysHistory.year === varCurrentYear);

                if(current)
                    return {
                        userId: user.userId,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        remainingDays: userDays.remainingDays ?? 0,
                        totalDays: userDaysHistory.totalDays ?? 0,
                        validated: userDaysHistory.validated,
                    };
                else
                    return{
                        userId: user.userId,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        remainingDays: userDaysHistory.remainingDaysAtEndOfYear ?? 0,
                        totalDays: userDaysHistory.totalDays ?? 0,
                        validated: userDaysHistory.validated,
                    }
            });
            setUsers(combined);
        }
        catch(error){
            console.error('Eroare fetch: ', error);
        }
    };

    const handleTotalDaysChange = async (userId, year, days) => {
        try {
            const response = await fetch(
                `http://localhost:8080/GBALeave/api/v1/updateTotalDays/${userId}/${year}/${days}`,
                { method: 'PUT' }
            );

            if (!response.ok) throw new Error('Eroare la actualizarea zilelor totale');

        } catch (error) {
            console.error('Eroare: ', error);
        }
    };

    const handleValidate = async (userId, year) =>
    {
        try {
            console.log("Apel validare pentru:", userId, year);
            const response = await fetch(
                `http://localhost:8080/GBALeave/api/v1/updateValidated/${userId}/${year}`,
                { method: 'PUT' }
            );

            if (!response.ok) throw new Error('Eroare la actualizarea validarii');

            setUsers((prev) =>
                prev.map((u) => (u.userId === userId ? { ...u, validated: true } : u))
            );


        } catch (error) {
            console.error('Eroare:', error);
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        navigate('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="flex justify-between items-start p-6">
                <div>
                    <h1 className="text-3xl font-bold text-[#a40433] mb-2">
                        Admin dashboard
                    </h1>

                    <Select
                        className="w-40"
                        label="An"
                        placeholder="Alege anul"
                        data={years}
                        value={selectedYear}
                        onChange={setSelectedYear}
                        clearable
                    />
                    <p
                        className={`text-gray-800 text-lg font-medium ${
                            Number(selectedYear || varCurrentYear) === varCurrentYear
                                ? 'text-green-700'
                                : 'text-gray-600'
                        }`}
                    >
                        {Number(selectedYear || varCurrentYear) === varCurrentYear
                            ? 'Tabel activ: zilele de concediu se actualizează automat în funcție de cereri'
                            : `Raport informativ: situația concediilor din anul ${selectedYear}`}
                    </p>

                </div>

                <button
                    onClick={handleLogout}
                    className="bg-[#a40433] text-white px-6 py-2 rounded hover:bg-[#87032a] transition"
                >
                    Logout
                </button>

            </div>


            <div className="min-h-screen bg-gray-50 flex flex-col px-8">
                <DataTable
                    withTableBorder
                    borderRadius="sm"
                    withColumnBorders
                    striped
                    highlightOnHover
                    idAccessor="userId"
                    records={users}
                    columns={[
                        { accessor: 'userId', title: 'Id' },
                        { accessor: 'lastName', title: 'Nume' },
                        { accessor: 'firstName', title: 'Prenume' },
                        {
                            accessor: 'remainingDays',
                            //title: 'Zile rămase de consumat in anul curent'
                            title:
                                Number(selectedYear || varCurrentYear) === varCurrentYear
                                    ? `Zile de consumat în anul ${varCurrentYear}`
                                    : `Zile rămase la finalul anului ${selectedYear}`,
                        },
                        {
                            accessor: 'totalDays',
                            title: 'Zile totale an curent + ani anteriori',
                            render: (record) =>
                                record.validated ? (
                                    <span>{record.totalDays}</span>
                                ):(
                                    <input
                                        type="number"
                                        min="0"
                                        value={record.totalDays ?? ''}
                                        onChange={(e) => {
                                            const newValue = e.target.value;
                                            setUsers(prev =>
                                                prev.map(u =>
                                                    u.userId === record.userId ? { ...u, totalDays: newValue } : u
                                                )
                                            );
                                            handleTotalDaysChange(record.userId, selectedYear || varCurrentYear, newValue);
                                        }}
                                    />
                                )
                        },
                        {
                            accessor: 'validated',
                            title: 'Validează',
                            render: (record) =>
                                record.validated ? (
                                    <span> validat </span>
                                ): (
                                    <button
                                        onClick={() => handleValidate(record.userId, selectedYear || varCurrentYear)}
                                        className="bg-[#a40433] text-white px-3 py-1.5 rounded hover:bg-[#87032a] transition"
                                        title="Valideaza"
                                    >
                                        Validează
                                    </button>
                                )
                        }
                    ]}
                />
            </div>
        </div>
    );
}
