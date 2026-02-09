'use client';

import { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import api from '@/services/api';
import {
    Search,
    MapPin,
    Star,
    Navigation,
    Filter,
    Car,
    Bike,
    Zap,
    ChevronRight,
    Locate
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';

// Dynamically import the map component to avoid SSR issues with Leaflet
const ParkingMap = dynamic(() => import('@/components/customer/ParkingMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-400">
            <div className="flex flex-col items-center gap-2">
                <MapPin className="animate-bounce" />
                <span>Loading Map...</span>
            </div>
        </div>
    ),
});

export default function ParkingSpacesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [parkingSpaces, setParkingSpaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
    const [center, setCenter] = useState(null); // { lat, lng }
    const [radius, setRadius] = useState(5); // Default 5km

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 1000);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Initial Geolocation
    useEffect(() => {
        getUserLocation();
    }, []);

    // Search by Location Name (Geocoding) when debounced search changes
    useEffect(() => {
        if (debouncedSearch && debouncedSearch.length > 2) {
            handleSearchLocation(debouncedSearch);
        }
    }, [debouncedSearch]);

    // Fetch spaces when center or radius changes
    useEffect(() => {
        if (center) {
            fetchParkingSpaces(center.lat, center.lng, radius);
        }
    }, [center, radius]);

    const getUserLocation = () => {
        if (navigator.geolocation) {
            toast.loading('Getting your location...', { id: 'location-toast' });
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setCenter({ lat: latitude, lng: longitude });
                    toast.success('Location found!', { id: 'location-toast' });
                },
                (error) => {
                    console.error('Location error:', error);
                    toast.error('Location access denied. Using default location.', { id: 'location-toast' });
                    setCenter({ lat: 12.9716, lng: 77.5946 }); // Bangalore Default
                }
            );
        } else {
            toast.error('Geolocation not supported.');
            setCenter({ lat: 12.9716, lng: 77.5946 });
        }
    };

    const fetchParkingSpaces = async (lat, lng, rad) => {
        console.log(lat, lng, rad, 'reqdata');
        setLoading(true);
        try {
            // Backend expects 'log' for longitude and radius in KM
            const url = `/parking-spaces/radius?lat=${lat}&log=${lng}&radius=${rad}`;
            const response = await api.get(url);
            setParkingSpaces(response.data || []);
        } catch (error) {
            console.error('Failed to fetch parking spaces:', error);
            toast.error('Failed to load parking spaces.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchLocation = async (query) => {
        try {
            // Use Nominatim for Geocoding
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            const data = await res.json();

            if (data && data.length > 0) {
                const result = data[0];
                const newCenter = { lat: parseFloat(result.lat), lng: parseFloat(result.lon) };
                setCenter(newCenter);
                // fetchParkingSpaces will trigger via useEffect
            } else {
                // If not found, we don't change center.
            }
        } catch (error) {
            console.error('Geocoding failed:', error);
        }
    };

    const handleMapMove = (newCenter) => {
        if (!center) {
            setCenter(newCenter);
            return;
        }
        const latDiff = Math.abs(newCenter.lat - center.lat);
        const lngDiff = Math.abs(newCenter.lng - center.lng);

        // Only update if moved more than slightly (approx 10-20 meters)
        // This prevents the infinite loop where flyTo triggers moveend -> setCenter -> flyTo
        if (latDiff > 0.0001 || lngDiff > 0.0001) {
            setCenter(newCenter);
        }
    };

    return (
        <div className="space-y-6 flex flex-col h-[calc(100vh-120px)]">
            {/* Header & Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Parking Spaces</h1>
                    <p className="text-text-secondary text-sm">Find and book parking near you.</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                    {/* Radius Filter */}
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 h-10">
                        <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Radius:</span>
                        <select
                            className="bg-transparent text-sm font-semibold text-slate-700 outline-none cursor-pointer"
                            value={radius}
                            onChange={(e) => setRadius(Number(e.target.value))}
                        >
                            <option value={1}>1 km</option>
                            <option value={3}>3 km</option>
                            <option value={5}>5 km</option>
                            <option value={10}>10 km</option>
                        </select>
                    </div>

                    <div className="relative flex-1 md:w-64 w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search location..."
                            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <button
                        className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all"
                        onClick={getUserLocation}
                        title="Use Current Location"
                    >
                        <Locate size={20} />
                    </button>

                    <button
                        className={`p-2.5 rounded-xl border transition-all ${viewMode === 'map' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200'}`}
                        onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
                    >
                        {viewMode === 'list' ? <Navigation size={20} /> : <Filter size={20} />}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex gap-6 overflow-hidden relative">
                {/* List View */}
                <div className={`flex-1 overflow-y-auto pr-2 space-y-4 pb-20 ${viewMode === 'map' ? 'hidden lg:block lg:w-1/3 lg:flex-none' : 'w-full'}`}>
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-3">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                            <p className="text-slate-400 text-sm">Finding parking spots...</p>
                        </div>
                    ) : parkingSpaces.length > 0 ? (
                        parkingSpaces.map((space) => (
                            <Link key={space._id} href={`/customer/parking/${space._id}`}>
                                <Card className="p-0 overflow-hidden hover:border-primary/30 group transition-all cursor-pointer">
                                    <div className="flex flex-col sm:flex-row">
                                        {/* Image Placeholder */}
                                        <div className="w-full sm:w-40 h-32 bg-slate-100 relative overflow-hidden flex-shrink-0">
                                            {space.image ? (
                                                <img
                                                    src={`http://localhost:3045/uploads/${space.image}`}
                                                    alt={space.title}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.classList.add('flex', 'items-center', 'justify-center'); }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                    <MapPin size={32} />
                                                </div>
                                            )}
                                            <div className="absolute top-2 left-2">
                                                <Badge variant="primary" className="text-[10px] px-2 py-0.5">{space.propertyType?.replace('_', ' ')}</Badge>
                                            </div>
                                        </div>

                                        <div className="flex-1 p-3 flex flex-col justify-between">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-bold text-base text-text-primary group-hover:text-primary transition-colors line-clamp-1">{space.title}</h3>
                                                    <div className="flex items-center gap-1 text-accent ml-2 flex-shrink-0">
                                                        <Star size={12} fill="currentColor" />
                                                        <span className="text-xs font-semibold">4.5</span>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-text-secondary flex items-center gap-1 mb-2 mt-1 line-clamp-1">
                                                    <MapPin size={12} /> {space.address?.area || 'Address not available'}
                                                </p>

                                                <div className="flex flex-wrap gap-2 text-xs text-text-secondary">
                                                    {space.spaceTypes?.slice(0, 2).map((type, idx) => (
                                                        <span key={idx} className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded-md">
                                                            {type.types?.toLowerCase().includes('car') ? <Car size={12} /> : <Bike size={12} />}
                                                            {type.capacity}
                                                        </span>
                                                    ))}
                                                    {space.amenities?.includes('covered') && (
                                                        <span className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded-md text-teal-600">
                                                            <Zap size={12} /> Cov
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-2">
                                                <span className="text-[10px] font-medium px-2 py-0.5 bg-green-50 text-green-600 rounded-full">Available</span>
                                                <div className="text-primary text-xs font-bold flex items-center gap-1">
                                                    Book <ChevronRight size={14} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                            <MapPin size={48} className="mx-auto text-slate-300 mb-4" />
                            <h3 className="text-lg font-semibold text-slate-700">No Parking Found</h3>
                            <p className="text-text-secondary text-sm mt-1 px-4">
                                Try increasing the radius or searching a different location.
                            </p>
                        </div>
                    )}
                </div>

                {/* Map View */}
                <div className={`flex-1 rounded-xl overflow-hidden border border-slate-200 relative bg-white shadow-sm transition-all ${viewMode === 'list' ? 'invisible absolute -z-10 opacity-0 lg:visible lg:static lg:opacity-100 lg:z-auto' : 'absolute inset-0 z-10'}`}>
                    <ParkingMap
                        center={center ? [center.lat, center.lng] : null}
                        markers={parkingSpaces}
                        onMoveEnd={handleMapMove}
                        radius={radius}
                    />

                    {/* Empty State Overlay for Map View */}
                    {/* Empty State Overlay removed to show map clearly */}

                    {/* Map Mobile Toggle Back Button */}
                    {viewMode === 'map' && (
                        <button
                            onClick={() => setViewMode('list')}
                            className="absolute top-4 left-4 z-[400] lg:hidden bg-white p-2 rounded-full shadow-md text-slate-700"
                        >
                            <ChevronRight className="rotate-180" size={24} />
                        </button>
                    )}

                    {/* Legend Overlay */}
                    <div className="absolute bottom-6 left-6 z-[400] bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-slate-100 text-xs space-y-2">
                        <div className="font-semibold mb-1">Legend</div>
                        <div className="flex items-center gap-2">
                            <img src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png" className="w-3 h-5" alt="pin" />
                            <span>Parking Location</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
