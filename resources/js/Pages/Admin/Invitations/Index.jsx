import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import { useTranslation } from '../../../hooks/useTranslation';

export default function Index({ invitations, stats, filters, roles, isBoss, canInvite }) {
    const { t } = useTranslation();
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [role, setRole] = useState(filters?.role || '');

    // Confirmation Modal for Resend / Cancel
    const [actionModal, setActionModal] = useState({
        open: false,
        type: 'resend', // 'resend' or 'cancel' or 'view'
        invitation: null,
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get('/admin/invitations', { search, status, role }, { preserveState: true, replace: true });
    };

    const handleReset = () => {
        setSearch('');
        setStatus('');
        setRole('');
        router.get('/admin/invitations');
    };

    const handleConfirmAction = () => {
        if (!actionModal.invitation) return;

        if (actionModal.type === 'resend') {
            router.post(`/admin/invitations/${actionModal.invitation.id}/resend`, {}, {
                onFinish: () => setActionModal({ open: false, type: 'resend', invitation: null }),
            });
        } else if (actionModal.type === 'cancel') {
            router.post(`/admin/invitations/${actionModal.invitation.id}/cancel`, {}, {
                onFinish: () => setActionModal({ open: false, type: 'cancel', invitation: null }),
            });
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'accepted':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF7EE] text-[#166534] border border-[#BBE7C6]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]"></span>
                        {t('invitations.accepted', 'Accepted')}
                    </span>
                );
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]"></span>
                        {t('invitations.pending', 'Pending')}
                    </span>
                );
            case 'expired':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F0] text-[#6B7280] border border-[#D5DED5]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#9CA3AF]"></span>
                        {t('invitations.expired', 'Expired')}
                    </span>
                );
            case 'cancelled':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FCF3F3] text-[#9E3A3A] border border-[#F3C8C8]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C44343]"></span>
                        {t('invitations.cancelled', 'Cancelled')}
                    </span>
                );
            default:
                return null;
        }
    };

    return (
        <AppLayout title={t('invitations.title', 'Employee Invitations')}>
            <Head title="Employee Invitations — Baheza BMS" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-[#1F2937] tracking-tight">
                        {t('invitations.title', 'Employee Invitations')}
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                        {t('invitations.subtitle', 'Send secure, single-use activation invitations and monitor onboarding status')}
                    </p>
                </div>

                {canInvite && (
                    <Link
                        href="/admin/users/create"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] text-[#F8FAF7] shadow-xs transition self-start sm:self-auto cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        {t('invitations.send_new', 'Invite New Employee')}
                    </Link>
                )}
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] block">Total Sent</span>
                    <span className="text-xl font-bold text-[#1F2937] block mt-1">{stats.total}</span>
                </div>
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309] block">{t('invitations.pending', 'Pending')}</span>
                    <span className="text-xl font-bold text-[#B45309] block mt-1">{stats.pending}</span>
                </div>
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#166534] block">{t('invitations.accepted', 'Accepted')}</span>
                    <span className="text-xl font-bold text-[#166534] block mt-1">{stats.accepted}</span>
                </div>
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] block">{t('invitations.expired', 'Expired')}</span>
                    <span className="text-xl font-bold text-[#6B7280] block mt-1">{stats.expired}</span>
                </div>
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E3A3A] block">{t('invitations.cancelled', 'Cancelled')}</span>
                    <span className="text-xl font-bold text-[#9E3A3A] block mt-1">{stats.cancelled}</span>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 mb-6 shadow-xs">
                <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Search Invitation
                        </label>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('invitations.search_placeholder', 'Search by employee name or email...')}
                            className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Filter Status
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                        >
                            <option value="">{t('invitations.all_statuses', 'All Statuses')}</option>
                            <option value="pending">{t('invitations.pending', 'Pending')}</option>
                            <option value="accepted">{t('invitations.accepted', 'Accepted')}</option>
                            <option value="expired">{t('invitations.expired', 'Expired')}</option>
                            <option value="cancelled">{t('invitations.cancelled', 'Cancelled')}</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Filter Role
                        </label>
                        <div className="flex items-center gap-2">
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                            >
                                <option value="">All Roles</option>
                                {roles.map((r) => (
                                    <option key={r} value={r}>{r}</option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="px-3 py-2 bg-[#14532D] hover:bg-[#0F3D21] text-[#F8FAF7] rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition"
                            >
                                {t('common.filter', 'Filter')}
                            </button>

                            {(search || status || role) && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-3 py-2 bg-[#E7EFE7] hover:bg-[#E2EBE2] text-[#4B5563] rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition"
                                >
                                    {t('common.reset', 'Reset')}
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            {/* Invitations Table */}
            <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E3E9E3]">
                        <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                            <tr>
                                <th scope="col" className="px-6 py-3.5 text-left">{t('invitations.employee', 'Employee & Email')}</th>
                                <th scope="col" className="px-6 py-3.5 text-left">{t('invitations.role', 'Assigned Role')}</th>
                                <th scope="col" className="px-6 py-3.5 text-center">{t('invitations.status', 'Status')}</th>
                                <th scope="col" className="px-6 py-3.5 text-left">{t('invitations.sent_date', 'Sent / Expires')}</th>
                                <th scope="col" className="px-6 py-3.5 text-left">{t('invitations.invited_by', 'Invited By')}</th>
                                <th scope="col" className="px-6 py-3.5 text-right">{t('invitations.actions', 'Actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E7EFE7] text-xs">
                            {invitations.data.length > 0 ? (
                                invitations.data.map((inv) => (
                                    <tr key={inv.id} className="hover:bg-[#F1F5F0] transition">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="font-bold text-[#1F2937]">
                                                {inv.user?.name ?? 'Employee'}
                                            </div>
                                            <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                                                {inv.email}
                                            </div>
                                            {inv.user?.phone_number && (
                                                <div className="text-[10px] text-[#9CA3AF]">
                                                    Tel: {inv.user.phone_number}
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5]">
                                                {inv.role}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {getStatusBadge(inv.status)}
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-[#4B5563]">
                                            <div>
                                                <span className="text-[11px] text-[#6B7280]">Sent:</span>{' '}
                                                {new Date(inv.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                            </div>
                                            <div className="text-[10px] text-[#9CA3AF]">
                                                {inv.status === 'accepted' ? (
                                                    <span className="text-[#166534] font-medium">
                                                        Activated: {inv.accepted_at ? new Date(inv.accepted_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'Done'}
                                                    </span>
                                                ) : (
                                                    <span>
                                                        Expires: {new Date(inv.expires_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-[#4B5563]">
                                            {inv.inviter?.name ?? 'Administration'}
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                                            {/* View Info */}
                                            <button
                                                type="button"
                                                onClick={() => setActionModal({ open: true, type: 'view', invitation: inv })}
                                                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-white hover:bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5] transition cursor-pointer"
                                            >
                                                Details
                                            </button>

                                            {/* Resend button if not accepted */}
                                            {inv.status !== 'accepted' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setActionModal({ open: true, type: 'resend', invitation: inv })}
                                                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-white hover:bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5] transition cursor-pointer"
                                                >
                                                    {t('invitations.resend', 'Resend')}
                                                </button>
                                            )}

                                            {/* Cancel button if pending */}
                                            {inv.status === 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => setActionModal({ open: true, type: 'cancel', invitation: inv })}
                                                    className="inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold bg-white hover:bg-[#FCF3F3] text-[#9E3A3A] border border-[#F3C8C8] transition cursor-pointer"
                                                >
                                                    {t('invitations.cancel', 'Cancel')}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-[#6B7280]">
                                        <p className="font-semibold text-[#1F2937]">No invitations found</p>
                                        <p className="text-xs text-[#6B7280] mt-1">Try adjusting your filters or send a new invitation.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {invitations.links && invitations.links.length > 3 && (
                    <div className="px-6 py-3.5 bg-[#F1F5F0] border-t border-[#E3E9E3] flex items-center justify-between text-xs text-[#4B5563]">
                        <div>
                            Showing <span className="font-semibold">{invitations.from || 0}</span> to <span className="font-semibold">{invitations.to || 0}</span> of <span className="font-semibold">{invitations.total}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            {invitations.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    disabled={!link.url || link.active}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                                        link.active
                                            ? 'bg-[#14532D] text-white font-bold'
                                            : link.url
                                            ? 'bg-white border border-[#D5DED5] text-[#1F2937] hover:bg-[#E7EFE7]'
                                            : 'opacity-40 cursor-not-allowed bg-transparent text-[#6B7280]'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Action / Confirmation Modal */}
            {actionModal.open && actionModal.invitation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2937]/40 backdrop-blur-xs">
                    <div className="bg-white border border-[#E3E9E3] rounded-xl max-w-md w-full p-6 shadow-xl text-[#1F2937]">
                        {actionModal.type === 'view' ? (
                            <>
                                <h3 className="text-base font-bold text-[#1F2937] mb-4">
                                    Invitation Details
                                </h3>
                                <div className="space-y-2.5 text-xs text-[#4B5563] mb-6">
                                    <div className="p-3 bg-[#F1F5F0] rounded-lg border border-[#E3E9E3] space-y-1.5">
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Employee:</span>
                                            <span className="font-bold text-[#1F2937]">{actionModal.invitation.user?.name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Email:</span>
                                            <span className="font-mono text-[#1F2937]">{actionModal.invitation.email}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Phone:</span>
                                            <span className="text-[#1F2937]">{actionModal.invitation.user?.phone_number || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Role:</span>
                                            <span className="font-semibold text-[#14532D]">{actionModal.invitation.role}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Status:</span>
                                            <span>{getStatusBadge(actionModal.invitation.status)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Invited By:</span>
                                            <span className="text-[#1F2937]">{actionModal.invitation.inviter?.name ?? 'Admin'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-[#6B7280]">Expires:</span>
                                            <span className="text-[#1F2937]">{new Date(actionModal.invitation.expires_at).toLocaleString('en-GB')}</span>
                                        </div>
                                        {actionModal.invitation.accepted_at && (
                                            <div className="flex justify-between">
                                                <span className="text-[#6B7280]">Accepted:</span>
                                                <span className="text-[#166534] font-semibold">{new Date(actionModal.invitation.accepted_at).toLocaleString('en-GB')}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setActionModal({ open: false, type: 'view', invitation: null })}
                                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#14532D] text-white"
                                    >
                                        Close
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h3 className="text-base font-bold text-[#1F2937] mb-2">
                                    {actionModal.type === 'resend'
                                        ? t('invitations.confirm_resend', 'Resend Invitation?')
                                        : t('invitations.confirm_cancel', 'Cancel Invitation?')}
                                </h3>
                                <p className="text-xs text-[#4B5563] leading-relaxed mb-6">
                                    {actionModal.type === 'resend'
                                        ? t('invitations.confirm_resend_desc', 'This will invalidate the previous invitation link and email a brand-new 24-hour activation token.')
                                        : t('invitations.confirm_cancel_desc', 'The employee will no longer be able to use this link to activate their account.')}
                                </p>
                                <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E3E9E3]">
                                    <button
                                        type="button"
                                        onClick={() => setActionModal({ open: false, type: 'resend', invitation: null })}
                                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E2EBE2] text-[#4B5563] transition cursor-pointer"
                                    >
                                        {t('common.cancel', 'Cancel')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleConfirmAction}
                                        className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition shadow-xs cursor-pointer ${
                                            actionModal.type === 'cancel'
                                                ? 'bg-[#9E3A3A] hover:bg-[#852F2F]'
                                                : 'bg-[#14532D] hover:bg-[#0F3D21]'
                                        }`}
                                    >
                                        {actionModal.type === 'resend' ? 'Confirm & Send New Link' : 'Confirm Cancellation'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
