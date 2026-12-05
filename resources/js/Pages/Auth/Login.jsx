import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AuthLayout from '../../Layouts/AuthLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function Login({ status }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title={t('auth.login_title', 'Kwinjira muri Sisitemu')}
            subtitle={t('auth.login_subtitle', "Injiza imeyili n'ijambobanga byawe by'akazi kugira ngo ukoreshe sisitemu ya Baheza")}
        >
            {status && (
                <div className="mb-5 p-3 rounded-lg bg-[#EAF7EE] border border-[#BBE7C6] text-[#166534] text-xs font-medium">
                    {status}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        {t('auth.work_email', "Imeyili y'Akazi")}
                    </label>
                    <input
                        type="email"
                        required
                        autoFocus
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.email ? 'border-[#C44343] focus:border-[#C44343]' : 'border-[#D5DED5] focus:border-[#14532D]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#14532D] transition`}
                        placeholder={t('auth.email_placeholder', 'urugero: umukozi@baheza.rw')}
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.email}</p>
                    )}
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5 gap-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563]">
                            {t('auth.password', 'Ijambobanga')}
                        </label>
                        <Link
                            href="/forgot-password"
                            className="text-xs text-[#4B5563] hover:text-[#1F2937] underline transition"
                        >
                            {t('auth.forgot_password', 'Wibagiwe ijambobanga?')}
                        </Link>
                    </div>
                    <input
                        type="password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.password ? 'border-[#C44343] focus:border-[#C44343]' : 'border-[#D5DED5] focus:border-[#14532D]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#14532D] transition`}
                        placeholder="••••••••"
                    />
                    {errors.password && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.password}</p>
                    )}
                </div>

                <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center text-xs text-[#4B5563] cursor-pointer">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="w-4 h-4 rounded border-[#D5DED5] text-[#14532D] focus:ring-[#14532D] accent-[#14532D]"
                        />
                        <span className="ml-2">{t('auth.remember_device', 'Unyibuke kuri iki gikoresho')}</span>
                    </label>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-semibold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                        {processing ? (
                            <span className="flex items-center gap-2">
                                <svg className="animate-spin h-4 w-4 text-[#F8FAF7]" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {t('auth.authenticating', 'Gusuzuma amakuru...')}
                            </span>
                        ) : (
                            t('auth.sign_in', 'Injira mu Mbonerahamwe')
                        )}
                    </button>
                </div>
            </form>

            {/* Internal Access Notice */}
            <div className="mt-6 pt-5 border-t border-[#E3E9E3] text-center">
                <div className="p-3 rounded-lg bg-[#F1F5F0] border border-[#E3E9E3] text-left">
                    <div className="flex items-start gap-2">
                        <svg className="w-4 h-4 text-[#6B7280] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-[11px] text-[#4B5563] leading-relaxed">
                            <span className="font-semibold text-[#1F2937]">{t('auth.notice_title', "Itangazo ry'Ikigo:")}</span>{' '}
                            {t('auth.notice_body', "Kwiyandikisha ku mugaragaro birafunze. Konti z'abakozi zishyirwaho kandi zikagenzurwa n'ubuyobozi bwemewe (Umuyobozi Mukuru & Umuyobozi Nshingwabikorwa).")}
                        </p>
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
}
