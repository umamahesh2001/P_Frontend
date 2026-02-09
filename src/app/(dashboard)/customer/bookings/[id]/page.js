'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import { Card, Badge } from '@/components/ui'; // Assuming you have these or similar
import {
    MapPin,
    Calendar,
    IndianRupee,
    Printer,
    Download,
    ArrowLeft,
    CheckCircle2,
    Clock,
    CreditCard
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function BookingReceiptPage() {
    const { id } = useParams();
    const router = useRouter();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchBookingDetails();
        }
    }, [id]);

    const fetchBookingDetails = async () => {
        try {
            const response = await api.get(`/bookings/my/${id}`);
            // If the API returns the booking directly or inside data
            // Based on list method update: res.json(bookingData)
            setBooking(response.data);
        } catch (error) {
            console.error('Failed to fetch booking:', error);
            toast.error('Failed to load receipt details.');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="text-center py-20">
                <p className="text-text-secondary">Receipt not found.</p>
                <Link href="/customer/bookings" className="text-primary hover:underline mt-4 inline-block">
                    Back to Bookings
                </Link>
            </div>
        );
    }

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Calculate duration
    const start = new Date(booking.startDateTime);
    const end = new Date(booking.endDateTime);
    const diffHrs = ((end - start) / (1000 * 60 * 60)).toFixed(1);

    return (
        <div className="max-w-3xl mx-auto space-y-6 print:w-full print:max-w-none">
            {/* Header / Actions - Hide in Print */}
            <div className="flex items-center justify-between print:hidden">
                <Link href="/customer/bookings" className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors">
                    <ArrowLeft size={18} /> Back to Bookings
                </Link>
                <button
                    onClick={handlePrint}
                    className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm"
                >
                    <Printer size={16} /> Print Receipt
                </button>
            </div>

            {/* Receipt Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden print:shadow-none print:border-none">
                {/* Receipt Header */}
                <div className="bg-slate-50 border-b border-slate-100 p-8 text-center print:bg-white print:border-b-2 print:border-black">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10 text-success mb-4 print:hidden">
                        <CheckCircle2 size={32} />
                    </div>
                    <h1 className="text-2xl font-bold text-text-primary">Payment Receipt</h1>
                    <p className="text-text-secondary mt-1">Booking ID: <span className="font-mono text-xs">{booking._id}</span></p>
                    {booking.paymentDetails?.transactionId && (
                        <p className="text-text-secondary text-sm mt-1">Transaction ID: <span className="font-mono">{booking.paymentDetails.transactionId}</span></p>
                    )}
                </div>

                {/* Amount */}
                <div className="p-8 text-center border-b border-slate-100/50">
                    <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-1">Amount Paid</p>
                    <p className="text-4xl font-bold text-primary">₹{booking.amount}</p>
                    <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full bg-success/10 text-success text-xs font-bold uppercase tracking-wide">
                        Paid via {booking.paymentDetails?.paymentType || 'Online'}
                    </div>
                </div>

                {/* Details Grid */}
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-4">
                    {/* Parking Space */}
                    <div>
                        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Parking Space</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="font-bold text-lg text-text-primary">{booking.parkingSpaceId?.title || booking.parkingSpaceId?.name}</p>
                                <div className="flex items-start gap-2 mt-1 text-text-secondary text-sm">
                                    <MapPin size={16} className="shrink-0 mt-0.5" />
                                    <p>{booking.parkingSpaceId?.address?.area}, {booking.parkingSpaceId?.address?.city}, {booking.parkingSpaceId?.address?.state} - {booking.parkingSpaceId?.address?.pincode}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Booking Details */}
                    <div>
                        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Session Details</h3>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg shrink-0">
                                    <Calendar size={20} className="text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary font-medium">Date</p>
                                    <p className="font-semibold text-text-primary">{formatDate(booking.startDateTime)}</p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg shrink-0">
                                    <Clock size={20} className="text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs text-text-secondary font-medium">Time</p>
                                    <p className="font-semibold text-text-primary">
                                        {formatTime(booking.startDateTime)} - {formatTime(booking.endDateTime)}
                                    </p>
                                    <p className="text-xs text-text-secondary mt-1">Duration: {diffHrs} Hours</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Vehicle Details */}
                    <div className="md:col-span-2">
                        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Vehicle</h3>
                        <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-between">
                            <div>
                                <p className="font-bold text-text-primary text-lg">{booking.vehicleId?.vehicleNumber}</p>
                                <p className="text-sm text-text-secondary capitalize">{booking.vehicleId?.vehicleType}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-text-secondary">Owner</p>
                                <p className="font-medium text-text-primary">{booking.customerId?.name}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-slate-50 p-6 text-center text-xs text-text-secondary border-t border-slate-100">
                    <p>Thank you for using PickParking!</p>
                    <p className="mt-1">For support, contact us at support@pickparking.com</p>
                </div>
            </div>
        </div>
    );
}
