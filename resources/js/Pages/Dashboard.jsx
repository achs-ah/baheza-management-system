import React, { useState, useEffect, useCallback } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout';
import { useTranslation } from '../hooks/useTranslation';
import axios from 'axios';

// ─── Utility helpers ──────────────────────────────────────────────────────────

function formatRWF(value) {
    return new Intl.NumberFormat('en-RW').format(Math.round(value || 0));
}

function getGreetingKey() {
    const h = new Date().getHours();
    if (h < 12) return 'boss.greeting_morning';
    if (h < 18) return 'boss.greeting_afternoon';
    return 'boss.greeting_evening';
}

function formatDateByLocale(locale, tRaw) {
    const now = new Date();
    if (locale === 'rw') {
        const days = ['Ku Cyumweru', 'Kuwa Mbere', 'Kuwa Kabiri', 'Kuwa Gatatu', 'Kuwa Kane', 'Kuwa Gatanu', 'Kuwa Gatandatu'];
        const months = tRaw('months.full', ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeli', 'Ukwakira', 'Ugushyingo', 'Ukuboza']);
        return `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    }
    return now.toLocaleDateString('en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });
}

// ─── Icons ────────────────────────────────────────────────────────────────────

const Icon = {
    sector: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 013.5 9 14 14 0 01-3.5 9 14 14 0 01-3.5-9A14 14 0 0112 3z" />
        </svg>
    ),
    people: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" />
            <path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
    ),
    household: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
    ),
    payments: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
    ),
    alert: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    truck: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5">
            <rect x="1" y="3" width="15" height="13" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
    ),
    activity: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
    ),
    arrowRight: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
        </svg>
    ),
};

// ─── KPI Stat Card ────────────────────────────────────────────────────────────

function StatCard({ icon: IconEl, label, value, sub, accent = '#0F766E', href }) {
    const content = (
        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs flex flex-col gap-3 hover:border-[#D5DED5] transition h-full">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280] leading-snug">
                    {label}
                </span>
                <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: accent + '18', color: accent }}
                >
                    <IconEl />
                </span>
            </div>
            <div className="text-2xl font-black text-[#1F2937] leading-tight tracking-tight break-words">
                {value}
            </div>
            {sub && (
                <div className="text-xs text-[#6B7280] border-t border-[#E7EFE7] pt-2.5 mt-auto">
                    {sub}
                </div>
            )}
        </div>
    );

    if (href) {
        return <Link href={href} className="block h-full">{content}</Link>;
    }

    return content;
}

// ─── Collection Trend Chart (Monthly Money Collected) ─────────────────────────

function CollectionTrendChart({ data = [], loading, t, tRaw }) {
    const [hovered, setHovered] = useState(null);
    const shortMonths = tRaw('months.short', ['Mut', 'Gas', 'Wer', 'Mat', 'Gic', 'Kam', 'Nya', 'Kan', 'Nze', 'Ukw', 'Ugu', 'Uku']);
    const fullMonths = tRaw('months.full', ['Mutarama', 'Gashyantare', 'Werurwe', 'Mata', 'Gicurasi', 'Kamena', 'Nyakanga', 'Kanama', 'Nzeli', 'Ukwakira', 'Ugushyingo', 'Ukuboza']);

    const chartW = 640;
    const chartH = 230;
    const padLeft = 58;
    const padRight = 18;
    const padTop = 20;
    const padBottom = 34;
    const plotW = chartW - padLeft - padRight;
    const plotH = chartH - padTop - padBottom;

    const maxAmount = Math.max(...data.map((d) => d.amount || 0), 1000);

    const getX = (i) => padLeft + (data.length > 1 ? (i / (data.length - 1)) * plotW : plotW / 2);
    const getY = (val) => padTop + plotH - ((val || 0) / maxAmount) * plotH;

    if (loading) {
        return (
            <div className="animate-pulse space-y-3 py-4">
                <div className="h-48 bg-[#E7EFE7] rounded-xl" />
            </div>
        );
    }

    if (!data.length) {
        return (
            <div className="py-12 text-center text-xs text-[#6B7280] italic">
                {t('boss.trend.no_data', "Nta makuru y'ubwishyu araboneka muri iki gihe.")}
            </div>
        );
    }

    const linePath = data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.amount)}`)
        .join(' ');

    const areaPath = `${linePath} L ${getX(data.length - 1)} ${padTop + plotH} L ${getX(0)} ${padTop + plotH} Z`;

    const yTicks = [0, 0.25, 0.5, 0.75, 1];

    return (
        <div className="relative w-full">
            <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto overflow-visible"
                onMouseLeave={() => setHovered(null)}
            >
                <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0F766E" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#0F766E" stopOpacity="0.02" />
                    </linearGradient>
                </defs>

                {/* Horizontal gridlines & Y ticks */}
                {yTicks.map((ratio, idx) => {
                    const y = padTop + plotH - ratio * plotH;
                    return (
                        <g key={idx}>
                            <line
                                x1={padLeft}
                                y1={y}
                                x2={chartW - padRight}
                                y2={y}
                                stroke="#E3E9E3"
                                strokeDasharray={ratio === 0 ? undefined : '3 3'}
                            />
                            <text
                                x={padLeft - 8}
                                y={y + 3.5}
                                textAnchor="end"
                                fontSize="9.5"
                                fill="#9CA3AF"
                            >
                                {formatRWF(ratio * maxAmount)}
                            </text>
                        </g>
                    );
                })}

                {/* Shaded area & trend line */}
                <path d={areaPath} fill="url(#trendGradient)" />
                <path
                    d={linePath}
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Data points & X-axis labels */}
                {data.map((d, i) => {
                    const x = getX(i);
                    const y = getY(d.amount);
                    const monthLabel = shortMonths[(d.month_num || 1) - 1] || d.month_key;
                    const isActive = hovered?.index === i;

                    return (
                        <g key={d.month_key || i}>
                            {isActive && (
                                <line
                                    x1={x}
                                    y1={padTop}
                                    x2={x}
                                    y2={padTop + plotH}
                                    stroke="#14532D"
                                    strokeOpacity="0.25"
                                    strokeDasharray="3 3"
                                />
                            )}
                            <circle
                                cx={x}
                                cy={y}
                                r={isActive ? 5.5 : 3.5}
                                fill={isActive ? '#14532D' : '#0F766E'}
                                stroke="#FFFFFF"
                                strokeWidth="2"
                            />
                            <text
                                x={x}
                                y={padTop + plotH + 19}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontWeight={isActive ? '700' : '500'}
                                fill={isActive ? '#1F2937' : '#6B7280'}
                            >
                                {monthLabel}
                            </text>
                            <rect
                                x={x - plotW / (data.length * 2)}
                                y={padTop}
                                width={plotW / data.length}
                                height={plotH + 24}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setHovered({ index: i, x, y, item: d })}
                            />
                        </g>
                    );
                })}

                {/* Tooltip */}
                {hovered && (() => {
                    const boxW = 148;
                    const boxH = 52;
                    const isRight = hovered.x > chartW * 0.65;
                    const bx = isRight ? hovered.x - boxW - 10 : hovered.x + 10;
                    const by = Math.max(padTop, Math.min(hovered.y - boxH / 2, padTop + plotH - boxH));
                    const monthFull = fullMonths[(hovered.item.month_num || 1) - 1] || hovered.item.month_key;

                    return (
                        <g className="pointer-events-none">
                            <rect
                                x={bx}
                                y={by}
                                width={boxW}
                                height={boxH}
                                rx="8"
                                fill="#FFFFFF"
                                stroke="#D5DED5"
                                strokeWidth="1"
                            />
                            <text x={bx + 10} y={by + 16} fontSize="10" fontWeight="700" fill="#6B7280">
                                {monthFull} {hovered.item.year}
                            </text>
                            <text x={bx + 10} y={by + 32} fontSize="12" fontWeight="800" fill="#1F2937">
                                {formatRWF(hovered.item.amount)} RWF
                            </text>
                            <text x={bx + 10} y={by + 44} fontSize="9.5" fill="#0F766E">
                                {t('boss.trend.payments_count', 'Ubwishyu {count}').replace('{count}', hovered.item.count || 0)}
                            </text>
                        </g>
                    );
                })()}
            </svg>
        </div>
    );
}

