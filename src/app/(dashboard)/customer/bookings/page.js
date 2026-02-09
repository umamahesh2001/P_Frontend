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
    Search,
    CreditCard // Added CreditCard icon
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast'; // Assuming you have react-hot-toast or similar. If not, console.log or standard alert.

// Helper Component for Timer
const CountdownTimer = ({ start, end }) => {
    const [status, setStatus] = useState('loading');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const calculateTime = () => {
            const now = new Date();
            const startTime = new Date(start);
            const endTime = new Date(end);

            if (now < startTime) {
                setStatus('upcoming');
                const diff = startTime - now;
                setTimeLeft(formatDuration(diff));
            } else if (now >= startTime && now < endTime) {
                setStatus('ongoing');
                const diff = endTime - now;
                setTimeLeft(formatDuration(diff));
            } else {
                setStatus('completed');
                setTimeLeft('Session Ended');
            }
        };

        const formatDuration = (ms) => {
            const totalSeconds = Math.floor(ms / 1000);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;
            return `${hours}h ${minutes}m ${seconds}s`;
        };

        calculateTime();
        const timer = setInterval(calculateTime, 1000);

        return () => clearInterval(timer);
    }, [start, end]);

    if (status === 'loading') return null;
    if (status === 'completed') return <span className="text-text-secondary font-medium text-xs bg-slate-100 px-2 py-1 rounded">Session Ended</span>;

    return (
        <div className={`text-sm font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 ${status === 'upcoming' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
            }`}>
            <Clock size={14} className={status === 'ongoing' ? 'animate-pulse' : ''} />
            <span>
                {status === 'upcoming' ? 'Starts in: ' : 'Ends in: '}
                <span className="font-mono text-base">{timeLeft}</span>
            </span>
        </div>
    );
};

