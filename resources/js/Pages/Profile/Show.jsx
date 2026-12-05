import React, { useState, useRef } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function Show({ profile, recentActivity }) {
    const { t } = useTranslation();
    const photoInputRef = useRef(null);

    // Personal info form
    const infoForm = useForm({
        name: profile.name || '',
        phone_number: profile.phone_number || '',
    });

    // Password form
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Photo upload form
    const photoForm = useForm({
        photo: null,
    });

    const handleInfoSubmit = (e) => {
        e.preventDefault();
        infoForm.put('/profile');
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        passwordForm.put('/profile/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('photo', file);

        router.post('/profile/photo', formData, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleDeletePhoto = () => {
        if (confirm('Are you sure you want to remove your profile photo?')) {
            router.delete('/profile/photo', {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout title={t('profile.title', 'My Profile')}>
            <Head title="My Profile — Baheza BMS" />

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Profile Header */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {/* Avatar / Photo with upload action */}
                    <div className="relative group shrink-0">
                        {profile.profile_photo_url ? (
                            <img
                                src={profile.profile_photo_url}
                                alt={profile.name}
                                className="w-24 h-24 rounded-full object-cover border-2 border-[#D5DED5] shadow-xs"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-full bg-[#14532D] text-[#F8FAF7] flex items-center justify-center font-bold text-3xl shadow-xs">
                                {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        )}

                        <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handlePhotoChange}
                            className="hidden"
                        />

                        <div className="mt-3 flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => photoInputRef.current?.click()}
                                className="text-[11px] font-semibold text-[#14532D] bg-[#E7EFE7] hover:bg-[#E2EBE2] px-2.5 py-1 rounded-md border border-[#D5DED5] transition cursor-pointer"
                            >
                                {profile.profile_photo_url ? 'Change Photo' : 'Upload Photo'}
                            </button>

                            {profile.profile_photo_url && (
                                <button
                                    type="button"
                                    onClick={handleDeletePhoto}
                                    className="text-[11px] font-semibold text-[#9E3A3A] bg-[#FCF3F3] hover:bg-[#FBE8E8] px-2 py-1 rounded-md border border-[#F3C8C8] transition cursor-pointer"
                                    title="Remove photo"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Bio details */}
                    <div className="flex-1 text-center sm:text-left min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                                    {profile.name}
                                </h1>
                                <p className="text-xs text-[#6B7280] font-mono mt-0.5">{profile.email}</p>
                            </div>

                            <div className="flex items-center justify-center sm:justify-start gap-1.5">
                                {profile.roles && profile.roles.map((r) => (
                                    <span
                                        key={r}
                                        className="text-xs font-bold px-3 py-1 rounded-md bg-[#E7EFE7] text-[#14532D] border border-[#D5DED5]"
                                    >
                                        {r}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-[#E3E9E3] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div>
                                <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Account Status</span>
                                <span className="font-semibold text-[#166534] flex items-center gap-1.5 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E]"></span>
                                    Active Account
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Phone Number</span>
                                <span className="font-medium text-[#1F2937] mt-0.5 block">
                                    {profile.phone_number || 'Not provided'}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Member Since</span>
                                <span className="font-medium text-[#1F2937] mt-0.5 block">
                                    {profile.created_at || 'Recently'}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] text-[#6B7280] block uppercase font-medium">Language</span>
                                <span className="font-medium text-[#1F2937] mt-0.5 block uppercase">
                                    {profile.locale === 'rw' ? 'Ikinyarwanda' : 'English'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Personal Info & Password Forms */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information Form */}
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs">
                        <h2 className="text-base font-bold text-[#1F2937] mb-1">
                            {t('profile.personal_info', 'Personal Information')}
                        </h2>
                        <p className="text-xs text-[#6B7280] mb-5">
                            Update your profile name and contact telephone number.
                        </p>

                        <form onSubmit={handleInfoSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.full_name', 'Full Name')} <span className="text-[#9E3A3A]">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={infoForm.data.name}
                                    onChange={(e) => infoForm.setData('name', e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-sm text-[#1F2937] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition"
                                />
                                {infoForm.errors.name && (
                                    <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{infoForm.errors.name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.work_email', 'Work Email Address')}
                                </label>
                                <input
                                    type="email"
                                    disabled
                                    value={profile.email}
                                    className="w-full px-3.5 py-2.5 bg-[#F1F5F0] border border-[#E3E9E3] rounded-lg text-sm text-[#6B7280] cursor-not-allowed font-mono"
                                />
                                <p className="mt-1 text-[11px] text-[#9CA3AF]">
                                    Work email addresses are strictly managed by company administration.
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.phone_number', 'Phone Number')}
                                </label>
                                <input
                                    type="text"
                                    value={infoForm.data.phone_number}
                                    onChange={(e) => infoForm.setData('phone_number', e.target.value)}
                                    placeholder="e.g. 0788 123 456"
                                    className="w-full px-3.5 py-2.5 bg-[#F8FAF7] border border-[#D5DED5] rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition"
                                />
                                {infoForm.errors.phone_number && (
                                    <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{infoForm.errors.phone_number}</p>
                                )}
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={infoForm.processing}
                                    className="px-5 py-2 rounded-lg text-xs font-bold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                                >
                                    {infoForm.processing ? 'Saving...' : t('profile.save_changes', 'Save Changes')}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Change Password Form */}
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs">
                        <h2 className="text-base font-bold text-[#1F2937] mb-1">
                            {t('profile.security_password', 'Change Password')}
                        </h2>
                        <p className="text-xs text-[#6B7280] mb-5">
                            Verify your current password to set a new password.
                        </p>

                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.current_password', 'Current Password')} <span className="text-[#9E3A3A]">*</span>
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        passwordForm.errors.current_password ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                    placeholder="••••••••"
                                />
                                {passwordForm.errors.current_password && (
                                    <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{passwordForm.errors.current_password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.new_password', 'New Password')} <span className="text-[#9E3A3A]">*</span>
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.password}
                                    onChange={(e) => passwordForm.setData('password', e.target.value)}
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        passwordForm.errors.password ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                    placeholder="Minimum 8 characters"
                                />
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                                    {t('profile.confirm_new_password', 'Confirm New Password')} <span className="text-[#9E3A3A]">*</span>
                                </label>
                                <input
                                    type="password"
                                    required
                                    value={passwordForm.data.password_confirmation}
                                    onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                    className={`w-full px-3.5 py-2.5 bg-[#F8FAF7] border ${
                                        passwordForm.errors.password_confirmation ? 'border-[#C44343]' : 'border-[#D5DED5]'
                                    } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition`}
                                    placeholder="Repeat new password"
                                />
                                {passwordForm.errors.password_confirmation && (
                                    <p className="mt-1 text-xs text-[#9E3A3A] font-medium">{passwordForm.errors.password_confirmation}</p>
                                )}
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="px-5 py-2 rounded-lg text-xs font-bold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                                >
                                    {passwordForm.processing ? 'Updating...' : t('profile.update_password', 'Update Password')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Clearances & Recent Activity Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Role & Permissions Clearance (Read-only) */}
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-bold text-[#1F2937]">
                                {t('profile.permissions_clearance', 'Operational Clearances')}
                            </h3>
                            <span className="text-[10px] uppercase font-bold text-[#6B7280] bg-[#F1F5F0] px-2 py-0.5 rounded border border-[#E3E9E3]">
                                Spatie RBAC
                            </span>
                        </div>
                        <p className="text-xs text-[#6B7280] mb-4">
                            These official permissions determine which modules you can view, create, or verify. Roles are managed by administration.
                        </p>

                        <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1">
                            {profile.permissions && profile.permissions.length > 0 ? (
                                profile.permissions.map((perm) => (
                                    <span
                                        key={perm}
                                        className="text-[10px] font-mono px-2 py-1 rounded bg-[#F1F5F0] text-[#374151] border border-[#E3E9E3]"
                                    >
                                        {perm}
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-[#6B7280] italic">Top-level executive clearance</span>
                            )}
                        </div>
                    </div>

                    {/* Recent Personal Activity */}
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs">
                        <h3 className="text-sm font-bold text-[#1F2937] mb-1">
                            {t('profile.recent_activity', 'My Recent Activity')}
                        </h3>
                        <p className="text-xs text-[#6B7280] mb-4">
                            Audit trail events recorded under your account credentials.
                        </p>

                        <div className="space-y-3">
                            {recentActivity && recentActivity.length > 0 ? (
                                recentActivity.map((act) => (
                                    <div key={act.id} className="p-2.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] text-xs">
                                        <div className="flex items-center justify-between font-semibold text-[#1F2937]">
                                            <span className="font-mono text-[11px] text-[#14532D]">{act.action}</span>
                                            <span className="text-[10px] text-[#9CA3AF] font-normal">{act.created_at}</span>
                                        </div>
                                        <p className="text-[11px] text-[#4B5563] mt-0.5 truncate">
                                            {act.description}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-[#6B7280] italic py-4 text-center">
                                    No recent activity logged for this account.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
