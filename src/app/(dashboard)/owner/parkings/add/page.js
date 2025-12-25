'use client';

import { useState } from 'react';
import { Card } from '@/components/ui';
import api from '@/services/api';
import {
    Building2,
    MapPin,
    Car,
    Bike,
    Zap,
    Image as ImageIcon,
    ArrowLeft,
    Info
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AddParkingPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        price: '',
        carSlots: 10,
        bikeSlots: 5,
        evCharging: false,
        image: null,
        location: {
            lat: 12.9716, // Default to Bangalore
            lng: 77.5946
        }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const data = new FormData();
        data.append('name', formData.name);
        data.append('address', formData.address);
        data.append('price', formData.price);

        // Constructing slots object for backend
        const slots = {
            car: { total: parseInt(formData.carSlots) },
            bike: { total: parseInt(formData.bikeSlots) }
        };
        data.append('slots', JSON.stringify(slots));

        // Coordinates [lng, lat] as per GeoJSON
        const location = {
            type: 'Point',
            coordinates: [formData.location.lng, formData.location.lat]
        };
        data.append('location', JSON.stringify(location));

        if (formData.image) {
            data.append('image', formData.image);
        }

        try {
            await api.post('/parking-spaces/register', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Parking space registered! Waiting for admin approval.');
            router.push('/owner/parkings');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Registration failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/owner/parkings" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-primary">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">List Your Space</h1>
                    <p className="text-text-secondary text-sm">Register a new parking area for customers.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Basic Info */}
                    <Card title="Basic Information" className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-text-primary block">Parking Name</label>
                            <input
                                type="text"
                                placeholder="Central Mall Parking / Private Hub"
                                className="input h-12"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-text-primary block">Full Address</label>
                            <textarea
                                placeholder="Street name, landmark, city..."
                                className="input min-h-[100px] py-3"
                                required
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-text-primary block">Base Price (Per Hour)</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                <input
                                    type="number"
                                    placeholder="50"
                                    className="input pl-10 h-12"
                                    required
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Slots & Facilities */}
                    <Card title="Capacity & Features" className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary flex items-center gap-2">
                                    <Car size={16} /> Car Slots
                                </label>
                                <input
                                    type="number"
                                    className="input h-12"
                                    value={formData.carSlots}
                                    onChange={(e) => setFormData({ ...formData, carSlots: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary flex items-center gap-2">
                                    <Bike size={16} /> Bike Slots
                                </label>
                                <input
                                    type="number"
                                    className="input h-12"
                                    value={formData.bikeSlots}
                                    onChange={(e) => setFormData({ ...formData, bikeSlots: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="pt-4 space-y-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white rounded-lg text-secondary shadow-sm">
                                        <Zap size={20} />
                                    </div>
                                    <div>
                                        <span className="font-bold text-sm block">EV Charging</span>
                                        <span className="text-[10px] text-text-secondary uppercase">Premium Feature</span>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={formData.evCharging}
                                        onChange={(e) => setFormData({ ...formData, evCharging: e.target.checked })}
                                    />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                </label>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-text-primary block">Property Image</label>
                            <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer group">
                                <input
                                    type="file"
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                                />
                                <ImageIcon className="mx-auto mb-2 text-slate-300 group-hover:text-primary transition-colors" size={48} />
                                <p className="text-sm text-text-secondary">
                                    {formData.image ? formData.image.name : 'Upload property photo'}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-2">JPG, PNG up to 5MB</p>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex gap-3">
                    <Info className="text-primary shrink-0" size={20} />
                    <p className="text-xs text-secondary-dark drop-shadow-sm font-medium">
                        By submitting this form, you certify that you own or have the right to lease this parking space. All registrations are subject to manual verification by our admin team.
                    </p>
                </div>

                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-8 font-bold text-text-secondary hover:text-text-primary transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn-primary h-14 px-12 text-lg shadow-lg"
                    >
                        {isSubmitting ? (
                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        ) : (
                            'Submit Listing'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
