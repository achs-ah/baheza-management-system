import React from 'react';
import { Link } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

function formatRWF(v) {
    return new Intl.NumberFormat('en-RW').format(Math.round(v || 0));
}

export default function Sectors({ sectors = [] }) {
    const { t } = useTranslation();

    return (
        <AppLayout title={t('nav.sectors', 'Imirenge')}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                            {t('pages.sectors_title', 'Imirenge Ikorerwamo')}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                            {t('pages.sectors_subtitle', "Ibarura ry'imirenge, ingo zibarizwamo, intego y'ukwezi n'ibyakusanyijwe")}
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E3E9E3] text-[#14532D] border border-[#D5DED5] transition"
                    >
                        &larr; {t('nav.dashboard', 'Imbonerahamwe')}
                    </Link>
                </div>

                {sectors.length === 0 ? (
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-12 text-center text-xs text-[#6B7280]">
                        {t('boss.sectors_perf.no_sectors', 'Nta mirenge irandikwa muri sisitemu.')}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sectors.map((s) => (
                            <div key={s.id} className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs space-y-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#E7EFE7] text-[#4B5563]">
                                            {s.code}
                                        </span>
                                        <h2 className="text-base font-bold text-[#1F2937] mt-1.5">{s.name}</h2>
                                    </div>
                                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                        s.is_active
                                            ? 'bg-[#EAF7EE] text-[#166534] border-[#BBE7C6]'
                                            : 'bg-[#FCF3F3] text-[#9E3A3A] border-[#F3C8C8]'
                                    }`}>
                                        {s.is_active ? t('common.active', 'Gikora') : t('common.deactivated', 'Gihagaritswe')}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-[#E7EFE7]">
                                    <div>
                                        <span className="text-[11px] text-[#6B7280] block">{t('boss.sectors_perf.col_collected', 'Ayakusanyijwe')}</span>
                                        <span className="font-bold text-[#1F2937]">{formatRWF(s.collected)} RWF</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[11px] text-[#6B7280] block">{t('boss.sectors_perf.col_target', 'Intego')}</span>
                                        <span className="font-semibold text-[#4B5563]">{formatRWF(s.target)} RWF</span>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-[#6B7280]">{t('boss.sectors_perf.col_achievement', 'Ibyagezweho')}</span>
                                        <span className="font-bold text-[#1F2937]">{s.achievement}%</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-[#E7EFE7] overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#0F766E]"
                                            style={{ width: `${Math.min(100, s.achievement || 0)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] text-[#6B7280] pt-2 border-t border-[#E7EFE7]">
                                    <span>Utugari: <strong className="text-[#1F2937]">{s.cells_count}</strong></span>
                                    <span>{t('boss.kpi.households', 'Ingo')}: <strong className="text-[#1F2937]">{s.households_paid}/{s.active_households_count}</strong></span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
