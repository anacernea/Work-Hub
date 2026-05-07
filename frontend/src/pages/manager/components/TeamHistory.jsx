import { useEffect, useState, useMemo } from 'react';
import { Select } from '@mantine/core';
import { getLeaveRequestsByApproverId } from '../../../api/LeaveApi';
import { formatDateRo } from '../../../utils/dateUtils';
import { getLeaveTypeColor } from '../../../utils/colorsUtils';

const STATUS_BADGE = {
    PENDING:   { label: 'În așteptare', cls: 'bg-yellow-100 text-yellow-800' },
    APPROVED:  { label: 'Aprobat',      cls: 'bg-green-100  text-green-800'  },
    REJECTED:  { label: 'Respins',      cls: 'bg-red-100    text-red-800'    },
    CANCELLED: { label: 'Anulat',       cls: 'bg-gray-100   text-gray-500'   },
};

export default function TeamHistory() {
    const [requests, setRequests] = useState([]);
    const [selectedYear, setSelectedYear] = useState(null);
    const [selectedUserId, setSelectedUserId] = useState("ALL");

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return;
        const user = JSON.parse(storedUser);
        getLeaveRequestsByApproverId(user.userId).then(data => {
            setRequests(data);
            const years = [...new Set(data.map(r => new Date(r.startDate).getFullYear()))].sort((a, b) => b - a);
            setSelectedYear(years[0] ?? new Date().getFullYear());
        });
    }, []);

    const years = useMemo(() => {
        const ys = [...new Set(requests.map(r => new Date(r.startDate).getFullYear()))].sort((a, b) => b - a);
        return ys.length > 0 ? ys : [new Date().getFullYear()];
    }, [requests]);

    const memberOptions = useMemo(() => {
        const seen = new Map();
        for (const r of requests) {
            if (!seen.has(r.user.userId))
                seen.set(r.user.userId, `${r.user.firstName} ${r.user.lastName}`);
        }
        return [
            { value: "ALL", label: "Toți membrii" },
            ...[...seen.entries()].map(([id, name]) => ({ value: String(id), label: name })),
        ];
    }, [requests]);

    const filtered = useMemo(() =>
        requests.filter(r => {
            const matchYear = new Date(r.startDate).getFullYear() === selectedYear;
            const matchUser = selectedUserId === "ALL" || String(r.user.userId) === selectedUserId;
            return matchYear && matchUser;
        }),
        [requests, selectedYear, selectedUserId]
    );

    return (
        <div className="max-w-2xl">
            <div className="flex flex-wrap gap-3 mb-5 items-center">
                <div className="flex gap-2 flex-wrap">
                    {years.map(y => (
                        <button
                            key={y}
                            onClick={() => setSelectedYear(y)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition border ${
                                selectedYear === y
                                    ? 'bg-[#a40433] text-white border-[#a40433]'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#a40433] hover:text-[#a40433]'
                            }`}
                        >
                            {y}
                        </button>
                    ))}
                </div>
                <Select
                    className="w-52"
                    data={memberOptions}
                    value={selectedUserId}
                    onChange={v => setSelectedUserId(v ?? "ALL")}
                    placeholder="Toți membrii"
                />
            </div>

            {filtered.length === 0 ? (
                <div className="text-gray-500 text-sm">
                    Nu există cereri pentru {selectedYear}.
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {[...filtered]
                        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
                        .map(req => {
                            const badge = STATUS_BADGE[req.status] ?? { label: req.status, cls: 'bg-gray-100 text-gray-700' };
                            return (
                                <div key={req.leaveRequestId} className="border rounded-xl bg-white shadow-sm px-4 py-3">
                                    <p className="font-semibold text-gray-900 mb-1">
                                        {req.user.firstName} {req.user.lastName}
                                    </p>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span
                                            className="inline-block w-3 h-3 rounded-full shrink-0"
                                            style={{ backgroundColor: getLeaveTypeColor(req.leaveType?.leaveTypeId, req.leaveType?.leaveTypeTemplate?.leaveTypeTemplateId) }}
                                        />
                                        <span className="text-sm text-gray-700">{req.leaveType?.name}</span>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        {formatDateRo(req.startDate)} – {formatDateRo(req.endDate)}
                                    </p>
                                    <p className="text-sm text-gray-600">Număr zile: {req.requestedDays}</p>
                                    <div className="mt-2 flex flex-col gap-1">
                                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit ${badge.cls}`}>
                                            {badge.label}
                                        </span>
                                        {req.comment && (
                                            <p className="text-xs text-gray-500 italic">Comentariu: {req.comment}</p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            )}
        </div>
    );
}
