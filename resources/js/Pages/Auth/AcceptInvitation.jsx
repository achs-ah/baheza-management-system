import React from 'react';
import { useForm, Head } from '@inertiajs/react';
import AuthLayout from '../../Layouts/AuthLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function AcceptInvitation({ invitation }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(`/invitations/${invitation.token}`, {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout
            title="Activate Your Account"
            subtitle={`Welcome, ${invitation.name}! Set your password to complete your registration.`}
        >
            <Head title="Activate Employee Account — Baheza BMS" />

            {/* Invitation Details Banner */}
            <div className="mb-6 p-4 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] text-xs text-[#4B5563]">
                <div className="flex justify-between py-1 border-b border-[#E3E9E3]/60">
                    <span className="text-[#6B7280]">Work Email:</span>
                    <span className="font-bold text-[#1F2937]">{invitation.email}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E3E9E3]/60">
                    <span className="text-[#6B7280]">Assigned Role:</span>
                    <span className="font-bold text-[#14532D] bg-[#E7EFE7] px-1.5 py-0.2 rounded border border-[#D5DED5]">
                        {invitation.role}
                    </span>
                </div>
                <div className="flex justify-between py-1">
                    <span className="text-[#6B7280]">Invited By:</span>
                    <span className="font-semibold text-[#1F2937]">{invitation.inviter_name}</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        Create New Password <span className="text-[#9E3A3A]">*</span>
                    </label>
                    <input
                        type="password"
                        required
                        autoFocus
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Minimum 8 characters"
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.password ? 'border-[#C44343]' : 'border-[#D5DED5]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                    />
                    {errors.password && (
                        <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.password}</p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        Confirm Password <span className="text-[#9E3A3A]">*</span>
                    </label>
                    <input
                        type="password"
                        required
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        placeholder="Repeat your password"
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.password_confirmation ? 'border-[#C44343]' : 'border-[#D5DED5]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                    />
                    {errors.password_confirmation && (
                        <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{errors.password_confirmation}</p>
                    )}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-xs font-bold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? 'Activating Account...' : 'Set Password & Activate Account'}
                    </button>
                </div>
            </form>

            <div className="mt-6 pt-4 border-t border-[#E3E9E3] text-center text-[11px] text-[#6B7280]">
                By activating your account, you agree to Baheza Environmental Services internal policies and operational data governance rules.
            </div>
        </AuthLayout>
    );
}
