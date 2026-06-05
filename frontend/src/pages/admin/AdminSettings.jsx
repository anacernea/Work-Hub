import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { IconPencil, IconTrash, IconX } from "@tabler/icons-react";
import { LoadingOverlay, NumberInput, Select } from "@mantine/core";
import { getCompanySettingsByCompanyId, updateCalendarVisibleForEveryone, updateFullTimeHours, updatePartTimeHours } from "../../api/CompanyApi";
import { getLeaveTypes, addLeaveType, updateLeaveType, getFreeDays, addFreeDay, updateFreeDay, deleteFreeDay,} from "../../api/LeaveApi";
import AdminTeams from "./components/AdminTeams";
import AdminUsers from "./components/AdminUsers";
import AdminUserDays from "./components/AdminUserDays";
import AdminLeaveRequests from "./components/AdminLeaveRequests";
import AdminReports from "./components/AdminReports";

const TABS = [
    { key: "employees", label: "Angajați" },
    { key: "teams", label: "Echipe" },
    { key: "userDays", label: "Zile concediu" },
    { key: "leaveRequests", label: "Cereri de concediu" },
    { key: "leaveTypes", label: "Tipuri de concediu" },
    { key: "freeDays", label: "Zile libere" },
    { key: "reports", label: "Rapoarte" },
    { key: "general", label: "Setări generale" },
];

const VALID_TABS = TABS.map(t => t.key);

