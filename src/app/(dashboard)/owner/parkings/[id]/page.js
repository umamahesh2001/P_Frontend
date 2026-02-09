'use client';

import { useState, useEffect, use } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { Building2, MapPin, Car, Bike, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function OwnerParkingDetailsPage({ params }) {
    const resolvedParams = use(params);
    const id = resolvedParams.id;
    const router = useRouter();

    const [parking, setParking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchParkingDetails();
    }, [id]);

    const fetchParkingDetails = async () => {
        try {
            const response = await api.get('/parking-spaces/my');
            const space = response.data.find(p => p._id === id);

            if (!space) {
                // If not found in "my" list, showing error 
                setParking(null);
            } else {
                setParking(space);
            }
        } catch (error) {
            console.error('Failed to fetch details:', error);
            toast.error('Could not load parking details');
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

    if (!parking) {
        return (
            <div className="text-center py-20">
                <h3 className="text-xl font-bold">Parking Space Not Found</h3>
                <Link href="/owner/parkings" className="text-primary hover:underline mt-2 inline-block">Back to My Parkings</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/owner/parkings" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-text-secondary" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary">{parking.title}</h1>
                        <p className="flex items-center gap-1 text-sm text-text-secondary">
                            <MapPin size={14} /> {parking.address?.area}, {parking.address?.city}
                        </p>
                    </div>
                </div>
                <Link href={`/owner/parkings/edit/${id}`}>
                    <Button variant="primary" className="flex items-center gap-2">
                        <Edit2 size={18} /> Edit Space
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="md:col-span-2 space-y-6">
                    <div className="relative h-64 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
                        {parking.image ? (
                            <img src={parking.image?.startsWith('http') ? parking.image : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${parking.image}`} alt={parking.title} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                <Building2 size={64} />
                            </div>
                        )}
                        <div className="absolute top-4 right-4">
                            <Badge variant={parking.approveStatus ? 'success' : 'warning'}>
                                {parking.approveStatus ? 'Approved' : 'Pending Approval'}
                            </Badge>
                        </div>
                    </div>

                    <Card title="Description">
                        <p className="text-text-secondary leading-relaxed">
                            {parking.description || 'No description provided.'}
                        </p>
                    </Card>

                    <Card title="Configuration">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {parking.spaceTypes?.map((type, idx) => (
                                <div key={idx} className="p-4 border border-slate-100 rounded-xl bg-slate-50">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2 font-bold text-text-primary">
                                            {type.types?.toLowerCase().includes('car') ? <Car size={20} /> : <Bike size={20} />}
                                            {type.types}
                                        </div>
                                        <span className="text-xs font-bold bg-white px-2 py-1 rounded-md border border-slate-200">
                                            ₹{type.amount}/hr
                                        </span>
                                    </div>
                                    <p className="text-sm text-text-secondary">Capacity: {type.capacity} slots</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <Card title="Property Details">
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-text-secondary uppercase font-semibold">Type</label>
                                <p className="font-medium text-text-primary capitalize">{parking.propertyType?.replace('_', ' ')}</p>
                            </div>
                            <div>
                                <label className="text-xs text-text-secondary uppercase font-semibold">Amenities</label>
                                <p className="font-medium text-text-primary capitalize">{parking.amenities}</p>
                            </div>
                            <div>
                                <label className="text-xs text-text-secondary uppercase font-semibold">Full Address</label>
                                <p className="text-sm text-text-primary">
                                    {parking.address?.street}, {parking.address?.area}<br />
                                    {parking.address?.city}, {parking.address?.state}
                                </p>
                            </div>
                        </div>
                    </Card>

                    <Card title="Quick Stats">
                        <p className="text-sm text-text-secondary text-center italic">
                            Booking stats coming soon
                        </p>
                    </Card>
                </div>
            </div>
        </div>
    );
}
