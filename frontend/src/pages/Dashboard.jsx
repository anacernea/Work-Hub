import { useEffect, useState, useRef } from 'react';
import {useNavigate} from "react-router-dom";
import LeaveCalendar from "../components/ui/Calendar";
import LeaveTypeButton from "../components/ui/DropdownButton";
import {formatDateRo, getCurrentYear} from '../utils/dateUtils';
import { leaveTypeColors } from "../utils/colorsUtils";

import { Notification, Loader, LoadingOverlay } from '@mantine/core';
import { IconX, IconCheck, IconTrash } from '@tabler/icons-react';
import { DataTable } from 'mantine-datatable';
import {
    addLeaveRequest, deleteLeaveRequest, getLeaveRequestsByUserId, getLeaveTypes, getActiveLeaveTypes,
    getLeaveTypesByRequiresTrackingTrue, updateLeaveRequestStatus
} from "../api/LeaveApi";
import {getUserDaysById} from "../api/UserApi";

export default function Dashboard()
{
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [userDays, setUserDays] = useState(null);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [selectedRange, setSelectedRange] = useState([null, null]);
    const [requestedDays, setRequestedDays] = useState(0);
    const [leaveTypeId, setLeaveTypeId] = useState(null);
    const [leaveTypeName, setLeaveTypeName] = useState(null);
    const [message, setMessage] = useState(null);
    const [leaveSelectionMessage, setLeaveSelectionMessage] = useState(null);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [currentYear, setCurrentYear] = useState(getCurrentYear());
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const isLoading = isSubmitting || deletingId !== null;


    const ranges = (leaveRequests || []).map(req => {
        const today = new Date();
        const start = new Date(req.startDate);
        const end   = new Date(req.endDate);

        const variant = end < today ? 'past' : 'future';
        const leaveTypeId = req.leaveType.leaveTypeId;
        const leaveTypeName = req.leaveType.name;
        const requestedDays = req.requestedDays;
        const status = req.status;
        const isDone = status === 'EFECTUAT';

        return {
            id: req.leaveRequestId,
            start, end, variant, leaveTypeId, leaveTypeName, requestedDays, status, isDone
        };
    });

    useEffect(() =>
    {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login', { replace: true });
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        fetchUserDays(parsedUser.userId, currentYear);

        getLeaveRequestsByUserId(parsedUser.userId).then(data => setLeaveRequests(data));
        getActiveLeaveTypes().then(data => setLeaveTypes(data));

    }, [navigate]);

    useEffect( () => {
        if(selectedRange && leaveTypeId && requestedDays)
            setLeaveSelectionMessage({text: "Ai selectat " + requestedDays + " zile de " + leaveTypeName, type: "success"});
    }, [selectedRange, leaveTypeId, requestedDays]);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [message]);

    const fetchUserDays = async (userId, year) => {
        try {
            const leaveTypes = await getLeaveTypesByRequiresTrackingTrue(); // concediu odihnă + special
            const leaveTypeIds = leaveTypes.map(l => l.leaveTypeId);
            const results = [];

            for (const id of leaveTypeIds) {
                const data = await getUserDaysById(userId, id, year);

                results.push({
                    leaveTypeName: data.leaveType.name,
                    pastDays: data.leaveType.leaveTypeId === 1 ? data.pastDays : "-",
                    currentDays: data.currentDays,
                    usedDays: data.usedDays,
                    remainingDays: data.pastDays + data.currentDays - data.usedDays
                });
            }
            setUserDays(results);
        } catch (error) {
            console.error("Eroare fetch:", error);
        }
    };

    const handleRangeSelect = (range) => setSelectedRange(range);
    const handleDaysCalculated = (days) => setRequestedDays(days);

    const handleMarkAsDone = async (leaveRequestId, status) =>{
        try{
            await updateLeaveRequestStatus(leaveRequestId, status);

            setLeaveRequests(prev => prev.map(r => r.leaveRequestId === leaveRequestId
                        ? { ...r, status: status} : r));
        } catch (e) {
            console.error(e);
        }
    }

    const handleDeleteLeaveRequest = async (leaveRequestId) => {

        if (!window.confirm('Sigur vrei să anulezi această cerere?')) return;
        try{
            setDeletingId(leaveRequestId);
            await deleteLeaveRequest(leaveRequestId);
            setLeaveRequests(prev => prev.filter(r => r.leaveRequestId !== leaveRequestId)); //prob

            await fetchUserDays(user.userId, currentYear);
            setMessage({ text: 'Cererea a fost anulată.', type: 'success' });
        }
        catch (e)
        {
            console.error(e);
            setMessage({ text: 'Eroare la anularea cererii.', type: 'error' });
        }
        finally
        {
            setDeletingId(null);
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
            status: "SALVAT"
        };
        try{
            setIsSubmitting(true);
            await addLeaveRequest(body);

            setMessage({ text: "Cererea a fost trimisă!", type: "success" });

            await fetchUserDays(user.userId, currentYear);

            const updated = await getLeaveRequestsByUserId(user.userId);
            setLeaveRequests(updated);
            setLeaveTypeId(null);
            setLeaveTypeName(null);
        }
        catch(error)
        {
            console.error('Eroare: ', error);
            setMessage({text: "A apărut o eroare la trimiterea cererii.", type: "error"});
        }
        finally {
            setIsSubmitting(false);
        }
    }


    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <LoadingOverlay
                visible={isLoading}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: "oval", size: "lg" }}
            />

            <div className="flex justify-between items-center px-10 pt-6 pb-4">
                <h1 className="text-3xl font-bold text-[#a40433]">
                    {user ? `Buna, ${user.firstName} ${user.lastName}!` : "Bine ai venit!"}
                </h1>
            </div>


            {/* RÂND 1 – TABELUL, SINGUR PE LINIE */}
            <div className="px-10">
                <div className="bg-white p-4 rounded-xl shadow w-full">
                    <DataTable
                        className=" [&_tbody_tr:last-child]:border-b-0 "
                        borderRadius="sm"
                        striped
                        highlightOnHover
                        records={userDays}
                        idAccessor="leaveTypeName"
                        columns={[
                            { accessor: 'leaveTypeName', title: 'Tip concediu' },
                            { accessor: 'pastDays', title: 'Zile an precedent' },
                            { accessor: 'currentDays', title: 'Zile an curent' },
                            { accessor: 'usedDays', title: 'Zile utilizate' },
                            { accessor: 'remainingDays', title: 'Zile rămase' },
                        ]}
                    />
                </div>

            </div>

            {/* NOTIFICARE */}
            {message && (
                <div className="px-10 mt-4">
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

            {/* RAND 2: responsive - 1 col pe mobil, 2 col pe desktop */}
            <div className="px-10 mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-start">


                {/* COLOANA STÂNGA – CONCEDII SALVATE */}
                <div className="w-full order-2 lg:order-1">

                    <h2 className="text-xl font-semibold mb-4">Concedii salvate</h2>

                    {ranges && (
                        <div className="space-y-3">
                            {[...ranges]
                                .sort((a, b) => b.start - a.start || b.end - a.end)
                                .map((range) => (
                                    <div
                                        key={range.id}
                                        className="border rounded-xl bg-white shadow-sm px-4 py-3 transition-all duration-200
                                            hover:border-[#a40433] hover:shadow-md"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className="inline-block w-3 h-3 rounded-full"
                                                    style={{backgroundColor: leaveTypeColors[range.leaveTypeId]}}
                                                    //style = {{backgroundColor: "#a40433"}}
                                                ></span>
                                                <p className="font-medium text-gray-900">{range.leaveTypeName}</p>
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                {formatDateRo(range.start)} - {" "}{formatDateRo(range.end)}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Număr zile: {range.requestedDays}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Status: {range.status}
                                            </p>

                                            {!range.isDone && (
                                                <div className="mt-3 flex items-center gap-3 w-full">
                                                    <button
                                                        onClick={() => handleMarkAsDone(range.id, 'EFECTUAT')}
                                                        className="flex-1 bg-[#a40433] text-white px-4 py-2 rounded-md hover:bg-[#87032a] transition flex items-center justify-center gap-2"
                                                    >
                                                        <span>✓</span>
                                                        <span>Efectuat</span>
                                                    </button>

                                                    <button
                                                        onClick={() => handleDeleteLeaveRequest(range.id)}
                                                        className={`w-10 h-10 border border-red-300 text-red-500 rounded-md flex items-center justify-center transition
                                                            ${deletingId === range.id ? "opacity-60 cursor-not-allowed" : "hover:bg-red-50"}`}
                                                        title="Anulează cererea"
                                                    >
                                                        {deletingId === range.id ? <Loader size="xs" color="red" /> : <IconTrash size={18} />}

                                                    </button>
                                                </div>
                                            )}

                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </div>

                {/* COLOANA DREAPTA – SELECT + BUTON + CALENDAR + LEGENDĂ */}
                <div className="w-full flex flex-col gap-6 order-1 lg:order-2">

                    {/* MESAJ */}
                    {leaveSelectionMessage && (
                        <Notification
                            icon={leaveSelectionMessage.type === "success" ? <IconCheck size={20}/> :
                                <IconX size={20}/>}
                            color={leaveSelectionMessage.type === "success" ? "teal" : "red"}
                            withCloseButton
                            onClose={() => setLeaveSelectionMessage(null)}
                        >
                            {leaveSelectionMessage.text}
                        </Notification>
                    )}

                    {/* CARD TIP CONCEDIU */}
                    <div
                        className="bg-white rounded-xl shadow-sm p-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                Tip concediu
                            </p>

                            <LeaveTypeButton
                                value={leaveTypeId}
                                onChange={(value, label) => {
                                    setLeaveTypeId(value);
                                    setLeaveTypeName(label);
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            onClick={async () => {
                                setLeaveSelectionMessage(null);
                                await handleSubmit();
                            }}
                            className={`bg-[#a40433] text-white px-7 py-2.5 rounded-lg transition whitespace-nowrap
                                ${isSubmitting ? "opacity-70 cursor-not-allowed" : "hover:bg-[#87032a]"}`}
                        >
                            <span className="inline-flex items-center gap-2">
                                {isSubmitting && <Loader size="xs" color="white" />}
                                  {isSubmitting ? "Se salvează..." : "Salvează"}
                            </span>
                        </button>
                    </div>

                    {/* CARD CALENDAR + LEGENDĂ */}
                    <div className="bg-white rounded-xl shadow-sm p-6">

                        {/* TITLURI */}
                        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] mb-4 items-center">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                Selectează perioada
                            </p>

                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-10 items-start">

                            {/* WRAPPER CALENDAR */}
                            <div className="w-full">
                                <div className="inline-block scale-[1.1] origin-top-left pb-6">
                                    <LeaveCalendar
                                        onRangeSelect={handleRangeSelect}
                                        onDaysCalculated={handleDaysCalculated}
                                        ranges={ranges}
                                    />
                                </div>
                            </div>

                            {/* LEGENDĂ */}
                            <div className="flex flex-col gap-2 text-xs pt-1">

                                <p className="font-semibold text-gray-700 mb-1">
                                    Tipuri concediu
                                </p>

                                {leaveTypes.map((leaveType) => (
                                    <div
                                        key={leaveType.leaveTypeId}
                                        className="flex items-center gap-2"
                                    >
                                      <span
                                          className="h-2.5 w-2.5 rounded-sm"
                                          style={{background: leaveTypeColors[leaveType.leaveTypeId]}}
                                      />
                                        <span className="text-gray-700">
                                            {leaveType.name}
                                        </span>
                                    </div>
                                ))}

                                <div className="flex items-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-sm bg-red-500"/>
                                    <span className="text-gray-700">Zi liberă legală</span>
                                </div>

                            </div>

                        </div>

                    </div>
                </div>

                </div>
            </div>

        </div>
    );


}
