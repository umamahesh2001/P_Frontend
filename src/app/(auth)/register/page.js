'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { Mail, Lock, User, UserPlus, Car, ShieldCheck, Phone } from 'lucide-react';
import { getFieldErrors } from '@/utils/error-helper';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'customer'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const { register } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Clear error when user types
        if (fieldErrors[e.target.name]) {
            setFieldErrors({ ...fieldErrors, [e.target.name]: null });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await register(formData);
        } catch (error) {
            console.error(error);
            const errors = getFieldErrors(error);
            setFieldErrors(errors);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background-app p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-md overflow-hidden border border-slate-100">
                <div className="bg-primary p-6 text-white text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-4">
                        <UserPlus size={24} />
                    </div>
                    <h1 className="text-2xl font-bold">Create Account</h1>
                    <p className="text-teal-100">Join PickParking today</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="username">
                            Username
                        </label>
                        <div className="relative">

                            <input
                                id="username"
                                name="name"
                                type="text"
                                required
                                className={`input pl-10 ${fieldErrors.name ? 'border-red-500' : ''}`}
                                placeholder="johndoe"
                                value={formData.name}
                                onChange={handleChange}
                            />

                        </div>
                        {fieldErrors.name && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.name}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="email">
                            Email Address
                        </label>
                        <div className="relative">
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                className={`input pl-10 ${fieldErrors.email ? 'border-red-500' : ''}`}
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                        {fieldErrors.email && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="phone">
                            Phone Number
                        </label>
                        <div className="relative">
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                required
                                className={`input pl-10 ${fieldErrors.phone ? 'border-red-500' : ''}`}
                                placeholder="1234567890"
                                value={formData.phone}
                                onChange={handleChange}
                            />
                        </div>
                        {fieldErrors.phone && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.phone}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block" htmlFor="password">
                            Password
                        </label>
                        <div className="relative">

                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className={`input pl-10 ${fieldErrors.password ? 'border-red-500' : ''}`}
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>
                        {fieldErrors.password && (
                            <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-text-primary block">
                            I want to be a:
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <div
                                className={`flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-all ${formData.role === 'customer' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 hover:bg-slate-50'}`}
                                onClick={() => setFormData({ ...formData, role: 'customer' })}
                            >
                                <Car size={18} />
                                <span className="text-sm font-medium">Customer</span>
                            </div>
                            <div
                                className={`flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-all ${formData.role === 'owner' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 hover:bg-slate-50'}`}
                                onClick={() => setFormData({ ...formData, role: 'owner' })}
                            >
                                <ShieldCheck size={18} />
                                <span className="text-sm font-medium">Owner</span>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-3 mt-2"
                    >
                        {isSubmitting ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <UserPlus size={18} />
                                <span>Create Account</span>
                            </>
                        )}
                    </button>

                    <p className="text-center text-sm text-text-secondary">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary font-semibold hover:underline">
                            Sign In
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
