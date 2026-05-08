import { useEffect, useState, useMemo } from 'react';
import { DataTable } from 'mantine-datatable';
import 'mantine-datatable/styles.layer.css';
import { Select, TextInput, NumberInput, Notification } from '@mantine/core';
import { IconSearch, IconCheck, IconX } from '@tabler/icons-react';
import { getUsersByTeam } from '../../../api/UserApi';
import { getUserLeaveBalances, updateUserLeaveBalance } from '../../../api/LeaveApi';

export default function TeamUserDays() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [leaveTypeOptions, setLeaveTypeOptions] = useState([]);
    const [yearOptions, setYearOptions] = useState([]);

    const [selectedYear, setSelectedYear] = useState("ALL");
    const [selectedLeaveType, setSelectedLeaveType] = useState("ALL");
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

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

    const fetchData = async () => {
        setLoading(true);
        try {
            const [members, allBalances] = await Promise.all([
                getUsersByTeam(),
                getUserLeaveBalances(),
            ]);

            const memberIds = new Set(members.map(m => m.userId));
            const userMap = new Map(members.map(m => [m.userId, m]));
            const teamBalances = allBalances.filter(b => memberIds.has(b.user.userId));

            const leaveTypeMap = new Map();
            const yearSet = new Set();

            const formatted = teamBalances.map(b => {
                const u = userMap.get(b.user.userId);
                leaveTypeMap.set(b.leaveType.leaveTypeId, b.leaveType.name);
                yearSet.add(b.sourceYear);
                return {
                    userLeaveBalanceId: b.userLeaveBalanceId,
                    userId: b.user.userId,
                    firstName: u?.firstName ?? '-',
                    lastName: u?.lastName ?? '-',
                    leaveTypeId: b.leaveType.leaveTypeId,
                    leaveTypeName: b.leaveType.name,
                    sourceYear: b.sourceYear,
                    balanceType: b.type,
                    grantedDays: b.grantedDays ?? 0,
                    usedDays: b.usedDays ?? 0,
                    remainingDays: (b.grantedDays ?? 0) - (b.usedDays ?? 0),
                    validFrom: b.validFrom ?? '-',
                    validUntil: b.validUntil ?? '-',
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
                })),
            ]);

            setYearOptions([
                { value: "ALL", label: "Toți anii" },
                ...[...yearSet].sort((a, b) => b - a).map(y => ({
                    value: String(y),
                    label: String(y),
                })),
            ]);
        } catch (err) {
            console.error('Eroare fetch:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();
        return records.filter(r => {
            const matchYear = selectedYear === "ALL" || String(r.sourceYear) === selectedYear;
            const matchLeaveType = selectedLeaveType === "ALL" || String(r.leaveTypeId) === selectedLeaveType;
            const matchSearch =
                q === "" ||
                String(r.firstName).toLowerCase().includes(q) ||
                String(r.lastName).toLowerCase().includes(q) ||
                String(r.userId).includes(q);
            return matchYear && matchLeaveType && matchSearch;
        });
    }, [records, search, selectedYear, selectedLeaveType]);

    return (
        <div>
            <div className="flex flex-wrap gap-3 mb-4 items-end">
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">An</p>
                    <Select
                        className="w-40"
                        placeholder="Alege anul"
                        data={yearOptions}
                        value={selectedYear}
                        onChange={v => setSelectedYear(v ?? "ALL")}
                    />
                </div>
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Tip concediu</p>
                    <Select
                        className="w-56"
                        placeholder="Selectează tipul"
                        data={leaveTypeOptions}
                        value={selectedLeaveType}
                        onChange={v => setSelectedLeaveType(v ?? "ALL")}
                    />
                </div>
                <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Caută</p>
                    <TextInput
                        value={search}
                        onChange={e => setSearch(e.currentTarget.value)}
                        placeholder="Caută după nume sau id"
                        leftSection={<IconSearch size={16} />}
                        className="w-72"
                        rightSection={search ? <button onClick={() => setSearch("")}>×</button> : null}
                    />
                </div>
                {message && (
                    <div className="mt-2">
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
            </div>

            <DataTable
                withTableBorder
                borderRadius="sm"
                withColumnBorders
                striped
                highlightOnHover
                fetching={loading}
                idAccessor="userLeaveBalanceId"
                records={filteredRecords}
                noRecordsText="Nu există date pentru echipă."
                columns={[
                    { accessor: "lastName",      title: "Nume",            render: r => `${r.lastName} ${r.firstName}`                    },
                    { accessor: "leaveTypeName", title: "Tip concediu"                                                                    },
                    { accessor: "sourceYear",    title: "An",              width: 80  },
                    { accessor: "balanceType",   title: "Tip balanță",     width: 120 },
                    {
                        accessor: "grantedDays",
                        title: "Zile acordate",
                        width: 130,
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
                    { accessor: "usedDays",      title: "Zile utilizate",  width: 120 },
                    { accessor: "remainingDays", title: "Zile rămase",     width: 110 },
                    { accessor: "validFrom",     title: "Valabil de la",   width: 120 },
                    { accessor: "validUntil",    title: "Valabil până la", width: 130 },
                ]}
            />
        </div>
    );
}
