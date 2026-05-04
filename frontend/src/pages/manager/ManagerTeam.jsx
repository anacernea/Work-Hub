import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import { getUsersByTeam } from "../../api/UserApi";

export default function ManagerTeam() {
    const navigate = useNavigate();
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
            if (data.length > 0 && data[0].team) {
                setTeamName(data[0].team.name);
            }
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
            profileLabel: (u.profile ?? "—").toLowerCase(),
            employmentTypeLabel: String(u.employmentType ?? "").trim().toLowerCase().replaceAll("_", "-"),
            statusLabel: (u.status ?? "—").toLowerCase(),
        })),
        [members]
    );

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="px-6 pt-6 pb-2">
                {teamName && (
                    <h1 className="text-3xl font-bold text-[#a40433] mb-1">{teamName}</h1>
                )}
            </div>

            <div className="px-6 py-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-gray-800">Membri</h2>
                    <span className="text-sm text-gray-500">{members.length} {members.length === 1 ? "membru" : "membri"}</span>
                </div>

                <div className="bg-gray-50 flex flex-col">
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
                            { accessor: "userId", title: "Id", width: 70 },
                            { accessor: "lastName", title: "Nume" },
                            { accessor: "firstName", title: "Prenume" },
                            { accessor: "email", title: "Email" },
                            { accessor: "profileLabel", title: "Rol", width: 140 },
                            { accessor: "employmentTypeLabel", title: "Tip angajare", width: 150 },
                            { accessor: "statusLabel", title: "Status", width: 110 },
                        ]}
                    />
                </div>
            </div>
        </div>
    );
}
