import { useEffect, useState } from 'react';
import {useNavigate} from "react-router-dom";
import LeaveCalendar from "../components/ui/Calendar";
import LeaveTypeButton from "../components/ui/DropdownButton";
import {formatDateRo} from '../utils/dateUtils';
import { getLeaveTypeColor } from "../utils/colorsUtils";

import { Notification, Loader, LoadingOverlay } from '@mantine/core';
import { IconX, IconCheck, IconTrash, IconEdit } from '@tabler/icons-react';
import { DataTable } from 'mantine-datatable';
import { addLeaveRequest, deleteLeaveRequest, getLeaveRequestsByUserId, getActiveLeaveTypes, getUserLeaveBalancesByUserId, updateApprovedLeaveRequest } from "../api/LeaveApi";

const STATUS_BADGE = {
    PENDING:  { label: 'În așteptare', cls: 'bg-yellow-100 text-yellow-800' },
    APPROVED: { label: 'Aprobat',      cls: 'bg-green-100  text-green-800'  },
    REJECTED: { label: 'Respins',      cls: 'bg-red-100    text-red-800'    },
    CANCELLED: { label: 'Anulat', cls: 'bg-gray-100 text-gray-500' },
};

const TABS = [
    { key: 'PENDING',   label: 'În așteptare' },
    { key: 'APPROVED',  label: 'Aprobate' },
    { key: 'REJECTED',  label: 'Respinse' },
    { key: 'CANCELLED', label: 'Anulate' },
];

