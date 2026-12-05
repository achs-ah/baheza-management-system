import React from 'react';
import { useForm, Link } from '@inertiajs/react';
import AuthLayout from '../../Layouts/AuthLayout';
import { useTranslation } from '../../hooks/useTranslation';

export default function ForgotPassword({ status }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <AuthLayout
            title={t('auth.forgot_title', 'Gusubizaho Ijambobanga')}
            subtitle={t('auth.forgot_subtitle', 'Injiza imeyili yawe y\'akazi kugira ngo woherezwe uburyo bwo guhindura ijambobanga')}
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
                        placeholder={t('auth.email_placeholder', 'umukozi@baheza.rw')}
                    />
                    {errors.email && (
                        <p className="mt-1.5 text-xs text-[#9E3A3A] font-medium">{errors.email}</p>
                    )}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-semibold text-[#F8FAF7] bg-[#14532D] hover:bg-[#0F3D21] active:bg-[#1F2937] shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                        {processing
                            ? t('auth.sending_request', 'Birimo koherezwa...')
                            : t('auth.send_reset_link', 'Ohereza Umurongo wo Guhindura')}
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
