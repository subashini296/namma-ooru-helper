import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { ProviderProfile } from '../types';
import { Link } from 'react-router-dom';

// Custom Marker Icon for Leaflet
const customIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface MapViewProps {
  providers: ProviderProfile[];
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  onBookNow?: (provider: ProviderProfile) => void;
}

export const MapView: React.FC<MapViewProps> = ({
  providers,
  centerLat = 13.0418,
  centerLng = 80.2341,
  zoom = 12,
  onBookNow,
}) => {
  return (
    <div className="relative h-[550px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-md">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {providers.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={customIcon}>
            <Popup className="custom-leaflet-popup">
              <div className="p-1 min-w-[200px]">
                <div className="flex items-center gap-2">
                  <img
                    src={p.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${p.businessName}`}
                    alt={p.businessName}
                    className="h-9 w-9 rounded-lg object-cover bg-teal-50"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{p.businessName}</h4>
                    <p className="text-[10px] text-teal-700 font-semibold">{p.area}</p>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 border-t border-slate-100 pt-1.5">
                  <span className="font-medium">★ {p.rating} ({p.reviewCount})</span>
                  <span className="font-bold text-slate-900">₹{p.minPrice} - ₹{p.maxPrice}</span>
                </div>

                <div className="mt-2.5 flex gap-1.5">
                  <Link
                    to={`/providers/${p.id}`}
                    className="flex-1 rounded-md bg-slate-100 py-1 text-center text-[10px] font-bold text-slate-800 hover:bg-slate-200"
                  >
                    Profile
                  </Link>
                  {onBookNow && (
                    <button
                      onClick={() => onBookNow(p)}
                      className="flex-1 rounded-md bg-teal-600 py-1 text-center text-[10px] font-bold text-white hover:bg-teal-700"
                    >
                      Book
                    </button>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
