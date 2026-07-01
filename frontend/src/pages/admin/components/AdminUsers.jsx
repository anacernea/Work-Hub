import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import { getUsers, addUser, updateUser, getUserStatusOptions } from "../../../api/UserApi";
import { getTeams } from "../../../api/CompanyApi";
import { IconPencil, IconSearch, IconX, IconCheck } from "@tabler/icons-react";
import { LoadingOverlay, Select, TextInput, Notification } from "@mantine/core";

const PROFILE_OPTIONS = [
    { value: "USER", label: "User" },
    { value: "MANAGER", label: "Manager" },
    { value: "ADMIN", label: "Admin" },
    { value: "ADMIN_MANAGER", label: "Admin Manager" },
];

const EMPLOYMENT_OPTIONS = [
    { value: "FULL_TIME", label: "Full-time" },
    { value: "PART_TIME", label: "Part-time" },
];

const EMPTY_FORM = {
    firstName: "",
    lastName: "",
    email: "",
    profile: "USER",
    employmentType: "FULL_TIME",
    status: "ACTIV",
    birthday: "",
    employmentDate: "",
    jobTitle: "",
    teamId: null,
    approverId: null,
};

export default function AdminUsers({ embedded = false }) {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [teams, setTeams] = useState([]);
    const [statusOptions, setStatusOptions] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    const [loadingSave, setLoadingSave] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(null), 7000);
        return () => clearTimeout(timer);
    }, [message]);

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate("/login", { replace: true });
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true });
            return;
        }

        getUserStatusOptions().then((data) => {
            setStatusOptions([
                { value: "ALL", label: "Toate" },
                ...data.map((x) => ({
                    value: x,
                    label: x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(),
                })),
            ]);
        });

        loadUsers();
        loadTeams();
    }, [navigate]);

    const loadUsers = async () => {
        const data = await getUsers();
        setUsers(data);
    };

    const loadTeams = async () => {
        try {
            const data = await getTeams();
            setTeams(data);
        } catch (e) {
            console.error(e);
        }
    };

    const teamOptions = useMemo(() => [
        { value: "", label: "Fără echipă" },
        ...(teams ?? [])
            .filter((t) => !editingUser || t.manager?.userId !== editingUser.userId)
            .map((t) => ({ value: String(t.teamId), label: t.name })),
    ], [teams, editingUser]);

    const approverOptions = useMemo(() => {
        const base = [{ value: "", label: "Fără approver" }];
        if (!form.teamId) return base;
        const selectedTeam = (teams ?? []).find((t) => String(t.teamId) === form.teamId);
        if (selectedTeam?.manager && selectedTeam.manager.status === "ACTIV") {
            base.push({
                value: String(selectedTeam.manager.userId),
                label: `${selectedTeam.manager.firstName ?? ""} ${selectedTeam.manager.lastName ?? ""}`.trim(),
            });
        }
        return base;
    }, [teams, form.teamId]);

    const records = useMemo(() =>
        (users ?? []).map((u) => ({
            userId: u.userId,
            lastName: u.lastName ?? "-",
            firstName: u.firstName ?? "-",
            email: u.email ?? "-",
            profileLabel: (u.profile ?? "-").toLowerCase().replace("_", " "),
            employmentTypeLabel: String(u.employmentType ?? "").trim().toLowerCase().replaceAll("_", "-"),
            statusLabel: (u.status ?? "-").toLowerCase(),
            teamLabel: u.team?.name ?? "—",
            approverLabel: u.approver ? `${u.approver.firstName ?? ""} ${u.approver.lastName ?? ""}`.trim() : "—",
            birthday: u.birthday ?? "—",
            employmentDate: u.employmentDate ?? "—",
            __raw: u,
        })),
        [users]
    );

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();
        return records.filter((r) => {
            const matchStatus = selectedStatus === "ALL" || r.statusLabel === selectedStatus.toLowerCase();
            const matchSearch =
                q === "" ||
                String(r.firstName).toLowerCase().includes(q) ||
                String(r.lastName).toLowerCase().includes(q) ||
                String(r.userId).includes(q) ||
                String(r.email).toLowerCase().includes(q);
            return matchStatus && matchSearch;
        });
    }, [records, search, selectedStatus]);

    const openAddModal = () => {
        setEditingUser(null);
        setForm(EMPTY_FORM);
        setIsModalOpen(true);
    };

    const openEditModal = (u) => {
        setEditingUser(u);
        setForm({
            firstName: u.firstName ?? "",
            lastName: u.lastName ?? "",
            email: u.email ?? "",
            profile: u.profile ?? "USER",
            employmentType: u.employmentType ?? "FULL_TIME",
            status: u.status ?? "ACTIV",
            birthday: u.birthday ?? "",
            employmentDate: u.employmentDate ?? "",
            jobTitle: u.jobTitle ?? "",
            teamId: u.team ? String(u.team.teamId) : null,
            approverId: u.approver ? String(u.approver.userId) : null,
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        setForm(EMPTY_FORM);
    };

    const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

    const handleSave = async (e) => {
        e.preventDefault();
        setLoadingSave(true);
        try {
            const body = {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                email: form.email.trim(),
                profile: form.profile,
                employmentType: form.employmentType,
                status: form.status,
                birthday: form.birthday || null,
                employmentDate: form.employmentDate || null,
                jobTitle: form.jobTitle.trim() || null,
                team: form.teamId ? { teamId: Number(form.teamId) } : null,
                approver: form.approverId ? { userId: Number(form.approverId) } : null,
            };
            if (editingUser) {
                await updateUser(editingUser.userId, body);
                const storedUser = JSON.parse(localStorage.getItem("user"));
                if (storedUser && storedUser.userId === editingUser.userId) {
                    storedUser.firstName = body.firstName;
                    storedUser.lastName = body.lastName;
                    storedUser.email = body.email;
                    storedUser.profile = body.profile;
                    localStorage.setItem("user", JSON.stringify(storedUser));
                }
            } else {
                await addUser(body);
            }
            await loadUsers();
            closeModal();
        } catch (err) {
            console.error(err);
            const errorText = err.message || "Nu s-a putut salva modificarea.";
            closeModal();
            setMessage({ text: errorText, type: "error" });
        } finally {
            setLoadingSave(false);
        }
    };

    return (
        <div className={`${embedded ? "" : "min-h-screen bg-gray-50"} flex flex-col`}>
            <LoadingOverlay
                visible={loadingSave}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: "oval", size: "lg" }}
            />

            {message && (
                <div className="px-8 pt-4">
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

            <div className="grid grid-cols-1 gap-3 p-6 lg:flex lg:justify-between lg:items-start lg:p-6">
                <div>
                    <div className="grid grid-cols-1 gap-3 lg:flex lg:items-end lg:gap-3 lg:mb-4">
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
                                placeholder="Caută după nume, email sau id"
                                leftSection={<IconSearch size={16} />}
                                className="w-full flex-1 min-w-[320px]"
                                rightSection={search ? <button onClick={() => setSearch("")}>×</button> : null}
                            />
                        </div>
                    </div>
                </div>
                <div>
                    <p className="invisible text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">adauga</p>
                    <button
                        onClick={openAddModal}
                        className="bg-[#a40433] text-white px-6 py-2 rounded hover:bg-[#87032a] transition"
                    >
                        + Adaugă angajat
                    </button>
                </div>
            </div>

            {/* TABEL */}
            <div className="bg-gray-50 flex flex-col px-8 pb-10">
                <DataTable
                    withTableBorder
                    borderRadius="sm"
                    withColumnBorders
                    striped
                    highlightOnHover
                    idAccessor={(r) => `${r.userId}`}
                    records={filteredRecords}
                    columns={[
                        { accessor: "lastName", title: "Nume", render: (r) => `${r.lastName} ${r.firstName}`, width: 160 },
                        { accessor: "email", title: "Email" },
                        { accessor: "profileLabel", title: "Rol", width: 120 },
                        { accessor: "jobTitle", title: "Funcție", width: 140, render: (r) => r.__raw.jobTitle ?? "—" },
                        { accessor: "employmentTypeLabel", title: "Contract", width: 120 },
                        { accessor: "teamLabel", title: "Echipă", width: 140 },
                        { accessor: "approverLabel", title: "Approver", width: 160 },
                        { accessor: "birthday", title: "Data nașterii", width: 100 },
                        { accessor: "employmentDate", title: "Data angajării", width: 100},
                        { accessor: "statusLabel", title: "Status", width: 60 },
                        {
                            accessor: "actions",
                            title: "Editează",
                            width: 85,
                            render: (r) => (
                                <div className="flex justify-center">
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(r.__raw)}
                                        className="text-gray-700 hover:text-[#a40433] transition"
                                        title="Editează"
                                    >
                                        <IconPencil size={18} />
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                />
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
                >
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-gray-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-start justify-between px-6 pt-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {editingUser ? "Editează angajat" : "Adaugă un nou angajat"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editingUser
                                        ? "Modifică informațiile angajatului."
                                        : "Completează informațiile pentru noul angajat."}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-800 transition p-1"
                                title="Închide"
                            >
                                <IconX />
                            </button>
                        </div>

                        <div className="px-6 pb-6 pt-4">
                            <form onSubmit={handleSave} className="flex flex-col gap-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Nume <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.lastName}
                                            onChange={(e) => setField("lastName", e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Prenume <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.firstName}
                                            onChange={(e) => setField("firstName", e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Email <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={form.email}
                                        onChange={(e) => setField("email", e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Rol <span className="text-red-600">*</span>
                                        </label>
                                        <Select
                                            data={PROFILE_OPTIONS}
                                            value={form.profile}
                                            onChange={(v) => setField("profile", v)}
                                            allowDeselect={false}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Contract <span className="text-red-600">*</span>
                                        </label>
                                        <Select
                                            data={EMPLOYMENT_OPTIONS}
                                            value={form.employmentType}
                                            onChange={(v) => setField("employmentType", v)}
                                            allowDeselect={false}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Status <span className="text-red-600">*</span>
                                    </label>
                                    <Select
                                        data={[
                                            { value: "ACTIV", label: "Activ" },
                                            { value: "INACTIV", label: "Inactiv" },
                                        ]}
                                        value={form.status}
                                        onChange={(v) => setField("status", v)}
                                        allowDeselect={false}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Data nașterii
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.birthday}
                                            onChange={(e) => setField("birthday", e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Data angajării
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.employmentDate}
                                            onChange={(e) => setField("employmentDate", e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Funcție
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={form.jobTitle}
                                        onChange={(e) => setField("jobTitle", e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Echipă
                                    </label>
                                    <Select
                                        data={teamOptions}
                                        value={form.teamId ?? ""}
                                        onChange={(v) => {
                                            setField("teamId", v || null);
                                            setField("approverId", null);
                                        }}
                                        searchable
                                        placeholder="Selectează echipa"
                                        allowDeselect={false}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Approver
                                    </label>
                                    <Select
                                        data={approverOptions}
                                        value={form.approverId ?? ""}
                                        onChange={(v) => setField("approverId", v || null)}
                                        searchable
                                        placeholder={form.teamId ? "Selectează approver" : "Selectează mai întâi echipa"}
                                        disabled={!form.teamId}
                                        allowDeselect={false}
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50 transition"
                                        disabled={loadingSave}
                                    >
                                        Anulează
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loadingSave}
                                        className="px-5 py-2.5 rounded-lg bg-[#a40433] text-white hover:bg-[#87032a] transition disabled:opacity-70"
                                    >
                                        {editingUser ? "Salvează" : "Adaugă angajat"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
