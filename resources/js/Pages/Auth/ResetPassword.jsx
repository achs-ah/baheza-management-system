import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AuthLayout from '../../Layouts/AuthLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function ResetPassword({ token, email }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token || '',
        email: email || '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/reset-password', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout
            title={t('auth.reset_title', 'Shyiraho Ijambobanga Rishya')}
            subtitle={t('auth.reset_subtitle', "Hitamo ijambobanga rikomeye kuri konti yawe y'akazi muri Baheza")}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" name="token" value={data.token} />

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        {t('auth.work_email', "Imeyili y'Akazi")}
                    </label>
                    <input
                        type="email"
                        required
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.email ? 'border-[#C44343] focus:border-[#C44343]' : 'border-[#D5DED5] focus:border-[#14532D]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#14532D] transition`}
                        placeholder={t('auth.email_placeholder', 'umukozi@baheza.rw')}
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.email}</p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        {t('auth.new_password', 'Ijambobanga Rishya')}
                    </label>
                    <input
                        type="password"
                        required
                        autoFocus
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.password ? 'border-[#C44343] focus:border-[#C44343]' : 'border-[#D5DED5] focus:border-[#14532D]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#14532D] transition`}
                        placeholder={t('auth.min_chars', 'Nibura inyuguti 8')}
                    />
                    {errors.password && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.password}</p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4B5563] mb-1.5">
                        {t('auth.confirm_password', 'Emeza Ijambobanga Rishya')}
                    </label>
                    <input
                        type="password"
                        required
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className={`w-full px-3.5 py-2.5 bg-white border ${
                            errors.password_confirmation ? 'border-[#C44343] focus:border-[#C44343]' : 'border-[#D5DED5] focus:border-[#14532D]'
                        } rounded-lg text-sm text-[#1F2937] placeholder-[#9CA3AF] focus:outline-none focus:ring-1 focus:ring-[#14532D] transition`}
                        placeholder={t('auth.repeat_password', 'Subiramo ijambobanga rishya')}
                    />
                    {errors.password_confirmation && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.password_confirmation}</p>
                    )}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-semibold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                        {processing
                            ? t('auth.updating_password', 'Birimo kubikwa...')
                            : t('auth.save_password', 'Bika Ijambobanga & Injira')}
                    </button>
                </div>
            </form>

            <div className="mt-6 pt-5 border-t border-[#E3E9E3] text-center">
                <Link
                    href="/login"
                    className="text-xs text-[#4B5563] hover:text-[#1F2937] underline transition font-medium"
                >
                    &larr; {t('auth.return_login', 'Subira ku Kwinjira')}
                </Link>
            </div>
        </AuthLayout>
    );
}
