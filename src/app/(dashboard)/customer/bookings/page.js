'use client';

import { useState, useEffect } from 'react';
import { Card, Badge, StatCard } from '@/components/ui';
import api from '@/services/api';
import {
    ClipboardList,
    Clock,
    MapPin,
    Calendar,
    IndianRupee,
    AlertCircle,
    ExternalLink,
    Search
} from 'lucide-react';
import Link from 'next/link';

export default function CustomerBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/bookings/my');
            setBookings(response.data);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredBookings = bookings.filter(b => {
        if (filter === 'all') return true;
        return b.status === filter;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">My Bookings</h1>
                <p className="text-text-secondary text-sm">Track your current and past parking sessions.</p>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {['all', 'active', 'pending', 'completed', 'cancelled'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-primary text-white shadow-md' : 'bg-white text-text-secondary border border-slate-200 hover:bg-slate-50'}`}
                    >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Bookings List */}
                <div className="lg:col-span-3 space-y-4">
                    {filteredBookings.length > 0 ? (
                        filteredBookings.map((booking) => (
                            <Card key={booking._id} className="p-0 overflow-hidden border-slate-100 hover:border-primary/20 transition-all">
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex gap-4">
                                            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-primary shrink-0">
                                                <MapPin size={32} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-bold text-lg text-text-primary">{booking.parkingSpaceId?.name}</h3>
                                                    <Badge variant={booking.status === 'active' ? 'success' : booking.status === 'pending' ? 'warning' : 'default'}>
                                                        {booking.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-text-secondary mt-1 flex items-center gap-1">
                                                    <MapPin size={14} /> {booking.parkingSpaceId?.address || 'Central Bangalore'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col md:items-end justify-center">
                                            <p className="text-2xl font-bold text-primary">₹{booking.price}</p>
                                            <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">Total amount</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-6 border-t border-slate-50">
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Vehicle</span>
                                            <p className="font-semibold text-text-primary">{booking.vehicleId?.vehicleNumber}</p>
                                            <p className="text-xs text-text-secondary">{booking.vehicleId?.vehicleType}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Session</span>
                                            <p className="font-semibold text-text-primary">{new Date(booking.startDateTime).toLocaleDateString()}</p>
                                            <p className="text-xs text-text-secondary">From {new Date(booking.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Duration</span>
                                            <p className="font-semibold text-text-primary">{booking.duration} Hours</p>
                                            <p className="text-xs text-text-secondary">Exp: {new Date(new Date(booking.startDateTime).getTime() + (booking.duration * 3600000)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-4 px-6 flex justify-between items-center">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                                        {booking.paymentStatus === 'paid' ? (
                                            <span className="flex items-center gap-1 text-success"><IndianRupee size={12} /> Payment Confirmed</span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-accent"><AlertCircle size={12} /> Payment Pending</span>
                                        )}
                                    </div>
                                    <Link href={`/customer/bookings/${booking._id}`} className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                                        View Receipt <ExternalLink size={14} />
                                    </Link>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                <ClipboardList size={32} />
                            </div>
                            <p className="text-text-secondary">No {filter !== 'all' ? filter : ''} bookings found</p>
                        </div>
                    )}
                </div>

                {/* Info Sidebar */}
                <div className="space-y-6">
                    <Card title="Need Help?">
                        <div className="space-y-4">
                            <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                                <h4 className="text-sm font-bold text-primary mb-1">Booking Approval</h4>
                                <p className="text-xs text-text-secondary">Owners must manually approve park-in requests. You will be notified once approved.</p>
                            </div>
                            <div className="p-3 bg-secondary/5 rounded-xl border border-secondary/10">
                                <h4 className="text-sm font-bold text-secondary mb-1">Cancellations</h4>
                                <p className="text-xs text-text-secondary">Free cancellation is available up to 1 hour before the session starts.</p>
                            </div>
                        </div>
                    </Card>

                    <div className="p-6 bg-primary rounded-2xl text-white relative overflow-hidden shadow-lg group">
                        <IndianRupee className="absolute -bottom-4 -right-4 size-24 text-white/10 group-hover:scale-110 transition-transform" />
                        <h3 className="text-lg font-bold mb-2">Wallet Balance</h3>
                        <p className="text-3xl font-bold">₹250.00</p>
                        <button className="mt-4 bg-white text-primary px-4 py-2 rounded-xl text-sm font-bold hover:bg-teal-50 transition-colors">
                            Add Money
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
