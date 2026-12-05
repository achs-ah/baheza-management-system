import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AuthLayout from '../../Layouts/AuthLayout';

export default function InvitationError({ errorType, message }) {
    const getErrorIcon = () => {
        return (
            <div className="w-12 h-12 rounded-full bg-[#FCF3F3] text-[#9E3A3A] border border-[#F3C8C8] flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
        );
    };

    return (
        <AuthLayout title="Invitation Notice" subtitle="Official Baheza Account Activation Portal">
            <Head title="Invitation Notice — Baheza BMS" />

            <div className="text-center py-4">
                {getErrorIcon()}

                <h3 className="text-base font-bold text-[#1F2937] mb-2">
                    {errorType === 'already_accepted' ? 'Account Already Active' : 'Invitation Unavailable'}
                </h3>

                <p className="text-xs text-[#4B5563] leading-relaxed max-w-sm mx-auto mb-6">
                    {message}
                </p>

                <div className="space-y-2">
                    <Link
                        href="/login"
                        className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#14532D] hover:bg-[#0F3D21] text-[#F8FAF7] shadow-xs transition"
                    >
                        Go to Employee Sign In
                    </Link>

                    <p className="text-[11px] text-[#6B7280] pt-2">
                        If you believe this is an error, please contact your company supervisor or system administration.
                    </p>
                </div>
            </div>
        </AuthLayout>
    );
}
