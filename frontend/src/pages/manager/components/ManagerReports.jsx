import { useState, useEffect, useMemo } from "react";
import { Select } from "@mantine/core";
import { getWorkLogsByMonth, getUsersByTeam } from "../../../api/UserApi";
import { getFreeDays, getLeaveRequestsByApproverId, getUserLeaveBalancesByUserId } from "../../../api/LeaveApi";
import {
    PieChart, Pie, Cell,
    BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid,
    LineChart, Line, ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const MONTHS_RO = [
    "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
    "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",
];

const MONTH_OPTIONS = MONTHS_RO.map((label, i) => ({
    value: String(i + 1).padStart(2, "0"),
    label,
}));

const REPORT_OPTIONS = [
    { value: "pontaj",    label: "Raport pontaj" },
    { value: "concedii",  label: "Raport concedii" },
    { value: "sold-anual",label: "Raport sold anual" },
];

function generateYearOptions() {
    const currentYear = new Date().getFullYear();
    const options = [];
    for (let y = 2025; y <= currentYear; y++) {
        options.push({ value: String(y), label: String(y) });
    }
    return options;
}

const STATUS_COLORS = { APPROVED: "#22c55e", PENDING: "#f59e0b", REJECTED: "#ef4444", CANCELLED: "#9ca3af" };
const STATUS_LABELS = { APPROVED: "Aprobat", PENDING: "În așteptare", REJECTED: "Respins", CANCELLED: "Anulat" };

export default function ManagerReports() {
    const now = new Date();
    const yearOptions = useMemo(() => generateYearOptions(), []);

    const [reportType, setReportType] = useState("pontaj");
    const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));
    const [selectedMonthNum, setSelectedMonthNum] = useState(String(now.getMonth() + 1).padStart(2, "0"));
    const selectedMonth = `${selectedYear}-${selectedMonthNum}`;
    const monthDisabled = reportType === "sold-anual";

    const [teamUserIds, setTeamUserIds] = useState(new Set());
    const [workLogs, setWorkLogs] = useState([]);
    const [freeDays, setFreeDays] = useState([]);
    const [wlLoading, setWlLoading] = useState(false);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [leaveBalances, setLeaveBalances] = useState([]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        const managerId = user?.userId;
        getFreeDays().then(setFreeDays);
        if (managerId) getLeaveRequestsByApproverId(managerId).then(setLeaveRequests);
        getUsersByTeam().then(members => {
            setTeamUserIds(new Set(members.map(m => m.userId)));
            Promise.all(members.map(m => getUserLeaveBalancesByUserId(m.userId)))
                .then(results => setLeaveBalances(results.flat()));
        });
    }, []);

    useEffect(() => {
        setWlLoading(true);
        getWorkLogsByMonth(selectedMonth).then(setWorkLogs).finally(() => setWlLoading(false));
    }, [selectedMonth]);

    const days = useMemo(() => {
        const [year, month] = selectedMonth.split("-");
        return Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => i + 1);
    }, [selectedMonth]);

    const freeDaysSet = useMemo(() => new Set(freeDays.map(d => d.date)), [freeDays]);

    const isNonWorkingDay = (day) => {
        const [y, m] = selectedMonth.split("-").map(Number);
        const dow = new Date(y, m - 1, day).getDay();
        return freeDaysSet.has(`${selectedMonth}-${String(day).padStart(2, "0")}`) || dow === 0 || dow === 6;
    };

    const getWeekday = (day) => {
        const [y, m] = selectedMonth.split("-").map(Number);
        return ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sa"][new Date(y, m - 1, day).getDay()];
    };

    const workLogMap = useMemo(() => {
        const map = {};
        workLogs.forEach(log => { map[`${log.user.userId}-${log.date}`] = [log.workedHours, log.leaveHours]; });
        return map;
    }, [workLogs]);

    const wlUsers = useMemo(() => {
        const map = new Map();
        workLogs.forEach(wl => {
            if (wl.user.status === "ACTIV" && teamUserIds.has(wl.user.userId))
                map.set(wl.user.userId, wl.user);
        });
        return Array.from(map.values());
    }, [workLogs, teamUserIds]);

    const buildWorkLogExcel = (isLeave) => {
        const colIdx = isLeave ? 1 : 0;
        const totalLabel = isLeave ? "Total ore concediu" : "Total ore lucrate";
        const fileName = isLeave
            ? `raport-concedii-echipa-${selectedMonth}.xlsx`
            : `raport-pontaj-echipa-${selectedMonth}.xlsx`;

        const headerRow = ["Angajat", ...days.map(d => `${getWeekday(d)} ${d}`), totalLabel];
        const dataRows = wlUsers.map(user => {
            const row = [`${user.firstName} ${user.lastName}`];
            let total = 0;
            days.forEach(day => {
                const val = workLogMap[`${user.userId}-${selectedMonth}-${String(day).padStart(2, "0")}`]?.[colIdx] ?? 0;
                row.push(val); total += val;
            });
            row.push(total);
            return row;
        });
        const totalsRow = [
            totalLabel,
            ...days.map(day => {
                if (isNonWorkingDay(day)) return "";
                const dk = `${selectedMonth}-${String(day).padStart(2, "0")}`;
                return wlUsers.reduce((s, u) => s + (workLogMap[`${u.userId}-${dk}`]?.[colIdx] ?? 0), 0);
            }),
            wlUsers.reduce((sum, u) =>
                sum + days.reduce((s, d) => s + (workLogMap[`${u.userId}-${selectedMonth}-${String(d).padStart(2, "0")}`]?.[colIdx] ?? 0), 0), 0),
        ];

        const ws = XLSX.utils.aoa_to_sheet([headerRow, ...dataRows, totalsRow]);
        ws["!cols"] = [{ wch: 25 }, ...days.map(() => ({ wch: 10 })), { wch: 16 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Raport");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" }), fileName);
    };


    const handleDownloadSoldAnual = () => {
        const yearNum = Number(selectedYear);
        const yearBalances = leaveBalances.filter(b => b.sourceYear === yearNum);
        const ltNames = [...new Set(yearBalances.map(b => b.leaveType?.name).filter(Boolean))].sort();

        const userMap = new Map();
        yearBalances.forEach(b => {
            const uid = b.user?.userId;
            if (!uid) return;
            if (!userMap.has(uid)) userMap.set(uid, { user: b.user, byType: {} });
            const lt = b.leaveType?.name ?? "Necunoscut";
            const ex = userMap.get(uid).byType[lt] ?? { granted: 0, used: 0 };
            ex.granted += b.grantedDays ?? 0;
            ex.used += b.usedDays ?? 0;
            userMap.get(uid).byType[lt] = ex;
        });

        const headerRow = ["Angajat", ...ltNames.flatMap(lt => [`${lt} - Acordate`, `${lt} - Utilizate`, `${lt} - Rămase`])];
        const dataRows = Array.from(userMap.values()).map(({ user, byType }) => {
            const row = [`${user.firstName} ${user.lastName}`];
            ltNames.forEach(lt => { const b = byType[lt] ?? { granted: 0, used: 0 }; row.push(b.granted, b.used, b.granted - b.used); });
            return row;
        });

        const ws = XLSX.utils.aoa_to_sheet([headerRow, ...dataRows]);
        ws["!cols"] = [{ wch: 25 }, ...ltNames.flatMap(() => [{ wch: 14 }, { wch: 12 }, { wch: 12 }])];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sold");
        const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" }), `raport-sold-echipa-${selectedYear}.xlsx`);
    };

    const handleDownload = () => {
        if (reportType === "pontaj") 
            buildWorkLogExcel(false);
        if (reportType === "concedii") 
            buildWorkLogExcel(true);
        if (reportType === "sold-anual") 
            handleDownloadSoldAnual();
    };

    const downloadDisabled = (reportType !== "sold-anual" && (wlLoading || wlUsers.length === 0)) ||(reportType === "sold-anual" && leaveBalances.length === 0);

    const filteredRequests = useMemo(() =>
        leaveRequests.filter(r => r.createdAt?.startsWith(selectedYear)),
        [leaveRequests, selectedYear]
    );

    const requestsByStatus = useMemo(() => {
        const counts = {};
        filteredRequests.forEach(r => { counts[r.status] = (counts[r.status] ?? 0) + 1; });
        return Object.entries(counts).map(([status, value]) => ({
            name: STATUS_LABELS[status] ?? status, value, color: STATUS_COLORS[status] ?? "#6b7280",
        }));
    }, [filteredRequests]);

    const requestsByMonth = useMemo(() => {
        const counts = Array(12).fill(0);
        leaveRequests
            .filter(r => r.status === "APPROVED" && r.startDate?.startsWith(selectedYear))
            .forEach(r => { counts[parseInt(r.startDate.substring(5, 7), 10) - 1]++; });
        return counts.map((cereri, i) => ({ luna: MONTHS_RO[i].substring(0, 3), cereri }));
    }, [leaveRequests, selectedYear]);


    const filteredBalances = useMemo(() =>
        leaveBalances.filter(b => b.sourceYear === Number(selectedYear)),
        [leaveBalances, selectedYear]
    );

    const soldByMember = useMemo(() => {
        const sums = {};
        filteredBalances.forEach(b => {
            const uid = b.user?.userId;
            if (!uid) return;
            const name = `${b.user?.firstName ?? ""} ${b.user?.lastName ?? ""}`.trim();
            if (!sums[uid]) sums[uid] = { name, acordate: 0, Utilizate: 0 };
            sums[uid].acordate += b.grantedDays ?? 0;
            sums[uid].Utilizate += b.usedDays ?? 0;
        });
        return Object.values(sums);
    }, [filteredBalances]);

    return (
        <div className="space-y-10">

            {/* Filtru global an*/}
            <div className="bg-white p-5 rounded-xl shadow">
                <div className="flex items-end gap-4">
                    <Select
                        label="An"
                        data={yearOptions}
                        value={selectedYear}
                        onChange={setSelectedYear}
                        allowDeselect={false}
                        className="w-28"
                    />
                    <p className="text-xs text-gray-400 pb-2">Se aplică descărcărilor și statisticilor de mai jos.</p>
                </div>
            </div>

            {/* Descărcare raport */}
            <div className="bg-white p-5 rounded-xl shadow">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Descarcă raport</p>
                <div className="flex items-end gap-4 flex-wrap">
                    <Select
                        label="Tip raport"
                        data={REPORT_OPTIONS}
                        value={reportType}
                        onChange={setReportType}
                        allowDeselect={false}
                        className="w-52"
                    />
                    <Select
                        label="Lună"
                        data={MONTH_OPTIONS}
                        value={selectedMonthNum}
                        onChange={setSelectedMonthNum}
                        allowDeselect={false}
                        disabled={monthDisabled}
                        className="w-44"
                    />
                    <button
                        onClick={handleDownload}
                        disabled={downloadDisabled}
                        className="bg-[#a40433] text-white px-5 py-2 rounded hover:bg-[#87032a] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Descarcă
                    </button>
                </div>
            </div>

            {/* Statistici cereri */}
            <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-6">
                    Statistici cereri de concediu — {selectedYear}
                </p>
                {filteredRequests.length === 0 ? (
                    <p className="text-gray-400 text-sm">Nu există cereri pentru anul selectat.</p>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-3">Distribuție pe status</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <PieChart>
                                    <Pie data={requestsByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95}
                                        label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                                        {requestsByStatus.map((e, i) => <Cell key={i} fill={e.color} />)}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-3">Trend lunar {selectedYear}</p>
                            <ResponsiveContainer width="100%" height={260}>
                                <LineChart data={requestsByMonth} margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="luna" tick={{ fontSize: 11 }} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="cereri" name="Cereri aprobate" stroke="#a40433" strokeWidth={2} dot={{ r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>

            {/* Statistici sold */}
            <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-6">
                    Statistici sold concediu — {selectedYear}
                </p>
                {filteredBalances.length === 0 ? (
                    <p className="text-gray-400 text-sm">Nu există date de sold pentru anul selectat.</p>
                ) : (
                    <div>
                        <p className="text-sm font-medium text-gray-600 mb-3">Zile acordate versus zile utilizate per membru echipă</p>
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={soldByMember} margin={{ top: 0, right: 20, left: -10, bottom: 45 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Legend verticalAlign="top" />
                                <Bar dataKey="acordate" name="Acordate" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
                                <Bar dataKey="Utilizate" name="Utilizate" fill="#a40433" radius={[3, 3, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

        </div>
    );
}
