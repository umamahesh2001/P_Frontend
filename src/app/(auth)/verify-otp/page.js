'use client';

import { useState, useEffect, Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

function VerifyOtpContent() {
    const [otp, setOtp] = useState('');
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { verifyOtp } = useAuth();
    const searchParams = useSearchParams();

    useEffect(() => {
        const emailParam = searchParams.get('email');
        if (emailParam) {
            setEmail(emailParam);
        }
    }, [searchParams]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return; // Should ideally redirect or show error if no email

        setIsSubmitting(true);
        try {
            await verifyOtp(email, otp);
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background-app p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-md overflow-hidden border border-slate-100">
                <div className="bg-primary p-6 text-white text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-4">
                        <ShieldCheck size={24} />
                    </div>
                    <h1 className="text-2xl font-bold">Verify OTP</h1>
                    <p className="text-teal-100">Enter the code sent to your email</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="email">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            disabled
                            className="input bg-slate-50 text-slate-500"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="otp">
                            OTP Code
                        </label>
                        <input
                            id="otp"
                            type="text"
                            required
                            className="input text-center text-2xl tracking-widest"
                            placeholder="0000"
                            maxLength={4}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        />
                        <p className="text-xs text-text-muted text-center">
                            Check your email inbox or spam folder for the code.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting || otp.length < 4}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-3"
                    >
                        {isSubmitting ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <span>Verify Account</span>
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>

                    <div className="text-center">
                        <Link href="/login" className="text-sm text-primary hover:underline">
                            Back to Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyOtpContent />
        </Suspense>
    );
}
