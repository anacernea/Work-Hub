import { useEffect, useState } from 'react';
import { Notification, Loader, LoadingOverlay } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import { formatDateRo } from '../../../utils/dateUtils';
import { getLeaveTypeColor } from '../../../utils/colorsUtils';
import { getLeaveRequestsByApproverId, updateLeaveRequest } from '../../../api/LeaveApi';

const STATUS_BADGE = {
    PENDING:  { label: 'În așteptare', cls: 'bg-yellow-100 text-yellow-800' },
    APPROVED: { label: 'Aprobat',      cls: 'bg-green-100  text-green-800'  },
    REJECTED: { label: 'Respins',      cls: 'bg-red-100    text-red-800'    },
    CANCELLED: { label: 'Anulat', cls: 'bg-gray-100 text-gray-500' },
};

const TABS = [
    { key: 'PENDING',  label: 'În așteptare' },
    { key: 'APPROVED', label: 'Aprobate' },
    { key: 'REJECTED', label: 'Respinse' },
    { key: 'CANCELLED', label: 'Anulate' },
];

export default function ManagerApprovals({ embedded = false, onRequestsLoaded, onPreviewRequest, previewRequestId, onStatusChange }) {
    const [requests, setRequests] = useState([]);
    const [activeTab, setActiveTab] = useState('PENDING');
    const [message, setMessage] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [reviewPanel, setReviewPanel] = useState(null); 
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return;
        const user = JSON.parse(storedUser);
        fetchRequests(user.userId);
    }, []);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    useEffect(() => {
        if (onRequestsLoaded) onRequestsLoaded(requests);
    }, [requests]);

    const fetchRequests = async (approverId) => {
        try {
            setIsLoading(true);
            const data = await getLeaveRequestsByApproverId(approverId);
            setRequests(data);
        } catch (e) {
            console.error(e);
            setMessage({ text: 'Eroare la încărcarea cererilor.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const openReview = (id, action) => {
        setReviewPanel({ id, action });
        setComment('');
    };

    const cancelReview = () => {
        setReviewPanel(null);
        setComment('');
    };

    const submitReview = async () => {
        if (!reviewPanel) return;
        try {
            setIsSubmitting(true);
            await updateLeaveRequest(reviewPanel.id, { status: reviewPanel.action, comment });
            setRequests(prev => prev.map(r =>
                r.leaveRequestId === reviewPanel.id
                    ? { ...r, status: reviewPanel.action, comment }
                    : r
            ));
            const label = reviewPanel.action === 'APPROVED' ? 'aprobată' : 'respinsă';
            setMessage({ text: `Cererea a fost ${label}.`, type: 'success' });
            setReviewPanel(null);
            setComment('');
            if (onStatusChange) onStatusChange();
        } catch (e) {
            console.error(e);
            setMessage({ text: 'Eroare la procesarea cererii.', type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const filtered = requests.filter(r => r.status === activeTab);
    const countPending = requests.filter(r => r.status === 'PENDING').length;

    return (
        <div className={embedded ? '' : 'min-h-screen bg-gray-50'}>
            <LoadingOverlay
                visible={isLoading}
                zIndex={2000}
                overlayProps={{ fixed: true, blur: 1 }}
                loaderProps={{ type: 'oval', size: 'lg' }}
            />

            {!embedded && <div className="px-6 pt-6 pb-2" />}

            {/* Tabs */}
            <div className={`${embedded ? '' : 'px-6 mt-4'} border-b border-gray-200`}>
                <div className="flex">
                    {TABS.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition border-b-2 -mb-px
                                ${activeTab === tab.key
                                    ? 'border-[#a40433] text-[#a40433]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            {tab.label}
                            {tab.key === 'PENDING' && countPending > 0 && (
                                <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                                    {countPending}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className={embedded ? 'py-6' : 'px-6 py-6'}>

            {message && (
                <div className="mb-4">
                    <Notification
                        icon={message.type === 'success' ? <IconCheck size={20} /> : <IconX size={20} />}
                        color={message.type === 'success' ? 'teal' : 'red'}
                        withCloseButton
                        onClose={() => setMessage(null)}
                    >
                        {message.text}
                    </Notification>
                </div>
            )}

            {/* Cards */}
            {filtered.length === 0 ? (
                <p className="text-gray-500 text-sm">Nu există cereri în această categorie.</p>
            ) : (
                <div className="space-y-3 max-w-2xl">
                    {[...filtered]
                        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
                        .map(req => {
                            const badge = STATUS_BADGE[req.status] ?? { label: req.status, cls: 'bg-gray-100 text-gray-700' };
                            const isPanelOpen = reviewPanel?.id === req.leaveRequestId;

                            return (
                                <div
                                    key={req.leaveRequestId}
                                    className="bg-white border rounded-xl shadow-sm px-4 py-3"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-900">
                                                {req.user.firstName} {req.user.lastName}
                                            </p>

                                            <div className="flex items-center gap-2 mt-1">
                                                <span
                                                    className="inline-block w-2.5 h-2.5 rounded-full"
                                                    style={{ backgroundColor: getLeaveTypeColor(req.leaveType.leaveTypeId, req.leaveType.leaveTypeTemplate?.leaveTypeTemplateId) }}
                                                />
                                                <span className="text-sm text-gray-700">{req.leaveType.name}</span>
                                            </div>

                                            <p className="text-sm text-gray-600 mt-1">
                                                {formatDateRo(new Date(req.startDate))} – {formatDateRo(new Date(req.endDate))}
                                                <span className="ml-2 text-gray-400">({req.requestedDays} zile)</span>
                                            </p>

                                            <div className="mt-2">
                                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.cls}`}>
                                                    {badge.label}
                                                </span>
                                            </div>

                                            {req.comment && (
                                                <p className="mt-1 text-xs text-gray-500 italic">
                                                    Comentariu: {req.comment}
                                                </p>
                                            )}
                                        </div>

                                        {/* Action buttons (pt pending)*/}
                                        <div className="flex flex-col gap-2 w-36 shrink-0">
                                            {req.status === 'PENDING' && !isPanelOpen && (
                                                <>
                                                    <button
                                                        onClick={() => openReview(req.leaveRequestId, 'APPROVED')}
                                                        className="w-full py-1.5 text-sm font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                                                    >
                                                        Aprobă
                                                    </button>
                                                    <button
                                                        onClick={() => openReview(req.leaveRequestId, 'REJECTED')}
                                                        className="w-full py-1.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                                                    >
                                                        Respinge
                                                    </button>
                                                </>
                                            )}
                                            {onPreviewRequest && (
                                                <button
                                                    onClick={() => onPreviewRequest(
                                                        previewRequestId === req.leaveRequestId ? null : req
                                                    )}
                                                    className={`w-full py-1.5 text-sm font-medium rounded-lg transition border
                                                        ${previewRequestId === req.leaveRequestId
                                                            ? 'bg-amber-400 text-white border-amber-400'
                                                            : 'bg-white text-amber-600 border-amber-400 hover:bg-amber-50'}`}
                                                >
                                                    {previewRequestId === req.leaveRequestId ? 'Ascunde' : 'Vizualizează în calendar'}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Panel (pt comentariu)*/}
                                    {isPanelOpen && (
                                        <div className="mt-3 border-t pt-3">
                                            <textarea
                                                value={comment}
                                                onChange={e => setComment(e.target.value)}
                                                placeholder="Comentariu opțional..."
                                                rows={2}
                                                className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 resize-none
                                                    focus:outline-none focus:ring-2 focus:ring-[#a40433] focus:border-transparent"
                                            />
                                            <div className="flex gap-2 mt-2">
                                                <button
                                                    onClick={submitReview}
                                                    disabled={isSubmitting}
                                                    className={`px-4 py-1.5 text-sm font-medium text-white rounded-lg transition
                                                        ${reviewPanel.action === 'APPROVED'
                                                            ? 'bg-green-600 hover:bg-green-700'
                                                            : 'bg-red-600 hover:bg-red-700'}
                                                        ${isSubmitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                                                >
                                                    <span className="inline-flex items-center gap-1.5">
                                                        {isSubmitting && <Loader size="xs" color="white" />}
                                                        Confirmă
                                                    </span>
                                                </button>
                                                <button
                                                    onClick={cancelReview}
                                                    disabled={isSubmitting}
                                                    className="px-4 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                                                >
                                                    Anulează
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                </div>
            )}
            </div>
        </div>
    );
}
