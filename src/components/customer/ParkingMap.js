'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const markerIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Component to handle map center updates and events
function MapController({ center, onMoveEnd }) {
    const map = useMap();

    // Handle programmatic center updates
    // Handle programmatic center updates
    useEffect(() => {
        if (center) {
            const currentCenter = map.getCenter();
            const dist = map.distance(currentCenter, center);

            // Only fly to new center if distance is significant (e.g. > 50 meters)
            // This prevents resetting zoom/view when the user just pans the map (which updates 'center' state)
            if (dist > 50) {
                map.flyTo(center, 13, { duration: 1.5 });
            }
        }
    }, [center, map]);

    // Handle map movement events
    useEffect(() => {
        if (!onMoveEnd) return;

        const handleMoveEnd = () => {
            const newCenter = map.getCenter();
            onMoveEnd({ lat: newCenter.lat, lng: newCenter.lng });
        };

        map.on('moveend', handleMoveEnd);
        return () => {
            map.off('moveend', handleMoveEnd);
        };
    }, [map, onMoveEnd]);

    return null;
}

export default function ParkingMap({ center, markers, onMarkerClick, onMoveEnd, radius }) {
    // No side-effect for icons needed, using explicit icon

    const defaultCenter = [12.9716, 77.5946]; // Bangalore fallback

    return (
        <MapContainer
            center={center || defaultCenter}
            zoom={13}
            style={{ height: '100%', width: '100%', zIndex: 0 }}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController center={center} onMoveEnd={onMoveEnd} />

            {/* Radius Circle */}
            {center && radius && (
                <Circle
                    center={center}
                    radius={radius * 1000} // radius in meters
                    pathOptions={{ color: '#2563eb', fillColor: '#2563eb', fillOpacity: 0.1 }}
                />
            )}

            {markers && markers.map((marker) => {
                let position = null;

                // Check for new schema: address.coordinates comes as [lng, lat] (GeoJSON standard)
                if (marker.address?.coordinates?.length === 2) {
                    // GeoJSON is [lng, lat], Leaflet needs [lat, lng]
                    position = [marker.address.coordinates[1], marker.address.coordinates[0]];
                }
                // Fallback for legacy schema: location.coordinates comes as GeoJSON [lng, lat]
                else if (marker.location?.coordinates?.length === 2) {
                    position = [marker.location.coordinates[1], marker.location.coordinates[0]];
                }

                if (!position) return null;

                return (
                    <Marker
                        key={marker._id}
                        position={position}
                        icon={markerIcon}
                        eventHandlers={{
                            click: () => onMarkerClick && onMarkerClick(marker),
                        }}
                    >
                        <Popup>
                            <div className="min-w-[150px]">
                                <h3 className="font-bold text-sm mb-1">{marker.title}</h3>
                                <p className="text-xs text-slate-600 mb-1 line-clamp-2">{marker.address?.area || 'No address'}</p>
                                <a
                                    href={`/customer/parking/${marker._id}`}
                                    className="text-xs text-primary font-bold hover:underline"
                                >
                                    View Details
                                </a>
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </MapContainer>
    );
}
