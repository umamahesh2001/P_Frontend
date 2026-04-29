'use client';

import { useState, useEffect, use } from 'react';
import { Card, Badge, Button } from '@/components/ui';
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
    AlertCircle,
    ArrowLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ParkingDetailPage({ params }) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;
    const router = useRouter();

    const [parking, setParking] = useState(null);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    // Booking Form State
    const [bookingData, setBookingData] = useState({
        vehicleId: '',
        spaceTypeId: '', // selected space type ID
        startDateTime: '',
        duration: 1
    });

    const [selectedType, setSelectedType] = useState(null); // Helper to show price etc
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availability, setAvailability] = useState(null); // null, true, or false

    // Helper to find matching slot type for a vehicle
    const getMatchingSlotType = (vehicle, spaceTypes) => {
        if (!vehicle || !spaceTypes || spaceTypes.length === 0) return null;

        const validTypes = spaceTypes.filter(t => typeof t?.types === 'string' && t.types.length > 0);
        if (validTypes.length === 0) return null;

        const vType = vehicle.vehicleType?.toLowerCase() || '';

        if (vType.includes('bike') || vType.includes('two')) {
            const m = validTypes.find(t => t.types.toLowerCase().includes('two') || t.types.toLowerCase().includes('bike'));
            if (m) return m;
        }
        if (vType.includes('car') || vType.includes('four')) {
            const m = validTypes.find(t => t.types.toLowerCase().includes('car') || t.types.toLowerCase().includes('four'));
            if (m) return m;
        }

        return validTypes.find(t => vType && t.types.toLowerCase().includes(vType)) || validTypes[0];
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            // WORKAROUND: No public GET by ID. Backend filters approveStatus+activeStatus
            // and treats `radius` as kilometers (radius * 1000). 50_000 km > Earth's
            // circumference, so any approved+active space with valid coordinates is included.
            const parkingRes = await api.get('/parking-spaces/radius?lat=12.9716&log=77.5946&radius=50000');
            const foundSpace = parkingRes.data.find(p => p._id === id);

            if (foundSpace) {
                setParking(foundSpace);
            }

            const vehiclesRes = await api.get('/vehicles');
            setVehicles(vehiclesRes.data);

            // Vehicle is intentionally not auto-selected — the user picks one from the dropdown.
            setBookingData(prev => ({
                ...prev,
                vehicleId: '',
                spaceTypeId: ''
            }));
            setSelectedType(null);

        } catch (error) {
            console.error('Failed to fetch details:', error);
            toast.error('Could not load parking details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Initialize with default times
        const now = new Date();
        const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

        const formatForInput = (date) => {
            const pad = (n) => n.toString().padStart(2, '0');
            const yyyy = date.getFullYear();
            const MM = pad(date.getMonth() + 1);
            const dd = pad(date.getDate());
            const hh = pad(date.getHours());
            const mm = pad(date.getMinutes());
            return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
        };

        setBookingData(prev => ({
            ...prev,
            startDateTime: formatForInput(now),
            endDateTime: formatForInput(oneHourLater)
        }));

        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const checkAvailability = async () => {
        if (!bookingData.startDateTime) {
            toast.error('Please select start time');
            return;
        }

        const startDate = new Date(bookingData.startDateTime);
        const endDate = new Date(bookingData.endDateTime);

        const now = new Date();
        const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

        if (startDate < tenMinutesAgo) {
            toast.error('Start time cannot be in the past');
            return;
        }

        if (endDate <= startDate) {
            toast.error('End time must be after start time');
            return;
        }

        setIsSubmitting(true);
        try {
            // Logic to format date for backend: YYYY-MM-DD HH:mm
            const formatForBackend = (date) => {
                const pad = (n) => n.toString().padStart(2, '0');
                const yyyy = date.getFullYear();
                const MM = pad(date.getMonth() + 1);
                const dd = pad(date.getDate());
                const hh = pad(date.getHours());
                const mm = pad(date.getMinutes());
                return `${yyyy}-${MM}-${dd} ${hh}:${mm}`;
            };

            const startStr = formatForBackend(startDate);
            const endStr = formatForBackend(endDate);

            // Backend Controller uses: req.query for startDateTime and endDateTime
            const res = await api.get(`/parking-spaces/${id}/space-types/${bookingData.spaceTypeId}?startDateTime=${startStr}&endDateTime=${endStr}`);

            // If we are here, it means 200 OK and capacity > 0 (as per backend logic check)
            setAvailability(true);
            toast.success('Spot available!');
        } catch (error) {
            console.error(error);
            setAvailability(false);
            const msg = error.response?.data?.error || 'Slot not available';
            toast.error(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleVehicleChange = (vehicleId) => {
        setAvailability(null);

        if (!vehicleId) {
            setBookingData(prev => ({ ...prev, vehicleId: '', spaceTypeId: '' }));
            setSelectedType(null);
            return;
        }

        const selectedVehicle = vehicles.find(v => v._id === vehicleId);
        const matchedType = getMatchingSlotType(selectedVehicle, parking?.spaceTypes);

        setBookingData(prev => ({
            ...prev,
            vehicleId: vehicleId,
            spaceTypeId: matchedType ? matchedType._id : ''
        }));
        setSelectedType(matchedType);

        if (!matchedType) {
            toast.error('No suitable parking slot found for this vehicle type');
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!bookingData.vehicleId) {
            toast.error('Please select a vehicle');
            return;
        }
        if (!bookingData.startDateTime || !bookingData.endDateTime) {
            toast.error('Please select start and end time');
            return;
        }

        const start = new Date(bookingData.startDateTime);
        const end = new Date(bookingData.endDateTime);
        const now = new Date();
        const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

        if (start < tenMinutesAgo) {
            toast.error('Start time cannot be in the past');
            return;
        }

        if (end <= start) {
            toast.error('End time must be after start time');
            return;
        }

        // Create a safe start date that satisfies backend "future date" validation
        // If the selected start is "now" (or slightly past due to delay), force it to be at least current server time + few seconds buffer
        const safeStart = start < now ? new Date(now.getTime() + 1000) : start;

        setIsSubmitting(true);
        try {
            const payload = {
                vehicleId: bookingData.vehicleId,
                startDateTime: safeStart.toISOString(),
                endDateTime: end.toISOString(),
                amount: 0 // Backend requires this field to exist, validation workaround
            };

            await api.post(`/parking-spaces/${id}/space-types/${bookingData.spaceTypeId}/bookings`, payload);
            toast.success('Booking requested! Waiting for owner approval.');
            router.push('/customer/bookings');
        } catch (error) {
            console.error(error);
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

    if (!parking) return (
        <div className="text-center py-20">
            <h2 className="text-xl font-bold">Parking space not found</h2>
            <Link href="/customer/parking" className="text-primary hover:underline mt-2 inline-block">Go Back</Link>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            <div className="flex items-center gap-4">
                <Link href="/customer/parking" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-primary">
                    <ArrowLeft size={24} />
                </Link>
                <h1 className="text-xl font-bold text-text-primary">Parking Details</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Info & Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden shadow-lg border border-slate-100">
                        {parking.imageUrl ? (
                            <img src={parking?.imageUrl} alt={parking.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-300">
                                <MapPin size={64} />
                            </div>
                        )}
                        <div className="absolute bottom-6 left-6 text-white bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/20">
                            <h1 className="text-3xl font-bold">{parking.title}</h1>
                            <p className="flex items-center gap-1 opacity-90 text-sm mt-1">
                                <MapPin size={16} /> {parking.address?.area}, {parking.address?.city}
                            </p>
                        </div>
                    </div>

                    <Card title="About this Space">
                        <p className="text-text-secondary leading-relaxed">
                            {parking.description || 'No description provided.'}
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <ShieldCheck className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Property Type</span>
                                <span className="text-sm">{parking.propertyType?.replace('_', ' ')}</span>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-xl text-center">
                                <Zap className="mx-auto text-primary mb-2" size={24} />
                                <span className="text-xs font-semibold block uppercase">Amenities</span>
                                <span className="text-sm">{parking.amenities}</span>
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
                                        onChange={(e) => handleVehicleChange(e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>-- Select a vehicle --</option>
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

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-text-primary block">Start Time</label>
                                    <div className="relative">
                                        <input
                                            type="datetime-local"
                                            className="input pl-10 h-12 w-full"
                                            required
                                            min={new Date().toISOString().slice(0, 16)}
                                            value={bookingData.startDateTime}
                                            onChange={(e) => {
                                                setBookingData({ ...bookingData, startDateTime: e.target.value });
                                                setAvailability(null);
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-text-primary block">End Time</label>
                                    <div className="relative">
                                        <input
                                            type="datetime-local"
                                            className="input pl-10 h-12 w-full"
                                            required
                                            min={bookingData.startDateTime}
                                            value={bookingData.endDateTime}
                                            onChange={(e) => {
                                                setBookingData({ ...bookingData, endDateTime: e.target.value });
                                                setAvailability(null);
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-50 space-y-3">
                                {selectedType && bookingData.startDateTime && bookingData.endDateTime && (
                                    <>
                                        {(() => {
                                            const start = new Date(bookingData.startDateTime);
                                            const end = new Date(bookingData.endDateTime);
                                            const diffMs = end - start;
                                            const diffHrs = Math.max(0, diffMs / (1000 * 60 * 60));

                                            // Only show details if dates are valid
                                            if (diffHrs <= 0) return null;

                                            return (
                                                <>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-text-secondary">Price per hour</span>
                                                        <span className="font-semibold text-text-primary">₹{selectedType.amount}</span>
                                                    </div>
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-text-secondary">Duration</span>
                                                        <span className="font-semibold text-text-primary">{diffHrs.toFixed(1)} hours</span>
                                                    </div>
                                                    <div className="flex justify-between text-lg font-bold pt-2 border-t border-dashed border-slate-100">
                                                        <span className="text-text-primary">Total Total</span>
                                                        <span className="text-primary">₹{Math.ceil(selectedType.amount * diffHrs)}</span>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </>
                                )}
                            </div>

                            {availability !== null && availability !== false ? (
                                <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-start gap-3">
                                    <div className="p-2 bg-green-100 rounded-full text-green-700 shrink-0">
                                        <ShieldCheck size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-green-800 text-sm">Slots Available!</p>
                                        <p className="text-green-700 text-xs mt-1">We found <span className="font-bold text-lg">{availability}</span> available slots for your selected time range.</p>
                                    </div>
                                </div>
                            ) : availability === false ? (
                                <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                                    <div className="p-2 bg-red-100 rounded-full text-red-700 shrink-0">
                                        <AlertCircle size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-red-800 text-sm">No Slots Available</p>
                                        <p className="text-red-700 text-xs mt-1">Please try selecting a different time range.</p>
                                    </div>
                                </div>
                            ) : null}


                            {!availability ? (
                                <>
                                    {vehicles.length > 0 && !bookingData.vehicleId && (
                                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs flex gap-2">
                                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                            <p>Please select a vehicle to continue.</p>
                                        </div>
                                    )}
                                    {bookingData.vehicleId && !selectedType && (
                                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs flex gap-2">
                                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                            <p>This parking space has no slot type that matches your vehicle. Please choose a different parking or vehicle.</p>
                                        </div>
                                    )}
                                    {!bookingData.endDateTime && (
                                        <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-amber-700 text-xs flex gap-2">
                                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                            <p>Please select an end time to check availability.</p>
                                        </div>
                                    )}
                                    <button
                                        type="button"
                                        onClick={checkAvailability}
                                        disabled={isSubmitting || !bookingData.startDateTime || !bookingData.endDateTime || !selectedType}
                                        className="w-full btn-secondary h-14 flex items-center justify-center gap-2 text-lg shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isSubmitting ? (
                                            <div className="w-6 h-6 border-2 border-slate-400 border-t-slate-600 rounded-full animate-spin"></div>
                                        ) : (
                                            <>
                                                <Clock size={20} />
                                                <span>Check Availability</span>
                                            </>
                                        )}
                                    </button>
                                </>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !bookingData.vehicleId || !selectedType}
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
                            )}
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
