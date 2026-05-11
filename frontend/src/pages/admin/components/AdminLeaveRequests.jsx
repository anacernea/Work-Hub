import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import { IconPencil, IconX, IconCheck } from "@tabler/icons-react";
import { LoadingOverlay, Select, TextInput, Notification } from "@mantine/core";
import { getLeaveRequestsByCompanyId, adminUpdateLeaveRequest } from "../../../api/LeaveApi";

const STATUS_OPTIONS = [
    { value: "ALL", label: "Toate" },
    { value: "PENDING", label: "În așteptare" },
    { value: "APPROVED", label: "Aprobat" },
    { value: "REJECTED", label: "Respins" },
    { value: "CANCELLED", label: "Anulat" },
];

const STATUS_EDIT_OPTIONS = [
    { value: "PENDING", label: "În așteptare" },
    { value: "APPROVED", label: "Aprobat" },
    { value: "REJECTED", label: "Respins" },
    { value: "CANCELLED", label: "Anulat" },
];

const STATUS_BADGE = {
    PENDING:  { label: 'În așteptare', cls: 'bg-yellow-100 text-yellow-800' },
    APPROVED: { label: 'Aprobat',      cls: 'bg-green-100  text-green-800'  },
    REJECTED: { label: 'Respins',      cls: 'bg-red-100    text-red-800'    },
    CANCELLED: { label: 'Anulat', cls: 'bg-gray-100 text-gray-500' },
};

export default function AdminLeaveRequests({ embedded = false }) {
    const navigate = useNavigate();
    const [companyId, setCompanyId] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingSave, setLoadingSave] = useState(false);
    const [message, setMessage] = useState(null);

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [search, setSearch] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRequest, setEditingRequest] = useState(null);
    const [form, setForm] = useState({ status: "PENDING", comment: "", startDate: "", endDate: "" });

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(null), 7000);
        return () => clearTimeout(timer);
    }, [message]);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) { navigate("/login", { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true }); return;
        }
        const cId = parsedUser.company?.companyId;
        setCompanyId(cId);
        if (cId) loadRequests(cId);
    }, [navigate]);

    const loadRequests = async (cId) => {
        setLoading(true);
        try {
            const data = await getLeaveRequestsByCompanyId(cId ?? companyId);
            setRequests(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const records = useMemo(() =>
        (requests ?? []).map((r) => ({
            leaveRequestId: r.leaveRequestId,
            employeeName: r.user ? `${r.user.lastName ?? ""} ${r.user.firstName ?? ""}`.trim() : "—",
            leaveTypeName: r.leaveType?.name ?? "—",
            startDate: r.startDate ?? "—",
            endDate: r.endDate ?? "—",
            requestedDays: r.requestedDays ?? "—",
            status: r.status ?? "—",
            approverName: r.user?.approver
                ? `${r.user.approver.lastName ?? ""} ${r.user.approver.firstName ?? ""}`.trim()
                : "—",
            createdAt: r.createdAt ? r.createdAt.substring(0, 10) : "—",
            comment: r.comment ?? "",
            __raw: r,
        })),
        [requests]
    );

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();
        return records.filter((r) => {
            const matchStatus = selectedStatus === "ALL" || r.status === selectedStatus;
            const matchSearch =
                q === "" ||
                r.employeeName.toLowerCase().includes(q) ||
                String(r.leaveRequestId).includes(q) ||
                r.leaveTypeName.toLowerCase().includes(q);
            return matchStatus && matchSearch;
        });
    }, [records, search, selectedStatus]);

    const openEditModal = (r) => {
        setEditingRequest(r.__raw);
        setForm({
            status: r.status,
            comment: r.comment ?? "",
            startDate: r.startDate ?? "",
            endDate: r.endDate ?? "",
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingRequest(null);
        setForm({ status: "PENDING", comment: "", startDate: "", endDate: "" });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoadingSave(true);
        try {
            await adminUpdateLeaveRequest(editingRequest.leaveRequestId, {
                status: form.status,
                comment: form.comment.trim() || null,
                startDate: form.startDate,
                endDate: form.endDate,
            });
            await loadRequests(companyId);
            closeModal();
            setMessage({ text: "Cererea a fost actualizată.", type: "success" });
        } catch (err) {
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
                <div className="grid grid-cols-1 gap-3 lg:flex lg:items-end lg:gap-3 lg:mb-4">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Status</p>
                        <Select
                            className="w-52"
                            data={STATUS_OPTIONS}
                            value={selectedStatus}
                            onChange={(v) => setSelectedStatus(v ?? "ALL")}
                            allowDeselect={false}
                        />
                    </div>
                    <div>
                        <p className="lg:invisible text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Caută</p>
                        <TextInput
                            value={search}
                            onChange={(e) => setSearch(e.currentTarget.value)}
                            placeholder="Caută după angajat, tip sau id"
                            className="w-full flex-1 min-w-[280px]"
                            rightSection={search ? <button onClick={() => setSearch("")}>×</button> : null}
                        />
                    </div>
                </div>
            </div>

            <div className="bg-gray-50 flex flex-col px-8 pb-10">
                <DataTable
                    withTableBorder
                    borderRadius="sm"
                    withColumnBorders
                    striped
                    highlightOnHover
                    fetching={loading}
                    idAccessor="leaveRequestId"
                    records={filteredRecords}
                    columns={[
                        { accessor: "leaveRequestId", title: "Id", width: 65 },
                        { accessor: "employeeName", title: "Angajat", width: 170 },
                        { accessor: "leaveTypeName", title: "Tip concediu", width: 160 },
                        { accessor: "startDate", title: "Data început", width: 120 },
                        { accessor: "endDate", title: "Data sfârșit", width: 120 },
                        { accessor: "requestedDays", title: "Zile", width: 65 },
                        {
                            accessor: "status",
                            title: "Status",
                            width: 130,
                            render: (r) => {
                                const badge = STATUS_BADGE[r.status];
                                return badge
                                    ? <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                                    : r.status;
                            },
                        },
                        { accessor: "approverName", title: "Aprobat de", width: 160 },
                        { accessor: "createdAt", title: "Creat la", width: 100 },
                        { accessor: "comment", title: "Comentariu", render: (r) => r.comment || "—" },
                        {
                            accessor: "actions",
                            title: "Editează",
                            width: 85,
                            render: (r) => (
                                <div className="flex justify-center">
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(r)}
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

            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
                >
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-200">
                        <div className="flex items-start justify-between px-6 pt-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Editează cerere concediu</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editingRequest && (
                                        <>
                                            {editingRequest.user?.lastName} {editingRequest.user?.firstName}
                                            {" · "}
                                            {editingRequest.leaveType?.name}
                                            {" · "}
                                            {editingRequest.startDate} – {editingRequest.endDate}
                                        </>
                                    )}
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
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Status <span className="text-red-600">*</span>
                                    </label>
                                    <Select
                                        data={STATUS_EDIT_OPTIONS}
                                        value={form.status}
                                        onChange={(v) => setForm((f) => ({ ...f, status: v }))}
                                        allowDeselect={false}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Data început <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.startDate}
                                            onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Data sfârșit <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={form.endDate}
                                            onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">Comentariu</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Opțional"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 resize-none"
                                        value={form.comment}
                                        onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-2">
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
                                        Salvează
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
