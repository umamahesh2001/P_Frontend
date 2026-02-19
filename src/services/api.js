import axios from 'axios';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { getErrorMessage } from '@/utils/error-helper';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
console.log(API_URL, 'assss');

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to add the auth token to headers
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token');
        if (token) {
            config.headers.Authorization = `${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const errorMessage = getErrorMessage(error);

        // Do not toast for 400/422 if we want to handle them in the form (optional)
        // But the requirement says "Show all errors as UI notifications"
        // So we will show them here.

        // Check if it's not a cancelled request
        if (!axios.isCancel(error)) {
            toast.error(errorMessage);
        }

        if (error.response && error.response.status === 401) {
            // In a real app, you might want to handle token expiration
            // Cookies.remove('token');
            // window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
