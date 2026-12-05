import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';

export default function Index({ users, roles, filters, canManageRoles, canCreate, isBoss }) {
    const { auth } = usePage().props;
    const currentUser = auth?.user;

    const [search, setSearch] = useState(filters?.search || '');
    const [role, setRole] = useState(filters?.role || '');
    const [status, setStatus] = useState(filters?.status ?? '');

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        user: null,
        action: 'toggle', // 'toggle' or 'deactivate_destroy'
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get('/admin/users', { search, role, status }, { preserveState: true, replace: true });
    };

    const handleReset = () => {
        setSearch('');
        setRole('');
        setStatus('');
        router.get('/admin/users');
    };

    const openToggleModal = (user) => {
        setConfirmModal({
            open: true,
            user,
            action: 'toggle',
        });
    };

    const handleConfirmAction = () => {
        if (!confirmModal.user) return;

        router.patch(`/admin/users/${confirmModal.user.id}/toggle-status`, {}, {
            onFinish: () => setConfirmModal({ open: false, user: null, action: 'toggle' }),
        });
    };

    const isSelf = (userId) => currentUser?.id === userId;
    const isTargetBoss = (user) => user?.roles?.some(r => r.name === 'Boss' || r === 'Boss');
    const isTargetGM = (user) => user?.roles?.some(r => r.name === 'General Manager' || r === 'General Manager');

    // GM cannot edit/deactivate Boss or another GM
    const canModifyUser = (targetUser) => {
        if (isSelf(targetUser.id)) return false; // Self deactivation strictly blocked
        if (isBoss) return !isTargetBoss(targetUser); // Boss cannot deactivate self, but can manage others
        // If current user is GM:
        if (isTargetBoss(targetUser) || isTargetGM(targetUser)) return false;
        return true;
    };

    return (
        <AppLayout title="Employee Directory & Access Control">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-black text-[#1F2937] tracking-tight">
                        Employee Directory & Role Access
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                        Administer official workforce accounts, enforce security activations, and govern role clearances.
                    </p>
                </div>

                {canCreate && (
                    <Link
                        href="/admin/users/create"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] text-[#F8FAF7] shadow-xs transition self-start sm:self-auto cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Register New Employee
                    </Link>
                )}
            </div>

            {/* Filter Bar */}
            <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 mb-6 shadow-xs">
                <form onSubmit={handleFilter} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Search Employee
                        </label>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by full name or work email..."
                            className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Filter Role
                        </label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                        >
                            <option value="">All Official Roles</option>
                            {roles.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                            Account Status
                        </label>
                        <div className="flex items-center gap-2">
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full px-3 py-2 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-xs text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D]"
                            >
                                <option value="">All Statuses</option>
                                <option value="1">Active Only</option>
                                <option value="0">Deactivated Only</option>
                            </select>

                            <button
                                type="submit"
                                className="px-3.5 py-2 bg-[#14532D] hover:bg-[#0F3D21] text-[#F8FAF7] rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition"
                            >
                                Filter
                            </button>

                            {(search || role || status !== '') && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-3 py-2 bg-[#E7EFE7] hover:bg-[#E2EBE2] text-[#4B5563] rounded-lg text-xs font-semibold cursor-pointer shrink-0 transition"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            {/* Employees Table */}
            <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-[#E3E9E3]">
                        <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                            <tr>
                                <th scope="col" className="px-6 py-3.5 text-left">Employee Name & Email</th>
                                <th scope="col" className="px-6 py-3.5 text-left">Official Role(s)</th>
                                <th scope="col" className="px-6 py-3.5 text-center">Account Status</th>
                                <th scope="col" className="px-6 py-3.5 text-left">Date Added</th>
                                <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E7EFE7] text-xs">
                            {users.data.length > 0 ? (
                                users.data.map((u) => {
                                    const canModify = canModifyUser(u);
                                    const isTargetCurrentUser = isSelf(u.id);

                                    return (
                                        <tr key={u.id} className="hover:bg-[#F1F5F0] transition">
                                            {/* Staff Member */}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-[#E2EBE2] text-[#14532D] border border-[#D5DED5] flex items-center justify-center font-bold text-xs shrink-0">
                                                        {u.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-[#1F2937] flex items-center gap-1.5">
                                                            {u.name}
                                                            {isTargetCurrentUser && (
                                                                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-[#DCE5DC] text-[#4B5563]">
                                                                    You
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-[11px] text-[#6B7280] font-mono mt-0.5">
                                                            {u.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Roles */}
                                            <td className="px-6 py-4">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {u.roles && u.roles.length > 0 ? (
                                                        u.roles.map((r) => (
                                                            <span
                                                                key={r.id || r.name || r}
                                                                className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5]"
                                                            >
                                                                {r.name || r}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-[#9CA3AF] italic">No assigned role</span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                {u.is_active ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EAF7EE] text-[#166534] border border-[#BBE7C6]">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]"></span>
                                                        Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FCF3F3] text-[#9E3A3A] border border-[#F3C8C8]">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[#C44343]"></span>
                                                        Deactivated
                                                    </span>
                                                )}
                                            </td>

                                            {/* Created At */}
                                            <td className="px-6 py-4 whitespace-nowrap text-[#4B5563]">
                                                {new Date(u.created_at).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>

                                            {/* Actions */}
                                            <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                                                {/* Edit Link */}
                                                {(!isTargetBoss(u) || isBoss) && (!isTargetGM(u) || isBoss) ? (
                                                    <Link
                                                        href={`/admin/users/${u.id}/edit`}
                                                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-white hover:bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5] transition"
                                                    >
                                                        Edit
                                                    </Link>
                                                ) : (
                                                    <span className="text-[11px] text-[#9CA3AF] italic px-2">
                                                        Protected
                                                    </span>
                                                )}

                                                {/* Toggle Status Button */}
                                                {canModify ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => openToggleModal(u)}
                                                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                                                            u.is_active
                                                                ? 'bg-white hover:bg-[#FCF3F3] text-[#9E3A3A] border border-[#F3C8C8]'
                                                                : 'bg-white hover:bg-[#EAF7EE] text-[#166534] border border-[#BBE7C6]'
                                                        }`}
                                                    >
                                                        {u.is_active ? 'Deactivate' : 'Reactivate'}
                                                    </button>
                                                ) : isTargetCurrentUser ? (
                                                    <span className="text-[11px] text-[#9CA3AF] italic px-1">
                                                        Self (Locked)
                                                    </span>
                                                ) : null}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-[#6B7280]">
                                        <div className="max-w-xs mx-auto">
                                            <svg className="w-8 h-8 mx-auto text-[#9CA3AF] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            <p className="font-semibold text-[#1F2937]">No employees found</p>
                                            <p className="text-xs text-[#6B7280] mt-1">Try refining your search keyword, role, or status filter.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {users.links && users.links.length > 3 && (
                    <div className="px-6 py-3.5 bg-[#F1F5F0] border-t border-[#E3E9E3] flex items-center justify-between text-xs text-[#4B5563]">
                        <div>
                            Showing <span className="font-semibold">{users.from || 0}</span> to <span className="font-semibold">{users.to || 0}</span> of <span className="font-semibold">{users.total}</span> employees
                        </div>
                        <div className="flex items-center gap-1">
                            {users.links.map((link, idx) => (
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

            {/* Confirmation Dialog Modal for Deactivation / Reactivation */}
            {confirmModal.open && confirmModal.user && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1F2937]/40 backdrop-blur-xs">
                    <div className="bg-white border border-[#E3E9E3] rounded-xl max-w-md w-full p-6 shadow-xl text-[#1F2937]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                confirmModal.user.is_active ? 'bg-[#FCF3F3] text-[#9E3A3A]' : 'bg-[#EAF7EE] text-[#166534]'
                            }`}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-base font-bold text-[#1F2937]">
                                    {confirmModal.user.is_active ? 'Deactivate Employee Account?' : 'Reactivate Employee Account?'}
                                </h3>
                                <p className="text-xs text-[#6B7280]">
                                    Employee: <span className="font-semibold text-[#1F2937]">{confirmModal.user.name}</span>
                                </p>
                            </div>
                        </div>

                        <div className="text-xs text-[#4B5563] leading-relaxed mb-6 space-y-2">
                            {confirmModal.user.is_active ? (
                                <>
                                    <p>
                                        Deactivating this account will <strong className="text-[#1F2937]">immediately terminate all active sessions</strong> and block the user from signing in.
                                    </p>
                                    <div className="p-3 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] text-[11px] text-[#4B5563]">
                                        <strong className="block text-[#1F2937] mb-0.5">Financial & Audit Protection:</strong>
                                        All historical payments recorded, bank deposits, reconciliations, and area assignments will remain intact and safely preserved.
                                    </div>
                                </>
                            ) : (
                                <p>
                                    Reactivating this account will allow the employee to log in immediately and resume their duties according to their assigned role.
                                </p>
                            )}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E3E9E3]">
                            <button
                                type="button"
                                onClick={() => setConfirmModal({ open: false, user: null, action: 'toggle' })}
                                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E2EBE2] text-[#4B5563] transition cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmAction}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold text-white transition shadow-xs cursor-pointer ${
                                    confirmModal.user.is_active
                                        ? 'bg-[#9E3A3A] hover:bg-[#852F2F]'
                                        : 'bg-[#166534] hover:bg-[#14532D]'
                                }`}
                            >
                                {confirmModal.user.is_active ? 'Confirm Deactivation' : 'Confirm Reactivation'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