export default function CustomerBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchBookings();
    }, [filter]);

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/bookings/my?type=${filter}`);
            setBookings(response.data);
        } catch (error) {
            console.error('Failed to fetch bookings:', error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async (booking) => {
        const res = await loadRazorpay();

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            return;
        }

        try {
            // 1. Create Order
            const { data: order } = await api.post('/payment/razorpay/order', {
                amount: booking.amount,
                bookingId: booking._id,
                currency: "INR",
                receipt: `receipt_${booking._id.slice(-6)}`
            });

            if (!order) {
                alert("Server error. Are you online?");
                return;
            }

            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_SDL0z84tuItI0M", // Replace with your actual key if env not set
                amount: order.amount,
                currency: order.currency,
                name: "PickParking",
                description: `Payment for ${booking.parkingSpaceId?.name}`,
                image: "https://your-logo-url.com/logo.png", // Optional
                order_id: order.id,
                handler: async function (response) {
                    try {
                        const verifyData = {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            bookingId: booking._id,
                            amount: booking.amount
                        };

                        const { data } = await api.post('/payment/razorpay/verify', verifyData);

                        if (data.status === 'success') {
                            toast.success('Payment Successful!');
                            fetchBookings(); // Refresh bookings to update status
                        } else {
                            toast.error('Payment Verification Failed');
                        }
                    } catch (error) {
                        console.error(error);
                        toast.error('Payment Verification Failed');
                    }
                },
                prefill: {
                    name: "Customer Name", // You can get this from user context if available
                    email: "customer@example.com",
                    contact: "9999999999"
                },
                notes: {
                    address: "Razorpay Corporate Office"
                },
                theme: {
                    color: "#0F766E" // Match your primary color
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (error) {
            console.error("Error in payment:", error);
            const errorMessage = error.response?.data?.message || error.message || "Payment initialization failed";

            if (errorMessage.includes("Network Error")) {
                toast.error("Network Error. Please check your connection.");
            } else {
                toast.error(errorMessage);
            }
        }
    };

    // Helper to determine the real status based on Time, Payment, and Approval
    const getComputedStatus = (booking) => {
        if (booking.status === 'cancelled') return 'cancelled';
        if (!booking.approveStatus) return 'pending_approval';

        // Check payment
        const isPaid = booking.paymentStatus === 'paid' || booking.paymentStatus === 'Successful';
        if (!isPaid) return 'payment_pending';

        // If Paid, check Time
        const now = new Date();
        const start = new Date(booking.startDateTime);
        const end = new Date(booking.endDateTime);

        if (now > end) return 'completed';
        if (now >= start) return 'active'; // Ongoing
        return 'upcoming'; // Paid but not yet started
    };



    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'pending_approval', label: 'Pending Approval' },
        { id: 'payment_pending', label: 'Payment Pending' },
        { id: 'active', label: 'Active' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">My Bookings</h1>
                <p className="text-text-secondary text-sm">Track your current and past parking sessions.</p>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${filter === tab.id ? 'bg-primary text-white shadow-md' : 'bg-white text-text-secondary border border-slate-200 hover:bg-slate-50'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Bookings List */}
                <div className="lg:col-span-3 space-y-4">
                    {bookings.length > 0 ? (
                        bookings.map((booking) => (
                            <Card key={booking._id} className="p-0 overflow-hidden border-slate-100 hover:border-primary/20 transition-all">
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex gap-4">
                                            <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center text-primary shrink-0 overflow-hidden relative">
                                                {booking.parkingSpaceId?.image ? (
                                                    <img
                                                        src={`http://localhost:3045/uploads/${booking.parkingSpaceId.image}`}
                                                        alt={booking.parkingSpaceId.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <MapPin size={32} />
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h3 className="font-bold text-lg text-text-primary">{booking.parkingSpaceId?.title || booking.parkingSpaceId?.name}</h3>
                                                    {(() => {
                                                        const status = getComputedStatus(booking);
                                                        // Badge Color Logic
                                                        let variant = 'default';
                                                        if (status === 'active') variant = 'success';
                                                        if (status === 'upcoming') variant = 'info'; // You might need to add 'info' variant to Badge or use 'default'
                                                        if (status === 'completed') variant = 'default';
                                                        if (status === 'payment_pending') variant = 'warning';
                                                        if (status === 'cancelled') variant = 'destructive';

                                                        return (
                                                            <Badge variant={variant}>
                                                                {status === 'active' ? 'Active' :
                                                                    status === 'upcoming' ? 'Upcoming' :
                                                                        status === 'completed' ? 'Completed' :
                                                                            status === 'payment_pending' ? 'Payment Pending' :
                                                                                status === 'pending_approval' ? 'Approval Pending' :
                                                                                    status}
                                                            </Badge>
                                                        );
                                                    })()}
                                                </div>
                                                <p className="text-sm text-text-secondary mt-1 flex items-center gap-1">
                                                    <MapPin size={14} />
                                                    {booking.parkingSpaceId?.address?.street}, {booking.parkingSpaceId?.address?.area}, {booking.parkingSpaceId?.address?.city}
                                                </p>
                                                <div className="flex gap-4 mt-3">
                                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                                                        <Calendar size={12} className="text-primary" />
                                                        <span className="font-medium text-text-primary">
                                                            {new Date(booking.startDateTime).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                                                        <Clock size={12} className="text-primary" />
                                                        <span className="font-medium text-text-primary">
                                                            {new Date(booking.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(booking.endDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col md:items-end justify-center">
                                            <p className="text-2xl font-bold text-primary">₹{Math.ceil(booking.amount)}</p>
                                            <p className="text-xs text-text-secondary font-medium uppercase tracking-wider">Total amount</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-50">
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Vehicle</span>
                                            <p className="font-semibold text-text-primary truncate">{booking.vehicleId?.vehicleNumber}</p>
                                            <p className="text-xs text-text-secondary capitalize">{booking.vehicleId?.vehicleType}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Check In</span>
                                            <p className="font-semibold text-text-primary">{new Date(booking.startDateTime).toLocaleDateString()}</p>
                                            <p className="text-xs text-text-secondary">{new Date(booking.startDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Check Out</span>
                                            <p className="font-semibold text-text-primary">{new Date(booking.endDateTime).toLocaleDateString()}</p>
                                            <p className="text-xs text-text-secondary">{new Date(booking.endDateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-text-secondary uppercase font-bold tracking-tight mb-1 block">Duration</span>
                                            <p className="font-semibold text-text-primary">
                                                {(() => {
                                                    const start = new Date(booking.startDateTime);
                                                    const end = new Date(booking.endDateTime);
                                                    const diffHrs = (end - start) / (1000 * 60 * 60);
                                                    return `${diffHrs.toFixed(1)} Hours`;
                                                })()}
                                            </p>
                                        </div>
                                    </div>
                                </div >

                                <div className="bg-slate-50 p-4 px-6 flex justify-between items-center flex-wrap gap-4">
                                    <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                                        {booking.paymentStatus === 'paid' || booking.paymentStatus === 'Successful' ? (
                                            <div className="flex items-center gap-4">
                                                <span className="flex items-center gap-1 text-success"><IndianRupee size={12} /> Payment Confirmed</span>
                                                {/* Show Timer for Paid Bookings */}
                                                <CountdownTimer start={booking.startDateTime} end={booking.endDateTime} />
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                {!booking.approveStatus ? (
                                                    <span className="flex items-center gap-1 text-warning font-medium"><Clock size={12} /> Waiting for Approval</span>
                                                ) : (
                                                    <>
                                                        <span className="flex items-center gap-1 text-accent"><AlertCircle size={12} /> Payment Pending</span>
                                                        <button
                                                            onClick={() => handlePayment(booking)}
                                                            className="bg-primary text-white text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 hover:bg-primary/90 transition-colors shadow-sm"
                                                        >
                                                            <CreditCard size={12} /> Pay Now
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {(booking.paymentStatus === 'paid' || booking.paymentStatus === 'Successful') && (
                                        <Link href={`/customer/bookings/${booking._id}`} className="text-primary text-sm font-bold flex items-center gap-1 hover:underline">
                                            View Receipt <ExternalLink size={14} />
                                        </Link>
                                    )}
                                </div>
                            </Card >
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                <ClipboardList size={32} />
                            </div>
                            <p className="text-text-secondary">No {filter !== 'all' ? filter : ''} bookings found</p>
                        </div>
                    )
                    }
                </div >

                {/* Info Sidebar */}
                < div className="space-y-6" >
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
                </div >
            </div >
        </div >
    );
}

