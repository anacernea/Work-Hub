import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import { IconPencil, IconTrash, IconX } from "@tabler/icons-react";
import { LoadingOverlay, Select } from "@mantine/core";
import { getTeams, addTeam, updateTeam, deleteTeam } from "../../../api/CompanyApi";
import { getActiveUsers } from "../../../api/UserApi";

export default function AdminTeams({ embedded = false }) {
    const navigate = useNavigate();
    const [companyId, setCompanyId] = useState(null);

    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(false);

    const [users, setUsers] = useState([]);

    const [modal, setModal] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);
    const [form, setForm] = useState({ name: "", managerId: null });
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) { navigate("/login", { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true }); return;
        }
        setCompanyId(parsedUser.company?.companyId);
        loadTeams();
        loadUsers();
    }, [navigate]);

    const loadTeams = async () => {
        setLoading(true);
        try {
            const data = await getTeams();
            setTeams(data);
        } finally {
            setLoading(false);
        }
    };

    const loadUsers = async () => {
        try {
            const data = await getActiveUsers();
            setUsers(data);
        } catch (e) {
            console.error(e);
        }
    };

    const managerOptions = useMemo(() => {
        const alreadyManagingIds = new Set(
            (teams ?? [])
                .filter((t) => !editingTeam || t.teamId !== editingTeam.teamId)
                .map((t) => t.manager?.userId)
                .filter(Boolean)
        );
        return [
            { value: "", label: "Fără manager" },
            ...(users ?? [])
                .filter((u) =>
                    (u.profile === "MANAGER" || u.profile === "ADMIN_MANAGER") &&
                    !alreadyManagingIds.has(u.userId)
                )
                .map((u) => ({
                    value: String(u.userId),
                    label: `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim(),
                })),
        ];
    }, [users, teams, editingTeam]);

    const openAdd = () => {
        setEditingTeam(null);
        setForm({ name: "", managerId: null });
        setFormError("");
        setModal(true);
    };

    const openEdit = (team) => {
        setEditingTeam(team);
        setForm({
            name: team.name ?? "",
            managerId: team.manager ? String(team.manager.userId) : null,
        });
        setFormError("");
        setModal(true);
    };

    const closeModal = () => { setModal(false); setEditingTeam(null); setFormError(""); };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) { setFormError("Numele echipei este obligatoriu."); return; }
        setFormError("");
        setSaving(true);
        try {
            const body = {
                name: form.name.trim(),
                company: { companyId },
                ...(form.managerId ? { manager: { userId: Number(form.managerId) } } : { manager: null }),
            };
            if (editingTeam) {
                await updateTeam(editingTeam.teamId, body);
            } else {
                await addTeam(body);
            }
            await loadTeams();
            closeModal();
        } catch (err) {
            setFormError("Nu s-a putut salva echipa.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (team) => {
        setDeletingId(team.teamId);
        try {
            await deleteTeam(team.teamId);
            await loadTeams();
        } catch (e) {
            console.error(e);
        } finally {
            setDeletingId(null);
        }
    };

    const records = useMemo(() =>
        (teams ?? []).map((t) => ({
            ...t,
            managerLabel: t.manager
                ? `${t.manager.firstName ?? ""} ${t.manager.lastName ?? ""}`.trim()
                : "—",
        })),
        [teams]
    );

    return (
        <div className={embedded ? "" : "min-h-screen bg-gray-50"}>
            {!embedded && <div className="px-6 pt-6 pb-2" />}

            <div className={embedded ? "" : "px-6 py-6"}>
                <div className="flex justify-end items-center mb-4">
                    <button
                        onClick={openAdd}
                        className="bg-[#a40433] text-white px-5 py-2 rounded hover:bg-[#87032a] transition"
                    >
                        + Adaugă echipă
                    </button>
                </div>

                <div className="bg-gray-50 flex flex-col">
                    <DataTable
                        withTableBorder
                        borderRadius="sm"
                        withColumnBorders
                        striped
                        highlightOnHover
                        fetching={loading}
                        idAccessor="teamId"
                        records={records}
                        columns={[
                            { accessor: "name", title: "Nume echipă" },
                            { accessor: "managerLabel", title: "Manager", width: 220 },
                            {
                                accessor: "actions",
                                title: "Acțiuni",
                                width: 100,
                                render: (r) => (
                                    <div className="flex justify-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => openEdit(r)}
                                            className="text-gray-700 hover:text-[#a40433] transition"
                                            title="Editează"
                                        >
                                            <IconPencil size={18} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(r)}
                                            disabled={deletingId === r.teamId}
                                            className="text-gray-700 hover:text-red-600 transition disabled:opacity-40"
                                            title="Șterge"
                                        >
                                            <IconTrash size={18} />
                                        </button>
                                    </div>
                                ),
                            },
                        ]}
                    />
                </div>
            </div>

            {/* MODAL */}
            {modal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
                >
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-200">
                        <div className="flex items-start justify-between px-6 pt-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {editingTeam ? "Editează echipă" : "Adaugă echipă"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editingTeam
                                        ? "Modifică informațiile echipei."
                                        : "Completează informațiile pentru noua echipă."}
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
                            {formError && (
                                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                                    {formError}
                                </div>
                            )}
                            <form onSubmit={handleSave} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Nume echipă <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Echipa de dezvoltare"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={form.name}
                                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Manager
                                    </label>
                                    <Select
                                        data={managerOptions}
                                        value={form.managerId ?? ""}
                                        onChange={(v) => setForm((f) => ({ ...f, managerId: v || null }))}
                                        searchable
                                        placeholder="Selectează manager"
                                        allowDeselect={false}
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50 transition"
                                        disabled={saving}
                                    >
                                        Anulează
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="px-5 py-2.5 rounded-lg bg-[#a40433] text-white hover:bg-[#87032a] transition disabled:opacity-70"
                                    >
                                        {editingTeam ? "Salvează" : "Adaugă"}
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
