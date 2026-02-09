'use client';

import { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    Building2,
    MapPin,
    CheckCircle2,
    XCircle,
    Eye,
    Clock,
    User,
    Info
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ParkingApprovalsPage() {
    const [parkings, setParkings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedParking, setSelectedParking] = useState(null);

    useEffect(() => {
        fetchPendingParkings();
    }, []);

    const fetchPendingParkings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/parking-spaces');
            // Filter for pending in the frontend if the API doesn't support filtering
            setParkings(response.data.filter(p => p.approveStatus === false));
        } catch (error) {
            console.error('Failed to fetch parkings:', error);
            toast.error('Failed to load pending parkings');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        try {
            await api.put(`/parking-spaces/approve/${id}`, { status: 'approved' });
            toast.success('Parking space approved successfully');
            setParkings(parkings.filter(p => p._id !== id));
            setSelectedParking(null);
        } catch (error) {
            console.error('Failed to approve parking space:', error);

        }
    };

    const handleReject = async (id) => {
        if (!confirm('Are you sure you want to reject this parking space?')) return;
        try {
            await api.put(`/parking-spaces/approve/${id}`, { status: 'rejected' });
            toast.success('Parking space rejected');
            setParkings(parkings.filter(p => p._id !== id));
            setSelectedParking(null);
        } catch (error) {
            toast.error('Failed to reject parking space');
        }
    };

    // Helper to format address
    const formatAddress = (addr) => {
        if (!addr) return 'Address not available';
        if (typeof addr === 'string') return addr;
        return `${addr.street || ''}, ${addr.area || ''}, ${addr.city || ''}`.replace(/^, |, $/g, ''); // Clean up commas and spaces
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">Parking Approvals</h1>
                <p className="text-text-secondary text-sm">Review and validate new parking area registrations.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* List of Pending Parkings */}
                <div className="lg:col-span-1 space-y-4">
                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    ) : parkings.length > 0 ? (
                        parkings.map((space) => (
                            <div
                                key={space._id}
                                onClick={() => setSelectedParking(space)}
                                className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedParking?._id === space._id ? 'border-primary bg-primary/5 shadow-md' : 'border-white bg-white hover:border-slate-200'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-primary shrink-0">
                                        <Building2 size={24} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-text-primary truncate">{space.title || space.name || 'Unnamed Space'}</h3>
                                        <p className="text-xs text-text-secondary truncate flex items-center gap-1">
                                            <MapPin size={10} /> {formatAddress(space.address)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-200">
                            <CheckCircle2 size={32} className="mx-auto text-success mb-2" />
                            <p className="text-text-secondary text-sm">All caught up!</p>
                        </div>
                    )}
                </div>

                {/* Selected Parking Detail */}
                <div className="lg:col-span-2">
                    {selectedParking ? (
                        <Card className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="flex flex-col md:flex-row justify-between gap-6">
                                <div className="flex-1 space-y-6">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <Badge variant="warning">Pending Review</Badge>
                                            <span className="text-xs text-text-secondary font-mono">{selectedParking._id}</span>
                                        </div>
                                        <h2 className="text-2xl font-bold text-text-primary">{selectedParking.title || selectedParking.name}</h2>
                                        <p className="text-text-secondary flex items-center gap-1 mt-1">
                                            <MapPin size={16} /> {formatAddress(selectedParking.address)}
                                            {selectedParking.address?.state && <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600 ml-2">{selectedParking.address.state}</span>}
                                        </p>
                                        {selectedParking.description && (
                                            <p className="text-sm text-text-secondary mt-2 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                                                "{selectedParking.description}"
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Owner Details */}
                                        <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                                            <span className="text-xs font-bold text-text-secondary uppercase flex items-center gap-1">
                                                <User size={12} /> Owner Details
                                            </span>
                                            <div className="space-y-1">
                                                <p className="font-semibold text-text-primary text-sm">{selectedParking.ownerId?.name || 'Unknown Name'}</p>
                                                <p className="text-xs text-text-secondary">{selectedParking.ownerId?.email}</p>
                                                <p className="text-xs text-text-secondary">{selectedParking.ownerId?.phone}</p>
                                            </div>
                                        </div>

                                        {/* Property Details */}
                                        <div className="p-4 bg-slate-50 rounded-xl space-y-2">
                                            <span className="text-xs font-bold text-text-secondary uppercase flex items-center gap-1">
                                                <Building2 size={12} /> Property Info
                                            </span>
                                            <div className="space-y-1">
                                                <div className="flex justify-between">
                                                    <span className="text-xs text-text-secondary">Type:</span>
                                                    <span className="text-xs font-medium capitalize">{selectedParking.propertyType?.replace('_', ' ') || 'N/A'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-xs text-text-secondary">Amenities:</span>
                                                    <span className="text-xs font-medium capitalize">{selectedParking.amenities || 'None'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Space Types & Pricing */}
                                    <div>
                                        <h4 className="font-bold text-text-primary flex items-center gap-2 mb-3 text-sm uppercase">
                                            <Clock size={16} /> Pricing & Capacity
                                        </h4>
                                        <div className="grid grid-cols-2 gap-3">
                                            {selectedParking.spaceTypes?.map((type) => (
                                                <div key={type._id} className="border border-slate-200 rounded-lg p-3 flex flex-col items-center text-center bg-white">
                                                    <span className="font-bold text-primary">{type.types}</span>
                                                    <div className="flex items-center gap-2 mt-1 text-sm">
                                                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium">Cap: {type.capacity}</span>
                                                        <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">₹{type.amount}/hr</span>
                                                    </div>
                                                </div>
                                            ))}
                                            {(!selectedParking.spaceTypes || selectedParking.spaceTypes.length === 0) && (
                                                <p className="text-sm text-text-secondary col-span-2">No space details available.</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h4 className="font-bold text-text-primary flex items-center gap-2 text-sm uppercase">
                                            <Info size={16} /> Verification Evidence
                                        </h4>
                                        <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center relative group border border-slate-200">
                                            {selectedParking.image ? (
                                                <img
                                                    src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${selectedParking.image}`}
                                                    alt="Space Doc"
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                        e.target.parentElement.classList.add('bg-slate-100');
                                                    }}
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2 text-slate-400">
                                                    <Building2 size={48} />
                                                    <span className="text-xs">No image provided</span>
                                                </div>
                                            )}
                                            {selectedParking.image && (
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                                    <span className="px-3 py-1 bg-white/90 rounded-full text-xs font-bold shadow-sm">View Image</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4 border-t border-slate-100">
                                        <button
                                            onClick={() => handleApprove(selectedParking._id)}
                                            className="flex-1 btn-primary h-12 flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
                                        >
                                            <CheckCircle2 size={18} />
                                            <span>Approve Space</span>
                                        </button>
                                        <button
                                            onClick={() => handleReject(selectedParking._id)}
                                            className="flex-1 bg-white border border-error text-error hover:bg-error/5 h-12 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                                        >
                                            <XCircle size={18} />
                                            <span>Reject Space</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-200 p-20 text-center">
                            <div className="p-6 bg-slate-50 rounded-full mb-4">
                                <Building2 size={48} className="text-slate-200" />
                            </div>
                            <h3 className="text-lg font-bold text-text-primary">Select a Parking Arena</h3>
                            <p className="text-text-secondary text-sm">Pick a request from the left to view details and take action.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
