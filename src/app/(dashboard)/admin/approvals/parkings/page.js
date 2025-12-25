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
            setParkings(response.data.filter(p => p.adminStatus === 'pending'));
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
            toast.error('Failed to approve parking space');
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
                                        <h3 className="font-bold text-text-primary truncate">{space.name}</h3>
                                        <p className="text-xs text-text-secondary truncate flex items-center gap-1">
                                            <MapPin size={10} /> {space.address || 'Location provided'}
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
                                        <Badge variant="warning">Pending Review</Badge>
                                        <h2 className="text-2xl font-bold text-text-primary mt-2">{selectedParking.name}</h2>
                                        <p className="text-text-secondary flex items-center gap-1">
                                            <MapPin size={16} /> {selectedParking.address || 'Address not listed'}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 rounded-xl">
                                            <span className="text-xs font-bold text-text-secondary uppercase">Owner</span>
                                            <p className="font-semibold flex items-center gap-2 mt-1">
                                                <User size={14} /> {selectedParking.ownerId?.username || 'Owner ID'}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-xl">
                                            <span className="text-xs font-bold text-text-secondary uppercase">Slots</span>
                                            <p className="font-semibold">Cars: {selectedParking.slots.car.total} | Bikes: {selectedParking.slots.bike.total}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h4 className="font-bold text-text-primary flex items-center gap-2">
                                            <Info size={16} /> Verification Evidence
                                        </h4>
                                        <div className="aspect-video bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center relative group">
                                            {selectedParking.image ? (
                                                <img src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${selectedParking.image}`} alt="Space Doc" className="w-full h-full object-cover" />
                                            ) : (
                                                <Building2 size={48} className="text-slate-300" />
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button className="p-3 bg-white rounded-full text-primary shadow-lg">
                                                    <Eye size={24} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button
                                            onClick={() => handleApprove(selectedParking._id)}
                                            className="flex-1 btn-primary h-12 flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle2 size={18} />
                                            <span>Approve Space</span>
                                        </button>
                                        <button
                                            onClick={() => handleReject(selectedParking._id)}
                                            className="flex-1 bg-white border border-error text-error hover:bg-error/5 h-12 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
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
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