export default function AdminSettings() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialTab = VALID_TABS.includes(searchParams.get("tab")) ? searchParams.get("tab") : "employees";
    const [companyId, setCompanyId] = useState(null);
    const [activeTab, setActiveTab] = useState(initialTab);

    // general settings
    const [settings, setSettings] = useState(null);
    const [savingSettings, setSavingSettings] = useState(false);
    const [fullTimeHours, setFullTimeHours] = useState(8);
    const [partTimeHours, setPartTimeHours] = useState(4);
    const [hoursError, setHoursError] = useState("");

    // leave types
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [ltLoading, setLtLoading] = useState(false);
    const [ltModal, setLtModal] = useState(false);
    const [editingLt, setEditingLt] = useState(null);
    const [ltForm, setLtForm] = useState({ name: "", defaultDays: "", code: "", requiresTracking: true, allowsCarryover: false, carryoverExpirationMonths: "", allowsNegativeBalance: false, status: "ACTIV" });
    const [ltError, setLtError] = useState("");

    // free days
    const [freeDays, setFreeDays] = useState([]);
    const [fdLoading, setFdLoading] = useState(false);
    const [fdModal, setFdModal] = useState(false);
    const [editingFd, setEditingFd] = useState(null);
    const [fdForm, setFdForm] = useState({ name: "", date: "" });
    const [fdError, setFdError] = useState("");
    const [deletingFdId, setDeletingFdId] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) { navigate("/login", { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.profile !== "ADMIN" && parsedUser.profile !== "ADMIN_MANAGER") {
            navigate("/login", { replace: true }); return;
        }
        const cId = parsedUser.company?.companyId;
        setCompanyId(cId);
        if (cId) {
            getCompanySettingsByCompanyId(cId).then(s => {
                setSettings(s);
                setFullTimeHours(s.fullTimeHours ?? 8);
                setPartTimeHours(s.partTimeHours ?? 4);
            }).catch(console.error);
        }
        loadLeaveTypes();
        loadFreeDays();
    }, [navigate]);

    const loadLeaveTypes = async () => {
        setLtLoading(true);
        try {
            const data = await getLeaveTypes();
            setLeaveTypes(data);
        } finally {
            setLtLoading(false);
        }
    };

    const loadFreeDays = async () => {
        setFdLoading(true);
        try {
            const data = await getFreeDays();
            setFreeDays(data);
        } finally {
            setFdLoading(false);
        }
    };

    // general settings
    const handleCalendarVisibility = async (value) => {
        setSavingSettings(true);
        try {
            const updated = await updateCalendarVisibleForEveryone(companyId, value);
            setSettings(updated);
        } catch (e) {
            console.error(e);
        } finally {
            setSavingSettings(false);
        }
    };

    const handleSaveHours = async () => {
        if (!fullTimeHours || fullTimeHours < 1 || !partTimeHours || partTimeHours < 1) {
            setHoursError("Valorile trebuie să fie numere pozitive.");
            return;
        }
        setHoursError("");
        setSavingSettings(true);
        try {
            await updateFullTimeHours(companyId, fullTimeHours);
            const updated = await updatePartTimeHours(companyId, partTimeHours);
            setSettings(updated);
        } catch (e) {
            console.error(e);
        } finally {
            setSavingSettings(false);
        }
    };

    // leave types
    const openAddLt = () => {
        setEditingLt(null);
        setLtForm({ name: "", defaultDays: "", code: "", requiresTracking: true, allowsCarryover: false, carryoverExpirationMonths: "", allowsNegativeBalance: false, status: "ACTIV" });
        setLtError("");
        setLtModal(true);
    };

    const openEditLt = (lt) => {
        setEditingLt(lt);
        setLtForm({
            name: lt.name ?? "",
            defaultDays: lt.defaultDays ?? "",
            code: lt.code ?? "",
            requiresTracking: lt.requiresTracking ?? true,
            allowsCarryover: lt.allowsCarryover ?? false,
            carryoverExpirationMonths: lt.carryoverExpirationMonths ?? "",
            allowsNegativeBalance: lt.allowsNegativeBalance ?? false,
            status: lt.status ?? "ACTIV",
        });
        setLtError("");
        setLtModal(true);
    };

    const closeLtModal = () => { setLtModal(false); setEditingLt(null); setLtError(""); };

    const handleSaveLt = async (e) => {
        e.preventDefault();
        setLtError("");
        setLtLoading(true);
        try {
            const body = {
                ...(editingLt ? { leaveTypeId: editingLt.leaveTypeId } : {}),
                name: ltForm.name.trim(),
                defaultDays: ltForm.defaultDays !== "" ? Number(ltForm.defaultDays) : null,
                code: ltForm.code.trim(),
                requiresTracking: ltForm.requiresTracking,
                allowsCarryover: ltForm.allowsCarryover,
                carryoverExpirationMonths: ltForm.allowsCarryover && ltForm.carryoverExpirationMonths !== "" ? Number(ltForm.carryoverExpirationMonths) : null,
                allowsNegativeBalance: ltForm.allowsNegativeBalance,
                status: ltForm.status,
                company: { companyId },
            };
            if (editingLt) {
                await updateLeaveType(editingLt.leaveTypeId, body);
            } else {
                await addLeaveType(body);
            }
            await loadLeaveTypes();
            closeLtModal();
        } catch (err) {
            setLtError("Nu s-a putut salva tipul de concediu.");
        } finally {
            setLtLoading(false);
        }
    };

    // free days
    const openAddFd = () => {
        setEditingFd(null);
        setFdForm({ name: "", date: "" });
        setFdError("");
        setFdModal(true);
    };

    const openEditFd = (fd) => {
        setEditingFd(fd);
        setFdForm({ name: fd.name ?? "", date: fd.date ?? "" });
        setFdError("");
        setFdModal(true);
    };

    const closeFdModal = () => { setFdModal(false); setEditingFd(null); setFdError(""); };

    const handleSaveFd = async (e) => {
        e.preventDefault();
        setFdError("");
        setFdLoading(true);
        try {
            const body = {
                ...(editingFd ? { freeDayId: editingFd.freeDayId } : {}),
                name: fdForm.name.trim(),
                date: fdForm.date,
                company: { companyId },
            };
            if (editingFd) {
                await updateFreeDay(editingFd.freeDayId, body);
            } else {
                await addFreeDay(body);
            }
            await loadFreeDays();
            closeFdModal();
        } catch (err) {
            setFdError("Nu s-a putut salva ziua liberă.");
        } finally {
            setFdLoading(false);
        }
    };

    const handleDeleteFd = async (fd) => {
        setDeletingFdId(fd.freeDayId);
        try {
            await deleteFreeDay(fd.freeDayId);
            await loadFreeDays();
        } catch (e) {
            console.error(e);
        } finally {
            setDeletingFdId(null);
        }
    };

    const ltRecords = useMemo(() => leaveTypes.map((lt) => ({
        ...lt,
        statusLabel: (lt.status ?? "").toLowerCase(),
        requiresTrackingLabel: lt.requiresTracking ? "Da" : "Nu",
        allowsCarryoverLabel: lt.allowsCarryover ? "Da" : "Nu",
        allowsNegativeBalanceLabel: lt.allowsNegativeBalance ? "Da" : "Nu",
    })), [leaveTypes]);

    const fdRecords = useMemo(() => freeDays.map((fd) => ({
        ...fd,
        dateLabel: fd.date ?? "-",
    })), [freeDays]);

    return (
        <div className="min-h-screen bg-gray-50">
            <LoadingOverlay
                visible={savingSettings}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: "oval", size: "lg" }}
            />

            <div className="px-6 pt-6 pb-2" />

            {/* TABS */}
            <div className="px-6 mt-4 border-b border-gray-200 overflow-x-auto scrollbar-hide">
                <div className="flex min-w-max">
                    {TABS.map(({ key, label }) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            className={`flex items-center gap-2 px-3 sm:px-5 py-3 text-xs sm:text-sm font-medium transition border-b-2 -mb-px whitespace-nowrap ${
                                activeTab === key
                                    ? "border-[#a40433] text-[#a40433]"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-6 py-6">

                {/* TAB - Teams */}
                {activeTab === "teams" && <AdminTeams embedded />}

                {/* TAB - Employees */}
                {activeTab === "employees" && <AdminUsers embedded />}

                {/* TAB - User Days */}
                {activeTab === "userDays" && <AdminUserDays embedded />}

                {/* TAB - Leave Requests */}
                {activeTab === "leaveRequests" && <AdminLeaveRequests embedded />}

                {/* TAB 1 - General Settings */}
                {activeTab === "general" && (
                    <div className="flex flex-col gap-5 max-w-2xl">
                        {settings ? (
                            <>
                                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Setări Calendar</h2>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Vizibilitate calendar
                                        </label>
                                        <Select
                                            data={[
                                                { value: "true", label: "Toți angajații companiei" },
                                                { value: "false", label: "Doar membrii echipei" },
                                            ]}
                                            value={settings.calendarVisibleForEveryone ? "true" : "false"}
                                            onChange={(v) => handleCalendarVisibility(v === "true")}
                                            allowDeselect={false}
                                        />
        
                                    </div>
                                </div>

                                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Setări Pontaj</h2>
                                    <div className="flex flex-col gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Ore lucrate/zi (full-time)
                                            </label>
                                            <NumberInput
                                                className="w-40"
                                                min={1}
                                                value={fullTimeHours}
                                                onChange={(v) => setFullTimeHours(v)}
                                                allowDecimal={false}
                                                allowNegative={false}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Ore lucrate/zi (part-time)
                                            </label>
                                            <NumberInput
                                                className="w-40"
                                                min={1}
                                                value={partTimeHours}
                                                onChange={(v) => setPartTimeHours(v)}
                                                allowDecimal={false}
                                                allowNegative={false}
                                            />
                                        </div>
                                        {hoursError && <p className="text-sm text-red-500">{hoursError}</p>}
                                        <div>
                                            <button
                                                onClick={handleSaveHours}
                                                className="bg-[#a40433] text-white px-4 py-2 rounded hover:bg-[#87032a] transition text-sm"
                                            >
                                                Salvează
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-400">Se încarcă setările...</p>
                        )}
                    </div>
                )}

                {/* TAB 2 - Leave Types */}
                {activeTab === "leaveTypes" && (
                    <div>
                        <div className="flex justify-end items-center mb-4">
                            <button
                                onClick={openAddLt}
                                className="bg-[#a40433] text-white px-5 py-2 rounded hover:bg-[#87032a] transition"
                            >
                                + Adaugă tip
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <DataTable
                                withTableBorder
                                borderRadius="sm"
                                withColumnBorders
                                striped
                                highlightOnHover
                                fetching={ltLoading}
                                idAccessor="leaveTypeId"
                                records={ltRecords}
                                columns={[
                                    { accessor: "leaveTypeId", title: "Id", width: 70 },
                                    { accessor: "name", title: "Nume" },
                                    { accessor: "defaultDays", title: "Zile implicite", width: 130,  render: (r) => r.defaultDays ? r.defaultDays : "-"},
                                    { accessor: "requiresTrackingLabel", title: "Urmărire zile", width: 130 },
                                    { accessor: "allowsCarryoverLabel", title: "Reportare zile", width: 130 },
                                    { accessor: "carryoverExpirationMonths", title: "Luni reportare", width: 130, render: (r) => r.allowsCarryover ? (r.carryoverExpirationMonths ?? "-") : "-" },
                                    { accessor: "statusLabel", title: "Status", width: 130 },
                                    {
                                        accessor: "actions",
                                        title: "Editează",
                                        width: 85,
                                        render: (r) => (
                                            <div className="flex justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditLt(r)}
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
                    </div>
                )}

                {/* TAB - Reports */}
                {activeTab === "reports" && (
                    <AdminReports />
                )}

                {/* TAB 3 - Free Days */}
                {activeTab === "freeDays" && (
                    <div>
                        <div className="flex justify-end items-center mb-4">
                            <button
                                onClick={openAddFd}
                                className="bg-[#a40433] text-white px-5 py-2 rounded hover:bg-[#87032a] transition"
                            >
                                + Adaugă zi liberă
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <DataTable
                                withTableBorder
                                borderRadius="sm"
                                withColumnBorders
                                striped
                                highlightOnHover
                                fetching={fdLoading}
                                idAccessor="freeDayId"
                                records={fdRecords}
                                columns={[
                                    { accessor: "freeDayId", title: "Id", width: 70 },
                                    { accessor: "name", title: "Nume" },
                                    { accessor: "dateLabel", title: "Data", width: 150 },
                                    {
                                        accessor: "actions",
                                        title: "Acțiuni",
                                        width: 100,
                                        render: (r) => (
                                            <div className="flex justify-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditFd(r)}
                                                    className="text-gray-700 hover:text-[#a40433] transition"
                                                    title="Editează"
                                                >
                                                    <IconPencil size={18} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteFd(r)}
                                                    disabled={deletingFdId === r.freeDayId}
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
                )}
            </div>

            {/* MODAL - Leave Type */}
            {ltModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => { if (e.target === e.currentTarget) closeLtModal(); }}
                >
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-gray-200">
                        <div className="flex items-start justify-between px-6 pt-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {editingLt ? "Editează tip concediu" : "Adaugă tip concediu"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editingLt
                                        ? "Modifică informațiile tipului de concediu."
                                        : "Completează informațiile pentru noul tip de concediu."}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeLtModal}
                                className="text-gray-500 hover:text-gray-800 transition p-1"
                                title="Închide"
                            >
                                <IconX />
                            </button>
                        </div>
                        <div className="px-6 pb-6 pt-4">
                            {ltError && (
                                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                                    {ltError}
                                </div>
                            )}
                            <form onSubmit={handleSaveLt} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Nume <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Concediu de odihnă"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={ltForm.name}
                                        onChange={(e) => setLtForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">Zile implicite</label>
                                    <input
                                        type="number"
                                        min={0}
                                        placeholder="21"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={ltForm.defaultDays}
                                        onChange={(e) => setLtForm((f) => ({ ...f, defaultDays: e.target.value }))}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Urmărire zile <span className="text-red-600">*</span>
                                        </label>
                                        <Select
                                            data={[
                                                { value: "true", label: "Da" },
                                                { value: "false", label: "Nu" },
                                            ]}
                                            value={ltForm.requiresTracking ? "true" : "false"}
                                            onChange={(v) => setLtForm((f) => ({ ...f, requiresTracking: v === "true" }))}
                                            allowDeselect={false}
                                        />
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
                                            value={ltForm.status}
                                            onChange={(v) => setLtForm((f) => ({ ...f, status: v }))}
                                            allowDeselect={false}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">Reportare zile</label>
                                        <Select
                                            data={[
                                                { value: "true", label: "Da" },
                                                { value: "false", label: "Nu" },
                                            ]}
                                            value={ltForm.allowsCarryover ? "true" : "false"}
                                            onChange={(v) => setLtForm((f) => ({ ...f, allowsCarryover: v === "true", carryoverExpirationMonths: v === "true" ? f.carryoverExpirationMonths : "" }))}
                                            allowDeselect={false}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">Luni reportare</label>
                                        <input
                                            type="number"
                                            min={1}
                                            placeholder="Ex: 3"
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 disabled:bg-gray-100 disabled:text-gray-400"
                                            value={ltForm.carryoverExpirationMonths}
                                            onChange={(e) => setLtForm((f) => ({ ...f, carryoverExpirationMonths: e.target.value }))}
                                            disabled={!ltForm.allowsCarryover}
                                        />
                                    </div>
                                </div>
                                {/* <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">Sold negativ</label>
                                        <Select
                                            data={[
                                                { value: "true", label: "Da" },
                                                { value: "false", label: "Nu" },
                                            ]}
                                            value={ltForm.allowsNegativeBalance ? "true" : "false"}
                                            onChange={(v) => setLtForm((f) => ({ ...f, allowsNegativeBalance: v === "true" }))}
                                            allowDeselect={false}
                                        />
                                    </div>
                                </div> */}
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeLtModal}
                                        className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50 transition"
                                        disabled={ltLoading}
                                    >
                                        Anulează
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={ltLoading}
                                        className="px-5 py-2.5 rounded-lg bg-[#a40433] text-white hover:bg-[#87032a] transition disabled:opacity-70"
                                    >
                                        {editingLt ? "Salvează" : "Adaugă"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL - Free Day */}
            {fdModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => { if (e.target === e.currentTarget) closeFdModal(); }}
                >
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-200">
                        <div className="flex items-start justify-between px-6 pt-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    {editingFd ? "Editează zi liberă" : "Adaugă zi liberă"}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    {editingFd
                                        ? "Modifică informațiile zilei libere."
                                        : "Completează informațiile pentru noua zi liberă."}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeFdModal}
                                className="text-gray-500 hover:text-gray-800 transition p-1"
                                title="Închide"
                            >
                                <IconX />
                            </button>
                        </div>
                        <div className="px-6 pb-6 pt-4">
                            {fdError && (
                                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                                    {fdError}
                                </div>
                            )}
                            <form onSubmit={handleSaveFd} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Nume <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Crăciun"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={fdForm.name}
                                        onChange={(e) => setFdForm((f) => ({ ...f, name: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Data <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={fdForm.date}
                                        onChange={(e) => setFdForm((f) => ({ ...f, date: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeFdModal}
                                        className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-800 hover:bg-gray-50 transition"
                                        disabled={fdLoading}
                                    >
                                        Anulează
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={fdLoading}
                                        className="px-5 py-2.5 rounded-lg bg-[#a40433] text-white hover:bg-[#87032a] transition disabled:opacity-70"
                                    >
                                        {editingFd ? "Salvează" : "Adaugă"}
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
