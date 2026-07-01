import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Notification, Loader } from '@mantine/core';
import { IconCheck, IconX, IconPencil, IconInfoCircle } from '@tabler/icons-react';

const PASSWORD_RULES = [
    { label: 'Minimum 8 caractere', test: p => p.length >= 8 },
    { label: 'Cel puțin o literă mare', test: p => /[A-Z]/.test(p) },
    { label: 'Cel puțin o literă mică', test: p => /[a-z]/.test(p) },
    { label: 'Cel puțin un caracter special', test: p => /[^A-Za-z0-9]/.test(p) },
]
import { getLeaveRequestsByUserId } from '../api/LeaveApi';
import { updateCompany } from '../api/CompanyApi';
import { formatDateRo } from '../utils/dateUtils';
import { getLeaveTypeColor } from '../utils/colorsUtils';

const TABS = [
    { key: 'personal', label: 'Date personale & echipă' },
    { key: 'history',  label: 'Istoric concedii' },
    { key: 'password', label: 'Schimbare parolă' },
];

const STATUS_BADGE = {
    PENDING:   { label: 'În așteptare', cls: 'bg-yellow-100 text-yellow-800' },
    APPROVED:  { label: 'Aprobat',      cls: 'bg-green-100  text-green-800'  },
    REJECTED:  { label: 'Respins',      cls: 'bg-red-100    text-red-800'    },
    CANCELLED: { label: 'Anulat',       cls: 'bg-gray-100   text-gray-500'   },
};

const EMPLOYMENT_TYPE_LABELS = {
    FULL_TIME: 'full-time',
    PART_TIME: 'part-time',
};

function InfoRow({ label, value }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
            <span className="text-sm text-gray-900">{value || '—'}</span>
        </div>
    );
}

