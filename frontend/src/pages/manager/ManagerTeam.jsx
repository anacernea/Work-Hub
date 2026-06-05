import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import { getUsersByTeam } from "../../api/UserApi";
import TeamUserDays from "./components/TeamUserDays";
import TeamHistory from "./components/TeamHistory";
import ManagerReports from "./components/ManagerReports";

const TABS = [
    { key: 'echipa',   label: 'Echipă' },
    { key: 'zile',     label: 'Zile concediu' },
    { key: 'istoric',  label: 'Istoric' },
    { key: 'rapoarte', label: 'Rapoarte' },
];

export default function ManagerTeam() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('echipa');
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [teamName, setTeamName] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) { navigate("/login", { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "MANAGER" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true }); return;
        }
        loadMembers();
    }, [navigate]);

    const loadMembers = async () => {
        setLoading(true);
        try {
            const data = await getUsersByTeam();
            setMembers(data);
            if (data.length > 0 && data[0].team) setTeamName(data[0].team.name);
        } finally {
            setLoading(false);
        }
    };

    const records = useMemo(() =>
        (members ?? []).map((u) => ({
            userId: u.userId,
            firstName: u.firstName ?? "—",
            lastName: u.lastName ?? "—",
            email: u.email ?? "—",
            profileLabel: (u.profile ?? "—").toLowerCase().replace("_", " "),
            employmentTypeLabel: String(u.employmentType ?? "").trim().toLowerCase().replaceAll("_", "-"),
            statusLabel: (u.status ?? "—").toLowerCase(),
            teamLabel: u.team?.name ?? "—",
            approverLabel: u.approver ? `${u.approver.firstName ?? ""} ${u.approver.lastName ?? ""}`.trim() : "—",
            birthday: u.birthday ?? "—",
            employmentDate: u.employmentDate ?? "—",
            __raw: u,
        })),
        [members]
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="px-6 pt-6 pb-2" />

            {/* Tabs */}
            <div className="px-6 mt-4 border-b border-gray-200 overflow-x-auto scrollbar-hide">
                <div className="flex min-w-max">
                    {TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-3 sm:px-5 py-3 text-xs sm:text-sm font-medium transition border-b-2 -mb-px whitespace-nowrap ${
                                activeTab === tab.key
                                    ? 'border-[#a40433] text-[#a40433]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-6 py-6">

                {activeTab === 'echipa' && (
                    <div className="overflow-x-auto">
                        <DataTable
                            withTableBorder
                            borderRadius="sm"
                            withColumnBorders
                            striped
                            highlightOnHover
                            fetching={loading}
                            idAccessor="userId"
                            records={records}
                            noRecordsText="Nu există membri în echipă."
                            columns={[
                                { accessor: "lastName", title: "Nume", render: (r) => `${r.lastName} ${r.firstName}`, width: 160 },
                                { accessor: "email", title: "Email"},
                                { accessor: "profileLabel", title: "Rol", width: 120},
                                { accessor: "jobTitle", title: "Funcție", width: 140, render: (r) => r.__raw.jobTitle ?? "—"},
                                { accessor: "employmentTypeLabel", title: "Contract", width: 120},
                                { accessor: "teamLabel", title: "Echipă", width: 140},
                                { accessor: "approverLabel", title: "Approver", width: 160},
                                { accessor: "birthday", title: "Data nașterii",  width: 100},
                                { accessor: "employmentDate", title: "Data angajării", width: 100},
                                { accessor: "statusLabel", title: "Status", width: 60},
                            ]}
                        />
                    </div>
                )}

                {activeTab === 'zile' && <TeamUserDays />}

                {activeTab === 'istoric' && <TeamHistory />}

                {activeTab === 'rapoarte' && <ManagerReports />}

            </div>
        </div>
    );
}
