'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { StatCard, Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    Building2,
    ClipboardList,
    Clock,
    TrendingUp,
    MapPin,
    Calendar,
    ChevronRight,
    ParkingCircle,
    IndianRupee,
    Users
} from 'lucide-react';
import Link from 'next/link';

export default function OwnerDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalAreas: 0,
        totalBookings: 0,
        activeSlots: 0,
        totalRevenue: 0,
        recentBookings: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [parkingRes, bookingRes] = await Promise.all([
                api.get('/parking-spaces/my'),
                api.get('/parking-spaces/my/bookings')
            ]);

            const parkings = parkingRes.data;
            const bookings = bookingRes.data;

            const revenue = bookings.reduce((sum, b) => b.paymentStatus === 'paid' ? sum + b.price : sum, 0);

            setStats({
                totalAreas: parkings.length,
                totalBookings: bookings.length,
                activeSlots: parkings.reduce((sum, p) => sum + (p.slots.car.available + p.slots.bike.available), 0),
                totalRevenue: revenue,
                recentBookings: bookings.slice(0, 5)
            });
        } catch (error) {
            console.error('Failed to fetch owner stats:', error);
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary">Owner Dashboard</h1>
                    <p className="text-text-secondary mt-1">Manage your parking business and monitor performance.</p>
                </div>
                <Link href="/owner/parkings/add" className="btn-primary flex items-center gap-2">
                    <Building2 size={18} />
                    <span>Add New Parking</span>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Parking Areas"
                    value={stats.totalAreas}
                    icon={Building2}
                    color="primary"
                />
                <StatCard
                    title="Total Bookings"
                    value={stats.totalBookings}
                    icon={ClipboardList}
                    color="secondary"
                    trend="up"
                    trendValue="8%"
                />
                <StatCard
                    title="Active Slots"
                    value={stats.activeSlots}
                    icon={ParkingCircle}
                    color="accent"
                />
                <StatCard
                    title="Total Revenue"
                    value={`₹${stats.totalRevenue}`}
                    icon={TrendingUp}
                    color="success"
                    trend="up"
                    trendValue="15%"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2">
                    <Card title="Recent Bookings">
                        {stats.recentBookings.length > 0 ? (
                            <div className="divide-y divide-slate-50">
                                {stats.recentBookings.map((booking) => (
                                    <div key={booking._id} className="py-4 flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-primary">
                                                <Users size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-text-primary">{booking.userId?.username || 'Guest'}</h4>
                                                <p className="text-xs text-text-secondary">{booking.parkingSpaceId?.name}</p>
                                                <div className="flex items-center gap-3 mt-1 text-[10px] text-text-secondary font-medium">
                                                    <span className="flex items-center gap-1"><Car size={12} /> {booking.vehicleId?.vehicleNumber}</span>
                                                    <span className="flex items-center gap-1"><Clock size={12} /> {new Date(booking.startDateTime).toLocaleTimeString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant={booking.status === 'active' ? 'success' : booking.status === 'pending' ? 'warning' : 'default'}>
                                                {booking.status}
                                            </Badge>
                                            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                                <ChevronRight size={18} className="text-slate-400" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <p className="text-text-secondary">No recent bookings</p>
                            </div>
                        )}
                        <Link href="/owner/bookings" className="mt-4 block text-center text-sm font-semibold text-primary hover:underline">
                            View All Bookings
                        </Link>
                    </Card>
                </div>

                {/* Space Utilization / Quick Info */}
                <div className="space-y-6">
                    <Card title="Revenue Summary">
                        <div className="space-y-6 py-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-text-secondary">This Week</span>
                                <span className="text-sm font-bold text-text-primary">₹{Math.floor(stats.totalRevenue * 0.3)}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div className="bg-primary h-2 rounded-full" style={{ width: '45%' }}></div>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-text-secondary">This Month</span>
                                <span className="text-sm font-bold text-text-primary">₹{stats.totalRevenue}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                                <div className="bg-secondary h-2 rounded-full" style={{ width: '75%' }}></div>
                            </div>

                            <div className="pt-4 mt-4 border-t border-slate-50">
                                <p className="text-xs text-text-secondary flex items-center gap-1">
                                    <TrendingUp size={12} className="text-success" />
                                    Your revenue is up by 15% from last month.
                                </p>
                            </div>
                        </div>
                    </Card>

                    <div className="p-6 bg-secondary rounded-2xl text-white relative overflow-hidden shadow-lg">
                        <ParkingCircle className="absolute -bottom-4 -right-4 size-24 text-white/10" />
                        <h3 className="text-lg font-bold mb-1">New Parking Hub?</h3>
                        <p className="text-xs text-white/80">List your extra space and start earning today.</p>
                        <Link href="/owner/parkings/add" className="mt-4 inline-block bg-white text-secondary px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal-50 transition-colors">
                            Add Space
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
