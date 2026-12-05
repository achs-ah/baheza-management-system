import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../../Layouts/AppLayout';
import { useTranslation } from '../../../hooks/useTranslation';

export default function Create({ roles, isBoss }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone_number: '',
        roles: [],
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
        post('/admin/users');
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
        <AppLayout title="Invite New Employee">
            <Head title="Invite New Employee — Baheza BMS" />

            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-black text-[#1F2937] tracking-tight">
                            Invite New Employee
                        </h1>
                        <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                            An official invitation with a secure 24-hour activation link will be emailed to the employee to set their own password.
                        </p>
                    </div>
                    <Link
                        href="/admin/invitations"
                        className="text-xs font-semibold text-[#4B5563] hover:text-[#1F2937] bg-[#E7EFE7] hover:bg-[#E2EBE2] px-3 py-1.5 rounded-lg transition flex items-center gap-1.5"
                    >
                        &larr; View Invitations
                    </Link>
                </div>

                {/* Form Card */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 sm:p-8 shadow-xs">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Profile Info Fields */}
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
                                    placeholder="e.g. Jean Damascene Hakizimana"
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        errors.name ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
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
                                    placeholder="e.g. j.hakizimana@baheza.rw"
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        errors.email ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                />
                                {errors.email && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.email}</p>}
                            </div>
                        </div>

                        {/* Phone Number */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                Phone Number <span className="text-[#6B7280] font-normal normal-case">(Optional)</span>
                            </label>
                            <input
                                type="text"
                                value={data.phone_number}
                                onChange={(e) => setData('phone_number', e.target.value)}
                                placeholder="e.g. 0788 123 456"
                                className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                    errors.phone_number ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                            />
                            {errors.phone_number && <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.phone_number}</p>}
                        </div>

                        {/* Security Notice on Password Setting */}
                        <div className="p-4 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] flex items-start gap-3">
                            <svg className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div className="text-xs text-[#4B5563] leading-relaxed">
                                <strong className="text-[#1F2937] block mb-0.5">Automated Password Activation Workflow:</strong>
                                No default password is required. An invitation with an encrypted, single-use token will be sent directly to the work email. The employee will create their own secure password before their account is activated.
                            </div>
                        </div>

                        {/* Assign Official Role */}
                        <div className="pt-4 border-t border-[#E3E9E3]">
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Assign Official Role <span className="text-[#9E3A3A]">*</span>
                                </label>
                                {!isBoss && (
                                    <span className="text-[11px] text-[#6B7280] bg-[#E7EFE7] px-2 py-0.5 rounded">
                                        General Manager Clearance (Assigns Field & Finance Roles)
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-[#6B7280] mb-3">
                                Select one role for this employee.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {roles.map((r) => {
                                    const isSelected = data.roles.includes(r.name);
                                    const details = getRoleDetails(r.name);

                                    return (
                                        <div
                                            key={r.id || r.name}
                                            onClick={() => handleRoleToggle(r.name)}
                                            className={`p-4 rounded-xl border cursor-pointer transition select-none ${
                                                isSelected
                                                    ? 'bg-[#F1F5F0] border-[#14532D] shadow-xs'
                                                    : 'bg-[#F8FAF7] border-[#D5DED5] hover:border-[#9CB09C]'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-bold text-[#1F2937]">{r.name}</span>
                                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white text-[#4B5563] border border-[#D5DED5]">
                                                        {details.badge}
                                                    </span>
                                                </div>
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
                                href="/admin/invitations"
                                className="px-4 py-2.5 rounded-lg text-xs font-semibold text-[#4B5563] hover:text-[#1F2937] bg-[#E7EFE7] hover:bg-[#E2EBE2] transition"
                            >
                                Cancel
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2.5 rounded-lg text-xs font-bold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                            >
                                {processing ? 'Generating & Sending Invitation...' : 'Send Employee Invitation'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
