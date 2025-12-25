'use client';

import { useState, useEffect, useRef } from 'react';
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
    ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { Loader } from '@googlemaps/js-api-loader';

export default function ParkingSpacesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [parkingSpaces, setParkingSpaces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
    const mapRef = useRef(null);
    const [googleMap, setGoogleMap] = useState(null);
    const [markers, setMarkers] = useState([]);

    useEffect(() => {
        fetchParkingSpaces();
    }, []);

    const fetchParkingSpaces = async (coords = null) => {
        setLoading(true);
        try {
            let url = '/parking-spaces/radius'; // Using the radius API
            if (coords) {
                url += `?lat=${coords.lat}&lng=${coords.lng}&radius=10`;
            } else {
                // Default to a central point if no location provided
                url += '?lat=12.9716&lng=77.5946&radius=50'; // Bangalore coordinates
            }

            const response = await api.get(url);
            setParkingSpaces(response.data);
        } catch (error) {
            console.error('Failed to fetch parking spaces:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (viewMode === 'map' && !googleMap) {
            initMap();
        }
        if (googleMap) {
            updateMarkers();
        }
    }, [viewMode, parkingSpaces, googleMap]);

    const initMap = async () => {
        const loader = new Loader({
            apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
            version: 'weekly',
        });

        try {
            const google = await loader.load();
            const map = new google.maps.Map(mapRef.current, {
                center: { lat: 12.9716, lng: 77.5946 },
                zoom: 12,
                styles: [
                    {
                        "featureType": "poi",
                        "elementType": "labels",
                        "stylers": [{ "visibility": "off" }]
                    }
                ]
            });
            setGoogleMap(map);
        } catch (error) {
            console.error('Error loading Google Maps:', error);
        }
    };

    const updateMarkers = () => {
        // Clear old markers
        markers.forEach(marker => marker.setMap(null));

        if (!googleMap || !parkingSpaces.length) return;

        const newMarkers = parkingSpaces.map(space => {
            const marker = new window.google.maps.Marker({
                position: { lat: space.location.coordinates[1], lng: space.location.coordinates[0] },
                map: googleMap,
                title: space.name,
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 10,
                    fillColor: "#0F766E",
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: "#FFFFFF",
                }
            });

            const infoWindow = new window.google.maps.InfoWindow({
                content: `
          <div style="padding: 8px; font-family: sans-serif;">
            <h4 style="margin: 0 0 4px 0; font-weight: bold;">${space.name}</h4>
            <p style="margin: 0; font-size: 12px; color: #666;">₹${space.price}/hr</p>
            <a href="/customer/parking/${space._id}" style="display: block; margin-top: 8px; color: #0F766E; font-size: 12px; text-decoration: none; font-weight: bold;">View Details</a>
          </div>
        `
            });

            marker.addListener('click', () => {
                infoWindow.open(googleMap, marker);
            });

            return marker;
        });

        setMarkers(newMarkers);

        // Adjust map bounds
        if (newMarkers.length > 0) {
            const bounds = new window.google.maps.LatLngBounds();
            newMarkers.forEach(marker => bounds.extend(marker.getPosition()));
            googleMap.fitBounds(bounds);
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

                <div className="flex items-center gap-3">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search location..."
                            className="input pl-10 h-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        className={`p-2 rounded-xl border transition-all ${viewMode === 'map' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200'}`}
                        onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
                    >
                        {viewMode === 'list' ? <Navigation size={20} /> : <Filter size={20} />}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex gap-6 overflow-hidden">
                {/* List View - Always visible on larger screens unless full map mode */}
                <div className={`flex-1 overflow-y-auto pr-2 space-y-4 ${viewMode === 'map' ? 'hidden lg:block lg:w-1/3 lg:flex-none' : 'w-full'}`}>
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    ) : parkingSpaces.length > 0 ? (
                        parkingSpaces.map((space) => (
                            <Link key={space._id} href={`/customer/parking/${space._id}`}>
                                <Card className="p-0 overflow-hidden hover:border-primary/30 group transition-all mb-4">
                                    <div className="flex flex-col sm:flex-row h-full">
                                        {/* Image Placeholder */}
                                        <div className="w-full sm:w-48 h-32 bg-slate-100 relative overflow-hidden">
                                            {space.image ? (
                                                <img src={`${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}/uploads/${space.image}`} alt={space.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                    <MapPin size={32} />
                                                </div>
                                            )}
                                            <div className="absolute top-2 left-2">
                                                <Badge variant="primary">₹{space.price}/hr</Badge>
                                            </div>
                                        </div>

                                        <div className="flex-1 p-4 flex flex-col justify-between">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-bold text-lg text-text-primary group-hover:text-primary transition-colors">{space.name}</h3>
                                                    <div className="flex items-center gap-1 text-accent">
                                                        <Star size={14} fill="currentColor" />
                                                        <span className="text-sm font-semibold">4.5</span>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-text-secondary flex items-center gap-1 mb-3">
                                                    <MapPin size={14} /> {space.address || 'Central Bangalore'}
                                                </p>

                                                <div className="flex gap-4">
                                                    <div className="flex items-center gap-1 text-xs text-text-secondary">
                                                        <Car size={14} /> {space.slots?.car?.total || 0} slots
                                                    </div>
                                                    <div className="flex items-center gap-1 text-xs text-text-secondary">
                                                        <Bike size={14} /> {space.slots?.bike?.total || 0} slots
                                                    </div>
                                                    {space.slots?.ev && (
                                                        <div className="flex items-center gap-1 text-xs text-secondary">
                                                            <Zap size={14} /> EV Charging
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-3">
                                                <span className="text-xs font-medium text-success">Approved</span>
                                                <div className="text-primary text-sm font-bold flex items-center gap-1">
                                                    Book Now <ChevronRight size={16} />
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
                            <p className="text-text-secondary">No parking spaces found in this area.</p>
                        </div>
                    )}
                </div>

                {/* Map View */}
                <div className={`flex-1 rounded-xl overflow-hidden border border-slate-200 relative ${viewMode === 'list' ? 'hidden lg:block' : 'w-full block'}`}>
                    <div ref={mapRef} className="w-full h-full" />

                    {/* Legend / Overlay for Map */}
                    <div className="absolute bottom-4 left-4 bg-white p-3 rounded-xl shadow-lg border border-slate-100 text-xs space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-primary rounded-full"></div>
                            <span>Available Parking</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400">
                            <div className="w-3 h-3 bg-slate-300 rounded-full"></div>
                            <span>Full / Unavailable</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
