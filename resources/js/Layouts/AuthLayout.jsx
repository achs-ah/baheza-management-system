import React from 'react';
import { Head, Link } from '@inertiajs/react';
import LanguageSwitcher from '../Components/LanguageSwitcher';
import { useTranslation } from '../hooks/useTranslation';

export default function AuthLayout({ children, title, subtitle }) {
    const { t } = useTranslation();

    return (
        <div className="min-h-screen bg-[#F8FAF7] text-[#1F2937] flex flex-col justify-between py-6 px-4 sm:px-6 lg:px-8 font-sans antialiased">
            <Head title={title ? `${title} — Baheza BMS` : 'Baheza Management System'} />

            {/* Top bar with Language Switcher */}
            <div className="w-full max-w-md mx-auto flex justify-end">
                <LanguageSwitcher />
            </div>

            <div className="my-auto py-6">
                {/* Branding Header */}
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <Link href="/" className="inline-flex flex-col items-center group">
                        <div className="w-12 h-12 rounded-xl bg-[#14532D] text-[#F8FAF7] flex items-center justify-center font-serif font-black text-xl shadow-xs group-hover:bg-[#0F3D21] transition">
                            B
                        </div>
                        <span className="mt-3 text-lg font-bold tracking-tight text-[#1F2937] flex items-center gap-2">
                            BAHEZA BMS
                        </span>
                        <span className="text-xs text-[#6B7280] tracking-wide mt-0.5">
                            {t('auth.platform_tagline', "Urubuga rw'Ibikorwa n'Imicungire y'Imyanda")}
                        </span>
                    </Link>

                    <div className="mt-6">
                        <h1 className="text-xl font-bold tracking-tight text-[#1F2937]">{title}</h1>
                        {subtitle && <p className="mt-1 text-xs text-[#4B5563] max-w-sm mx-auto">{subtitle}</p>}
                    </div>
                </div>

                {/* Auth Card */}
                <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
                    <div className="bg-white border border-[#E3E9E3] py-7 px-5 sm:py-8 sm:px-10 shadow-xs rounded-xl">
                        {children}
                    </div>
                </div>
            </div>

            <div className="text-center text-xs text-[#9CA3AF] pb-2">
                &copy; {new Date().getFullYear()} Baheza Environmental Services Ltd.
                <br />
                <span className="text-[11px] text-[#9CA3AF]">
                    {t('auth.internal_system', "Kigali, Rwanda • Sisitemu y'Imbere mu Kigo")}
                </span>
            </div>
        </div>
    );
}
