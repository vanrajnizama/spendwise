import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ShoppingBag, Info } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { apiRequest } from '../api/client';
import { LocationSpend } from '../types';

// Fix default Leaflet marker icon issue in React
const customMarkerIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export const SpendingMap: React.FC = () => {
  const [locations, setLocations] = useState<LocationSpend[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<LocationSpend | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLocationData() {
      setLoading(true);
      try {
        const res = await apiRequest<{ success: boolean; locations: LocationSpend[] }>('/analytics/locations');
        if (res.success) {
          setLocations(res.locations);
          if (res.locations.length > 0) {
            setSelectedLocation(res.locations[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchLocationData();
  }, []);

  const defaultPosition: [number, number] =
    locations.length > 0 && locations[0].latitude
      ? [locations[0].latitude, locations[0].longitude]
      : [23.0225, 72.5714]; // Default Ahmedabad

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-outfit tracking-tight">
          Geographic Spending Map
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Explore physical merchant & city locations where expenses were recorded.
        </p>
      </div>

      {/* Geolocation Privacy Banner */}
      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-3">
        <Info className="w-5 h-5 shrink-0" />
        <span>
          <strong>Privacy Note:</strong> SpendWise strictly respects your privacy. Geolocation is ONLY captured when you explicitly press "Use Current Location" while creating an expense entry.
        </span>
      </div>

      {/* Map & Detail Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaflet Interactive Map Container */}
        <div className="lg:col-span-2 glass-card overflow-hidden h-[450px] relative">
          {loading ? (
            <div className="flex items-center justify-center h-full text-slate-400 text-xs">Loading Map...</div>
          ) : (
            <MapContainer center={defaultPosition} zoom={11} scrollWheelZoom={true} className="w-full h-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {locations.map((loc, idx) => (
                <Marker
                  key={idx}
                  position={[loc.latitude || 23.0225, loc.longitude || 72.5714]}
                  icon={customMarkerIcon}
                  eventHandlers={{
                    click: () => setSelectedLocation(loc),
                  }}
                >
                  <Popup>
                    <div className="p-1 font-sans text-xs">
                      <strong className="block text-slate-900 font-bold">{loc.location}</strong>
                      <span className="text-emerald-600 font-bold font-outfit">₹{loc.total_amount.toLocaleString()}</span>
                      <span className="block text-[10px] text-slate-500">{loc.transaction_count} transactions</span>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>

        {/* Selected Location Info Card */}
        <div className="glass-card p-5 space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white font-outfit">Location Details</h3>

          {selectedLocation ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-slate-900 dark:text-white">{selectedLocation.location}</h4>
                    <span className="text-xs text-slate-400">{selectedLocation.transaction_count} transaction entries</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Total Spent</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white font-outfit">
                    ₹{selectedLocation.total_amount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Category Breakdown for location */}
              <div className="space-y-2">
                <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider">Category Breakdown</h4>
                <div className="space-y-2">
                  {selectedLocation.categories.map((c) => (
                    <div key={c.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-100 dark:bg-slate-800/50">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{c.name}</span>
                      <span className="font-bold text-slate-900 dark:text-white font-outfit">₹{c.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Click a pin on the map to inspect location statistics.</p>
          )}

          {/* Location Cards List */}
          <div className="pt-2">
            <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider mb-2">All Merchant Locations</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {locations.map((loc) => (
                <button
                  key={loc.location}
                  onClick={() => setSelectedLocation(loc)}
                  className={`w-full p-2.5 rounded-xl text-left text-xs transition-all flex items-center justify-between ${
                    selectedLocation?.location === loc.location
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="truncate">{loc.location}</span>
                  <span className="font-outfit font-semibold">₹{loc.total_amount.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
