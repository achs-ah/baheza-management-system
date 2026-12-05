import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import GlobalSearch from '../Components/GlobalSearch';
import LanguageSwitcher from '../Components/LanguageSwitcher';
import NotificationPanel from '../Components/NotificationPanel';
import { useTranslation } from '../hooks/useTranslation';

export default function AppLayout({ children, title }) {
    const page = usePage();
    const { auth, flash } = page.props;
    const user = auth?.user;
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dismissFlash, setDismissFlash] = useState(false);

    const currentPath = (page.url || '').split('?')[0];

    const notifications = page.props.boss_dashboard?.notifications || [];
    const unreadNotifications = page.props.boss_dashboard?.unread_notifications || 0;

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    const userRoles = user?.roles || [];
    const userPermissions = user?.permissions || [];
    const isBoss = userRoles.includes('Boss');
    const isGM = userRoles.includes('General Manager');
    const isSupervisor = userRoles.includes('Supervisor');
    const isReceiver = userRoles.includes('Receiver');
    const isAccountant = userRoles.includes('Accountant');
    const isDataEditor = userRoles.includes('Data Editor');

    const canManageStaff = isBoss || isGM || userPermissions.includes('employees.view');
    const canViewSectors = isBoss || isGM || isSupervisor || isAccountant || userPermissions.includes('sectors.view');
    const canViewCollections = isBoss || isGM || isSupervisor || isReceiver || isAccountant || userPermissions.includes('collections.view');
    const canViewPayments = isBoss || isGM || isAccountant || isReceiver || isDataEditor || userPermissions.includes('payments.view');
    const canViewReports = isBoss || isGM || isAccountant || isSupervisor || userPermissions.includes('reports.view');

    const navItems = [
        {
            name: t('nav.dashboard', 'Imbonerahamwe'),
            href: '/dashboard',
            active: currentPath === '/dashboard',
            authorized: true,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            ),
        },
        {
            name: t('nav.employees', 'Abakozi'),
            href: '/admin/users',
            active: currentPath.startsWith('/admin/users') || currentPath.startsWith('/admin/invitations'),
            authorized: canManageStaff,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
        },
        {
            name: t('nav.sectors', 'Imirenge'),
            href: '/sectors',
            active: currentPath.startsWith('/sectors'),
            authorized: canViewSectors,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" strokeWidth="1.75" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M3 12h18M12 3a14 14 0 013.5 9 14 14 0 01-3.5 9 14 14 0 01-3.5-9A14 14 0 0112 3z" />
                </svg>
            ),
        },
        {
            name: t('nav.collections', 'Ikusanya'),
            href: '/collections',
            active: currentPath.startsWith('/collections'),
            authorized: canViewCollections,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1" />
                </svg>
            ),
        },
        {
            name: t('nav.payments', 'Ubwishyu'),
            href: '/payments',
            active: currentPath.startsWith('/payments'),
            authorized: canViewPayments,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
        },
        {
            name: t('nav.reports', 'Raporo'),
            href: '/reports',
            active: currentPath.startsWith('/reports'),
            authorized: canViewReports,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
        },
        {
            name: t('nav.settings', 'Igenamiterere'),
            href: '/settings',
            active: currentPath.startsWith('/settings'),
            authorized: isBoss,
            icon: (
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
        },
    ].filter((item) => item.authorized);

    const receiverPages = [
        ['Dashboard', '/receiver/dashboard'], ['My Villages', '/receiver/villages'], ['Households', '/receiver/households'],
        ['Record Payment', '/receiver/record-payment'], ['Payment History', '/receiver/payment-history'],
        ['Daily Collections', '/receiver/daily-collections'], ['Bank Deposits', '/receiver/deposits'],
        ['Unpaid Customers', '/receiver/unpaid-customers'], ['Extra Waste Charges', '/receiver/extra-charges'],
        ['Customer Reports', '/receiver/customer-reports'], ['Reports', '/receiver/reports'],
        ['Notifications', '/receiver/notifications'], ['My Profile', '/receiver/profile'],
    ];
    if (isReceiver) navItems.splice(1, 0, ...receiverPages.slice(1).map(([name, href]) => ({
        name, href, active: currentPath === href || currentPath.startsWith(`${href}/`), authorized: true,
        icon: <span className="w-5 h-5 shrink-0 flex items-center justify-center font-bold">•</span>,
    })));
    if (isReceiver && navItems[0]?.name === t('nav.dashboard', 'Imbonerahamwe')) {
        navItems[0].href = '/receiver/dashboard';
        navItems[0].active = currentPath === '/receiver/dashboard' || currentPath === '/dashboard';
    }

    return (
        <div className="min-h-screen bg-[#F8FAF7] text-[#1F2937] font-sans antialiased flex flex-col md:flex-row">
            <Head title={title ? `${title} — Baheza BMS` : 'Baheza Management System'} />

            {/* Desktop Sidebar */}
            <aside
                className={`hidden md:flex flex-col bg-[#14532D] border-r border-[#0F3D21] transition-all duration-300 ease-in-out shrink-0 sticky top-0 h-screen select-none ${
                    collapsed ? 'w-20' : 'w-64'
                }`}
            >
                {/* Branding Header */}
                <div className="h-16 px-4 flex items-center justify-between border-b border-[#0F3D21]">
                    {!collapsed ? (
                        <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden group">
                            <div className="w-9 h-9 rounded-lg bg-white text-[#14532D] flex items-center justify-center shrink-0 shadow-xs font-serif font-black text-base tracking-tighter">
                                B
                            </div>
                            <div className="flex flex-col leading-tight min-w-0">
                                <span className="font-bold text-sm tracking-tight text-white truncate group-hover:text-[#BBF7D0]">
                                    BAHEZA BMS
                                </span>
                                <span className="text-[11px] text-[#A7D3B5] tracking-wide truncate">
                                    {t('app.waste_management', 'Gucunga Imyanda & Imari')}
                                </span>
                            </div>
                        </Link>
                    ) : (
                        <Link href="/dashboard" className="mx-auto" title="Baheza BMS">
                            <div className="w-9 h-9 rounded-lg bg-white text-[#14532D] flex items-center justify-center shadow-xs font-serif font-black text-base">
                                B
                            </div>
                        </Link>
                    )}

                    <button
                        onClick={() => setCollapsed(!collapsed)}
                        className={`p-1.5 rounded-md text-[#A7D3B5] hover:text-white hover:bg-white/10 transition cursor-pointer ${
                            collapsed ? 'hidden' : ''
                        }`}
                        title={t('nav.collapse', 'Funga uruhande')}
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                        </svg>
                    </button>
                </div>

                {collapsed && (
                    <div className="flex justify-center pt-2">
                        <button
                            onClick={() => setCollapsed(false)}
                            className="p-1.5 rounded-md text-[#A7D3B5] hover:text-white hover:bg-white/10 transition cursor-pointer"
                            title={t('nav.expand', 'Fungura uruhande')}
                        >
                            <svg className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                        </button>
                    </div>
                )}

                {/* Primary Navigation Links */}
                <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5" aria-label="Main navigation">
                    {!collapsed && (
                        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#A7D3B5]">
                            {t('nav.menu', "Ibice by'ingenzi")}
                        </div>
                    )}
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            title={collapsed ? item.name : undefined}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                                item.active
                                    ? 'bg-white text-[#14532D] shadow-xs font-bold border border-[#16A34A]'
                                    : 'text-[#D1E7D6] hover:text-white hover:bg-white/10'
                            } ${collapsed ? 'justify-center px-0' : ''}`}
                        >
                            <span className={item.active ? 'text-[#16A34A]' : 'text-[#A7D3B5]'}>
                                {item.icon}
                            </span>
                            {!collapsed && <span className="truncate">{item.name}</span>}
                        </Link>
                    ))}
                </nav>

                {/* Bottom of Navbar: Profile & Logout */}
                <div className="p-3 border-t border-[#0F3D21] bg-[#0F3D21]/40 space-y-1.5">
                    <Link
                        href="/profile"
                        title={collapsed ? t('nav.profile', 'Umwirondoro') : undefined}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                            currentPath === '/profile'
                                ? 'bg-white text-[#14532D] shadow-xs font-bold border border-[#16A34A]'
                                : 'text-[#D1E7D6] hover:text-white hover:bg-white/10'
                        } ${collapsed ? 'justify-center px-0' : ''}`}
                    >
                        {user?.profile_photo_url ? (
                            <img
                                src={user.profile_photo_url}
                                alt={user.name}
                                className="w-7 h-7 rounded-full object-cover border border-white/30 shrink-0"
                            />
                        ) : (
                            <div className="w-7 h-7 rounded-full bg-white text-[#14532D] flex items-center justify-center font-bold text-xs shrink-0">
                                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        )}
                        {!collapsed && (
                            <div className="flex-1 min-w-0">
                                <div className="font-bold text-white truncate">{t('nav.profile', 'Umwirondoro')}</div>
                                <div className="text-[11px] text-[#A7D3B5] truncate">{user?.name}</div>
                            </div>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={handleLogout}
                        title={collapsed ? t('nav.logout', 'Sohoka') : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-[#FCA5A5] hover:bg-[#7F1D1D]/40 hover:text-[#FECACA] border border-transparent transition cursor-pointer ${
                            collapsed ? 'justify-center px-0' : ''
                        }`}
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        {!collapsed && <span>{t('nav.logout', 'Sohoka')}</span>}
                    </button>
                </div>
            </aside>

            {/* Mobile Header Bar */}
            <div className="md:hidden bg-[#14532D] border-b border-[#0F3D21] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
                <Link href="/dashboard" className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white text-[#14532D] flex items-center justify-center font-serif font-black text-sm">
                        B
                    </div>
                    <span className="font-bold text-sm text-white">BAHEZA BMS</span>
                </Link>

                <div className="flex items-center gap-2">
                    <NotificationPanel
                        notifications={notifications}
                        unreadCount={unreadNotifications}
                        t={t}
                    />
                    <LanguageSwitcher />
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Open menu"
                        className="p-2 rounded-lg text-[#D1E7D6] hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div
                        className="fixed inset-0 bg-[#1F2937]/30 backdrop-blur-xs transition-opacity"
                        onClick={() => setMobileOpen(false)}
                    />

                    <div className="relative flex-1 flex flex-col max-w-xs w-full bg-[#14532D] border-r border-[#0F3D21] shadow-xl">
                        <div className="h-16 px-4 flex items-center justify-between border-b border-[#0F3D21]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-white text-[#14532D] flex items-center justify-center font-serif font-black text-sm">
                                    B
                                </div>
                                <span className="font-bold text-sm text-white">BAHEZA BMS</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                className="p-1.5 rounded-md text-[#A7D3B5] hover:text-white hover:bg-white/10"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="px-3 pt-3 md:hidden">
                            <GlobalSearch />
                        </div>

                        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition ${
                                        item.active
                                            ? 'bg-white text-[#14532D] font-bold border border-[#16A34A]'
                                            : 'text-[#D1E7D6] hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className={item.active ? 'text-[#16A34A]' : 'text-[#A7D3B5]'}>
                                        {item.icon}
                                    </span>
                                    <span>{item.name}</span>
                                </Link>
                            ))}
                        </nav>

                        {/* Bottom of mobile drawer: Profile & Logout */}
                        <div className="p-3 border-t border-[#0F3D21] bg-[#0F3D21]/40 space-y-2">
                            <Link
                                href="/profile"
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition ${
                                    currentPath === '/profile'
                                        ? 'bg-white text-[#14532D] font-bold border border-[#16A34A]'
                                        : 'text-[#D1E7D6] hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                {user?.profile_photo_url ? (
                                    <img
                                        src={user.profile_photo_url}
                                        alt={user.name}
                                        className="w-8 h-8 rounded-full object-cover border border-white/30"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-white text-[#14532D] flex items-center justify-center font-bold text-xs">
                                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-white truncate">{t('nav.profile', 'Umwirondoro')}</div>
                                    <div className="text-[11px] text-[#A7D3B5] truncate">{user?.name} · {userRoles.join(', ')}</div>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#FCA5A5] bg-[#7F1D1D]/40 border border-[#B91C1C]/50 hover:bg-[#7F1D1D]/70 hover:text-[#FECACA] transition cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span>{t('nav.logout', 'Sohoka')}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
                {/* Desktop Top Header Bar with Global Search & Language Switcher */}
                <header className="hidden md:flex h-16 bg-white/80 backdrop-blur-xs border-b border-[#E3E9E3] px-6 lg:px-8 items-center justify-between sticky top-0 z-30 gap-4">
                    <div className="flex-1 max-w-md">
                        <GlobalSearch />
                    </div>

                    <div className="flex items-center gap-3 lg:gap-4 shrink-0">
                        <NotificationPanel
                            notifications={notifications}
                            unreadCount={unreadNotifications}
                            t={t}
                        />

                        <LanguageSwitcher />

                        <div className="h-5 w-px bg-[#E3E9E3]" />

                        <Link href="/profile" className="flex items-center gap-2.5 text-xs group">
                            {user?.profile_photo_url ? (
                                <img
                                    src={user.profile_photo_url}
                                    alt={user.name}
                                    className="w-7 h-7 rounded-full object-cover border border-[#D5DED5]"
                                />
                            ) : (
                                <div className="w-7 h-7 rounded-full bg-[#14532D] text-white flex items-center justify-center font-bold text-[10px]">
                                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                            )}
                            <div className="text-left">
                                <span className="font-bold text-[#1F2937] block group-hover:text-[#14532D] transition">
                                    {user?.name}
                                </span>
                                <span className="text-[10px] text-[#6B7280]">
                                    {userRoles[0] || 'Umukozi'}
                                </span>
                            </div>
                        </Link>
                    </div>
                </header>

                {/* Flash Messages Alert */}
                {!dismissFlash && (flash?.success || flash?.error || flash?.status) && (
                    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
                        {flash.success && (
                            <div className="p-4 rounded-lg bg-[#EAF7EE] border border-[#BBE7C6] text-[#166534] text-xs flex items-center justify-between shadow-xs">
                                <div className="flex items-center gap-2.5">
                                    <svg className="w-4 h-4 text-[#16A34A] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>{flash.success}</span>
                                </div>
                                <button onClick={() => setDismissFlash(true)} className="text-[#0F766E] hover:text-[#166534] text-xs p-1 cursor-pointer">
                                    &times;
                                </button>
                            </div>
                        )}
                        {flash.error && (
                            <div className="p-4 rounded-lg bg-[#FCF3F3] border border-[#F3C8C8] text-[#9E3A3A] text-xs flex items-center justify-between shadow-xs">
                                <div className="flex items-center gap-2.5">
                                    <svg className="w-4 h-4 text-[#C44343] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>{flash.error}</span>
                                </div>
                                <button onClick={() => setDismissFlash(true)} className="text-[#B95D5D] hover:text-[#9E3A3A] text-xs p-1 cursor-pointer">
                                    &times;
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Main Body */}
                <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
                    {children}
                </main>

                {/* Footer */}
                <footer className="border-t border-[#E3E9E3] bg-[#F1F5F0] py-4 px-4 sm:px-8 text-xs text-[#9CA3AF] flex flex-col sm:flex-row items-center justify-between gap-2 mt-auto">
                    <div>
                        &copy; {new Date().getFullYear()} Baheza Environmental Services Ltd.
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#9CA3AF]">
                        <span>{userRoles.join(', ') || 'Umukozi'}</span>
                        <span>•</span>
                        <span>KG 11 Ave, Kigali, Rwanda</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
