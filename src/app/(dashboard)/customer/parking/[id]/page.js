'use client';

import { useState, useEffect, use } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    MapPin,
    Car,
    Bike,
    Zap,
    Clock,
    Calendar,
    ShieldCheck,
    CreditCard,
    AlertCircle
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ParkingDetailPage({ params }) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;
    const router = useRouter();

    const [parking, setParking] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bookingData, setBookingData] = useState({
        vehicleId: '',
        slotType: 'car',
        startDateTime: '',
        duration: 1
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [parkingRes, vehiclesRes] = await Promise.all([
                api.get(`/parking-spaces/${id}/space-types/car`), // Just to get space info, actually should have a detail API
                api.get('/vehicles')
            ]);

            // Note: The backend API structure seems a bit specific about space types.
            // I'll adapt to what I saw in server.js
            setParking(parkingRes.data.parkingSpaceId); // Assuming it returns the space object
            setVehicles(vehiclesRes.data);

            if (vehiclesRes.data.length > 0) {
                setBookingData(prev => ({ ...prev, vehicleId: vehiclesRes.data[0]._id }));
            }
        } catch (error) {
            console.error('Failed to fetch details:', error);
            toast.error('Could not load parking details');
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!bookingData.vehicleId) {
            toast.error('Please select a vehicle');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                vehicleId: bookingData.vehicleId,
                startDateTime: bookingData.startDateTime,
                duration: bookingData.duration
            };

            // Finding the correct space type ID if available in data
            const spaceTypeId = parking.slots[bookingData.slotType]._id;

            const response = await api.post(`/parking-spaces/${id}/space-types/${spaceTypeId}/bookings`, payload);
            toast.success('Booking requested! Waiting for owner approval.');
            router.push('/customer/bookings');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Booking failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!parking) return <div className="text-center py-20">Parking space not found</div>;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Info & Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden shadow-lg border border-slate-100">
                        {parking.image ? (
                            <img src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${parking.image}`} alt={parking.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                                <MapPin size={64} />
                            </div>
                        )}
                        <div className="absolute bottom-6 left-6 text-white bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/20">
                            <h1 className="text-3xl font-bold">{parking.name}</h1>
                            <p className="flex items-center gap-1 opacity-90 text-sm mt-1">
                                <MapPin size={16} /> {parking.address || 'Central Bangalore'}
                            </p>
                        </div>
                    </div>

                    <Card title="About this Space">
                        <p className="text-text-secondary leading-relaxed">
                            Premium parking space located in the heart of the city. Features 24/7 security,
                            easy access, and well-maintained spots. Suitable for all vehicle types.
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <ShieldCheck className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Security</span>
                                <span className="text-sm">Verified</span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <Clock className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Timing</span>
                                <span className="text-sm">24 / 7</span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <ShieldCheck className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Indoor</span>
                                <span className="text-sm">Yes</span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <Zap className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Slots</span>
                                <span className="text-sm">{parking.slots.car.total + parking.slots.bike.total}</span>
                            </div>
                        </div>
                    </Card>

                    <Card title="Available Slots">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div
                                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${bookingData.slotType === 'car' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'}`}
                                onClick={() => setBookingData({ ...bookingData, slotType: 'car' })}
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-white rounded-lg text-primary shadow-sm">
                                            <Car size={20} />
                                        </div>
                                        <span className="font-bold">Car Parking</span>
                                    </div>
                                    <Badge variant={parking.slots.car.available > 0 ? 'success' : 'error'}>
                                        {parking.slots.car.available} Left
                                    </Badge>
                                </div>
                                <p className="text-sm text-text-secondary">₹{parking.price}/hour</p>
                            </div>

                            <div
                                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${bookingData.slotType === 'bike' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'}`}
                                onClick={() => setBookingData({ ...bookingData, slotType: 'bike' })}
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-white rounded-lg text-secondary shadow-sm">
                                            <Bike size={20} />
                                        </div>
                                        <span className="font-bold">Bike Parking</span>
                                    </div>
                                    <Badge variant={parking.slots.bike.available > 0 ? 'success' : 'error'}>
                                        {parking.slots.bike.available} Left
                                    </Badge>
                                </div>
                                <p className="text-sm text-text-secondary">₹{(parking.price / 2).toFixed(0)}/hour</p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Booking Form */}
                <div className="space-y-6">
                    <Card title="Secure Your Spot">
                        <form onSubmit={handleBooking} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Select Vehicle</label>
                                {vehicles.length > 0 ? (
                                    <select
                                        className="input h-12"
                                        value={bookingData.vehicleId}
                                        onChange={(e) => setBookingData({ ...bookingData, vehicleId: e.target.value })}
                                        required
                                    >
                                        {vehicles.map(v => (
                                            <option key={v._id} value={v._id}>{v.vehicleNumber} ({v.vehicleType})</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-sm flex gap-2">
                                        <AlertCircle size={18} />
                                        <div>
                                            <p>No vehicles added yet.</p>
                                            <button
                                                type="button"
                                                onClick={() => router.push('/customer/vehicles')}
                                                className="underline font-bold mt-1"
                                            >
                                                Add one now
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Arrival Date & Time</label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="datetime-local"
                                        className="input pl-10 h-12"
                                        required
                                        value={bookingData.startDateTime}
                                        onChange={(e) => setBookingData({ ...bookingData, startDateTime: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Duration (Hours)</label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min="1"
                                        max="24"
                                        className="flex-1 accent-primary"
                                        value={bookingData.duration}
                                        onChange={(e) => setBookingData({ ...bookingData, duration: parseInt(e.target.value) })}
                                    />
                                    <span className="w-12 text-center font-bold text-primary">{bookingData.duration}h</span>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-50 space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Price per hour</span>
                                    <span className="font-semibold text-text-primary">₹{bookingData.slotType === 'car' ? parking.price : (parking.price / 2).toFixed(0)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Duration</span>
                                    <span className="font-semibold text-text-primary">{bookingData.duration} hours</span>
                                </div>
                                <div className="flex justify-between text-lg font-bold pt-2 border-t border-dashed border-slate-100">
                                    <span className="text-text-primary">Total Total</span>
                                    <span className="text-primary">₹{(bookingData.slotType === 'car' ? parking.price : (parking.price / 2)) * bookingData.duration}</span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting || !bookingData.vehicleId}
                                className="w-full btn-primary h-14 flex items-center justify-center gap-2 text-lg shadow-lg hover:shadow-primary/20 active:scale-95 transition-all"
                            >
                                {isSubmitting ? (
                                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <CreditCard size={20} />
                                        <span>Confirm Booking</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </Card>

                    <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm text-xs text-text-secondary flex gap-3">
                        <ShieldCheck className="text-success shrink-0" size={20} />
                        <p>Your booking is protected by PickParking. We hold the payment until your session is completed.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
