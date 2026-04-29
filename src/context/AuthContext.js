'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import api from '@/services/api';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const token = Cookies.get('token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // In a real app, you might want to fetch the full user profile from the backend
                // For now, we'll store the decoded token info
                setUser(decoded);
                fetchUserAccount();
            } catch (error) {
                console.error('Failed to decode token:', error);
                Cookies.remove('token');
                setUser(null);
            }
        }
        setLoading(false);
    }, []);

    const fetchUserAccount = async () => {
        try {
            const response = await api.get('/users/account');
            setUser(response.data);
        } catch (error) {
            console.error('Failed to fetch user account:', error);
        }
    };

    const login = async (credentials) => {
        try {
            const response = await api.post('/users/login', credentials);
            const token = response.data.token;
            Cookies.set('token', token, { expires: 7 }); // Expoires in 7 days

            const decoded = jwtDecode(token);
            // Fetch full profile immediately
            const profileResponse = await api.get('/users/account');
            const fullUser = profileResponse.data;
            setUser(fullUser);

            toast.success('Login successful!');

            // Redirect based on role
            if (fullUser.role === 'admin') {
                router.push('/admin');
            } else if (fullUser.role === 'owner') {
                router.push('/owner');
            } else {
                router.push('/customer');
            }
        } catch (error) {
            // Global interceptor handles toast

            // Handle unverified user case
            if (error.response && error.response.status === 403 && error.response.data.error === 'User is not verified') {
                const emailToVerify = error.response.data.email || credentials.email;
                toast("Please verify your email to continue", { icon: '⚠️' });
                router.push(`/verify-otp?email=${encodeURIComponent(emailToVerify)}`);
            }

            throw error;
        }
    };

    const register = async (userData) => {
        try {
            // Add phone to the userData if not already present (handled by form)
            await api.post('/users/register', userData);
            toast.success('Registration successful! Please verify your OTP.');
            // Redirect to verify-otp page with email
            router.push(`/verify-otp?email=${encodeURIComponent(userData.email)}`);
        } catch (error) {
            // Global interceptor handles toast, but we throw so the component can stop loading state
            throw error;
        }
    };

    const verifyOtp = async (email, otp) => {
        try {
            await api.put('/users/verify/email', { email, otp });
            toast.success('Email verified successfully! Please login.');
            router.push('/login');
        } catch (error) {
            throw error;
        }
    };

    const requestPasswordReset = async (email) => {
        try {
            await api.post('/users/forgot-password', { email });
            toast.success('OTP sent to your email');
        } catch (error) {
            throw error;
        }
    };

    const verifyResetOtp = async (email, otp) => {
        try {
            await api.get('/users/verify/otp', { params: { email, otp } });
        } catch (error) {
            throw error;
        }
    };

    const setForgotPassword = async (email, password) => {
        try {
            await api.put('/users/set-forgot-password', { email, password });
            toast.success('Password reset successful! Please login.');
            router.push('/login');
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        Cookies.remove('token');
        setUser(null);
        router.push('/login');
        toast.success('Logged out successfully');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, verifyOtp, requestPasswordReset, verifyResetOtp, setForgotPassword, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
