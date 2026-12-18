import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, BadgeCheck, ExternalLink } from 'lucide-react';
import RatingStars from './RatingStars';
import StatusBadge from './StatusBadge';
import Button from './Button';

const WorkerMapView = ({ workers = [], userCoords, maxDistanceKm }) => {
  const [selectedId, setSelectedId] = useState(workers[0]?._id || null);

  const selectedWorker = useMemo(
    () => workers.find((w) => w._id === selectedId) || workers[0] || null,
    [workers, selectedId]
  );

  const centerLat = userCoords?.lat ?? 12.9716;
  const centerLng = userCoords?.lng ?? 77.5946;

  // Plot workers relative to userCoords onto a 0..100% coordinate canvas
  const pins = useMemo(() => {
    const coords = workers.map((w, idx) => {
      const lat = w.geo?.lat ?? centerLat + ((idx % 5) - 2) * 0.025;
      const lng = w.geo?.lng ?? centerLng + (((idx + 2) % 5) - 2) * 0.025;
      return { w, dLat: lat - centerLat, dLng: lng - centerLng, lat, lng };
    });

    const maxSpan = Math.max(
      0.08,
      ...coords.map((c) => Math.max(Math.abs(c.dLat), Math.abs(c.dLng)))
    );

    return coords.map((c) => {
      const xPct = Math.min(90, Math.max(10, 50 + (c.dLng / maxSpan) * 38));
      const yPct = Math.min(88, Math.max(12, 50 - (c.dLat / maxSpan) * 38));
      return { ...c, xPct, yPct };
    });
  }, [workers, centerLat, centerLng]);

  if (workers.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-8 bg-[#F4F3F1] dark:bg-[#1A1714] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-4 relative overflow-hidden min-h-[420px]">
        {/* Subtle grid & distance rings */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-25" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="mapGrid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#C8C2B8" strokeWidth="0.25" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#mapGrid)" />
          <circle cx="50" cy="50" r="16" fill="none" stroke="#A66A46" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#A66A46" strokeWidth="0.35" strokeDasharray="1.5 1.5" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="#A66A46" strokeWidth="0.25" strokeDasharray="1.5 1.5" />
        </svg>

        {/* Top-left HUD */}
        <div className="relative z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#1E1B18]/95 border border-[#E6E2DC] dark:border-[#2F2A25] text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F2EE] shadow-sm">
          <Navigation size={13} className="text-[#A66A46]" />
          <span>
            Center: {centerLat.toFixed(3)}, {centerLng.toFixed(3)}
            {maxDistanceKm ? ` · Radius ≤ ${maxDistanceKm} km` : ''}
          </span>
        </div>

        {/* User Origin Marker */}
        <div
          style={{ left: '50%', top: '50%' }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none"
        >
          <div className="w-4 h-4 rounded-full bg-[#F47C20] border-2 border-white shadow-md animate-pulse" />
          <span className="mt-1 px-2 py-0.5 rounded bg-[#1A1A1A] text-white text-[10px] font-bold whitespace-nowrap">
            Your Location
          </span>
        </div>

        {/* Worker Pins */}
        {pins.map(({ w, xPct, yPct }) => {
          const isSelected = selectedWorker?._id === w._id;
          return (
            <button
              key={w._id}
              type="button"
              onClick={() => setSelectedId(w._id)}
              style={{ left: `${xPct}%`, top: `${yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform ${isSelected ? 'scale-110 z-30' : 'hover:scale-105'
                }`}
            >
              <div
                className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-md flex items-center gap-1 border ${isSelected
                    ? 'bg-[#A66A46] text-white border-white'
                    : 'bg-white dark:bg-[#26221E] text-[#1A1A1A] dark:text-[#F5F2EE] border-[#DFDBD4] dark:border-[#3A342E]'
                  }`}
              >
                <MapPin size={12} className={isSelected ? 'text-white' : 'text-[#A66A46]'} />
                <span>{w.user?.name?.split(' ')[0]}</span>
                {w.distanceKm !== undefined && w.distanceKm !== null && (
                  <span className="opacity-80">· {w.distanceKm}km</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Worker Detail Card */}
      <div className="lg:col-span-4 bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-5 flex flex-col justify-between">
        {selectedWorker ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">
                    {selectedWorker.user?.name}
                  </h3>
                  {selectedWorker.isVerified && <BadgeCheck size={16} className="text-[#A66A46]" />}
                </div>
                <p className="text-xs text-[#737373] dark:text-[#A39B91] mt-0.5">{selectedWorker.headline}</p>
              </div>
              <StatusBadge status={selectedWorker.availability} />
            </div>

            <RatingStars rating={selectedWorker.averageRating} totalReviews={selectedWorker.totalReviews} size={14} />

            <div className="bg-[#F9F8F6] dark:bg-[#181512] border border-[#EFECE7] dark:border-[#2F2A25] rounded-lg p-3.5 space-y-2 text-xs text-[#4B5563] dark:text-[#C5BEB5]">
              <div className="flex justify-between">
                <span>City & Radius</span>
                <span className="font-semibold text-[#1A1A1A] dark:text-[#F5F2EE]">
                  {selectedWorker.primaryCity} ({selectedWorker.serviceRadiusKm} km)
                </span>
              </div>
              {selectedWorker.distanceKm !== undefined && selectedWorker.distanceKm !== null && (
                <div className="flex justify-between">
                  <span>Distance from you</span>
                  <span className="font-bold text-[#A66A46]">{selectedWorker.distanceKm} km away</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Hourly Rate</span>
                <span className="font-bold text-[#A66A46]">₹{selectedWorker.hourlyRate}/hr</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(selectedWorker.skills || []).map((s, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-[#F4F3F1] dark:bg-[#26221E] text-xs font-medium text-[#4B5563] dark:text-[#C5BEB5]"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="pt-2 space-y-2">
              <Link to={`/workers/${selectedWorker._id}`} className="block">
                <Button className="w-full" size="sm">
                  View details
                </Button>
              </Link>
              {selectedWorker.geo?.lat != null && selectedWorker.geo?.lng != null && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selectedWorker.geo.lat}&mlon=${selectedWorker.geo.lng}#map=14/${selectedWorker.geo.lat}/${selectedWorker.geo.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 text-xs font-semibold text-[#A66A46] hover:underline"
                >
                  <ExternalLink size={12} /> Open in OpenStreetMap
                </a>
              )}
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#737373]">Select a pin on the map to inspect worker details.</p>
        )}
      </div>
    </div>
  );
};

export default WorkerMapView;