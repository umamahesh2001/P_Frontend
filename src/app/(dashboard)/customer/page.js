'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { StatCard, Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    ClipboardList,
    Clock,
    MapPin,
    Calendar,
    ChevronRight,
    ParkingCircle
} from 'lucide-react';
import Link from 'next/link';

export default function CustomerDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalBookings: 0,
        activeBookings: 0,
        recentBookings: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await api.get('/bookings/my');
                const bookings = response.data;

                setStats({
                    totalBookings: bookings.length,
                    activeBookings: bookings.filter(b => b.status === 'active').length,
                    recentBookings: bookings.slice(0, 5)
                });
            } catch (error) {
                console.error('Failed to fetch customer stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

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
                <h1 className="text-3xl font-bold text-text-primary">Hello, {user?.username}! 👋</h1>
                <p className="text-text-secondary mt-1">Check your parking activity and find new spots.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Total Bookings"
                    value={stats.totalBookings}
                    icon={ClipboardList}
                    color="primary"
                    trend="up"
                    trendValue="12%"
                />
                <StatCard
                    title="Active Bookings"
                    value={stats.activeBookings}
                    icon={Clock}
                    color="secondary"
                />
                <StatCard
                    title="Recent Parking"
                    value={stats.recentBookings[0]?.parkingSpaceId?.name || 'None'}
                    icon={MapPin}
                    color="accent"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Bookings List */}
                <div className="lg:col-span-2">
                    <Card title="Recent Bookings">
                        {stats.recentBookings.length > 0 ? (
                            <div className="divide-y divide-slate-50">
                                {stats.recentBookings.map((booking) => (
                                    <div key={booking._id} className="py-4 flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                                                <ParkingCircle size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-text-primary">{booking.parkingSpaceId?.name}</h4>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-text-secondary">
                                                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(booking.startDateTime).toLocaleDateString()}</span>
                                                    <span className="flex items-center gap-1"><Clock size={14} /> {new Date(booking.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant={booking.status === 'active' ? 'success' : booking.status === 'pending' ? 'warning' : 'default'}>
                                                {booking.status}
                                            </Badge>
                                            <Link href={`/customer/bookings/${booking._id}`} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                                <ChevronRight size={18} className="text-slate-400" />
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                    <ClipboardList size={32} />
                                </div>
                                <p className="text-text-secondary">No bookings found</p>
                                <Link href="/customer/parking" className="text-primary font-medium hover:underline mt-2 inline-block">
                                    Find a parking spot
                                </Link>
                            </div>
                        )}
                        {stats.recentBookings.length > 0 && (
                            <Link href="/customer/bookings" className="mt-4 block text-center text-sm font-semibold text-primary hover:text-teal-700 transition-colors">
                                View all bookings
                            </Link>
                        )}
                    </Card>
                </div>

                {/* Quick Actions / Suggested */}
                <div className="space-y-6">
                    <Card title="Quick Actions">
                        <div className="space-y-3">
                            <Link href="/customer/parking" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all group">
                                <div className="flex items-center gap-3">
                                    <div className="bg-primary/10 p-2 rounded-lg text-primary">
                                        <MapPin size={18} />
                                    </div>
                                    <span className="text-sm font-medium text-text-primary">Find Parking</span>
                                </div>
                                <ChevronRight size={16} className="text-slate-300 group-hover:text-primary" />
                            </Link>
                            <Link href="/customer/vehicles" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all group">
                                <div className="flex items-center gap-3">
                                    <div className="bg-secondary/10 p-2 rounded-lg text-secondary">
                                        <Car size={18} />
                                    </div>
                                    <span className="text-sm font-medium text-text-primary">My Vehicles</span>
                                </div>
                                <ChevronRight size={16} className="text-slate-300 group-hover:text-secondary" />
                            </Link>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
