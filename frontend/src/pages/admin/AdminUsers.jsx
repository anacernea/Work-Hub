import { useEffect, useMemo, useState } from "react";
import { DataTable } from "mantine-datatable";
import "mantine-datatable/styles.layer.css";
import { useNavigate } from "react-router-dom";
import {getUsers, addUser, updateUser, getUserStatusOptions} from "../../api/UserApi";
import {IconPencil, IconSearch, IconX} from "@tabler/icons-react";
import {LoadingOverlay, Select, TextInput} from "@mantine/core";

export default function AdminUsers() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [statusOptions, setStatusOptions] = useState([]);

    // modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    // form state
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [profile, setProfile] = useState("USER");
    const [employmentType, setEmploymentType] = useState("FULL_TIME");
    const [status, setStatus] = useState("ACTIV");

    const [loadingSave, setLoadingSave] = useState(false);
    const [errorSave, setErrorSave] = useState("");

    const [selectedStatus, setSelectedStatus] = useState("ALL");
    const [search, setSearch] = useState("");


    const records = useMemo(() => {
        return (users ?? []).map((u) => ({
            userId: u.userId,
            lastName: u.lastName ?? "-",
            firstName: u.firstName ?? "-",
            email: u.email ?? "-",
            profile: u.profile ?? "-",
            profileLabel: (u.profile ?? "-").toLowerCase(),
            employmentType: u.employmentType ?? "-",
            employmentTypeLabel: String(u.employmentType).trim().toLowerCase().replaceAll("_", "-"),
            status: (u.status ?? "-"),
            statusLabel: (u.status ?? "-").toLowerCase(),
            __raw: u,
        }));
    }, [users]);

    const filteredRecords = useMemo(() => {
        const q = search.trim().toLowerCase();

        return records.filter((r) => {

            const matchStatus =
                selectedStatus === "ALL" || String(r.status) === selectedStatus;

            const matchSearch =
                q === "" ||
                String(r.firstName ?? "").toLowerCase().includes(q) ||
                String(r.lastName ?? "").toLowerCase().includes(q) ||
                String(r.userId ?? "").includes(q);

            return matchStatus && matchSearch;
        });
    }, [records, search, selectedStatus]);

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
        setUser(parsedUser);

        getUserStatusOptions().then(data => {
            setStatusOptions([
                { value: "ALL", label: "Toate"},
                ...data.map(x => ({
                    value: x,
                    label: x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()
                }))
            ])
        })

        loadUsers();
    }, [navigate]);

    const loadUsers = async () => {
        const data = await getUsers();
        setUsers(data);
    };

    const resetForm = () => {
        setFirstName("");
        setLastName("");
        setEmail("");
        setProfile("USER");
        setEmploymentType("FULL_TIME");
        setStatus("ACTIV");
        setErrorSave("");
    };

    const openAddModal = () => {
        setEditingUser(null);
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (u) => {
        setEditingUser(u);
        setErrorSave("");
        setFirstName(u.firstName ?? "");
        setLastName(u.lastName ?? "");
        setEmail(u.email ?? "");
        setProfile(u.profile ?? "USER");
        setEmploymentType(u.employmentType ?? u.employment_type ?? "FULL_TIME");
        setStatus(u.status ?? "ACTIV");
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        resetForm();
    };

    const handleSaveEmployee = async (e) => {
        e.preventDefault();
        setErrorSave("");
        setLoadingSave(true);

        try {
            const body = {
                userId: editingUser ? editingUser.userId : 0,
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                profile,
                employmentType,
                status,
            };

            if (editingUser) {
                await updateUser(editingUser.userId, body);
            } else {
                await addUser(body);
            }

            await loadUsers();
            closeModal();
        } catch (err) {
            console.error(err);
            setErrorSave("Nu s-a putut salva modificarea.");
        } finally {
            setLoadingSave(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <LoadingOverlay
                visible={loadingSave}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: "oval", size: "lg" }}
            />
            <div className="grid grid-cols-1 gap-3 p-6 lg:flex lg:justify-between lg:items-start lg:p-6">
                <div>
                    <h1 className="text-3xl font-bold text-[#a40433] mb-8">
                        Informații angajați
                    </h1>

                    <div className="grid grid-cols-1 gap-3 lg:flex lg:items-end lg:gap-3 lg:mb-4">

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
                    </div>


                </div>

                <div>
                    <p className="invisible text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                        adauga
                    </p>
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
                        { accessor: "userId", title: "Id", width: 90 },
                        { accessor: "lastName", title: "Nume" },
                        { accessor: "firstName", title: "Prenume" },
                        { accessor: "email", title: "Contact" },
                        { accessor: "profileLabel", title: "Profil", width: 160 },
                        { accessor: "employmentTypeLabel", title: "Contract", width: 160 },
                        { accessor: "statusLabel", title: "Status", width: 140 },
                        {
                            accessor: "actions",
                            title: "Editează",
                            width: 85,
                            render: (r) => {
                                const raw = r.__raw;
                                return (
                                    <div className="flex justify-center">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(raw)}
                                            className="text-gray-700 hover:text-[#a40433] transition"
                                            title="Editează"
                                        >
                                            <IconPencil size={18}/>
                                        </button>
                                    </div>
                                );
                            },
                        },
                    ]}
                />
            </div>

            {/* MODAL (ADD / EDIT) */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl border border-gray-200">
                        {/* header */}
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
                                aria-label="Închide"
                                title="Închide"
                            >
                                <IconX />
                            </button>
                        </div>

                        {/* content */}
                        <div className="px-6 pb-6 pt-4">
                            {errorSave && (
                                <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                                    {errorSave}
                                </div>
                            )}

                            <form onSubmit={handleSaveEmployee} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Nume <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Introdu numele"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Prenume <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Introdu prenumele"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Email <span className="text-red-600">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="email@company.com"
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Profil <span className="text-red-600">*</span>
                                        </label>
                                        <select
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={profile}
                                            onChange={(e) => setProfile(e.target.value)}
                                            required
                                        >
                                            <option value="USER">User</option>
                                            <option value="ADMIN">Admin</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 mb-1">
                                            Contract <span className="text-red-600">*</span>
                                        </label>
                                        <select
                                            className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                            value={employmentType}
                                            onChange={(e) => setEmploymentType(e.target.value)}
                                            required
                                        >
                                            <option value="FULL_TIME">Full-time</option>
                                            <option value="PART_TIME">Part-time</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Status <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        required
                                    >
                                        <option value="ACTIV">Activ</option>
                                        <option value="INACTIV">Inactiv</option>
                                    </select>
                                </div>

                                {/* footer buttons */}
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

