import {useEffect, useState, useMemo} from 'react';
import { DataTable } from 'mantine-datatable';
import 'mantine-datatable/styles.layer.css';
import {Select, NumberInput, TextInput, Notification} from '@mantine/core';
import {IconCheck, IconSearch, IconX} from "@tabler/icons-react";
import {useNavigate} from "react-router-dom";
import {getCurrentYear} from "../../utils/dateUtils";
import {getUserDaysByLeaveTypeIdAndYear, getUsers, getUserStatusOptions, getYears, updateCurrentDays} from "../../api/UserApi";
import {getLeaveTypesByRequiresTrackingTrue} from "../../api/LeaveApi";


export default function AdminUserDays() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [records, setRecords] = useState([]);
    const [years, setYears] = useState([]);
    const [leaveTypeOptions, setLeaveTypeOptions] = useState([]);
    const [statusOptions, setStatusOptions] = useState([]);

    const [selectedYear, setSelectedYear] = useState(getCurrentYear().toString());
    const [selectedLeaveType, setSelectedLeaveType] = useState("ALL");
    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [search, setSearch] = useState("");

    const [message, setMessage] = useState(null);

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();

        return records.filter((r) => {
            // filtre
            const matchLeaveType =
                selectedLeaveType === "ALL" || String(r.leaveTypeId) === selectedLeaveType;

            const matchStatus =
                selectedStatus === "ALL" || String(r.status) === selectedStatus;

            // search
            const matchSearch =
                q === "" ||
                String(r.firstName ?? "").toLowerCase().includes(q) ||
                String(r.lastName ?? "").toLowerCase().includes(q) ||
                String(r.userId ?? "").includes(q);

            return matchLeaveType && matchStatus && matchSearch;
        });
    }, [records, search, selectedLeaveType, selectedStatus]);


    useEffect(() =>
    {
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

        getUsers().then(data => setUsers(data));
        getYears().then(data => {
            const yearOptions = data.map(year => ({
                value: year.toString(),
                label: year.toString(),
            }));

            setYears(yearOptions);
        });

        getUserStatusOptions().then(data => {
            setStatusOptions([
                { value: "ALL", label: "Toate"},
                ...data.map(x => ({
                    value: x,
                    label: x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()
                }))
            ])
        })

        fetchUserDays(Number(selectedYear));

    }, [navigate]);

    useEffect(() => {
        if (!users || users.length === 0) return;
        fetchUserDays(Number(selectedYear));
    }, [users, selectedYear]);


    const fetchUserDays = async (year) => {
        try {
            const leaveTypes = await getLeaveTypesByRequiresTrackingTrue(); // concediu odihnă + special
            const leaveTypeIds = leaveTypes.map(l => l.leaveTypeId);
            setLeaveTypeOptions([
                { value: "ALL", label: "Toate" },
                ...leaveTypes.map(x => ({
                    value: String(x.leaveTypeId),
                    label: x.name
                }))
            ]);

            const userMap = new Map(users.map(u => [u.userId, u]));

            const results = await Promise.all(
                leaveTypeIds.map(id => getUserDaysByLeaveTypeIdAndYear(id, year))
            );

            const combined = results.flat();

            const formatted = combined.map((ud) => {
                const user = userMap.get(ud.user.userId);
                const leaveTypeId = ud.leaveType.leaveTypeId;

                const remainingDays =
                    (Number(ud.pastDays ?? 0) + Number(ud.currentDays ?? 0) - Number(ud.usedDays ?? 0));

                return {
                    userId: ud.user.userId,
                    firstName: user?.firstName ?? "-",
                    lastName: user?.lastName ?? "-",
                    status: (user?.status?? "-"),
                    statusLabel: (user?.status?? "-").toLowerCase(),
                    leaveTypeId,
                    leaveTypeName: ud.leaveType.name,
                    pastDays: ud.pastDays,
                    pastDaysLabel: leaveTypeId === 1 ? ud.pastDays : "-",
                    currentDays: ud.currentDays,
                    usedDays: ud.usedDays,
                    remainingDays,
                };
            });

            formatted.sort((a, b) => {
                if (a.userId !== b.userId) return a.userId - b.userId;
                return a.leaveTypeId - b.leaveTypeId;
            });

            setRecords(formatted);
        } catch (error) {
            console.error("Eroare fetch:", error);
        }
    };

    const handleCurrentDaysChange = async (rowKey, userId, leaveTypeId, value) =>
    {
        const prevRecords = records;  // pt rollback

        setRecords((prev) =>
            prev.map((r) => {
                const key = `${r.userId}-${r.leaveTypeId}`;
                if (key !== rowKey) return r;

                const newCurrentDays = Number(value ?? 0);

                const past = Number(r.pastDays ?? 0);
                const used = Number(r.usedDays ?? 0);

                return {
                    ...r,
                    currentDays: newCurrentDays,
                    remainingDays: past + newCurrentDays - used,
                };
            })
        );

        try {
            await updateCurrentDays(userId, leaveTypeId, selectedYear, value);
            setMessage({ text: 'Numărul zilelor de concediu din anul curent a fost modificat cu succes!', type: 'success' });

        } catch (err) {
            console.error(err);
            setRecords(prevRecords);
            setMessage({ text: 'Eroare la modificarea numărului de zile de concediu din anul curent!', type: 'error' });

        }
    };

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setMessage(null);
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [message]);
    
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="grid grid-cols-1 gap-3 p-6 lg:flex lg:justify-between lg:items-start lg:p-6">
                <div>
                    <h1 className="text-3xl font-bold text-[#a40433] mb-8">
                        Informații zile concediu
                    </h1>

                    <div className="grid grid-cols-1 gap-3 lg:flex lg:items-end lg:gap-3 lg:mb-4">

                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                An
                            </p>

                            <Select
                                className="w-56"
                                placeholder="Alege anul"
                                data={years}
                                value={selectedYear}
                                onChange={setSelectedYear}
                                clearable
                            />
                        </div>

                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                Tip concediu
                            </p>

                            <Select
                                className="w-56"
                                placeholder="Selectează tipul"
                                data={leaveTypeOptions}
                                value={selectedLeaveType}
                                onChange={(v) => setSelectedLeaveType(v ?? "ALL")}
                            />

                        </div>
                        <div className="flex-1">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                status
                            </p>

                            <Select
                                className="w-56"
                                placeholder="Selectează statusul"
                                data={statusOptions}
                                value={selectedStatus}
                                onChange={(v) => setSelectedStatus(v ?? "ALL")}
                            />
                        </div>

                        <div>
                            <p className="lg:invisible text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                Caută
                            </p>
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
                    idAccessor={(r) => `${r.userId}-${r.leaveTypeId}`}
                    records={filteredRecords}
                    columns={[
                        { accessor: "userId", title: "Id" },
                        { accessor: "lastName", title: "Nume" },
                        { accessor: "firstName", title: "Prenume" },
                        { accessor: "statusLabel", title: "Status"},
                        { accessor: "leaveTypeName", title: "Tip concediu" },
                        { accessor: "pastDaysLabel", title: "Zile an precedent" },
                        {
                            accessor: "currentDays",
                            title: "Zile an curent",
                            render: (record) => {
                                const rowKey = `${record.userId}-${record.leaveTypeId}`;
                                return (
                                    <NumberInput
                                        value={Number(record.currentDays ?? 0)}
                                        onChange={(v) => handleCurrentDaysChange(rowKey, Number(record.userId), Number(record.leaveTypeId), Number(v))}
                                        min={0}
                                        step={1}
                                        size="xs"
                                        w={110}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                );
                            },

                        },
                        { accessor: "usedDays", title: "Zile utilizate" },
                        { accessor: "remainingDays", title: "Zile rămase" },
                    ]}
                />

            </div>
        </div>
    );
}
