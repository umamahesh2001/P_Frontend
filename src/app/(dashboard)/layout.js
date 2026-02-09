'use client';

import Sidebar from '@/components/layout/Sidebar';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useState } from 'react';

export default function DashboardLayout({ children }) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <ProtectedRoute>
            <div className="flex min-h-screen bg-background-app">
                <Sidebar isCollapsed={isCollapsed} toggleCollapse={() => setIsCollapsed(!isCollapsed)} />
                <main
                    className={`flex-1 p-4 lg:p-8 transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-64'
                        }`}
                >
                    <div className="max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}
