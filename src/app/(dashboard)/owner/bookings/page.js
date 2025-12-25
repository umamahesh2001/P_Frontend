'use client';

import { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    ClipboardList,
    Clock,
    MapPin,
    CheckCircle2,
    XCircle,
    Car,
    User,
    IndianRupee,
    Search,
    Filter
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OwnerBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/parking-spaces/my/bookings');
            setBookings(response.data);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, action) => {
        try {
            if (action === 'approve') {
                await api.put(`/bookings/approve/${id}`);
                toast.success('Booking approved!');
            } else {
                // Assume rejection endpoint or logic
                toast.error('Rejection logic not implemented in backend snippet');
                return;
            }
            fetchBookings();
        } catch (error) {
            toast.error('Action failed');
        }
    };

    const filteredBookings = bookings.filter(b => {
        if (filter === 'all') return true;
        return b.status === filter;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Booking Management</h1>
                    <p className="text-text-secondary text-sm">Review and manage parking requests for your properties.</p>
                </div>

                <div className="flex bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
                    {['pending', 'active', 'completed', 'all'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === f ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : filteredBookings.length > 0 ? (
                <div className="space-y-4">
                    {filteredBookings.map((booking) => (
                        <Card key={booking._id} className="p-0 overflow-hidden border-slate-100 hover:border-primary/5 transition-all">
                            <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <div className="flex gap-4">
                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-primary border border-slate-100 shrink-0">
                                        <User size={28} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-lg text-text-primary">{booking.userId?.username || 'Guest Customer'}</h3>
                                            <Badge variant={booking.status === 'active' ? 'success' : booking.status === 'pending' ? 'warning' : 'default'}>
                                                {booking.status}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-text-secondary font-medium uppercase mt-0.5">{booking.parkingSpaceId?.name}</p>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold">
                                                <Car size={14} className="text-primary" /> {booking.vehicleId?.vehicleNumber}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold">
                                                <Clock size={14} className="text-primary" /> {booking.duration} Hours
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col md:items-end gap-1">
                                    <span className="text-xl font-bold text-primary">₹{booking.price}</span>
                                    <p className="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Estimated Revenue</p>
                                </div>

                                <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-50">
                                    {booking.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleAction(booking._id, 'approve')}
                                                className="flex-1 md:flex-none btn-primary px-6 h-11 flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle2 size={18} />
                                                <span>Approve</span>
                                            </button>
                                            <button
                                                onClick={() => handleAction(booking._id, 'reject')}
                                                className="flex-1 md:flex-none bg-white border border-error text-error hover:bg-error/5 px-6 h-11 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                                            >
                                                <XCircle size={18} />
                                                <span>Reject</span>
                                            </button>
                                        </>
                                    )}
                                    {booking.status === 'active' && (
                                        <button className="flex-1 md:flex-none btn-secondary px-6 h-11 flex items-center justify-center gap-2">
                                            <Clock size={18} />
                                            <span>End Session</span>
                                        </button>
                                    )}
                                    {booking.status === 'completed' && (
                                        <Badge variant="success">Completed</Badge>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                        <ClipboardList size={32} />
                    </div>
                    <p className="text-text-secondary">No {filter !== 'all' ? filter : ''} requests to show.</p>
                </div>
            )}
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
