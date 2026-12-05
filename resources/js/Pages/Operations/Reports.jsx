import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout';
import { useTranslation } from '../../hooks/useTranslation';

function formatRWF(v) {
    return new Intl.NumberFormat('en-RW').format(Math.round(v || 0));
}

export default function Reports({ financials, monthlyReport = [], recentAudit = [], pendingDepositsList = [] }) {
    const { t, tRaw } = useTranslation();
    const canVerifyDeposits = usePage().props.auth?.user?.permissions?.includes('deposits.verify');
    const monthsFull = tRaw('months.full', ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeli', 'Ukwakira', 'Ugushyingo', 'Ukuboza']);

    return (
        <AppLayout title={t('nav.reports', 'Raporo')}>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight">
                            {t('pages.reports_title', "Raporo z'Imari n'Ibikorwa")}
                        </h1>
                        <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
                            {t('pages.reports_subtitle', "Incamake y'ubwishyu, amafaranga yabikijwe muri banki n'imyenda y'abakirizi")}
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#E7EFE7] hover:bg-[#E3E9E3] text-[#14532D] border border-[#D5DED5] transition"
                    >
                        &larr; {t('nav.dashboard', 'Imbonerahamwe')}
                    </Link>
                </div>

                {/* Financial summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">Ubwishyu Bwose</div>
                        <div className="text-2xl font-black text-[#1F2937] mt-1">{formatRWF(financials?.total_payments)} RWF</div>
                    </div>
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">Yemejwe kuri Banki</div>
                        <div className="text-2xl font-black text-[#0F766E] mt-1">{formatRWF(financials?.verified_deposits)} RWF</div>
                    </div>
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">Bitegereje Kwemezwa</div>
                        <div className="text-2xl font-black text-amber-700 mt-1">{formatRWF(financials?.pending_deposits)} RWF</div>
                    </div>
                    <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                        <div className="text-[11px] font-bold uppercase text-[#6B7280]">Imyenda y&apos;Abakirizi</div>
                        <div className="text-2xl font-black text-[#9E3A3A] mt-1">{formatRWF(financials?.pending_debts)} RWF</div>
                    </div>
                </div>

                {/* Monthly breakdown table */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl overflow-hidden shadow-xs">
                    <div className="px-5 py-4 border-b border-[#E3E9E3]">
                        <h2 className="text-sm font-bold text-[#1F2937]">Raporo y&apos;Amezi 6 Aheruka</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E3E9E3] text-xs">
                            <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                                <tr>
                                    <th className="px-4 py-3 text-left">Ukwezi</th>
                                    <th className="px-4 py-3 text-right">MoMo</th>
                                    <th className="px-4 py-3 text-right">Mu Ntoki (Cash)</th>
                                    <th className="px-4 py-3 text-right">Yose Hamwe</th>
                                    <th className="px-4 py-3 text-right">Inshuro</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7EFE7]">
                                {monthlyReport.map((row) => (
                                    <tr key={row.month_key} className="hover:bg-[#F1F5F0]">
                                        <td className="px-4 py-3 font-bold text-[#1F2937]">
                                            {monthsFull[(row.month_num || 1) - 1]} {row.year}
                                        </td>
                                        <td className="px-4 py-3 text-right text-[#0F766E] font-semibold">{formatRWF(row.momo)} RWF</td>
                                        <td className="px-4 py-3 text-right text-[#F59E0B] font-semibold">{formatRWF(row.cash)} RWF</td>
                                        <td className="px-4 py-3 text-right font-bold text-[#1F2937]">{formatRWF(row.total)} RWF</td>
                                        <td className="px-4 py-3 text-right text-[#4B5563]">{row.count}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {canVerifyDeposits && <section className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                    <h2 className="text-sm font-bold mb-3">Deposits awaiting verification</h2>
                    <div className="overflow-x-auto"><table className="min-w-full text-xs"><thead><tr className="text-left bg-[#F1F5F0]"><th className="p-3">Date</th><th className="p-3">Receiver</th><th className="p-3">Village / batch</th><th className="p-3">Amount</th><th className="p-3">Evidence</th><th className="p-3">Decision</th></tr></thead><tbody className="divide-y">{pendingDepositsList.map((d)=><tr key={d.id}><td className="p-3">{d.deposit_date}</td><td className="p-3">{d.receiver?.name}</td><td className="p-3">{d.village?.name} / #{d.collection_id}</td><td className="p-3 font-semibold">{formatRWF(d.amount)} RWF</td><td className="p-3"><a className="text-green-800 underline" href={`/deposits/${d.id}/evidence`}>View evidence</a></td><td className="p-3 flex gap-2">{['verified','rejected'].map(status=><button key={status} onClick={()=>router.post(`/deposits/${d.id}/decision`,{status},{preserveScroll:true})} className="rounded px-2 py-1 bg-green-800 text-white">{status}</button>)}</td></tr>)}{pendingDepositsList.length===0&&<tr><td colSpan="6" className="p-5 text-center text-gray-500">No deposits awaiting verification.</td></tr>}</tbody></table></div>
                </section>}

                {/* Recent Audit Logs */}
                <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs">
                    <h2 className="text-sm font-bold text-[#1F2937] mb-3">{t('boss.recent_activities.title', 'Ibikorwa Biheruka')}</h2>
                    {recentAudit.length === 0 ? (
                        <p className="text-xs text-[#6B7280] italic py-4 text-center">
                            {t('boss.recent_activities.no_data', 'Nta bikorwa biherutse kwandikwa.')}
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {recentAudit.map((a) => (
                                <div key={a.id} className="p-3 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                                    <span className="font-medium text-[#1F2937]">{a.description}</span>
                                    <span className="text-[11px] text-[#6B7280]">
                                        {a.user_name} · {a.time_ago}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
