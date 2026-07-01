import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from 'mantine-datatable';
import { getUserLeaveBalancesByUserId } from '../../api/LeaveApi';
import { getUsersByTeam } from '../../api/UserApi';
import ManagerApprovals from './components/ManagerApprovals';
import TeamCalendarEmbed from './components/TeamCalendarEmbed';

export default function ManagerDashboard() {
    const navigate = useNavigate();
    const [tableRows, setTableRows] = useState(null);
    const [memberCols, setMemberCols] = useState([]);
    const [previewRequest, setPreviewRequest] = useState(null);
    const [calendarKey, setCalendarKey] = useState(0);
    const calendarRef = useRef(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login', { replace: true });
            return;
        }
        fetchTeamBalances();
    }, [navigate]);

    const fetchTeamBalances = async () => {
        try {
            const members = await getUsersByTeam();

            const allBalances = await Promise.all(
                members.map(m =>
                    getUserLeaveBalancesByUserId(m.userId).then(balances => ({ user: m, balances }))
                )
            );

            const rowMeta = new Map();
            for (const { balances } of allBalances) {
                for (const b of balances) {
                    const key = `${b.leaveType.leaveTypeId}_${b.type}_${b.sourceYear}`;
                    if (!rowMeta.has(key)) {
                        const typeLabel = b.type === 'CURRENT' ? 'curent' : 'reportat';
                        rowMeta.set(key, {
                            key,
                            label: `${b.leaveType.name} ${typeLabel} ${b.sourceYear ?? ''}`.trim(),
                            leaveTypeName: b.leaveType.name,
                            type: b.type,
                            sourceYear: b.sourceYear ?? 0,
                        });
                    }
                }
            }

            const sortedRows = [...rowMeta.values()].sort((a, b) => {
                const nameComp = a.leaveTypeName.localeCompare(b.leaveTypeName, 'ro');
                if (nameComp !== 0) return nameComp;
                if (a.type !== b.type) return a.type === 'CURRENT' ? -1 : 1;
                return b.sourceYear - a.sourceYear;
            });

            const rows = sortedRows.map(meta => {
                const row = {
                    id: meta.key,
                    leaveTypeName: meta.leaveTypeName,
                    typeLabel: meta.type === 'CURRENT' ? 'Curent' : 'Reportat',
                    sourceYear: meta.sourceYear || '—',
                };
                for (const { user, balances } of allBalances) {
                    const b = balances.find(b =>
                        `${b.leaveType.leaveTypeId}_${b.type}_${b.sourceYear}` === meta.key
                    );
                    row[`u_${user.userId}`] = b != null
                        ? (b.grantedDays ?? 0) - (b.usedDays ?? 0)
                        : '—';
                }
                return row;
            });

            const cols = members.map(m => ({
                accessor: `u_${m.userId}`,
                title: `${m.firstName} ${m.lastName}`,
                width: 130,
                textAlign: 'center',
            }));

            setTableRows(rows);
            setMemberCols(cols);
        } catch (error) {
            console.error('Eroare fetch echipă:', error);
        }
    };

    const columns = [
        { accessor: 'leaveTypeName', title: 'Tip concediu', width: 220 },
        { accessor: 'typeLabel', title: 'Curent / Reportat', width: 140 },
        { accessor: 'sourceYear', title: 'An sursă', width: 100 },
        ...memberCols,
    ];

    const handlePreviewRequest = (req) => {
        setPreviewRequest(req);
        if (req) {
            setTimeout(() => {
                calendarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="px-10 pt-6 pb-4" />

            {/* RÂND 1 – TABEL ECHIPĂ */}
        
            <div className="px-10">
                <div className="bg-white p-4 rounded-xl shadow w-full overflow-x-auto">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                        Zile de concediu rămase echipă
                    </p>
                    <DataTable
                        className="[&_tbody_tr:last-child]:border-b-0"
                        borderRadius="sm"
                        striped
                        highlightOnHover
                        records={tableRows}
                        idAccessor="id"
                        columns={columns}
                        noRecordsText="Nu există date pentru echipă."
                    />
                </div>
            </div>

            {/* RÂND 2 – APROBĂRI */}
            <div className="px-10 mt-8">
                <ManagerApprovals
                    embedded
                    onPreviewRequest={handlePreviewRequest}
                    previewRequestId={previewRequest?.leaveRequestId}
                    onStatusChange={() => {
                        setCalendarKey(k => k + 1);
                        fetchTeamBalances();
                    }}
                />
            </div>

            {/* RÂND 3 – CALENDAR ECHIPĂ */}
            <div className="px-10 mt-8 pb-10" ref={calendarRef}>
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">
                        Calendar echipă
                        {previewRequest && (
                            <span className="ml-3 normal-case font-normal text-amber-600">
                                Previzualizare: {previewRequest.user.firstName} {previewRequest.user.lastName},&nbsp;
                                {previewRequest.leaveType.name}
                            </span>
                        )}
                    </p>
                    <TeamCalendarEmbed key={calendarKey} previewRequest={previewRequest} />
                </div>
            </div>

        </div>
    );
}
