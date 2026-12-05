import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';

export default function Edit({ user, roles, isBoss, isSelf }) {
    const { data, setData, put, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        password: '',
        is_active: Boolean(user.is_active),
        roles: user.roles || [],
    });

    const handleRoleToggle = (roleName) => {
        if (data.roles.includes(roleName)) {
            setData('roles', data.roles.filter((r) => r !== roleName));
        } else {
            setData('roles', [...data.roles, roleName]);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        put(`/admin/users/${user.id}`);
    };

    const getRoleDetails = (roleName) => {
        switch (roleName) {
            case 'Boss':
                return {
                    desc: 'Chief Executive authority. Company-wide access, employee governance, role assignments, and payroll signing.',
                    badge: 'Executive',
                };
            case 'General Manager':
                return {
                    desc: 'Operational leadership. Manages employees, recruitment, fleet vehicles, and assigns field roles.',
                    badge: 'Executive',
                };
            case 'Supervisor':
                return {
                    desc: 'Zone oversight. Coordinates assigned sectors, registers households, and approves collection manifests.',
                    badge: 'Field Ops',
                };
            case 'Receiver':
                return {
                    desc: 'Revenue receipting. Records cash and MoMo household payments and deposits receipts to bank.',
                    badge: 'Cashier',
                };
            case 'Accountant':
                return {
                    desc: 'Financial verification. Verifies bank deposits, prepares daily reconciliations, and calculates payroll.',
                    badge: 'Finance',
                };
            case 'Data Editor':
                return {
                    desc: 'Customer database administration. Updates household occupancies, vacancies, and permitted receipt corrections.',
                    badge: 'Registry',
                };
            default:
                return { desc: 'Authorized operational role.', badge: 'Staff' };
        }
    };

    return (
        <AppLayout title={`Edit Employee: ${user.name}`}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-black text-[#1F2937] tracking-tight">
                            Edit Employee: {user.name}
                        </h1>
                        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                            Modify account details, manage security activation status, and update operational role assignments.
                        </p>
                    </div>
                    <Link
                        href="/admin/users"
                        className="text-xs font-semibold text-[#4B5563] hover:text-[#1F2937] bg-[#E7EFE7] hover:bg-[#E2EBE2] px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
                    >
                        &larr; Employee Directory
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2 bg-white border border-[#E3E9E3] rounded-xl p-6 sm:p-8 shadow-xs">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Profile Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                        Full Name <span className="text-[#9E3A3A]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                            errors.name ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                        } rounded-lg text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                    />
                                    {errors.name && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                        Work Email Address <span className="text-[#9E3A3A]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                            errors.email ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                        } rounded-lg text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                    />
                                    {errors.email && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.email}</p>}
                                </div>
                            </div>

                            {/* Change Password (Optional) */}
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    Change Password <span className="text-[#6B7280] font-normal normal-case">(Leave blank to keep current)</span>
                                </label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Enter new password if updating"
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        errors.password ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                />
                                {errors.password && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.password}</p>}
                            </div>

                            {/* Account Status */}
                            <div className={`p-4 rounded-lg border ${isSelf ? 'bg-[#F1F5F0] border-[#E3E9E3]' : 'bg-[#F1F5F0] border-[#E3E9E3]'}`}>
                                <label className={`flex items-start gap-3 ${isSelf ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}>
                                    <input
                                        type="checkbox"
                                        disabled={isSelf}
                                        checked={data.is_active}
                                        onChange={(e) => !isSelf && setData('is_active', e.target.checked)}
                                        className="w-4 h-4 mt-0.5 rounded border-[#D5DED5] text-[#14532D] focus:ring-[#14532D] accent-[#14532D] disabled:opacity-50"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-[#1F2937]">Active Account Status</span>
                                            {isSelf && (
                                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#DCE5DC] text-[#4B5563]">
                                                    Self-Deactivation Protected
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-[#4B5563] mt-0.5 leading-relaxed">
                                            {isSelf
                                                ? 'Security policy prevents employees from deactivating their own accounts.'
                                                : 'If unchecked, this employee will be immediately locked out of all active sessions and prevented from signing into the system.'}
                                        </p>
                                    </div>
                                </label>
                                {errors.is_active && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.is_active}</p>}
                            </div>

                            {/* Roles Management */}
                            <div className="pt-4 border-t border-[#E3E9E3]">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    Official Role Clearances <span className="text-[#9E3A3A]">*</span>
                                </label>
                                <p className="text-xs text-[#6B7280] mb-3">
                                    Assign or modify role memberships for this account.
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {roles.map((r) => {
                                        const isSelected = data.roles.includes(r.name);
                                        const details = getRoleDetails(r.name);

                                        return (
                                            <div
                                                key={r.id || r.name}
                                                onClick={() => handleRoleToggle(r.name)}
                                                className={`p-3.5 rounded-xl border cursor-pointer transition select-none ${
                                                    isSelected
                                                        ? 'bg-[#F1F5F0] border-[#14532D] shadow-xs'
                                                        : 'bg-[#F8FAF7] border-[#D5DED5] hover:border-[#9CB09C]'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-sm font-bold text-[#1F2937]">{r.name}</span>
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => {}}
                                                        className="w-4 h-4 rounded text-[#14532D] accent-[#14532D]"
                                                    />
                                                </div>
                                                <p className="text-[11px] text-[#4B5563] leading-relaxed">
                                                    {details.desc}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                                {errors.roles && <p className="mt-2 text-xs text-[#9E3A3A] font-medium">{errors.roles}</p>}
                            </div>

                            {/* Submit Actions */}
                            <div className="pt-6 border-t border-[#E3E9E3] flex items-center justify-end gap-3">
                                <Link
                                    href="/admin/users"
                                    className="px-4 py-2.5 rounded-lg text-xs font-semibold text-[#4B5563] hover:text-[#1F2937] bg-[#E7EFE7] hover:bg-[#E2EBE2] transition"
                                >
                                    Cancel
                                </Link>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 rounded-lg text-xs font-bold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                                >
                                    {processing ? 'Saving Changes...' : 'Save Employee Changes'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar Information / Permissions Summary */}
                    <div className="space-y-4">
                        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                            <h3 className="text-sm font-bold text-[#1F2937] mb-2">
                                Account Security Profile
                            </h3>
                            <div className="space-y-3 text-xs text-[#4B5563]">
                                <div>
                                    <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Account ID</span>
                                    <span className="font-mono text-[#1F2937]">USR-{String(user.id).padStart(4, '0')}</span>
                                </div>
                                <div>
                                    <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Current Status</span>
                                    <span className={user.is_active ? 'text-[#166534] font-semibold' : 'text-[#9E3A3A] font-semibold'}>
                                        {user.is_active ? 'Active & Permitted' : 'Deactivated'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Assigned Roles</span>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {user.roles && user.roles.map((r) => (
                                            <span key={r} className="px-2 py-0.5 rounded bg-[#E7EFE7] text-[#14532D] text-[11px] font-semibold border border-[#D5DED5]">
                                                {r}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#F1F5F0] border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                            <h4 className="text-xs font-bold text-[#1F2937] mb-1.5 flex items-center gap-1.5">
                                <svg className="w-4 h-4 text-[#6B7280]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                Audit & Data Preservation
                            </h4>
                            <p className="text-[11px] text-[#4B5563] leading-relaxed">
                                Updating or deactivating this account preserves all linked financial transactions, collection histories, and audit log records.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
