import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  PhoneCall,
  Navigation,
  Search,
  Filter,
  WifiOff,
  Hospital,
  Pill,
  Activity,
  AlertTriangle,
  Building2,
  BookmarkCheck,
  BookmarkPlus
} from 'lucide-react';
import { FacilityService } from '@/services/facilityService';
import type { HealthcareFacility } from '@/types';
import { useConnectivityStore } from '@/stores/connectivityStore';

export const FacilityLocatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('filter') || 'all';

  const { isOnline } = useConnectivityStore();
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Default coordinate: Vijayawada, Andhra Pradesh, India
  const [userLocation] = useState({ lat: 16.5062, lon: 80.648 });

  useEffect(() => {
    loadFacilities();
  }, [selectedCategory]);

  const loadFacilities = async () => {
    try {
      setLoading(true);
      const data = await FacilityService.getFacilities({
        category: selectedCategory,
        userLat: userLocation.lat,
        userLon: userLocation.lon
      });
      setFacilities(data);
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveOffline = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const filteredFacilities = facilities.filter(
    (f) =>
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.address || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryIcon = (cat: HealthcareFacility['category']) => {
    switch (cat) {
      case 'pharmacy':
        return <Pill className="w-4 h-4 text-emerald-600" />;
      case 'diagnostic_lab':
        return <Activity className="w-4 h-4 text-purple-600" />;
      case 'emergency':
      case 'hospital':
        return <Hospital className="w-4 h-4 text-red-600" />;
      default:
        return <Building2 className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-medgo-bg py-6 px-4 sm:px-6 lg:px-8 pb-24">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-medgo-navy tracking-tight">Nearby Healthcare Facilities</h1>
              {!isOnline && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                  <WifiOff className="w-3 h-3" /> Offline Cached
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Hospitals, Primary Health Centres (PHC), Community Health Centres (CHC) & Pharmacies in Andhra Pradesh
            </p>
          </div>

          <div className="text-xs text-slate-500">
            Center: <span className="font-semibold text-slate-700">Vijayawada (NTR / Krishna District)</span>
          </div>
        </div>

        {/* Category Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Facilities' },
              { id: 'hospital', label: 'Hospitals' },
              { id: 'phc', label: 'PHCs' },
              { id: 'chc', label: 'CHCs' },
              { id: 'pharmacy', label: 'Pharmacies' },
              { id: 'diagnostic_lab', label: 'Diagnostic Labs' },
              { id: 'emergency', label: 'Emergency (24/7)' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? 'bg-medgo-teal text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search facility by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-medgo-teal"
            />
          </div>
        </div>

        {/* Straight-line distance notice */}
        <div className="text-[11px] text-slate-500 italic bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/60">
          Note: Distances are calculated as straight-line (Haversine) approximations. Road transit distances and travel times may vary depending on local roads.
        </div>

        {/* Facility Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-500">
              Loading nearby facilities...
            </div>
          ) : filteredFacilities.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-500">
              No facilities found for the selected category.
            </div>
          ) : (
            filteredFacilities.map((fac) => {
              const isSaved = savedIds.includes(fac.id);
              return (
                <div
                  key={fac.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                          {getCategoryIcon(fac.category)}
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                            {fac.category.replace('_', ' ')}
                          </span>
                          <h3 className="text-sm font-bold text-slate-900 leading-snug">{fac.name}</h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSaveOffline(fac.id)}
                        title={isSaved ? 'Saved for offline' : 'Save for offline'}
                        className="text-slate-400 hover:text-medgo-teal transition"
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-4 h-4 text-medgo-teal" />
                        ) : (
                          <BookmarkPlus className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">{fac.address || 'Address not listed'}</p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 pt-1">
                      <span className="flex items-center gap-1 font-semibold text-slate-700">
                        <Navigation className="w-3.5 h-3.5 text-medgo-teal" />
                        ~{fac.distance_km} km away
                      </span>
                      {fac.is_emergency_ready && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                          24/7 Emergency
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {fac.phone ? (
                      <a
                        href={`tel:${fac.phone.replace(/[^0-9]/g, '')}`}
                        className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <PhoneCall className="w-3.5 h-3.5 text-slate-600" />
                        <span>Call Facility</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No phone listed</span>
                    )}

                    <a
                      href={`https://www.openstreetmap.org/?mlat=${fac.latitude}&mlon=${fac.longitude}#map=16/${fac.latitude}/${fac.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 bg-medgo-teal hover:bg-medgo-teal-dark text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                    >
                      <span>Map View</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* OpenStreetMap Attribution as required */}
        <div className="text-center text-[10px] text-slate-400 pt-4">
          Map & facility data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a> contributors. Overpass API integration with offline fallback.
        </div>
      </div>
    </div>
  );
};
