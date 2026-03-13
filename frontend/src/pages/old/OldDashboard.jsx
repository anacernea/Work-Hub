import { useEffect, useState, useRef } from 'react';
import {useNavigate} from "react-router-dom";
import LeaveCalendar from "../../components/ui/Calendar";
import LeaveTypeButton from "../../components/ui/DropdownButton";
import { Notification, Text, Paper } from '@mantine/core';
import { IconX, IconCheck } from '@tabler/icons-react';
import { DataTable } from 'mantine-datatable';

export default function OldDashboard()
{
    const [user, setUser] = useState(null);
    const [remainingDays, setRemainingDays] = useState([]);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const navigate = useNavigate();
    const [selectedRange, setSelectedRange] = useState([null, null]);
    const [requestedDays, setRequestedDays] = useState(0);
    const [leaveTypeId, setLeaveTypeId] = useState(null);
    const [leaveTypeName, setLeaveTypeName] = useState(null);
    const [message, setMessage] = useState(null);
    const pathLeaveRequest = `http://localhost:8080/GBALeave/api/v1/addLeaveRequest`;

    const ranges = (leaveRequests || []).map(req => {
        const today = new Date();
        const start = new Date(req.startDate);
        const end   = new Date(req.endDate);

        const variant = end < today ? 'past' : 'future';
        const leaveTypeName = req.leaveType.name;
        const requestedDays = req.requestedDays;
        return {
            id: req.leaveRequestId,
            start, end, variant, leaveTypeName, requestedDays
        };
    });

    useEffect(() =>
    {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        fetchRemainingDays(parsedUser.userId);
        fetchLeaveRequests(parsedUser.userId);

    }, [navigate]);

    useEffect( () => {
        if(selectedRange && leaveTypeId && requestedDays)
            setMessage({text: "Ai selectat " + requestedDays + " zile de " + leaveTypeName, type: "success"});
    }, [selectedRange, leaveTypeId, requestedDays]);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 4000);

            return () => clearTimeout(timer);
        }
    }, [message]);

    const fetchRemainingDays = async (userId) =>{
        try{
            const response = await fetch(`http://localhost:8080/GBALeave/api/v1/getRemainingDays/${userId}`);
            if (!response.ok) {
                throw new Error('Eroare');
            }
            const data = await response.json();
            setRemainingDays(data);
        }
        catch(error){
            console.error('Eroare fetch: ', error);
        }
    };

    const fetchLeaveRequests = async (userId) =>{
        try{
            const response = await fetch(`http://localhost:8080/GBALeave/api/v1/getLeaveRequestsByUserId/${userId}`);
            if (!response.ok) {
                throw new Error('Eroare');
            }
            const data = await response.json();
            setLeaveRequests(data);
        }
        catch(error){
            console.error('Eroare fetch: ', error);
        }
    };

    const handleRangeSelect = (range) => setSelectedRange(range);
    const handleDaysCalculated = (days) => setRequestedDays(days);

    const handleDeleteLeaveRequest = async (leaveRequestId) => {

        if (!window.confirm('Sigur vrei să anulezi această cerere?')) return;
        try{
            const response = await fetch(`http://localhost:8080/GBALeave/api/v1/deleteLeaveRequest/${leaveRequestId}`, {
                method: 'DELETE',
            });

            if (!response.ok){
                throw new Error('Nu s-a putut șterge');
            }
            setLeaveRequests(prev => prev.filter(r => r.leaveRequestId !== leaveRequestId));

            await fetchRemainingDays(user.userId);

            setMessage({ text: 'Cererea a fost anulată.', type: 'success' });
        } catch (e) {
            console.error(e);
            setMessage({ text: 'Eroare la anularea cererii.', type: 'error' });
        }

    }

    const handleSubmit = async() =>
    {
        if (!selectedRange[0] || !selectedRange[1]) {
            setMessage({text: "Selecteaza un interval de date!", type: "error"});
            return;
        }

        if (!leaveTypeId) {
            setMessage({text: "Selecteaza tipul concediului!", type: "error"});
            return;
        }

        const body = {
            user: {userId: user.userId},
            leaveType: {leaveTypeId: leaveTypeId},
            startDate: selectedRange[0],
            endDate: selectedRange[1],
            requestedDays: requestedDays,
            status: "Pending"
        };
        try{
            const response = await fetch(pathLeaveRequest, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            if (!response.ok) {
                throw new Error("Eroare la trimiterea cererii");
            }
            setMessage({ text: "Cererea a fost trimisă!", type: "success" });

            await fetchRemainingDays(user.userId);
            await fetchLeaveRequests(user.userId);

        }
        catch(error)
        {
            console.error('Eroare: ', error);
            setMessage({text: "A apărut o eroare la trimiterea cererii.", type: "error"});
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('user')
        navigate('/login')
    }

    const userDays = [
        {
            leaveType: 'Concediu normal',
            pastDays: 3,
            currentDays: 21,
            usedDays: 10,
            remainingDays: 14
        },
        {
            leaveType: 'Concediu special',
            pastDays: 0,
            currentDays: 4,
            usedDays: 1,
            remainingDays: 3
        }];
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="flex justify-between items-start p-6">
                <div>
                    <h1 className="text-3xl font-bold text-[#a40433] mb-2">
                        {user ? `Bine ai venit, ${user.firstName} ${user.lastName}!` : 'Bine ai venit!'}
                    </h1>

                    <div>
                        <DataTable
                        withTableBorder
                        borderRadius="sm"
                        withColumnBorders
                        striped
                        highlightOnHover
                        // idAccessor="userId"
                        records={userDays}
                        columns={[
                            {accessor: 'leaveType', title: 'Tip concediu'},
                            {accessor: 'pastDays', title: 'Zile an precedent'},
                            {accessor: 'currentDays', title: 'Zile an curent'},
                            {accessor: 'usedDays', title: 'Zile utilizate'},
                            {accessor: 'remainingDays', title: 'Zile ramase'},
                        ]}
                    /></div>

                    {ranges && (
                        <div className="mt-4">
                            <h2 className="text-lg font-semibold text-gray-900 mb-2">Concedii viitoare</h2>

                            {ranges.filter(r => r.variant === 'future').length === 0 ? (
                                <p className="text-sm text-gray-600">Nu ai concedii viitoare.</p>
                            ) : (
                                <ul className="space-y-3">
                                    {[...ranges]
                                        .filter(range => range.variant === "future")
                                        .sort((a, b) => a.start - b.start || a.end - b.end)
                                        .map((range) => (
                                            <li
                                                key={range.id}
                                                className="flex items-center justify-between rounded-lg border bg-white px-4 py-3 shadow-sm"
                                            >
                                                <div>
                                                    <p className="font-medium text-gray-900">{range.leaveTypeName}</p>
                                                    <p className="text-sm text-gray-600">
                                                        {range.requestedDays} zile: {range.start.toISOString().split("T")[0]} → {range.end.toISOString().split("T")[0]}
                                                    </p>
                                                </div>

                                                <button
                                                    onClick={() => handleDeleteLeaveRequest(range.id)}
                                                    className="bg-[#a40433] text-white px-3 py-1.5 rounded hover:bg-[#87032a] transition"
                                                    title="Anulează cererea"
                                                >
                                                    Anulează
                                                </button>
                                            </li>
                                        ))}
                                </ul>
                            )}
                        </div>
                    )}


                </div>

                <button
                    onClick={handleLogout}
                    className="bg-[#a40433] text-white px-6 py-2 rounded hover:bg-[#87032a] transition"
                >
                    Logout
                </button>
            </div>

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

            <div className="flex-grow flex justify-start px-6 mt-8">

                <div className="flex items-start gap-16 transform">
                    <LeaveCalendar
                        onRangeSelect={handleRangeSelect}
                        onDaysCalculated={handleDaysCalculated}
                        ranges = {ranges}
                    />

                    <div className="flex flex-col gap-4">
                        <LeaveTypeButton
                            value={leaveTypeId}
                            onChange={(value, label) => {setLeaveTypeId(value), setLeaveTypeName(label)}}
                        />

                        <button
                            type="submit"
                            onClick={handleSubmit}
                            className="bg-[#a40433] text-white px-6 py-2 rounded hover:bg-[#87032a] transition"
                        >
                            Trimite cererea
                        </button>
                    </div>
                </div>
            </div>

            <div className="inline-flex flex-col gap-2 p-3">
                <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded" style={{background: '#fbe6eb'}}/>
                    <span>Concediu trecut</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded" style={{background: '#d1e7e0'}}/>
                    <span>Concediu viitor</span>
                </div>

                <div className="flex items-center gap-2">
                    <span
                        className="inline-block w-2 border-t-4 rounded-sm align-middle"
                        style={{ borderColor: 'var(--mantine-color-red-6)' }}
                        aria-hidden="true"
                    />
                    <span>Zi libera legala</span>
                </div>
            </div>


        </div>
    );


}
