'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { StatCard, Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    ShieldCheck,
    Building2,
    Car,
    Users,
    ClipboardList,
    AlertCircle,
    CheckCircle2,
    XCircle,
    TrendingUp,
    Clock
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalParkings: 0,
        pendingParkings: 0,
        pendingVehicles: 0,
        totalBookings: 0,
        activeBookings: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [usersRes, ownersRes, parkingsRes, bookingsRes] = await Promise.all([
                api.get('/customers'),
                api.get('/owners'),
                api.get('/parking-spaces'),
                api.get('/bookings')
            ]);

            const allUsers = [...usersRes.data, ...ownersRes.data];
            const allParkings = parkingsRes.data;
            const allBookings = bookingsRes.data;

            setStats({
                totalUsers: allUsers.length,
                totalParkings: allParkings.length,
                pendingParkings: allParkings.filter(p => p.adminStatus === 'pending').length,
                pendingVehicles: 5, // Mocking since I don't have a list of all vehicles API easily, usually would be a separate call
                totalBookings: allBookings.length,
                activeBookings: allBookings.filter(b => b.status === 'active').length
            });
        } catch (error) {
            console.error('Failed to fetch admin stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-text-primary uppercase tracking-tight">System Overview</h1>
                <p className="text-text-secondary mt-1">Global monitoring and management of the PickParking ecosystem.</p>
            </div>

            {/* Primary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers}
                    icon={Users}
                    color="primary"
                />
                <StatCard
                    title="Parking Areas"
                    value={stats.totalParkings}
                    icon={Building2}
                    color="secondary"
                />
                <StatCard
                    title="System Bookings"
                    value={stats.totalBookings}
                    icon={ClipboardList}
                    color="accent"
                />
                <StatCard
                    title="Active Sessions"
                    value={stats.activeBookings}
                    icon={Clock}
                    color="success"
                />
            </div>

            {/* Critical Approvals Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link href="/admin/approvals/parkings" className="block p-1 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 shadow-lg hover:shadow-amber-500/30 transition-shadow">
                    <div className="bg-white rounded-xl p-6 flex justify-between items-center">
                        <div className="flex gap-4">
                            <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl">
                                <Building2 size={32} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-text-primary">Parking Approvals</h3>
                                <p className="text-sm text-text-secondary">Review and approve new parking listings</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <Badge variant="warning">{stats.pendingParkings} Pending</Badge>
                                </div>
                            </div>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </Link>

                <Link href="/admin/approvals/vehicles" className="block p-1 rounded-2xl bg-gradient-to-r from-teal-500 to-teal-600 shadow-lg hover:shadow-teal-500/30 transition-shadow">
                    <div className="bg-white rounded-xl p-6 flex justify-between items-center">
                        <div className="flex gap-4">
                            <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl">
                                <Car size={32} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-text-primary">Vehicle Approvals</h3>
                                <p className="text-sm text-text-secondary">Verify customer vehicle registrations</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <Badge variant="primary">{stats.pendingVehicles} Pending</Badge>
                                </div>
                            </div>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                </Link>
            </div>

            {/* Recent System Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card title="Quick Actions">
                    <div className="grid grid-cols-2 gap-4">
                        <Link href="/admin/users" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100 group">
                            <Users size={32} className="text-slate-400 group-hover:text-primary transition-colors mb-2" />
                            <span className="font-bold text-text-primary">Manage Users</span>
                        </Link>
                        <Link href="/admin/bookings" className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100 group">
                            <ClipboardList size={32} className="text-slate-400 group-hover:text-primary transition-colors mb-2" />
                            <span className="font-bold text-text-primary">All Bookings</span>
                        </Link>
                        <button className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100 group opacity-50 cursor-not-allowed">
                            <TrendingUp size={32} className="text-slate-400 mb-2" />
                            <span className="font-bold text-text-primary">Revenue Reports</span>
                        </button>
                        <button className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-slate-100 group">
                            <ShieldCheck size={32} className="text-slate-400 group-hover:text-success transition-colors mb-2" />
                            <span className="font-bold text-text-primary">Sys Health</span>
                        </button>
                    </div>
                </Card>

                <Card title="System Notifications">
                    <div className="space-y-4">
                        <div className="flex gap-4 p-3 border-l-4 border-error bg-error/5 rounded-r-xl">
                            <AlertCircle className="text-error" size={20} />
                            <div>
                                <p className="text-sm font-bold text-text-primary">Backup Failed</p>
                                <p className="text-xs text-text-secondary">Automatic database backup failed at 02:00 AM.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 p-3 border-l-4 border-success bg-success/5 rounded-r-xl">
                            <CheckCircle2 className="text-success" size={20} />
                            <div>
                                <p className="text-sm font-bold text-text-primary">New Owner Reg</p>
                                <p className="text-xs text-text-secondary">User "fastpark" registered as an owner.</p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
