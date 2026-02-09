'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button } from '@/components/ui';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { getFieldErrors } from '@/utils/error-helper';
import { Building2, Upload, Plus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function AddParkingPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        propertyType: '', // independence_house | gated_apartment
        amenities: '', // covered | opendoor
        address: {
            street: '',
            area: '',
            city: '',
            state: '',
            pincode: ''
        },
        spaceTypes: [
            { types: 'four-wheeler', capacity: 1, amount: 0 }
        ]
    });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error
        if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: null }));
    };

    const handleAddressChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            address: { ...prev.address, [name]: value }
        }));
    };

    const handleSpaceTypeChange = (index, field, value) => {
        const newSpaceTypes = [...formData.spaceTypes];
        newSpaceTypes[index] = { ...newSpaceTypes[index], [field]: value };
        setFormData(prev => ({ ...prev, spaceTypes: newSpaceTypes }));
    };

    const addSpaceType = () => {
        setFormData(prev => ({
            ...prev,
            spaceTypes: [...prev.spaceTypes, { types: 'two-wheeler', capacity: 1, amount: 0 }]
        }));
    };

    const removeSpaceType = (index) => {
        if (formData.spaceTypes.length <= 1) return;
        const newSpaceTypes = formData.spaceTypes.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, spaceTypes: newSpaceTypes }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setFieldErrors({});

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('propertyType', formData.propertyType);
            data.append('amenities', formData.amenities);

            // Backend expects fields to be available in req.body.
            // When using multer, text fields are distinct.
            // We'll trust the plan to send flattened or standard structure.
            // Based on previous controller: body = _.pick(req.body, ...).
            // It uses `new ParkingSpace(body)`. Mongoose handles nested objects if passed correctly.
            // Flattened keys like 'address[street]' are standard for express body-parser / multer.

            data.append('address[street]', formData.address.street);
            data.append('address[area]', formData.address.area);
            data.append('address[city]', formData.address.city);
            data.append('address[state]', formData.address.state);
            data.append('address[pincode]', formData.address.pincode);

            // Space Types - array of objects
            formData.spaceTypes.forEach((st, index) => {
                data.append(`spaceTypes[${index}][types]`, st.types);
                data.append(`spaceTypes[${index}][capacity]`, st.capacity);
                data.append(`spaceTypes[${index}][amount]`, st.amount);
            });

            if (image) {
                data.append('image', image);
            }

            // Note: Endpoint is /parking-spaces/register per server.js
            await api.post('/parking-spaces/register', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('Parking space added successfully!');
            router.push('/owner/parkings');
        } catch (error) {
            console.error(error);
            const errors = getFieldErrors(error);
            setFieldErrors(errors);
            toast.error(error.response?.data?.error || 'Failed to add parking space');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/owner/parkings" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft size={20} className="text-text-secondary" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Add Parking Space</h1>
                    <p className="text-sm text-text-secondary">Register a new parking location</p>
                </div>
            </div>

            <Card className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-text-primary border-b pb-2">Basic Details</h3>

                        <div>
                            <label className="label">Title / Name *</label>
                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                className={`input ${fieldErrors.title ? 'border-red-500' : ''}`}
                                placeholder="e.g. Green Valley Parking"
                                required
                            />
                            {fieldErrors.title && <p className="text-red-500 text-xs mt-1">{fieldErrors.title}</p>}
                        </div>

                        <div>
                            <label className="label">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                className="input h-24 resize-none"
                                placeholder="Describe your parking space..."
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Property Type *</label>
                                <select
                                    name="propertyType"
                                    value={formData.propertyType}
                                    onChange={handleInputChange}
                                    className="input"
                                    required
                                >
                                    <option value="">Select Type</option>
                                    <option value="independence_house">Individual House</option>
                                    <option value="gated_apartment">Gated Apartment</option>
                                </select>
                            </div>
                            <div>
                                <label className="label">Amenities *</label>
                                <select
                                    name="amenities"
                                    value={formData.amenities}
                                    onChange={handleInputChange}
                                    className="input"
                                    required
                                >
                                    <option value="">Select Amenities</option>
                                    <option value="covered">Covered</option>
                                    <option value="opendoor">Open Door (Uncovered)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-text-primary border-b pb-2 mt-2">Location</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Street *</label>
                                <input
                                    name="street"
                                    value={formData.address.street}
                                    onChange={handleAddressChange}
                                    className="input"
                                    placeholder="123 Main St"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Area *</label>
                                <input
                                    name="area"
                                    value={formData.address.area}
                                    onChange={handleAddressChange}
                                    className="input"
                                    placeholder="Downtown"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">City *</label>
                                <input
                                    name="city"
                                    value={formData.address.city}
                                    onChange={handleAddressChange}
                                    className="input"
                                    placeholder="Bangalore"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">State *</label>
                                <input
                                    name="state"
                                    value={formData.address.state}
                                    onChange={handleAddressChange}
                                    className="input"
                                    placeholder="Karnataka"
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Pincode *</label>
                                <input
                                    name="pincode"
                                    value={formData.address.pincode}
                                    onChange={handleAddressChange}
                                    className="input"
                                    placeholder="560001"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Space Types */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-2 mt-2">
                            <h3 className="font-semibold text-text-primary">Space Configuration</h3>
                            <button type="button" onClick={addSpaceType} className="text-sm text-primary flex items-center gap-1 hover:underline">
                                <Plus size={16} /> Add Slot Type
                            </button>
                        </div>

                        {formData.spaceTypes.map((type, idx) => (
                            <div key={idx} className="p-4 bg-slate-50 rounded-xl relative border border-slate-100">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="label text-xs">Type</label>
                                        <select
                                            value={type.types}
                                            onChange={(e) => handleSpaceTypeChange(idx, 'types', e.target.value)}
                                            className="input text-sm py-2"
                                        >
                                            <option value="four-wheeler">Car (Four Wheeler)</option>
                                            <option value="two-wheeler">Bike (Two Wheeler)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label text-xs">Capacity (Slots)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={type.capacity}
                                            onChange={(e) => handleSpaceTypeChange(idx, 'capacity', parseInt(e.target.value))}
                                            className="input text-sm py-2"
                                        />
                                    </div>
                                    <div>
                                        <label className="label text-xs">Price (₹/hr)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={type.amount}
                                            onChange={(e) => handleSpaceTypeChange(idx, 'amount', parseFloat(e.target.value))}
                                            className="input text-sm py-2"
                                        />
                                    </div>
                                </div>
                                {formData.spaceTypes.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeSpaceType(idx)}
                                        className="absolute top-2 right-2 text-slate-400 hover:text-red-500"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-text-primary border-b pb-2 mt-2">Images</h3>
                        <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative overflow-hidden group">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="h-48 mx-auto object-cover rounded-md" />
                            ) : (
                                <div className="text-slate-400">
                                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                                        <Upload size={24} />
                                    </div>
                                    <p className="text-sm font-medium">Click to upload parking image</p>
                                    <p className="text-xs mt-1">First image will be the cover</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <Button type="submit" disabled={isSubmitting} className="btn-primary w-full md:w-auto px-8">
                            {isSubmitting ? 'Registering...' : 'Register Parking Space'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
}
