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
    Filter,
    CalendarDays
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function OwnerBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('approvals');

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
        if (filter === 'approvals') return b.approveStatus === false;
        return b.status === filter;
    });

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const calculateDuration = (start, end) => {
        if (!start || !end) return 'N/A';
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffMs = endDate - startDate;

        if (diffMs <= 0) return '0 hrs';

        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const days = Math.floor(diffHrs / 24);
        const hours = diffHrs % 24;

        if (days > 0) {
            return `${days}d ${hours}h`;
        }
        return `${hours}h`;
    };

    const getStatusBadgeVariant = (status, approveStatus) => {
        if (!approveStatus) return 'warning';
        switch (status) {
            case 'active': return 'success';
            case 'pending': return 'warning';
            case 'completed': return 'default';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    const getPaymentBadgeVariant = (status) => {
        switch (status?.toLowerCase()) {
            case 'paid': return 'success';
            case 'pending': return 'warning';
            case 'failed': return 'error';
            default: return 'default';
        }
    };

    const getTabLabel = (f) => {
        return f.charAt(0).toUpperCase() + f.slice(1);
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Booking Management</h1>
                    <p className="text-text-secondary text-sm">Review and manage parking requests for your properties.</p>
                </div>

                <div className="flex bg-white p-1 rounded-xl border border-slate-100 shadow-sm overflow-x-auto">
                    {['approvals', 'pending', 'active', 'completed', 'all'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${filter === f ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                        >
                            {getTabLabel(f)}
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
                                <div className="flex gap-4 w-full md:w-auto">
                                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-primary border border-slate-100 shrink-0">
                                        <User size={28} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-bold text-lg text-text-primary">{booking.customerId?.name || 'Guest Customer'}</h3>
                                            <Badge variant={getStatusBadgeVariant(booking.status, booking.approveStatus)}>
                                                {!booking.approveStatus ? 'Pending Approval' : booking.status}
                                            </Badge>
                                        </div>
                                        <div className="text-xs text-text-secondary space-y-1 mt-1">
                                            <p className="flex items-center gap-1">
                                                <span className="font-semibold text-text-secondary">Phone:</span> {booking.customerId?.phone}
                                            </p>
                                            <p className="flex items-center gap-1">
                                                <span className="font-semibold text-text-secondary">Email:</span> {booking.customerId?.email}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                            <div>
                                                <p className="text-[10px] uppercase text-text-secondary font-bold tracking-wider mb-1">Parking Space</p>
                                                <p className="text-sm font-bold text-text-primary">{booking.parkingSpaceId?.title}</p>
                                                <div className="flex items-start gap-1 mt-0.5 text-text-secondary">
                                                    <MapPin size={12} className="mt-0.5 shrink-0" />
                                                    <p className="text-xs truncate max-w-[150px]" title={`${booking.parkingSpaceId?.address?.street}, ${booking.parkingSpaceId?.address?.city}`}>
                                                        {booking.parkingSpaceId?.address?.street}, {booking.parkingSpaceId?.address?.city}
                                                    </p>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] uppercase text-text-secondary font-bold tracking-wider mb-1">Vehicle Details</p>
                                                <div className="flex items-center gap-2">
                                                    <Car size={14} className="text-primary" />
                                                    <span className="text-sm font-bold text-text-primary">{booking.vehicleId?.vehicleNumber}</span>
                                                </div>
                                                <p className="text-xs text-text-secondary capitalize">{booking.vehicleId?.vehicleType}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 mt-3">
                                            <span className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100">
                                                <Clock size={12} /> {formatDate(booking.startDateTime)}
                                            </span>
                                            <span className="text-slate-300">→</span>
                                            <span className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold bg-blue-50 text-blue-700 px-2 py-1 rounded-md border border-blue-100">
                                                <Clock size={12} /> {formatDate(booking.endDateTime)}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-xs text-text-secondary font-semibold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md border border-emerald-100">
                                                <CalendarDays size={12} /> {calculateDuration(booking.startDateTime, booking.endDateTime)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col md:items-end gap-2 w-full md:w-auto pl-18 md:pl-0">
                                    <div className="flex flex-col md:items-end gap-1">
                                        <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                                            <IndianRupee size={20} />
                                            <span>{booking.amount?.toLocaleString()}</span>
                                        </div>
                                        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-bold">Total Amount</p>
                                    </div>

                                    <Badge variant={getPaymentBadgeVariant(booking.paymentStatus)} className="capitalize">
                                        {booking.paymentStatus || 'Pending'}
                                    </Badge>
                                </div>

                                <div className="flex gap-2 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-50 justify-end">
                                    {!booking.approveStatus && (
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
