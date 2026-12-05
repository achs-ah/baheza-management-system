import React from 'react';
import { Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function Collections({ collections, summary, statusFilter = 'all' }) {
    const { t } = useTranslation();
    const rows = collections?.data || [];

    const statuses = [
        { key: 'all', label: t('common.all', 'Byose'), count: summary?.total || 0 },
        { key: 'completed', label: t('boss.collection_status.completed', 'Izarangiye'), count: summary?.completed || 0 },
        { key: 'in_progress', label: t('boss.collection_status.in_progress', 'Iziri gukorwa'), count: summary?.in_progress || 0 },
        { key: 'scheduled', label: t('boss.collection_status.scheduled', 'Iziteganyijwe'), count: summary?.scheduled || 0 },
    ];

    const badgeFor = (status) => {
        if (status === 'completed') return { label: t('boss.collection_status.completed', 'Izarangiye'), cls: 'bg-[#EAF7EE] text-[#166534] border-[#BBE7C6]' };
        if (status === 'in_progress') return { label: t('boss.collection_status.in_progress', 'Iziri gukorwa'), cls: 'bg-amber-50 text-amber-800 border-amber-200' };
        return { label: t('boss.collection_status.scheduled', 'Iziteganyijwe'), cls: 'bg-[#E7EFE7] text-[#14532D] border-[#D5DED5]' };
    };

    return (
        <AppLayout title={t('nav.collections', 'Ikusanya')}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                            {t('pages.collections_title', "Ikusanya ry'Imyanda")}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                            {t('pages.collections_subtitle', "Gahunda zo gukusanya imyanda mu midugudu n'aho imirimo igeze")}
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E3E9E3] text-[#14532D] border border-[#D5DED5] transition"
                    >
                        &larr; {t('nav.dashboard', 'Imbonerahamwe')}
                    </Link>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                    {statuses.map((st) => (
                        <button
                            key={st.key}
                            type="button"
                            onClick={() => router.get('/collections', st.key === 'all' ? {} : { status: st.key })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                statusFilter === st.key
                                    ? 'bg-[#14532D] text-white'
                                    : 'bg-white border border-[#E3E9E3] text-[#4B5563] hover:bg-[#E7EFE7]'
                            }`}
                        >
                            {st.label} ({st.count})
                        </button>
                    ))}
                </div>

                <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E3E9E3] text-xs">
                            <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                                <tr>
                                    <th className="px-4 py-3.5 text-left">Itariki</th>
                                    <th className="px-4 py-3.5 text-left">Umudugudu / Umurenge</th>
                                    <th className="px-4 py-3.5 text-left">Umugenzuzi</th>
                                    <th className="px-4 py-3.5 text-right">Ingo Zakusanyirijwe</th>
                                    <th className="px-4 py-3.5 text-center">Imiterere</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7EFE7]">
                                {rows.length > 0 ? (
                                    rows.map((c) => {
                                        const badge = badgeFor(c.status);
                                        return (
                                            <tr key={c.id} className="hover:bg-[#F1F5F0]">
                                                <td className="px-4 py-3.5 font-semibold text-[#1F2937] whitespace-nowrap">{c.collection_date}</td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-bold text-[#1F2937]">{c.village_name || '—'}</div>
                                                    <div className="text-[11px] text-[#6B7280]">
                                                        {[c.cell_name, c.sector_name].filter(Boolean).join(' · ')}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-[#4B5563]">{c.supervisor_name || '—'}</td>
                                                <td className="px-4 py-3.5 text-right font-bold text-[#1F2937]">
                                                    {c.collected_households} / {c.total_households}
                                                </td>
                                                <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}`}>
                                                        {badge.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-12 text-center text-[#6B7280] italic">
                                            Nta gahunda z&apos;ikusanya zanditswe.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
