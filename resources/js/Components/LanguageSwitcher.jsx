import React from 'react';
import { router, usePage } from '@inertiajs/react';

export default function LanguageSwitcher() {
    const { locale = 'rw' } = usePage().props;

    const handleSwitch = (newLocale) => {
        if (newLocale === locale) return;
        router.post('/locale', { locale: newLocale }, { preserveScroll: true });
    };

    return (
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F5F0] border border-[#D5DED5] text-xs font-semibold">
            <button
                type="button"
                onClick={() => handleSwitch('rw')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                    locale === 'rw'
                        ? 'bg-[#14532D] text-[#F8FAF7] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
                title="Ikinyarwanda"
            >
                RW
            </button>
            <button
                type="button"
                onClick={() => handleSwitch('en')}
                className={`px-2 py-1 rounded-md transition cursor-pointer ${
                    locale === 'en'
                        ? 'bg-[#14532D] text-[#F8FAF7] shadow-xs'
                        : 'text-[#6B7280] hover:text-[#1F2937]'
                }`}
                title="English"
            >
                EN
            </button>
        </div>
    );
}
