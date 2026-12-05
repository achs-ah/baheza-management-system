import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

function formatRWF(v) {
    return new Intl.NumberFormat('en-RW').format(Math.round(v || 0));
}

export default function Payments({ payments, outstandingHouseholds = [], summary, activeTab = 'all', methodFilter = 'all' }) {
    const { t } = useTranslation();
    const [tab, setTab] = useState(activeTab);
    const rows = payments?.data || [];

    return (
        <AppLayout title={t('nav.payments', 'Ubwishyu')}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                            {t('pages.payments_title', 'Ubwishyu & Ibirarane')}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                            {t('pages.payments_subtitle', "Ubwishyu bwakiriwe n'urutonde rw'abakiriya batarishyura uku kwezi")}
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E3E9E3] text-[#14532D] border border-[#D5DED5] transition"
                    >
                        &larr; {t('nav.dashboard', 'Imbonerahamwe')}
                    </Link>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">{t('boss.kpi.total_collected', 'Amafaranga Yose')}</div>
                        <div className="text-xl font-black text-[#1F2937] mt-1">{formatRWF(summary?.total_collected)} RWF</div>
                    </div>
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">{t('boss.pie.momo', 'Mobile Money (MoMo)')}</div>
                        <div className="text-xl font-black text-[#0F766E] mt-1">{formatRWF(summary?.momo_total)} RWF</div>
                    </div>
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-4 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">{t('boss.pie.cash', 'Mu Ntoki (Cash)')}</div>
                        <div className="text-xl font-black text-[#F59E0B] mt-1">{formatRWF(summary?.cash_total)} RWF</div>
                    </div>
                    <div className="bg-[#FCF3F3]/60 border border-[#F3C8C8] rounded-xl p-4 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#9E3A3A]">{t('boss.outstanding.amount_left', 'Amafaranga Asigaye')}</div>
                        <div className="text-xl font-black text-[#9E3A3A] mt-1">
                            {formatRWF(summary?.outstanding_total)} RWF
                        </div>
                        <div className="text-[11px] text-[#9E3A3A] mt-0.5">
                            {t('boss.outstanding.customers_left', 'Abakiriya Basigaye')}: <strong>{summary?.customers_left || 0}</strong>
                        </div>
                    </div>
                </div>

                {/* Tab switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setTab('all')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                tab === 'all'
                                    ? 'bg-[#14532D] text-white'
                                    : 'bg-white border border-[#E3E9E3] text-[#4B5563] hover:bg-[#E7EFE7]'
                            }`}
                        >
                            {t('nav.payments', 'Ubwishyu Bwakiriwe')}
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('outstanding')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                tab === 'outstanding'
                                    ? 'bg-[#9E3A3A] text-white'
                                    : 'bg-white border border-[#E3E9E3] text-[#9E3A3A] hover:bg-[#FCF3F3]'
                            }`}
                        >
                            {t('boss.outstanding.title', "Ibirarane by'Ubwishyu")} ({outstandingHouseholds.length})
                        </button>
                    </div>

                    {tab === 'all' && (
                        <div className="flex items-center gap-1.5">
                            {['all', 'momo', 'cash'].map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => router.get('/payments', m === 'all' ? {} : { method: m })}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                        methodFilter === m
                                            ? 'bg-[#0F766E] text-white'
                                            : 'bg-[#E7EFE7] text-[#4B5563] hover:bg-[#E3E9E3]'
                                    }`}
                                >
                                    {m === 'all' ? t('common.all', 'Byose') : m === 'momo' ? 'MoMo' : 'Cash'}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {tab === 'outstanding' ? (
                    <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-[#E3E9E3] text-xs">
                                <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                                    <tr>
                                        <th className="px-4 py-3.5 text-left">Inzu / Umukiriya</th>
                                        <th className="px-4 py-3.5 text-left">Umurenge</th>
                                        <th className="px-4 py-3.5 text-right">Umusanzu w&apos;Ukwezi</th>
                                        <th className="px-4 py-3.5 text-right">Ayishyuwe</th>
                                        <th className="px-4 py-3.5 text-right">Asigaye</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E7EFE7]">
                                    {outstandingHouseholds.length > 0 ? (
                                        outstandingHouseholds.map((h) => (
                                            <tr key={h.id} className="hover:bg-[#F1F5F0]">
                                                <td className="px-4 py-3.5">
                                                    <div className="font-bold text-[#1F2937]">{h.customer_name}</div>
                                                    <div className="text-[11px] text-[#6B7280]">
                                                        {h.house_code} {h.phone_number ? `· ${h.phone_number}` : ''}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-[#4B5563]">
                                                    {[h.sector_name, h.cell_name].filter(Boolean).join(' · ') || '—'}
                                                </td>
                                                <td className="px-4 py-3.5 text-right text-[#4B5563]">{formatRWF(h.monthly_fee)} RWF</td>
                                                <td className="px-4 py-3.5 text-right text-[#0F766E] font-semibold">{formatRWF(h.paid_this_month)} RWF</td>
                                                <td className="px-4 py-3.5 text-right font-bold text-[#9E3A3A]">{formatRWF(h.balance)} RWF</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-4 py-12 text-center text-[#166534] font-medium">
                                                {t('boss.outstanding.all_paid', 'Abakiriya bose bishyuye uku kwezi!')}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-[#E3E9E3] text-xs">
                                <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                                    <tr>
                                        <th className="px-4 py-3.5 text-left">Itariki</th>
                                        <th className="px-4 py-3.5 text-left">Uwatanze Ubwishyu</th>
                                        <th className="px-4 py-3.5 text-left">Uwakiriye</th>
                                        <th className="px-4 py-3.5 text-left">Uburyo</th>
                                        <th className="px-4 py-3.5 text-right">Amafaranga</th>
                                        <th className="px-4 py-3.5 text-center">Imiterere</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E7EFE7]">
                                    {rows.length > 0 ? (
                                        rows.map((p) => (
                                            <tr key={p.id} className="hover:bg-[#F1F5F0]">
                                                <td className="px-4 py-3.5 whitespace-nowrap text-[#4B5563]">{p.payment_date}</td>
                                                <td className="px-4 py-3.5">
                                                    <div className="font-bold text-[#1F2937]">{p.payer_name || '—'}</div>
                                                    <div className="text-[11px] text-[#6B7280]">
                                                        {[p.house_code, p.sector_name].filter(Boolean).join(' · ')}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-[#4B5563]">{p.receiver_name || '—'}</td>
                                                <td className="px-4 py-3.5 uppercase font-semibold text-[#14532D]">{p.payment_method}</td>
                                                <td className="px-4 py-3.5 text-right font-bold text-[#1F2937] whitespace-nowrap">
                                                    {formatRWF(p.amount)} RWF
                                                </td>
                                                <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                        p.is_verified
                                                            ? 'bg-[#EAF7EE] text-[#166534] border-[#BBE7C6]'
                                                            : 'bg-amber-50 text-amber-800 border-amber-200'
                                                    }`}>
                                                        {p.is_verified ? t('common.verified', 'Byemejwe') : t('common.pending', 'Bitegerejwe')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-4 py-12 text-center text-[#6B7280] italic">
                                                Nta bwishyu burandikwa.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
