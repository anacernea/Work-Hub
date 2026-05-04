import {useEffect, useState, useMemo} from 'react';
import { DataTable } from 'mantine-datatable';
import 'mantine-datatable/styles.layer.css';
import {Select, NumberInput, TextInput, Notification} from '@mantine/core';
import {IconCheck, IconSearch, IconX} from "@tabler/icons-react";
import {useNavigate} from "react-router-dom";
import {getUsers, getUserStatusOptions} from "../../api/UserApi";
import {getUserLeaveBalances, updateUserLeaveBalance} from "../../api/LeaveApi";



export default function AdminUserDays() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const [records, setRecords] = useState([]);
    const [statusOptions, setStatusOptions] = useState([]);
    const [leaveTypeOptions, setLeaveTypeOptions] = useState([]);
    const [yearOptions, setYearOptions] = useState([]);

    const [selectedYear, setSelectedYear] = useState("ALL");
    const [selectedLeaveType, setSelectedLeaveType] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [search, setSearch] = useState("");

    const [message, setMessage] = useState(null);

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();
        return records.filter((r) => {
            const matchYear = selectedYear === "ALL" || String(r.sourceYear) === selectedYear;
            const matchLeaveType = selectedLeaveType === "ALL" || String(r.leaveTypeId) === selectedLeaveType;
            const matchStatus = selectedStatus === "ALL" || r.userStatus === selectedStatus;
            const matchSearch =
                q === "" ||
                String(r.firstName ?? "").toLowerCase().includes(q) ||
                String(r.lastName ?? "").toLowerCase().includes(q) ||
                String(r.userId ?? "").includes(q);
            return matchYear && matchLeaveType && matchStatus && matchSearch;
        });
    }, [records, search, selectedYear, selectedLeaveType, selectedStatus]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login', { replace: true });
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate('/login', { replace: true });
            return;
        }
        setUser(parsedUser);

        Promise.all([
            getUsers(),
            getUserStatusOptions(),
            getUserLeaveBalances(),
        ]).then(([usersData, statusData, balancesData]) => {
            const userMap = new Map(usersData.map(u => [u.userId, u]));

            setStatusOptions([
                { value: "ALL", label: "Toate" },
                ...statusData.map(x => ({
                    value: x,
                    label: x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()
                }))
            ]);

            const leaveTypeMap = new Map();
            const yearSet = new Set();

            const formatted = balancesData.map((b) => {
                const u = userMap.get(b.user.userId);
                leaveTypeMap.set(b.leaveType.leaveTypeId, b.leaveType.name);
                yearSet.add(b.sourceYear);
                return {
                    userLeaveBalanceId: b.userLeaveBalanceId,
                    userId: b.user.userId,
                    firstName: u?.firstName ?? "-",
                    lastName: u?.lastName ?? "-",
                    userStatus: u?.status ?? "-",
                    leaveTypeId: b.leaveType.leaveTypeId,
                    leaveTypeName: b.leaveType.name,
                    sourceYear: b.sourceYear,
                    balanceType: b.type,
                    grantedDays: b.grantedDays,
                    usedDays: b.usedDays,
                    remainingDays: (b.grantedDays ?? 0) - (b.usedDays ?? 0),
                    validFrom: b.validFrom,
                    validUntil: b.validUntil,
                };
            });

            formatted.sort((a, b) => {
                if (a.userId !== b.userId) return a.userId - b.userId;
                if (a.sourceYear !== b.sourceYear) return b.sourceYear - a.sourceYear;
                return a.leaveTypeId - b.leaveTypeId;
            });

            setRecords(formatted);

            setLeaveTypeOptions([
                { value: "ALL", label: "Toate" },
                ...[...leaveTypeMap.entries()].map(([id, name]) => ({
                    value: String(id),
                    label: name,
                }))
            ]);

            const sortedYears = [...yearSet].sort((a, b) => b - a);
            setYearOptions([
                { value: "ALL", label: "Toți anii" },
                ...sortedYears.map(y => ({ value: String(y), label: String(y) }))
            ]);
        }).catch(err => console.error("Eroare fetch:", err));
    }, [navigate]);

    const handleGrantedDaysChange = async (balanceId, value) => {
        const prevRecords = records;
        setRecords(prev =>
            prev.map(r => {
                if (r.userLeaveBalanceId !== balanceId) return r;
                const newGranted = Number(value ?? 0);
                return { ...r, grantedDays: newGranted, remainingDays: newGranted - (r.usedDays ?? 0) };
            })
        );
        try {
            await updateUserLeaveBalance(balanceId, Number(value ?? 0), null);
            setMessage({ text: 'Zilele acordate au fost actualizate cu succes!', type: 'success' });
        } catch (err) {
            console.error(err);
            setRecords(prevRecords);
            setMessage({ text: 'Eroare la actualizarea zilelor acordate!', type: 'error' });
        }
    };

    const handleValidUntilChange = async (balanceId, dateStr) => {
        const prevRecords = records;
        const value = dateStr || null;
        setRecords(prev =>
            prev.map(r => r.userLeaveBalanceId !== balanceId ? r : { ...r, validUntil: value })
        );
        try {
            await updateUserLeaveBalance(balanceId, null, value);
            setMessage({ text: 'Data de expirare a fost actualizată cu succes!', type: 'success' });
        } catch (err) {
            console.error(err);
            setRecords(prevRecords);
            setMessage({ text: 'Eroare la actualizarea datei de expirare!', type: 'error' });
        }
    };

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="grid grid-cols-1 gap-3 p-6 lg:flex lg:justify-between lg:items-start lg:p-6">
                <div>
                    <h1 className="text-3xl font-bold text-[#a40433] mb-8">
                        Balanțe zile concediu
                    </h1>

                    <div className="grid grid-cols-1 gap-3 lg:flex lg:items-end lg:gap-3 lg:mb-4">

                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">An</p>
                            <Select
                                className="w-48"
                                placeholder="Alege anul"
                                data={yearOptions}
                                value={selectedYear}
                                onChange={(v) => setSelectedYear(v ?? "ALL")}
                            />
                        </div>

                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Tip concediu</p>
                            <Select
                                className="w-56"
                                placeholder="Selectează tipul"
                                data={leaveTypeOptions}
                                value={selectedLeaveType}
                                onChange={(v) => setSelectedLeaveType(v ?? "ALL")}
                            />
                        </div>

                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Status</p>
                            <Select
                                className="w-56"
                                placeholder="Selectează statusul"
                                data={statusOptions}
                                value={selectedStatus}
                                onChange={(v) => setSelectedStatus(v ?? "ALL")}
                            />
                        </div>

                        <div>
                            <p className="lg:invisible text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Caută</p>
                            <TextInput
                                value={search}
                                onChange={(e) => setSearch(e.currentTarget.value)}
                                placeholder="Caută după nume, prenume sau id"
                                leftSection={<IconSearch size={16}/>}
                                className="w-full flex-1 min-w-[320px]"
                                rightSection={search ? <button onClick={() => setSearch("")}>×</button> : null}
                            />
                        </div>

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
                    </div>
                </div>
            </div>

            <div className="min-h-screen bg-gray-50 flex flex-col px-8">
                <DataTable
                    withTableBorder
                    borderRadius="sm"
                    withColumnBorders
                    striped
                    highlightOnHover
                    idAccessor="userLeaveBalanceId"
                    records={filteredRecords}
                    columns={[
                        { accessor: "userLeaveBalanceId", title: "Id" },
                        { accessor: "userId", title: "Id user" },
                        { accessor: "lastName", title: "Nume" },
                        { accessor: "firstName", title: "Prenume" },
                        { accessor: "userStatus", title: "Status", render: (r) => r.userStatus.charAt(0).toUpperCase() + r.userStatus.slice(1).toLowerCase() },
                        { accessor: "leaveTypeName", title: "Tip concediu" },
                        { accessor: "sourceYear", title: "An" },
                        { accessor: "balanceType", title: "Tip balanță" },
                        {
                            accessor: "grantedDays",
                            title: "Zile acordate",
                            render: (record) => (
                                <NumberInput
                                    value={Number(record.grantedDays ?? 0)}
                                    onChange={(v) => handleGrantedDaysChange(record.userLeaveBalanceId, v)}
                                    min={0}
                                    step={1}
                                    size="xs"
                                    w={100}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            ),
                        },
                        { accessor: "usedDays", title: "Zile utilizate" },
                        { accessor: "remainingDays", title: "Zile rămase" },
                        { accessor: "validFrom", title: "Valabil de la" },
                        {
                            accessor: "validUntil",
                            title: "Valabil până la",
                            render: (record) => (
                                <input
                                    type="date"
                                    className="border border-gray-300 px-2 py-1 rounded focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 text-sm"
                                    value={record.validUntil ?? ""}
                                    onChange={(e) => handleValidUntilChange(record.userLeaveBalanceId, e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </div>
    );
}
