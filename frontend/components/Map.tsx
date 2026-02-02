'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';
import L from 'leaflet';

// Fix for default marker icon in Leaflet with Next.js
const icon = L.icon({
    iconUrl: '/marker-icon.png',
    shadowUrl: '/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

interface MapProps {
    lat: number;
    lng: number;
    locationName: string;
}

function MapUpdater({ lat, lng }: { lat: number; lng: number }) {
    const map = useMap();
    useEffect(() => {
        map.setView([lat, lng], 11);
    }, [lat, lng, map]);
    return null;
}

// Fix leaflet icons once
const fixLeafletIcons = () => {
    // @ts-ignore
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
};

export default function Map({ lat, lng, locationName }: MapProps) {
    useEffect(() => {
        fixLeafletIcons();
    }, []);

    return (
        <div className="h-[400px] w-full rounded-2xl overflow-hidden shadow-lg border border-white/50 z-0 relative group">
            <MapContainer
                key={`${lat}-${lng}`} // Force re-render on location change to avoid "map container reused" issues if Updater fails, but actually let's try WITHOUT key first to let Updater work. 
                // Actually, the error "Map container is being reused" suggests we SHOULD force a fresh instance or ensure cleanup. 
                // Let's try giving it a stable key, or NO key.
                // The previous error happened because of the 'mounted' state causing a re-render flow.
                center={[lat, lng]}
                zoom={11}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
            >
                <MapUpdater lat={lat} lng={lng} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                <Marker position={[lat, lng]}>
                    <Popup className="glass-popup">
                        <div className="text-center">
                            <h3 className="font-bold text-slate-900">{locationName} Solar Farm</h3>
                            <p className="text-sm text-slate-500">Capacity: 5MW</p>
                        </div>
                    </Popup>
                </Marker>
            </MapContainer>

            {/* Overlay Gradient */}
            <div className="absolute inset-0 pointer-events-none border-[6px] border-white/30 rounded-2xl z-[400]"></div>
        </div>
    );
}
