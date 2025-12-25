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
            const errorMsg = error.response?.data?.error || 'Login failed';
            toast.error(errorMsg);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            await api.post('/users/register', userData);
            toast.success('Registration successful! Please login.');
            router.push('/login');
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Registration failed';
            toast.error(errorMsg);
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
        <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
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
