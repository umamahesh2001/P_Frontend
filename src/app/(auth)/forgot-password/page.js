'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { KeyRound, Mail, ShieldCheck, Lock, ArrowRight, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
    const [step, setStep] = useState(1); // 1: email, 2: otp + new password
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [localError, setLocalError] = useState('');

    const { requestPasswordReset, verifyResetOtp, setForgotPassword } = useAuth();

    const handleRequestOtp = async (e) => {
        e.preventDefault();
        setLocalError('');
        setIsSubmitting(true);
        try {
            await requestPasswordReset(email);
            setStep(2);
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLocalError('');

        if (password !== confirmPassword) {
            setLocalError('Passwords do not match');
            return;
        }

        setIsSubmitting(true);
        try {
            await verifyResetOtp(email, otp);
            await setForgotPassword(email, password);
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
                        <KeyRound size={24} />
                    </div>
                    <h1 className="text-2xl font-bold">Forgot Password</h1>
                    <p className="text-teal-100">
                        {step === 1
                            ? 'Enter your email to receive a reset code'
                            : 'Enter the OTP and your new password'}
                    </p>
                </div>

                {step === 1 ? (
                    <form onSubmit={handleRequestOtp} className="p-8 space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-primary block" htmlFor="email">
                                Email Address
                            </label>
                            <div className="relative">
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    className="input pl-10"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full btn-primary flex items-center justify-center gap-2 py-3"
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <Mail size={18} />
                                    <span>Send OTP</span>
                                </>
                            )}
                        </button>

                        <div className="text-center">
                            <Link href="/login" className="text-sm text-primary hover:underline inline-flex items-center gap-1">
                                <ArrowLeft size={14} />
                                Back to Login
                            </Link>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} className="p-8 space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-primary block">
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

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-primary block" htmlFor="new-password">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    id="new-password"
                                    type="password"
                                    required
                                    className="input pl-10"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-text-primary block" htmlFor="confirm-password">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <input
                                    id="confirm-password"
                                    type="password"
                                    required
                                    className="input pl-10"
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                            {localError && (
                                <p className="text-red-500 text-xs mt-1">{localError}</p>
                            )}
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
                                    <ShieldCheck size={18} />
                                    <span>Reset Password</span>
                                </>
                            )}
                        </button>

                        <div className="flex justify-between items-center text-sm">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setOtp('');
                                    setPassword('');
                                    setConfirmPassword('');
                                    setLocalError('');
                                }}
                                className="text-primary hover:underline inline-flex items-center gap-1"
                            >
                                <ArrowLeft size={14} />
                                Change Email
                            </button>
                            <Link href="/login" className="text-primary hover:underline">
                                Back to Login
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