export default function Dashboard()
{
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [userLeaveBalances, setUserLeaveBalances] = useState(null);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [selectedRange, setSelectedRange] = useState([null, null]);
    const [requestedDays, setRequestedDays] = useState(0);
    const [leaveTypeId, setLeaveTypeId] = useState(null);
    const [leaveTypeName, setLeaveTypeName] = useState(null);
    const [message, setMessage] = useState(null);
    const [leaveSelectionMessage, setLeaveSelectionMessage] = useState(null);
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [activeTab, setActiveTab] = useState('PENDING');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [editPanel, setEditPanel] = useState(null);
    const [editEndDate, setEditEndDate] = useState('');
    const [isEditSubmitting, setIsEditSubmitting] = useState(false);
    const isLoading = isSubmitting || deletingId !== null || isEditSubmitting;

    const currentYear = new Date().getFullYear();
    const ranges = (leaveRequests || [])
        .filter(req => new Date(req.startDate).getFullYear() === currentYear)
        .map(req => {
            const today = new Date();
            const start = new Date(req.startDate);
            const end   = new Date(req.endDate);
            const variant = end < today ? 'past' : 'future';

            return {
                id: req.leaveRequestId,
                start, end, variant,
                leaveTypeId: req.leaveType.leaveTypeId,
                leaveTypeTemplateId: req.leaveType.leaveTypeTemplate?.leaveTypeTemplateId ?? null,
                leaveTypeName: req.leaveType.name,
                requestedDays: req.requestedDays,
                status: req.status,
                comment: req.comment,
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

        fetchUserLeaveBalances(parsedUser.userId);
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

    const fetchUserLeaveBalances = async (userId) => {
        try {
            const balances = await getUserLeaveBalancesByUserId(userId);
            const results = balances.map(b => ({
                id: b.userLeaveBalanceId,
                leaveTypeName: b.leaveType.name,
                type: b.type === "CURRENT" ? "Curent" : "Reportat",
                sourceYear: b.sourceYear ?? "-",
                grantedDays: b.grantedDays ?? 0,
                usedDays: b.usedDays ?? 0,
                remainingDays: (b.grantedDays ?? 0) - (b.usedDays ?? 0),
                validUntil: b.validUntil ?? "-",
            }));
            setUserLeaveBalances(results);
        } catch (error) {
            console.error("Eroare fetch:", error);
        }
    };

    const handleRangeSelect = (range) => setSelectedRange(range);
    const handleDaysCalculated = (days) => setRequestedDays(days);

    const handleDeleteLeaveRequest = async (leaveRequestId) => {
        const req = leaveRequests.find(r => r.leaveRequestId === leaveRequestId);
        if (req?.status === 'APPROVED' && req.endDate && new Date(req.endDate) < new Date(new Date().toDateString())) {
            setMessage({ text: 'Nu poți anula un concediu aprobat care s-a încheiat.', type: 'error' });
            return;
        }
        if (!window.confirm('Sigur vrei să anulezi această cerere?')) return;
        try {
            setDeletingId(leaveRequestId);
            await deleteLeaveRequest(leaveRequestId);
            const wasApproved = leaveRequests.find(r => r.leaveRequestId === leaveRequestId)?.status === 'APPROVED';
            if (wasApproved) {
                setLeaveRequests(prev => prev.map(r =>
                    r.leaveRequestId === leaveRequestId ? { ...r, status: 'CANCELLED' } : r
                ));
            } else {
                setLeaveRequests(prev => prev.filter(r => r.leaveRequestId !== leaveRequestId));
            }
            await fetchUserLeaveBalances(user.userId);
            setMessage({ text: 'Cererea a fost anulată.', type: 'success' });
        } catch (e) {
            console.error(e);
            setMessage({ text: 'Eroare la anularea cererii.', type: 'error' });
        } finally {
            setDeletingId(null);
        }
    };

    const toInputDate = (date) => {
        const d = new Date(date);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const openEditPanel = (range) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startDate = new Date(range.start);
        const isOngoing = startDate <= today && range.end >= today;
        const minDate = isOngoing ? toInputDate(today) : toInputDate(range.start);
        setEditPanel({ id: range.id, oldEndDate: range.end, startDate: range.start, minDate });
        const proposed = new Date(range.end);
        proposed.setDate(proposed.getDate() - 1);
        const proposedStr = toInputDate(proposed);
        setEditEndDate(proposedStr >= minDate ? proposedStr : minDate);
    };

    const cancelEdit = () => {
        setEditPanel(null);
        setEditEndDate('');
    };

    const submitEdit = async () => {
        if (!editPanel) return;
        try {
            setIsEditSubmitting(true);
            const updated = await updateApprovedLeaveRequest(editPanel.id, editEndDate);
            setLeaveRequests(prev => prev.map(r =>
                r.leaveRequestId === editPanel.id
                    ? { ...r, endDate: updated.endDate, requestedDays: updated.requestedDays }
                    : r
            ));
            await fetchUserLeaveBalances(user.userId);
            setMessage({ text: 'Cererea a fost modificată.', type: 'success' });
            setEditPanel(null);
            setEditEndDate('');
        } catch (e) {
            console.error(e);
            const msgMap = {
                CANNOT_EDIT_PAST_LEAVE: 'Nu poți edita un concediu care s-a încheiat.',
                CANNOT_EDIT_PAST_DAYS: 'Poți edita doar zilele din viitor (începând cu mâine).',
                INVALID_DATE: 'Dată invalidă.',
                INVALID_STATUS: 'Cererea nu este aprobată.',
            };
            setMessage({ text: msgMap[e?.errorCode] || 'Eroare la modificarea cererii.', type: 'error' });
        } finally {
            setIsEditSubmitting(false);
        }
    };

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

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (new Date(selectedRange[0]) < today) {
            setMessage({ text: "Nu poți face cereri de concediu pentru date din trecut.", type: "error" });
            return;
        }

        const hasOverlap = leaveRequests
            .filter(r => r.status === 'PENDING' || r.status === 'APPROVED')
            .some(r => {
                const rStart = new Date(r.startDate);
                const rEnd   = new Date(r.endDate);
                return new Date(selectedRange[0]) <= rEnd && new Date(selectedRange[1]) >= rStart;
            });
        if (hasOverlap) {
            setMessage({ text: "Ai deja un concediu în această perioadă.", type: "error" });
            return;
        }

        const body = {
            user: {userId: user.userId},
            leaveType: {leaveTypeId: leaveTypeId},
            startDate: selectedRange[0],
            endDate: selectedRange[1],
            requestedDays: requestedDays,
            status: "PENDING"
        };
        try {
            setIsSubmitting(true);
            await addLeaveRequest(body);
            setMessage({ text: "Cererea a fost trimisă!", type: "success" });
            await fetchUserLeaveBalances(user.userId);
            const updated = await getLeaveRequestsByUserId(user.userId);
            setLeaveRequests(updated);
            setLeaveTypeId(null);
            setLeaveTypeName(null);
        } catch(error) {
            console.error('Eroare: ', error);
            const msgMap = {
                INSUFFICIENT_BALANCE: "Nu ai destule zile de concediu disponibile.",
                OVERLAP_EXISTS:        "Ai deja un concediu în această perioadă.",
                BALANCE_NOT_FOUND:     "Nu a fost găsit un sold de concediu pentru tipul selectat.",
            };
            const text = msgMap[error.errorCode] || error.message || "A apărut o eroare la trimiterea cererii.";
            setMessage({ text, type: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <LoadingOverlay
                visible={isLoading}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: "oval", size: "lg" }}
            />

            <div className="px-10 pt-6 pb-4" />


            {/* RÂND 1 – TABEL*/}
            <div className="px-10">
                <div className="bg-white p-4 rounded-xl shadow w-full">
                    <DataTable
                        className=" [&_tbody_tr:last-child]:border-b-0 "
                        borderRadius="sm"
                        striped
                        highlightOnHover
                        records={userLeaveBalances}
                        idAccessor="id"
                        columns={[
                            { accessor: 'leaveTypeName', title: 'Tip concediu' },
                            { accessor: 'type', title: 'Curent/ Reportat', width: 140 },
                            { accessor: 'sourceYear', title: 'An sursă', width: 100 },
                            { accessor: 'grantedDays', title: 'Zile acordate', width: 130 },
                            { accessor: 'usedDays', title: 'Zile utilizate', width: 130 },
                            { accessor: 'remainingDays', title: 'Zile rămase', width: 120 },
                            { accessor: 'validUntil', title: 'Valabil până la', width: 145 },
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

                {/* COLOANA STÂNGA – CERERI */}
                <div className="w-full order-2 lg:order-1">

                    <h2 className="text-xl font-semibold mb-4">Cererile mele de concediu</h2>

                    {/* Tabs */}
                    <div className="border-b border-gray-200 mb-4">
                        <div className="flex">
                            {TABS.map(tab => {
                                const count = ranges.filter(r => r.status === tab.key).length;
                                return (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition border-b-2 -mb-px
                                            ${activeTab === tab.key
                                                ? 'border-[#a40433] text-[#a40433]'
                                                : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                    >
                                        {tab.label}
                                        {tab.key === 'PENDING' && count > 0 && (
                                            <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                                                {count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {(() => {
                        const filtered = [...ranges]
                            .filter(r => r.status === activeTab)
                            .sort((a, b) => b.start - a.start || b.end - a.end);

                        if (filtered.length === 0) {
                            return <p className="text-gray-500 text-sm">Nu există cereri în această categorie.</p>;
                        }

                        return (
                            <div className="space-y-3">
                                {filtered.map((range) => {
                                    const badge = STATUS_BADGE[range.status] ?? { label: range.status, cls: 'bg-gray-100 text-gray-700' };
                                    const today = new Date(); today.setHours(0,0,0,0);
                                    const isPast = range.end < today;
                                    const isEditOpen = editPanel?.id === range.id;
                                    return (
                                        <div
                                            key={range.id}
                                            className="border rounded-xl bg-white shadow-sm px-4 py-3 transition-all duration-200
                                                hover:border-[#a40433] hover:shadow-md"
                                        >
                                            <div className="flex items-center gap-2 mb-2">
                                                <span
                                                    className="inline-block w-3 h-3 rounded-full shrink-0"
                                                    style={{backgroundColor: getLeaveTypeColor(range.leaveTypeId, range.leaveTypeTemplateId)}}
                                                />
                                                <p className="font-medium text-gray-900">{range.leaveTypeName}</p>
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                {formatDateRo(range.start)} – {formatDateRo(range.end)}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Număr zile: {range.requestedDays}
                                            </p>
                                            <div className="mt-2 flex items-center justify-between">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit ${badge.cls}`}>
                                                        {badge.label}
                                                    </span>
                                                    {range.comment && (
                                                        <p className="text-xs text-gray-500 italic">
                                                            Comentariu: {range.comment}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    {range.status === 'APPROVED' && !isPast && !isEditOpen && (
                                                        <button
                                                            onClick={() => openEditPanel(range)}
                                                            className="shrink-0 w-9 h-9 border border-blue-300 text-blue-500 rounded-md flex items-center justify-center transition hover:bg-blue-50"
                                                            title="Editează cererea (reduce zile)"
                                                        >
                                                            <IconEdit size={16} />
                                                        </button>
                                                    )}
                                                    {(range.status === 'PENDING' || range.status === 'APPROVED') && (
                                                        <button
                                                            onClick={() => handleDeleteLeaveRequest(range.id)}
                                                            className={`shrink-0 w-9 h-9 border border-red-300 text-red-500 rounded-md flex items-center justify-center transition
                                                                ${deletingId === range.id ? "opacity-60 cursor-not-allowed" : "hover:bg-red-50"}`}
                                                            title="Anulează cererea"
                                                        >
                                                            {deletingId === range.id ? <Loader size="xs" color="red" /> : <IconTrash size={16} />}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Panel editare */}
                                            {isEditOpen && (
                                                <div className="mt-3 border-t pt-3">
                                                    <p className="text-sm text-gray-600 mb-2">
                                                        Selectează noua dată de sfârșit (doar în minus):
                                                    </p>
                                                    <input
                                                        type="date"
                                                        value={editEndDate}
                                                        min={editPanel.minDate}
                                                        max={toInputDate(new Date(range.end.getTime() - 86400000))}
                                                        onChange={e => setEditEndDate(e.target.value)}
                                                        className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#a40433] focus:border-transparent"
                                                    />
                                                    <div className="flex gap-2 mt-2">
                                                        <button
                                                            onClick={submitEdit}
                                                            disabled={isEditSubmitting || !editEndDate}
                                                            className={`px-4 py-1.5 text-sm font-medium text-white bg-[#a40433] rounded-lg transition
                                                                ${isEditSubmitting || !editEndDate ? 'opacity-60 cursor-not-allowed' : 'hover:bg-[#87032a]'}`}
                                                        >
                                                            <span className="inline-flex items-center gap-1.5">
                                                                {isEditSubmitting && <Loader size="xs" color="white" />}
                                                                Confirmă
                                                            </span>
                                                        </button>
                                                        <button
                                                            onClick={cancelEdit}
                                                            disabled={isEditSubmitting}
                                                            className="px-4 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                                                        >
                                                            Anulează
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })()}
                </div>

                {/* COLOANA DREAPTA – SELECT + BUTON + CALENDAR + LEGENDĂ */}
                <div className="w-full flex flex-col gap-6 order-1 lg:order-2">

                    {leaveSelectionMessage && (
                        <Notification
                            icon={leaveSelectionMessage.type === "success" ? <IconCheck size={20}/> : <IconX size={20}/>}
                            color={leaveSelectionMessage.type === "success" ? "teal" : "red"}
                            withCloseButton
                            onClose={() => setLeaveSelectionMessage(null)}
                        >
                            {leaveSelectionMessage.text}
                        </Notification>
                    )}

                    {/* CARD TIP CONCEDIU */}
                    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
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
                                {isSubmitting ? "Se trimite..." : "Trimite cererea"}
                            </span>
                        </button>
                    </div>

                    {/* CARD CALENDAR + LEGENDĂ */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] mb-4 items-center">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                Selectează perioada
                            </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-10 items-start">
                            <div className="w-full">
                                <div className="inline-block scale-[1.1] origin-top-left pb-6">
                                    <LeaveCalendar
                                        onRangeSelect={handleRangeSelect}
                                        onDaysCalculated={handleDaysCalculated}
                                        ranges={ranges.filter(r => r.status === 'APPROVED')}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2 text-xs pt-1">
                                <p className="font-semibold text-gray-700 mb-1">
                                    Tipuri concediu
                                </p>
                                {leaveTypes.map((leaveType) => (
                                    <div key={leaveType.leaveTypeId} className="flex items-center gap-2">
                                        <span
                                            className="h-2.5 w-2.5 rounded-sm"
                                            style={{background: getLeaveTypeColor(leaveType.leaveTypeId, leaveType.leaveTypeTemplate?.leaveTypeTemplateId)}}
                                        />
                                        <span className="text-gray-700">{leaveType.name}</span>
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
