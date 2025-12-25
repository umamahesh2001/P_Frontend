'use client';

import { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    Building2,
    MapPin,
    Car,
    Bike,
    Plus,
    Edit2,
    Trash2,
    Eye,
    AlertCircle,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function OwnerParkingsPage() {
    const [parkings, setParkings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchParkings();
    }, []);

    const fetchParkings = async () => {
        try {
            const response = await api.get('/parking-spaces/my');
            setParkings(response.data);
        } catch (error) {
            console.error('Failed to fetch parkings:', error);
            toast.error('Failed to load your parking spaces');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this parking space? This action cannot be undone.')) return;

        try {
            await api.delete(`/parking-spaces/${id}`);
            toast.success('Parking space deleted');
            fetchParkings();
        } catch (error) {
            toast.error('Failed to delete parking space');
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">My Parking Spaces</h1>
                    <p className="text-text-secondary text-sm">Manage your listed parking areas and their availability.</p>
                </div>
                <Link href="/owner/parkings/add" className="btn-primary flex items-center gap-2">
                    <Plus size={18} />
                    <span>Add New Space</span>
                </Link>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : parkings.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {parkings.map((space) => (
                        <Card key={space._id} className="p-0 overflow-hidden group">
                            <div className="flex flex-col sm:flex-row h-full">
                                <div className="w-full sm:w-48 h-40 sm:h-auto bg-slate-100 relative">
                                    {space.image ? (
                                        <img src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${space.image}`} alt={space.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <Building2 size={48} />
                                        </div>
                                    )}
                                    <div className="absolute top-2 left-2">
                                        <Badge variant={space.adminStatus === 'approved' ? 'success' : space.adminStatus === 'pending' ? 'warning' : 'error'}>
                                            {space.adminStatus}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex-1 p-5 flex flex-col justify-between">
                                    <div>
                                        <h3 className="font-bold text-lg text-text-primary mb-1">{space.name}</h3>
                                        <p className="text-xs text-text-secondary flex items-center gap-1 mb-4">
                                            <MapPin size={12} /> {space.address || 'Central Bangalore'}
                                        </p>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                                                    <Car size={14} /> CARS
                                                </div>
                                                <p className="text-sm font-bold">{space.slots.car.available} / {space.slots.car.total}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                                                    <Bike size={14} /> BIKES
                                                </div>
                                                <p className="text-sm font-bold">{space.slots.bike.available} / {space.slots.bike.total}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4">
                                        <div className="flex items-center gap-3">
                                            <Link href={`/owner/parkings/edit/${space._id}`} className="text-slate-400 hover:text-primary transition-colors">
                                                <Edit2 size={18} />
                                            </Link>
                                            <button onClick={() => handleDelete(space._id)} className="text-slate-400 hover:text-error transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                        <Link href={`/owner/parkings/${space._id}`} className="btn-outline py-1.5 px-3 text-xs flex items-center gap-2">
                                            <Eye size={14} />
                                            <span>Details</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <Building2 size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary">No parking spaces found</h3>
                    <p className="text-text-secondary mt-2 mb-8">Ready to start earning? Add your first parking area today.</p>
                    <Link href="/owner/parkings/add" className="btn-primary inline-flex items-center gap-2">
                        <Plus size={18} />
                        <span>Add New Space</span>
                    </Link>
                </div>
            )}

            {parkings.some(p => p.adminStatus === 'pending') && (
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
                    <AlertCircle className="text-amber-500 shrink-0" size={20} />
                    <p className="text-sm text-amber-800">
                        Some of your parking spaces are <strong>Pending Approval</strong>. Administrators must review and approve them before they become visible to customers.
                    </p>
                </div>
            )}
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
