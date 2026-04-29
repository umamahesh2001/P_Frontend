'use client';

import { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    Car,
    Bike,
    Plus,
    Trash2,
    Eye,
    Edit2,
    CheckCircle2,
    Clock,
    Image as ImageIcon,
    X,
    FileText
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function VehiclesPage() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        vehicleNumber: '',
        vehicleType: 'car',
        documents: null
    });

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            const response = await api.get('/vehicles');
            setVehicles(response.data);
        } catch (error) {
            console.error('Failed to fetch vehicles:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setFormData({
            vehicleNumber: vehicle.vehicleNumber,
            vehicleType: vehicle.vehicleType,
            documents: null // Reset document input as we might not want to change it
        });
        setShowAddModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const data = new FormData();
        data.append('vehicleNumber', formData.vehicleNumber);
        data.append('vehicleType', formData.vehicleType);
        if (formData.documents) {
            data.append('documents', formData.documents);
        }

        try {
            if (editingVehicle) {
                await api.put(`/vehicles/update/${editingVehicle._id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Vehicle updated successfully!');
            } else {
                await api.post('/vehicles/register', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                toast.success('Vehicle added successfully!');
            }

            closeModal();
            fetchVehicles();
        } catch (error) {
            toast.error(error.response?.data?.error || `Failed to ${editingVehicle ? 'update' : 'add'} vehicle`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const closeModal = () => {
        setShowAddModal(false);
        setEditingVehicle(null);
        setFormData({ vehicleNumber: '', vehicleType: 'car', documents: null });
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this vehicle?')) return;

        try {
            await api.delete(`/vehicles/${id}`);
            toast.success('Vehicle deleted');
            fetchVehicles();
        } catch (error) {
            toast.error('Failed to delete vehicle');
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">My Vehicles</h1>
                    <p className="text-text-secondary text-sm">Register and manage your vehicles for easy booking.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                    <Plus size={18} />
                    <span>Add Vehicle</span>
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : vehicles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {vehicles.map((vehicle) => (
                        <Card key={vehicle._id} className="group relative overflow-hidden border-slate-100 hover:border-primary/30 transition-all flex flex-col">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${vehicle.vehicleType === 'car' ? 'bg-primary/10 text-primary' : 'bg-secondary/10 text-secondary'}`}>
                                        {vehicle.vehicleType === 'car' ? <Car size={24} /> : <Bike size={24} />}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-text-primary">{vehicle.vehicleNumber}</h3>
                                        <p className="text-xs text-text-secondary uppercase font-medium">{vehicle.vehicleType}</p>
                                    </div>
                                </div>
                                <Badge variant={vehicle.isVerified ? 'success' : 'warning'}>
                                    {vehicle.isVerified ? 'Verified' : 'Pending'}
                                </Badge>
                            </div>

                            <div className="flex-grow mt-4">
                                {/* Additional info can go here */}
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-4">
                                <div className="flex items-center gap-2 text-xs text-text-secondary font-medium">
                                    {vehicle.isVerified ? (
                                        <>
                                            <CheckCircle2 size={14} className="text-success" />
                                            <span>Ready to book</span>
                                        </>
                                    ) : (
                                        <>
                                            <Clock size={14} className="text-accent" />
                                            <span>Pending approval</span>
                                        </>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {vehicle.documentsUrl && (
                                        <button
                                            onClick={() => setSelectedDocument(vehicle.documentsUrl)}
                                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors tooltip-trigger"
                                            title="View Document"
                                        >
                                            <Eye size={16} />
                                        </button>
                                    )}
                                    {!vehicle.isVerified &&
                                        <button
                                            onClick={() => handleEdit(vehicle)}
                                            className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors tooltip-trigger"
                                            title="Edit Vehicle"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                    }

                                    <button
                                        onClick={() => handleDelete(vehicle._id)}
                                        className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors"
                                        title="Delete Vehicle"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <Car size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary">No vehicles found</h3>
                    <p className="text-text-secondary mt-2 mb-8">Add your first vehicle to start booking parking spaces.</p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        <Plus size={18} />
                        <span>Add Vehicle</span>
                    </button>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="bg-primary p-6 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold">{editingVehicle ? 'Edit Vehicle' : 'Register Vehicle'}</h2>
                                <p className="text-white/80 text-xs mt-1">Provide details for owner verification</p>
                            </div>
                            <button onClick={closeModal} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Vehicle Number</label>
                                <input
                                    type="text"
                                    placeholder="KA 01 AB 1234"
                                    className="input h-12 uppercase w-full"
                                    required
                                    value={formData.vehicleNumber}
                                    onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Vehicle Type</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        className={`flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-all ${formData.vehicleType === 'car' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 hover:bg-slate-50'}`}
                                        onClick={() => setFormData({ ...formData, vehicleType: 'car' })}
                                    >
                                        <Car size={18} />
                                        <span className="text-sm font-medium">Car</span>
                                    </div>
                                    <div
                                        className={`flex items-center justify-center gap-2 p-3 border rounded-xl cursor-pointer transition-all ${formData.vehicleType === 'bike' ? 'border-primary bg-primary/5 text-primary' : 'border-slate-200 hover:bg-slate-50'}`}
                                        onClick={() => setFormData({ ...formData, vehicleType: 'bike' })}
                                    >
                                        <Bike size={18} />
                                        <span className="text-sm font-medium">Bike</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-text-primary block">Documents (RC / Insurance)</label>
                                <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer group">
                                    <input
                                        type="file"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        accept="image/*,.pdf"
                                        onChange={(e) => setFormData({ ...formData, documents: e.target.files[0] })}
                                    />
                                    <ImageIcon className="mx-auto mb-2 text-slate-400 group-hover:text-primary transition-colors" size={32} />
                                    <p className="text-xs text-text-secondary">
                                        {formData.documents ? formData.documents.name : (editingVehicle ? 'Upload new to replace' : 'Click to upload document image')}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full btn-primary h-12 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        {editingVehicle ? <Edit2 size={18} /> : <Plus size={18} />}
                                        <span>{editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}</span>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Document Preview Modal */}
            {selectedDocument && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedDocument(null)} />
                    <div className="relative bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
                        <div className="bg-primary p-4 text-white flex justify-between items-center shrink-0">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <FileText size={20} />
                                Document Preview
                            </h2>
                            <button onClick={() => setSelectedDocument(null)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-0 overflow-auto flex-grow bg-slate-100 flex items-center justify-center">
                            <img
                                src={selectedDocument}
                                alt="Vehicle Document"
                                className="max-w-full max-h-[80vh] object-contain"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://placehold.co/600x400?text=Document+Load+Error';
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