export default function UserProfile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('personal');
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [selectedYear, setSelectedYear] = useState(null);
    const [companyName, setCompanyName] = useState('');
    const [editingCompany, setEditingCompany] = useState(false);
    const [savingCompany, setSavingCompany] = useState(false);

    const [pwForm, setPwForm] = useState({ temporaryPassword: '', newPassword: '', confirmPassword: '' });
    const [pwMessage, setPwMessage] = useState(null);
    const [pwLoading, setPwLoading] = useState(false);

    const isAdmin = user?.profile === 'ADMIN' || user?.profile === 'ADMIN_MANAGER';

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) { navigate('/login', { replace: true }); return; }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setCompanyName(parsedUser.company?.name ?? '');
        getLeaveRequestsByUserId(parsedUser.userId).then(data => {
            setLeaveRequests(data);
            if (data.length > 0) {
                const years = [...new Set(data.map(r => new Date(r.startDate).getFullYear()))].sort((a, b) => b - a);
                setSelectedYear(years[0]);
            } else {
                setSelectedYear(new Date().getFullYear());
            }
        });
    }, [navigate]);

    useEffect(() => {
        if (pwMessage) {
            const t = setTimeout(() => setPwMessage(null), 5000);
            return () => clearTimeout(t);
        }
    }, [pwMessage]);

    const years = useMemo(() => {
        const ys = [...new Set(leaveRequests.map(r => new Date(r.startDate).getFullYear()))].sort((a, b) => b - a);
        return ys.length > 0 ? ys : [new Date().getFullYear()];
    }, [leaveRequests]);

    const filteredRequests = useMemo(() =>
        leaveRequests.filter(r => new Date(r.startDate).getFullYear() === selectedYear),
        [leaveRequests, selectedYear]
    );

    const handleSaveCompany = async () => {
        setSavingCompany(true);
        try {
            const updated = await updateCompany(user.company.companyId, { ...user.company, name: companyName });
            const updatedUser = { ...user, company: { ...user.company, name: updated.name } };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setEditingCompany(false);
        } catch (e) {
            console.error(e);
        } finally {
            setSavingCompany(false);
        }
    };

    const passwordValid = PASSWORD_RULES.every(r => r.test(pwForm.newPassword))

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!passwordValid) {
            setPwMessage({ text: 'Parola nu respectă cerințele de securitate.', type: 'error' });
            return;
        }
        if (pwForm.newPassword !== pwForm.confirmPassword) {
            setPwMessage({ text: 'Parolele noi nu coincid!', type: 'error' });
            return;
        }
        setPwLoading(true);
        try {
            const response = await fetch(
                `http://localhost:8080/GBALeave/api/v1/updatePassword/${encodeURIComponent(user.email)}/${encodeURIComponent(pwForm.temporaryPassword)}/${encodeURIComponent(pwForm.newPassword)}`,
                { method: 'PUT' }
            );
            if (!response.ok) throw new Error();
            setPwMessage({ text: 'Parola a fost modificată cu succes!', type: 'success' });
            setPwForm({ temporaryPassword: '', newPassword: '', confirmPassword: '' });
        } catch {
            setPwMessage({ text: 'Parola veche incorectă sau a fost deja modificată!', type: 'error' });
        } finally {
            setPwLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50">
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
                                    ? 'border-[#a40433] text-[#a40433]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="px-6 py-6">

                {/* TAB 1 – Date personale & echipă */}
                {activeTab === 'personal' && (
                    <div className="flex flex-col gap-5 max-w-2xl">

                        {isAdmin && (
                            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                                <h2 className="text-lg font-semibold text-gray-800 mb-4">Date organizație</h2>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                                        Nume organizație
                                    </label>
                                    {editingCompany ? (
                                        <div className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                className="border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 flex-1"
                                                value={companyName}
                                                onChange={e => setCompanyName(e.target.value)}
                                            />
                                            <button
                                                onClick={handleSaveCompany}
                                                disabled={savingCompany}
                                                className="px-4 py-2.5 rounded-lg bg-[#a40433] text-white text-sm hover:bg-[#87032a] transition disabled:opacity-70 flex items-center gap-1.5"
                                            >
                                                {savingCompany && <Loader size="xs" color="white" />}
                                                Salvează
                                            </button>
                                            <button
                                                onClick={() => { setEditingCompany(false); setCompanyName(user.company?.name ?? ''); }}
                                                className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-800 text-sm hover:bg-gray-50 transition"
                                            >
                                                Anulează
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm text-gray-900">{user.company?.name || '—'}</span>
                                            <button
                                                onClick={() => setEditingCompany(true)}
                                                className="text-gray-500 hover:text-[#a40433] transition"
                                                title="Editează"
                                            >
                                                <IconPencil size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">Date personale</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                <InfoRow label="Prenume" value={user.firstName} />
                                <InfoRow label="Nume" value={user.lastName} />
                                <InfoRow label="Email" value={user.email} />
                                <InfoRow label="Zi de naștere" value={user.birthday ? formatDateRo(user.birthday) : null} />
                                <InfoRow label="Organizație" value={user.company?.name} />
                                <InfoRow label="Funcție" value={user.jobTitle} />
                                <InfoRow label="Data angajării" value={user.employmentDate ? formatDateRo(user.employmentDate) : null} />
                                <InfoRow label="Tip angajare" value={EMPLOYMENT_TYPE_LABELS[user.employmentType] ?? user.employmentType} />
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">Date echipă din care faci parte</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                <InfoRow label="Echipă" value={user.team?.name} />
                                <InfoRow
                                    label="Manager"
                                    value={user.approver
                                        ? `${user.approver.firstName} ${user.approver.lastName}`
                                        : null}
                                />
                            </div>
                        </div>

                        
                    </div>
                )}

                {/* TAB 2 – Istoric concedii */}
                {activeTab === 'history' && (
                    <div className="max-w-2xl">
                        <div className="flex gap-2 mb-5 flex-wrap">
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

                        {filteredRequests.length === 0 ? (
                            <div className="text-gray-500 text-sm">
                                Nu există cereri de concediu pentru {selectedYear}.
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {[...filteredRequests]
                                    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
                                    .map(req => {
                                        const badge = STATUS_BADGE[req.status] ?? { label: req.status, cls: 'bg-gray-100 text-gray-700' };
                                        return (
                                            <div
                                                key={req.leaveRequestId}
                                                className="border rounded-xl bg-white shadow-sm px-4 py-3"
                                            >
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span
                                                        className="inline-block w-3 h-3 rounded-full shrink-0"
                                                        style={{ backgroundColor: getLeaveTypeColor(req.leaveType?.leaveTypeId, req.leaveType?.leaveTypeTemplate?.leaveTypeTemplateId) }}
                                                    />
                                                    <p className="font-medium text-gray-900">{req.leaveType?.name}</p>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    {formatDateRo(req.startDate)} – {formatDateRo(req.endDate)}
                                                </p>
                                                <p className="text-sm text-gray-600">
                                                    Număr zile: {req.requestedDays}
                                                </p>
                                                <div className="mt-2 flex flex-col gap-1">
                                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full w-fit ${badge.cls}`}>
                                                        {badge.label}
                                                    </span>
                                                    {req.comment && (
                                                        <p className="text-xs text-gray-500 italic">
                                                            Comentariu: {req.comment}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3 – Schimbare parolă */}
                {activeTab === 'password' && (
                    <div className="max-w-md">
                        {pwMessage && (
                            <div className="mb-4">
                                <Notification
                                    icon={pwMessage.type === 'success' ? <IconCheck size={20} /> : <IconX size={20} />}
                                    color={pwMessage.type === 'success' ? 'teal' : 'red'}
                                    withCloseButton
                                    onClose={() => setPwMessage(null)}
                                >
                                    {pwMessage.text}
                                </Notification>
                            </div>
                        )}
                        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                            <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">Email</label>
                                    <input
                                        type="email"
                                        className="w-full border border-gray-200 px-4 py-2.5 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                                        value={user.email}
                                        readOnly
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Parolă veche
                                    </label>
                                    <input
                                        type="password"
                                        placeholder=""
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={pwForm.temporaryPassword}
                                        onChange={e => setPwForm(f => ({ ...f, temporaryPassword: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Parolă nouă
                                    </label>
                                    <input
                                        type="password"
                                        placeholder=""
                                        className="w-full border border-gray-300 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30"
                                        value={pwForm.newPassword}
                                        onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                                        required
                                    />
                                    <div className="border rounded-lg px-3 py-2 mt-1.5">
                                        <p className="text-xs font-medium mb-1 flex items-center gap-1">
                                            <IconInfoCircle size={13} /> Cerințe parolă:
                                        </p>
                                        <ul className="space-y-0.5">
                                            {PASSWORD_RULES.map(rule => {
                                                const met = pwForm.newPassword.length > 0 && rule.test(pwForm.newPassword)
                                                return (
                                                    <li key={rule.label} className={`text-xs flex items-center gap-1 ${met ? 'text-green-600' : 'text-gray-500'}`}>
                                                        {met ? <IconCheck size={11} /> : <span className="w-[11px] text-center">•</span>}
                                                        {rule.label}
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                        Confirmare parolă nouă
                                    </label>
                                    <input
                                        type="password"
                                        placeholder=""
                                        className={`w-full border px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#a40433]/30 ${
                                            pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword ? 'border-red-300' : 'border-gray-300'
                                        }`}
                                        value={pwForm.confirmPassword}
                                        onChange={e => setPwForm(f => ({ ...f, confirmPassword: e.target.value }))}
                                        required
                                    />
                                    {pwForm.confirmPassword && pwForm.confirmPassword !== pwForm.newPassword && (
                                        <p className="text-xs text-red-500 mt-1">Parolele nu coincid.</p>
                                    )}
                                </div>
                                <div className="flex justify-center pt-2">
                                    <button
                                        type="submit"
                                        disabled={pwLoading}
                                        className="px-6 py-2.5 rounded-lg bg-[#a40433] text-white text-sm font-semibold hover:bg-[#87032a] transition disabled:opacity-70 flex items-center gap-2"
                                    >
                                        {pwLoading && <Loader size="xs" color="white" />}
                                        {pwLoading ? 'Se procesează...' : 'Schimbă parola'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
