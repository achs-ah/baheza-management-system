import React from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function Settings({ roleCounts = {}, stats = {} }) {
    const { locale = 'rw' } = usePage().props;
    const { t } = useTranslation();
    const { data, setData, post, processing } = useForm({
        locale,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/settings', { preserveScroll: true });
    };

    return (
        <AppLayout title={t('nav.settings', 'Igenamiterere')}>
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                            {t('pages.settings_title', 'Igenamiterere rya Sisitemu')}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                            {t('pages.settings_subtitle', "Gucunga amakuru y'ikigo, ururimi rw'ibanze n'uburenganzira bw'abakozi")}
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E3E9E3] text-[#14532D] border border-[#D5DED5] transition"
                    >
                        &larr; {t('nav.dashboard', 'Imbonerahamwe')}
                    </Link>
                </div>

                {/* Language Setting */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs">
                    <h2 className="text-sm font-bold text-[#1F2937] mb-1">{t('common.language', 'Ururimi')}</h2>
                    <p className="text-xs text-[#6B7280] mb-4">Hitamo ururimi ukoresha muri sisitemu ya Baheza.</p>

                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <select
                            value={data.locale}
                            onChange={(e) => setData('locale', e.target.value)}
                            className="px-3.5 py-2 rounded-lg border border-[#D5DED5] bg-[#F8FAF7] text-xs font-semibold text-[#1F2937] focus:outline-none focus:border-[#14532D]"
                        >
                            <option value="rw">Ikinyarwanda (RW)</option>
                            <option value="en">English (EN)</option>
                        </select>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#0F3D21] text-[#F8FAF7] transition cursor-pointer disabled:opacity-50"
                        >
                            {t('common.save', 'Bika')}
                        </button>
                    </form>
                </div>

                {/* Company Overview */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs space-y-4">
                    <h2 className="text-sm font-bold text-[#1F2937]">Amakuru ya Sosiyete</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div className="p-3.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3]">
                            <span className="text-[#6B7280] block">Izina ry&apos;Ikigo</span>
                            <strong className="text-[#1F2937] mt-1 block">Baheza Environmental Services Ltd.</strong>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3]">
                            <span className="text-[#6B7280] block">Aho Ikigo Giherereye</span>
                            <strong className="text-[#1F2937] mt-1 block">KG 11 Ave, Kigali, Rwanda</strong>
                        </div>
                        <div className="p-3.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3]">
                            <span className="text-[#6B7280] block">Abakozi / Ingo</span>
                            <strong className="text-[#1F2937] mt-1 block">
                                {stats.total_employees || 0} {t('nav.employees', 'Abakozi')} · {stats.total_households || 0} {t('boss.kpi.households', 'Ingo')}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* Official Roles Matrix */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-[#1F2937]">Inzego z&apos;Imirimo muri Baheza</h2>
                        <Link href="/admin/invitations" className="text-xs font-semibold text-[#0F766E] hover:underline">
                            {t('nav.invitations', "Ubutumire bw'Abakozi")} &rarr;
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {Object.entries(roleCounts).map(([role, count]) => (
                            <div key={role} className="p-3.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] flex items-center justify-between text-xs">
                                <span className="font-semibold text-[#1F2937]">{role}</span>
                                <span className="font-black text-[#0F766E]">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
