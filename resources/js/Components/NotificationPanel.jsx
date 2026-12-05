import React, { useState, useEffect } from 'react';
import { Link, router } from '@inertiajs/react';
import axios from 'axios';

const Icon = {
    activity: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
    ),
    alert: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
    ),
    check: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    payroll: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
        </svg>
    ),
    bell: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
        </svg>
    ),
    x: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),
};

export default function NotificationPanel({ notifications = [], unreadCount = 0, t }) {
    const [open, setOpen] = useState(false);
    const [localNotifs, setLocalNotifs] = useState(notifications);
    const [localUnreadCount, setLocalUnreadCount] = useState(unreadCount);

    useEffect(() => {
        setLocalNotifs(notifications);
        setLocalUnreadCount(unreadCount);
    }, [notifications, unreadCount]);

    const typeConfig = {
        activity: { icon: Icon.activity, bg: 'bg-blue-100', text: 'text-blue-700' },
        alert: { icon: Icon.alert, bg: 'bg-red-100', text: 'text-red-700' },
        approval: { icon: Icon.check, bg: 'bg-amber-100', text: 'text-amber-700' },
        payroll: { icon: Icon.payroll, bg: 'bg-purple-100', text: 'text-purple-700' },
    };

    async function markAll() {
        try {
            await axios.patch('/boss/notifications/read-all');
            setLocalNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
            setLocalUnreadCount(0);
        } catch (error) {
            console.error('Could not mark notifications as read:', error);
        }
    }

    async function handleNotificationClick(event, notif) {
        if (notif.is_read) {
            setOpen(false);
            return;
        }

        event.preventDefault();

        try {
            await axios.patch(`/boss/notifications/${notif.id}/read`);
            setLocalNotifs((prev) =>
                prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
            );
            setLocalUnreadCount((prev) => Math.max(0, prev - 1));
            setOpen(false);
            if (notif.link && notif.link !== '#') {
                router.visit(notif.link);
            }
        } catch (error) {
            console.error('Could not mark notification as read:', error);
        }
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E3E9E3] bg-white hover:bg-[#F1F5F0] transition text-[#14532D] cursor-pointer"
                aria-label={t('boss.notifications.title', 'Amakuru Mashya')}
            >
                {Icon.bell()}
                {localUnreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold px-1 leading-none">
                        {localUnreadCount > 99 ? '99+' : localUnreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
                    onClick={() => setOpen(false)}
                />
            )}

            <div
                className={`fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-[#F8FAF7] shadow-2xl border-l border-[#E3E9E3] flex flex-col transition-transform duration-300 ${
                    open ? 'translate-x-0' : 'translate-x-full'
                }`}
            >
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#E3E9E3] bg-white">
                    <div>
                        <h3 className="text-sm font-bold text-[#1F2937]">
                            {t('boss.notifications.title', 'Amakuru Mashya')}
                        </h3>
                        <p className="text-xs text-[#6B7280]">
                            {localUnreadCount} {t('boss.notifications.unread', 'atarasomwa')}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {localUnreadCount > 0 && (
                            <button
                                type="button"
                                onClick={markAll}
                                className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                            >
                                {t('boss.notifications.mark_all', 'Soma byose')}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="p-1.5 rounded-lg hover:bg-[#F1F5F0] text-[#6B7280] transition cursor-pointer"
                        >
                            {Icon.x()}
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#E3E9E3]">
                    {localNotifs.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-[#6B7280] px-4 text-center">
                            {Icon.bell()}
                            <p className="mt-3 text-sm font-medium">
                                {t('boss.notifications.empty_title', 'Nta makuru mashya ahari')}
                            </p>
                            <p className="text-xs mt-1">
                                {t('boss.notifications.empty_desc', 'Ibyabaye byose wamaze kubibona.')}
                            </p>
                        </div>
                    ) : (
                        localNotifs.map((notif) => {
                            const cfg = typeConfig[notif.type] || typeConfig.activity;
                            const TypeIcon = cfg.icon;
                            return (
                                <Link
                                    key={notif.id}
                                    href={notif.link || '#'}
                                    onClick={(event) => handleNotificationClick(event, notif)}
                                    className={`flex gap-3 px-4 py-3.5 hover:bg-[#F1F5F0] transition group ${
                                        notif.is_read ? 'opacity-60' : ''
                                    }`}
                                >
                                    <div className={`mt-0.5 flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${cfg.bg} ${cfg.text}`}>
                                        <TypeIcon />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={`text-xs font-semibold text-[#1F2937] leading-snug ${notif.priority === 'high' ? 'text-red-700' : ''}`}>
                                                {notif.title}
                                            </p>
                                            {!notif.is_read && <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#0F766E] mt-1" />}
                                        </div>
                                        <p className="text-xs text-[#4B5563] mt-0.5 leading-relaxed line-clamp-2">{notif.message}</p>
                                        <span className="text-[10px] text-[#9CA3AF] block mt-1">{notif.time_ago}</span>
                                    </div>
                                </Link>
                            );
                        })
                    )}
                </div>
            </div>
        </>
    );
}