// ─── Payment Methods Donut / Pie Chart (Total Amount in Middle) ───────────────

function PaymentMethodsPie({ paymentMethods, t }) {
    const total = paymentMethods?.total_amount || 0;
    const items = paymentMethods?.items || [];

    const methodMeta = {
        momo: { label: t('boss.pie.momo', 'Mobile Money (MoMo)'), color: '#0F766E' },
        cash: { label: t('boss.pie.cash', 'Mu Ntoki (Cash)'), color: '#F59E0B' },
    };

    const size = 196;
    const strokeWidth = 24;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    let cumulativeOffset = 0;

    return (
        <div className="flex flex-col items-center justify-between h-full">
            {/* Donut SVG with Total Amount in the middle */}
            <div className="relative flex items-center justify-center my-2">
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                    {/* Background ring */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="transparent"
                        stroke="#E7EFE7"
                        strokeWidth={strokeWidth}
                    />
                    {total > 0 &&
                        items.map((item, idx) => {
                            const fraction = item.amount / total;
                            const dashLength = fraction * circumference;
                            const dashOffset = -cumulativeOffset;
                            cumulativeOffset += dashLength;
                            const meta = methodMeta[item.method] || {
                                label: item.method,
                                color: idx % 2 === 0 ? '#14532D' : '#6B7280',
                            };

                            if (dashLength <= 0) return null;

                            return (
                                <circle
                                    key={item.method}
                                    cx={size / 2}
                                    cy={size / 2}
                                    r={radius}
                                    fill="transparent"
                                    stroke={meta.color}
                                    strokeWidth={strokeWidth}
                                    strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                                    strokeDashoffset={dashOffset}
                                    strokeLinecap="butt"
                                />
                            );
                        })}
                </svg>

                {/* Center Total Amount */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pointer-events-none">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                        {t('boss.pie.total_center', 'Yose hamwe')}
                    </span>
                    <span className="text-lg font-black text-[#1F2937] leading-tight mt-0.5">
                        {formatRWF(total)}
                    </span>
                    <span className="text-[11px] font-bold text-[#0F766E]">RWF</span>
                </div>
            </div>

            {/* Method Legend */}
            <div className="w-full space-y-2.5 mt-4 pt-4 border-t border-[#E7EFE7]">
                {items.map((item, idx) => {
                    const meta = methodMeta[item.method] || {
                        label: item.method,
                        color: idx % 2 === 0 ? '#14532D' : '#6B7280',
                    };
                    return (
                        <div key={item.method} className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                                <span
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{ backgroundColor: meta.color }}
                                />
                                <span className="font-semibold text-[#1F2937] truncate">{meta.label}</span>
                            </div>
                            <div className="text-right shrink-0">
                                <span className="font-bold text-[#1F2937]">{formatRWF(item.amount)} RWF</span>
                                <span className="text-[11px] text-[#6B7280] ml-1.5">({item.percentage}%)</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Sectors Performance Table & Responsive Cards ─────────────────────────────

function SectorsPerformanceCard({ data = [], period, onPeriodChange, loading, t }) {
    const periods = [
        { key: 'month', label: t('boss.sectors_perf.period_month', 'Uku kwezi') },
        { key: 'last_month', label: t('boss.sectors_perf.period_last_month', 'Ukwezi gushize') },
        { key: 'year', label: t('boss.sectors_perf.period_year', 'Uyu mwaka') },
        { key: 'all', label: t('boss.sectors_perf.period_all', 'Byose') },
    ];

    const statusBadge = (status) => {
        switch (status) {
            case 'on_track':
                return {
                    label: t('boss.sectors_perf.status_on_track', 'Byagenze Neza'),
                    cls: 'bg-[#EAF7EE] text-[#166534] border-[#BBE7C6]',
                    bar: 'bg-[#0F766E]',
                };
            case 'in_progress':
                return {
                    label: t('boss.sectors_perf.status_in_progress', 'Biri mu Bikorwa'),
                    cls: 'bg-amber-50 text-amber-800 border-amber-200',
                    bar: 'bg-amber-500',
                };
            case 'behind':
                return {
                    label: t('boss.sectors_perf.status_behind', "Hasi y'Intego"),
                    cls: 'bg-[#FCF3F3] text-[#9E3A3A] border-[#F3C8C8]',
                    bar: 'bg-[#C44343]',
                };
            default:
                return {
                    label: t('boss.sectors_perf.status_no_target', 'Nta Ntego'),
                    cls: 'bg-[#E7EFE7] text-[#6B7280] border-[#D5DED5]',
                    bar: 'bg-[#9CA3AF]',
                };
        }
    };

    return (
        <div id="sectors-performance" className="bg-white border border-[#E3E9E3] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col h-full">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                <div>
                    <h2 className="text-base font-bold text-[#1F2937]">
                        {t('boss.sectors_perf.title', "Imikorere y'Imirenge")}
                    </h2>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                        {t('boss.sectors_perf.subtitle', "Ayakusanyijwe ugereranyije n'intego ya buri murenge")}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    {periods.map((p) => (
                        <button
                            key={p.key}
                            type="button"
                            onClick={() => onPeriodChange(p.key)}
                            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                                period === p.key
                                    ? 'bg-[#14532D] text-white'
                                    : 'bg-[#E7EFE7] text-[#4B5563] hover:bg-[#E3E9E3]'
                            }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse space-y-2.5 py-4">
                    <div className="h-9 bg-[#E7EFE7] rounded-lg" />
                    <div className="h-9 bg-[#E7EFE7] rounded-lg" />
                    <div className="h-9 bg-[#E7EFE7] rounded-lg" />
                </div>
            ) : data.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#6B7280] italic">
                    {t('boss.sectors_perf.no_sectors', 'Nta mirenge irandikwa muri sisitemu.')}
                </div>
            ) : (
                <>
                    {/* Desktop / Tablet Table */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#E3E9E3] text-xs">
                            <thead className="bg-[#F1F5F0] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                                <tr>
                                    <th className="px-4 py-3 text-left">{t('boss.sectors_perf.col_sector', 'Umurenge')}</th>
                                    <th className="px-4 py-3 text-right">{t('boss.sectors_perf.col_collected', 'Ayakusanyijwe')}</th>
                                    <th className="px-4 py-3 text-right">{t('boss.sectors_perf.col_target', 'Intego')}</th>
                                    <th className="px-4 py-3 text-left min-w-[140px]">{t('boss.sectors_perf.col_achievement', 'Ibyagezweho')}</th>
                                    <th className="px-4 py-3 text-center">{t('boss.sectors_perf.col_status', 'Imiterere')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7EFE7]">
                                {data.map((row) => {
                                    const badge = statusBadge(row.status);
                                    const barWidth = Math.min(100, Math.max(0, row.achievement || 0));
                                    return (
                                        <tr key={row.sector_id} className="hover:bg-[#F1F5F0] transition">
                                            <td className="px-4 py-3.5 font-bold text-[#1F2937] whitespace-nowrap">
                                                <div>{row.sector_name}</div>
                                                <div className="text-[10px] font-normal text-[#6B7280]">
                                                    {row.households_paid}/{row.active_households}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-right font-bold text-[#1F2937] whitespace-nowrap">
                                                {formatRWF(row.collected)} RWF
                                            </td>
                                            <td className="px-4 py-3.5 text-right text-[#4B5563] whitespace-nowrap">
                                                {formatRWF(row.target)} RWF
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 rounded-full bg-[#E7EFE7] overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${badge.bar}`}
                                                            style={{ width: `${barWidth}%` }}
                                                        />
                                                    </div>
                                                    <span className="font-bold text-[#1F2937] w-11 text-right">
                                                        {row.achievement}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}`}>
                                                    {badge.label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Stacked Cards */}
                    <div className="sm:hidden space-y-3">
                        {data.map((row) => {
                            const badge = statusBadge(row.status);
                            const barWidth = Math.min(100, Math.max(0, row.achievement || 0));
                            return (
                                <div key={row.sector_id} className="p-3.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-bold text-sm text-[#1F2937]">{row.sector_name}</span>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.cls}`}>
                                            {badge.label}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div>
                                            <span className="text-[10px] text-[#6B7280] block">
                                                {t('boss.sectors_perf.col_collected', 'Ayakusanyijwe')}
                                            </span>
                                            <span className="font-bold text-[#1F2937]">{formatRWF(row.collected)} RWF</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] text-[#6B7280] block">
                                                {t('boss.sectors_perf.col_target', 'Intego')}
                                            </span>
                                            <span className="font-semibold text-[#4B5563]">{formatRWF(row.target)} RWF</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-2 rounded-full bg-[#E2EBE2] overflow-hidden">
                                            <div className={`h-full rounded-full ${badge.bar}`} style={{ width: `${barWidth}%` }} />
                                        </div>
                                        <span className="text-xs font-bold text-[#1F2937]">{row.achievement}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}

// ─── Outstanding Payments Aside Card ──────────────────────────────────────────

function OutstandingPaymentsCard({ outstanding, t }) {
    const o = outstanding || {};
    const amount = o.amount || 0;
    const customersLeft = o.customers_left || 0;
    const paidCustomers = o.paid_customers || 0;
    const totalCustomers = o.total_active_customers || 0;
    const preview = o.preview || [];

    return (
        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between h-full">
            <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                        <h2 className="text-base font-bold text-[#1F2937]">
                            {t('boss.outstanding.title', "Ibirarane by'Ubwishyu")}
                        </h2>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                            {t('boss.outstanding.subtitle', 'Ubwishyu butarishyurwa uku kwezi')}
                        </p>
                    </div>
                    <span className="w-9 h-9 rounded-lg bg-[#FCF3F3] text-[#C44343] flex items-center justify-center shrink-0">
                        <Icon.alert />
                    </span>
                </div>

                {/* Amount remaining + Customers left */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <div className="p-4 rounded-xl bg-[#FCF3F3]/70 border border-[#F3C8C8]">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#9E3A3A]">
                            {t('boss.outstanding.amount_left', 'Amafaranga Asigaye')}
                        </div>
                        <div className="text-2xl font-black text-[#9E3A3A] mt-1">
                            {formatRWF(amount)} <span className="text-xs font-bold">RWF</span>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F1F5F0] border border-[#E3E9E3]">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                                    {t('boss.outstanding.customers_left', 'Abakiriya Basigaye')}
                                </div>
                                <div className="text-2xl font-black text-[#1F2937] mt-1">
                                    {customersLeft}
                                </div>
                            </div>
                            <div className="text-right text-[11px] text-[#4B5563]">
                                {t('boss.outstanding.paid_summary', '{paid} / {total} bamaze kwishyura')
                                    .replace('{paid}', paidCustomers)
                                    .replace('{total}', totalCustomers)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick preview of top unpaid households */}
                {preview.length > 0 ? (
                    <div className="mt-4 space-y-2">
                        {preview.slice(0, 3).map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F1F5F0] border border-[#E7EFE7] text-xs"
                            >
                                <div className="min-w-0">
                                    <div className="font-semibold text-[#1F2937] truncate">{item.customer_name}</div>
                                    <div className="text-[10px] text-[#6B7280] truncate">
                                        {item.house_code} {item.sector_name ? `· ${item.sector_name}` : ''}
                                    </div>
                                </div>
                                <span className="font-bold text-[#9E3A3A] shrink-0">
                                    {formatRWF(item.balance)} RWF
                                </span>
                            </div>
                        ))}
                    </div>
                ) : totalCustomers > 0 ? (
                    <div className="mt-4 p-3 rounded-lg bg-[#EAF7EE] border border-[#BBE7C6] text-xs font-medium text-[#166534]">
                        {t('boss.outstanding.all_paid', 'Abakiriya bose bishyuye uku kwezi!')}
                    </div>
                ) : null}
            </div>

            <div className="mt-5 pt-4 border-t border-[#E7EFE7]">
                <Link
                    href="/payments?tab=outstanding"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#0F3D21] text-[#F8FAF7] shadow-xs transition"
                >
                    <span>{t('boss.outstanding.view_details', 'Reba Ibisobanuro')}</span>
                    <Icon.arrowRight />
                </Link>
            </div>
        </div>
    );
}

// ─── Bottom Row: 3 Cards ──────────────────────────────────────────────────────

function CollectionStatusCard({ status, t }) {
    const s = status || {};
    const totalRuns = s.total_runs || 0;
    const rows = [
        { label: t('boss.collection_status.completed', 'Izarangiye'), count: s.completed || 0, color: 'bg-[#0F766E]', badge: 'bg-[#EAF7EE] text-[#166534]' },
        { label: t('boss.collection_status.in_progress', 'Iziri gukorwa'), count: s.in_progress || 0, color: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800' },
        { label: t('boss.collection_status.scheduled', 'Iziteganyijwe'), count: s.scheduled || 0, color: 'bg-[#14532D]', badge: 'bg-[#E7EFE7] text-[#14532D]' },
    ];

    return (
        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs flex flex-col justify-between h-full">
            <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-[#1F2937]">
                            {t('boss.collection_status.title', "Imiterere y'Ikusanya")}
                        </h3>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                            {t('boss.collection_status.subtitle', 'Gahunda zo gukusanya imyanda')}
                        </p>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-[#EAF7EE] text-[#0F766E] flex items-center justify-center shrink-0">
                        <Icon.truck />
                    </span>
                </div>

                <div className="space-y-3">
                    {rows.map((r) => {
                        const pct = totalRuns > 0 ? Math.round((r.count / totalRuns) * 100) : 0;
                        return (
                            <div key={r.label} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-[#4B5563]">{r.label}</span>
                                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${r.badge}`}>
                                        {r.count}
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#E7EFE7] overflow-hidden">
                                    <div className={`h-full rounded-full ${r.color}`} style={{ width: `${pct}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-4 p-3 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] flex items-center justify-between text-xs">
                    <span className="text-[#4B5563]">
                        {t('boss.collection_status.households_covered', 'Ingo zakusanyirijwe')}
                    </span>
                    <span className="font-bold text-[#1F2937]">
                        {s.collected_households || 0} / {s.total_households || 0}
                    </span>
                </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E7EFE7] flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">
                    {t('boss.collection_status.total_runs', 'Gahunda zose')}: <strong className="text-[#1F2937]">{totalRuns}</strong>
                </span>
                <Link href="/collections" className="font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1">
                    {t('boss.collection_status.view_all', 'Reba Ikusanya')} <Icon.arrowRight />
                </Link>
            </div>
        </div>
    );
}

function TopReceiversCard({ receivers = [], t }) {
    return (
        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs flex flex-col justify-between h-full">
            <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-[#1F2937]">
                            {t('boss.top_receivers.title', 'Abakira Ubwishyu Bahize Abandi')}
                        </h3>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                            {t('boss.top_receivers.subtitle', 'Abakozi bakusanyije menshi kurusha abandi')}
                        </p>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-[#E7EFE7] text-[#14532D] flex items-center justify-center shrink-0">
                        <Icon.people />
                    </span>
                </div>

                {receivers.length === 0 ? (
                    <p className="text-xs text-[#6B7280] italic text-center py-8">
                        {t('boss.top_receivers.no_data', 'Nta bakira ubwishyu baraboneka.')}
                    </p>
                ) : (
                    <div className="space-y-3">
                        {receivers.map((rec) => (
                            <div key={rec.id} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                            rec.rank === 1
                                                ? 'bg-[#0F766E] text-white'
                                                : 'bg-[#E7EFE7] text-[#14532D]'
                                        }`}>
                                            #{rec.rank}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="font-bold text-[#1F2937] truncate">{rec.name}</div>
                                            <div className="text-[10px] text-[#6B7280]">
                                                {t('boss.top_receivers.payments', 'Ubwishyu {count}').replace('{count}', rec.payments_count)}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="font-bold text-[#1F2937] shrink-0">
                                        {formatRWF(rec.total_collected)} RWF
                                    </span>
                                </div>
                                <div className="h-1.5 rounded-full bg-[#E7EFE7] overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-[#0F766E]"
                                        style={{ width: `${Math.max(4, rec.share_pct || 0)}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#E7EFE7]">
                <Link href="/admin/users" className="text-xs font-semibold text-[#14532D] hover:underline inline-flex items-center gap-1">
                    {t('nav.employees', 'Abakozi')} <Icon.arrowRight />
                </Link>
            </div>
        </div>
    );
}

function RecentActivitiesCard({ activities = [], t }) {
    return (
        <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 shadow-xs flex flex-col justify-between h-full">
            <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-[#1F2937]">
                            {t('boss.recent_activities.title', 'Ibikorwa Biheruka')}
                        </h3>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                            {t('boss.recent_activities.subtitle', 'Ibyakozwe vuba muri sisitemu')}
                        </p>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-[#EAF7EE] text-[#0F766E] flex items-center justify-center shrink-0">
                        <Icon.activity />
                    </span>
                </div>

                {activities.length === 0 ? (
                    <p className="text-xs text-[#6B7280] italic text-center py-8">
                        {t('boss.recent_activities.no_data', 'Nta bikorwa biherutse kwandikwa.')}
                    </p>
                ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                        {activities.slice(0, 6).map((act, idx) => (
                            <div
                                key={act.id || idx}
                                className="p-2.5 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] text-xs space-y-1"
                            >
                                <div className="font-medium text-[#1F2937] leading-snug line-clamp-2">
                                    {act.description}
                                </div>
                                <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                                    <span>
                                        {t('boss.recent_activities.by', 'Na')}: <strong className="text-[#14532D]">{act.user_name}</strong>
                                    </span>
                                    <span>{act.time_ago}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-4 pt-3 border-t border-[#E7EFE7]">
                <Link href="/reports" className="text-xs font-semibold text-[#14532D] hover:underline inline-flex items-center gap-1">
                    {t('nav.reports', 'Raporo')} <Icon.arrowRight />
                </Link>
            </div>
        </div>
    );
}

// ─── Boss Dashboard Main View ─────────────────────────────────────────────────

function BossDashboard({ boss_dashboard, user, t, tRaw, locale }) {
    const bd = boss_dashboard || {};
    const stats = bd.stats || {};
    const [trendMonths, setTrendMonths] = useState(bd.trend_months || 12);
    const [trendData, setTrendData] = useState(bd.collection_trend || []);
    const [trendLoading, setTrendLoading] = useState(false);

    const [sectorPeriod, setSectorPeriod] = useState(bd.period || 'month');
    const [sectorData, setSectorData] = useState(bd.sector_performance || []);
    const [sectorLoading, setSectorLoading] = useState(false);

    const paymentMethods = bd.payment_methods || { total_amount: 0, items: [] };
    const outstanding = bd.outstanding_payments || {};
    const collectionStatus = bd.collection_status || {};
    const topReceivers = bd.top_receivers || [];
    const recentActivities = bd.recent_activities || [];

    const handleTrendChange = useCallback(async (months) => {
        setTrendMonths(months);
        setTrendLoading(true);
        try {
            const res = await axios.get('/boss/dashboard/data', {
                params: { trend_months: months, period: sectorPeriod },
            });
            if (res.data?.boss_dashboard?.collection_trend) {
                setTrendData(res.data.boss_dashboard.collection_trend);
            }
        } catch (e) {
            console.error('Trend fetch error:', e);
        } finally {
            setTrendLoading(false);
        }
    }, [sectorPeriod]);

    const handleSectorPeriodChange = useCallback(async (period) => {
        setSectorPeriod(period);
        setSectorLoading(true);
        try {
            const res = await axios.get('/boss/dashboard/data', {
                params: { period, trend_months: trendMonths },
            });
            if (res.data?.boss_dashboard?.sector_performance) {
                setSectorData(res.data.boss_dashboard.sector_performance);
            }
        } catch (e) {
            console.error('Sector performance fetch error:', e);
        } finally {
            setSectorLoading(false);
        }
    }, [trendMonths]);

    return (
        <div className="space-y-6">
            {/* Row 1: 4 Top KPI Cards (Sectors, Employees, Households, Total Collected) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    icon={Icon.sector}
                    label={t('boss.kpi.sectors', 'Imirenge Ikorerwamo')}
                    value={stats.active_sectors || 0}
                    sub={t('boss.kpi.sectors_sub', 'Utugari {cells} · Imidugudu {villages}')
                        .replace('{cells}', stats.total_cells || 0)
                        .replace('{villages}', stats.total_villages || 0)}
                    accent="#2563EB"
                    href="/sectors"
                />
                <StatCard
                    icon={Icon.people}
                    label={t('boss.kpi.employees', 'Abakozi')}
                    value={stats.total_employees || 0}
                    sub={t('boss.kpi.employees_sub', 'Abakora: {active} · Abahagaritswe: {inactive}')
                        .replace('{active}', stats.active_employees || 0)
                        .replace('{inactive}', stats.inactive_employees || 0)}
                    accent="#14532D"
                    href="/admin/users"
                />
                <StatCard
                    icon={Icon.household}
                    label={t('boss.kpi.households', 'Ingo')}
                    value={formatRWF(stats.total_households)}
                    sub={t('boss.kpi.households_sub', 'Izishyura: {active} · Izitatuwe: {vacant}')
                        .replace('{active}', stats.active_households || 0)
                        .replace('{vacant}', stats.vacant_households || 0)}
                    accent="#7C3AED"
                />
                <StatCard
                    icon={Icon.payments}
                    label={t('boss.kpi.total_collected', 'Amafaranga Yose Yakusanyijwe')}
                    value={`${formatRWF(stats.payments_all_time)} RWF`}
                    sub={t('boss.kpi.total_collected_sub', 'Uku kwezi: {amount} RWF')
                        .replace('{amount}', formatRWF(stats.payments_this_month))}
                    accent="#0F766E"
                    href="/payments"
                />
            </div>

            {/* Row 2: Collection Trend (Left) + Payment Methods Pie with Total in Middle (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white border border-[#E3E9E3] rounded-xl p-5 sm:p-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                        <div>
                            <h2 className="text-base font-bold text-[#1F2937]">
                                {t('boss.trend.title', "Imigendekere y'Ikusanya ry'Amafaranga")}
                            </h2>
                            <p className="text-xs text-[#6B7280] mt-0.5">
                                {t('boss.trend.subtitle', 'Amafaranga yakusanyijwe buri kwezi (RWF)')}
                            </p>
                        </div>

                        <div className="flex items-center gap-1.5 self-start sm:self-auto">
                            {[6, 12].map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => handleTrendChange(m)}
                                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                                        trendMonths === m
                                            ? 'bg-[#14532D] text-white'
                                            : 'bg-[#E7EFE7] text-[#4B5563] hover:bg-[#E3E9E3]'
                                    }`}
                                >
                                    {m === 6
                                        ? t('boss.trend.months_6', 'Amezi 6')
                                        : t('boss.trend.months_12', 'Amezi 12')}
                                </button>
                            ))}
                        </div>
                    </div>

                    <CollectionTrendChart data={trendData} loading={trendLoading} t={t} tRaw={tRaw} />
                </div>

                <div className="lg:col-span-4 bg-white border border-[#E3E9E3] rounded-xl p-5 sm:p-6 shadow-xs flex flex-col">
                    <div className="mb-3">
                        <h2 className="text-base font-bold text-[#1F2937]">
                            {t('boss.pie.title', 'Uburyo bwo Kwishyura')}
                        </h2>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                            {t('boss.pie.subtitle', 'Uko amafaranga yishyuwe')}
                        </p>
                    </div>
                    <div className="flex-1">
                        <PaymentMethodsPie paymentMethods={paymentMethods} t={t} />
                    </div>
                </div>
            </div>

            {/* Row 3: Sectors Performance (Left) + Outstanding Payments (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8">
                    <SectorsPerformanceCard
                        data={sectorData}
                        period={sectorPeriod}
                        onPeriodChange={handleSectorPeriodChange}
                        loading={sectorLoading}
                        t={t}
                    />
                </div>

                <div className="lg:col-span-4">
                    <OutstandingPaymentsCard outstanding={outstanding} t={t} />
                </div>
            </div>

            {/* Row 4 (Bottom): 3 Cards — Collection Status, Top Performance Receivers, Recent Activities */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <CollectionStatusCard status={collectionStatus} t={t} />
                <TopReceiversCard receivers={topReceivers} t={t} />
                <RecentActivitiesCard activities={recentActivities} t={t} />
            </div>
        </div>
    );
}

// ─── Non-Boss Staff Dashboard ─────────────────────────────────────────────────

function SimpleDashboard({ metrics, recentActivity, user, t, tRaw, locale }) {
    const employees = metrics?.employees || { total: 0, active: 0, inactive: 0 };
    const households = metrics?.households || { total: 0, active: 0, vacant: 0 };
    const financials = metrics?.financials || { total_payments: 0, verified_deposits: 0, pending_deposits: 0 };
    const approvals = metrics?.pending_approvals || { total: 0 };

    return (
        <div className="space-y-6">
            <div className="bg-white border border-[#E3E9E3] rounded-xl p-5 sm:p-6 shadow-xs">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F2937]">
                    {t(getGreetingKey(), 'Muraho')}, {user?.name}!
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#6B7280]">
                    {formatDateByLocale(locale, tRaw)}
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={Icon.sector}
                    label={t('boss.kpi.sectors', 'Imirenge Ikorerwamo')}
                    value={metrics?.sectors_count || 0}
                    accent="#2563EB"
                />
                <StatCard
                    icon={Icon.people}
                    label={t('boss.kpi.employees', 'Abakozi')}
                    value={employees.total}
                    sub={`${employees.active} ${t('common.active', 'Gikora')}`}
                    accent="#14532D"
                />
                <StatCard
                    icon={Icon.household}
                    label={t('boss.kpi.households', 'Ingo')}
                    value={households.total}
                    sub={`${households.active} / ${households.vacant}`}
                    accent="#7C3AED"
                />
                <StatCard
                    icon={Icon.payments}
                    label={t('boss.kpi.total_collected', 'Amafaranga Yose Yakusanyijwe')}
                    value={`${formatRWF(financials.total_payments)} RWF`}
                    sub={`${approvals.total} ${t('common.pending', 'Bitegerejwe')}`}
                    accent="#0F766E"
                />
            </div>

            <RecentActivitiesCard activities={recentActivity} t={t} />
        </div>
    );
}

// ─── Main Dashboard Entry ─────────────────────────────────────────────────────

export default function Dashboard({ metrics, recentActivity, isBoss, boss_dashboard }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const { t, tRaw, locale } = useTranslation();

    return (
        <AppLayout title={t('nav.dashboard', 'Imbonerahamwe')}>
            <Head title={`${t('nav.dashboard', 'Imbonerahamwe')} — Baheza BMS`} />
            {isBoss ? (
                <BossDashboard
                    boss_dashboard={boss_dashboard}
                    user={user}
                    t={t}
                    tRaw={tRaw}
                    locale={locale}
                />
            ) : (
                <SimpleDashboard
                    metrics={metrics}
                    recentActivity={recentActivity}
                    user={user}
                    t={t}
                    tRaw={tRaw}
                    locale={locale}
                />
            )}
        </AppLayout>
    );
}