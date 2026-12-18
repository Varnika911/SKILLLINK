import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import WorkerCard from '../components/WorkerCard';
import WorkerMapView from '../components/WorkerMapView';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Input from '../components/Input';
import Button from '../components/Button';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import { Home, ChevronRight, X, Navigation, LayoutGrid, Map as MapIcon, RotateCcw } from 'lucide-react';

const RATE_BRACKETS = [
  { id: 'all', label: 'All Rates', min: '', max: '' },
  { id: 'under400', label: 'Under ₹400/hr', min: '', max: '399' },
  { id: '400to450', label: '₹400 to ₹450/hr', min: '400', max: '450' },
  { id: 'above450', label: '₹450 and above', min: '451', max: '' }
];

const CITY_PRESETS = {
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 }
};

const SearchWorkers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [gpsLoading, setGpsLoading] = useState(false);
  const { showToast } = useToast();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    skill: searchParams.get('skill') || '',
    location: searchParams.get('location') || '',
    minExperience: searchParams.get('minExperience') || '',
    acceptingNew: searchParams.get('availability') === 'Available',
    minRating: searchParams.get('minRating') || '',
    rateBracket: 'all',
    lat: '',
    lng: '',
    maxDistanceKm: '',
    gpsLabel: '',
    sort: 'rating',
    page: 1
  });

  const debouncedSearch = useDebounce(filters.search, 300);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || []));
  }, []);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (filters.category) params.set('category', filters.category);
      if (filters.skill) params.set('skill', filters.skill);
      if (filters.location) params.set('location', filters.location);
      if (filters.minExperience) params.set('minExperience', filters.minExperience);
      if (filters.acceptingNew) params.set('availability', 'Available');
      if (filters.minRating) params.set('minRating', filters.minRating);

      const bracket = RATE_BRACKETS.find((b) => b.id === filters.rateBracket);
      if (bracket?.min) params.set('minRate', bracket.min);
      if (bracket?.max) params.set('maxRate', bracket.max);

      if (filters.lat !== '' && filters.lng !== '') {
        params.set('lat', filters.lat);
        params.set('lng', filters.lng);
        if (filters.maxDistanceKm) params.set('maxDistanceKm', filters.maxDistanceKm);
      }

      params.set('sort', filters.sort);
      params.set('page', filters.page);
      params.set('limit', 12);

      const res = await api.get(`/workers?${params.toString()}`);
      setWorkers(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      console.error('Worker discovery failed:', err);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filters.category,
    filters.skill,
    filters.location,
    filters.minExperience,
    filters.acceptingNew,
    filters.minRating,
    filters.rateBracket,
    filters.lat,
    filters.lng,
    filters.maxDistanceKm,
    filters.sort,
    filters.page
  ]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      showToast('Browser geolocation is unavailable; select a city preset below.', 'info');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFilters((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(4),
          lng: pos.coords.longitude.toFixed(4),
          maxDistanceKm: prev.maxDistanceKm || '25',
          gpsLabel: 'My Live GPS',
          sort: 'nearest',
          page: 1
        }));
        setGpsLoading(false);
        showToast('Live GPS location detected!');
      },
      () => {
        setGpsLoading(false);
        showToast('Location permission denied. You can choose a city GPS preset instead.', 'info');
      },
      { timeout: 8000 }
    );
  };

  const applyCityPreset = (cityName) => {
    const coords = CITY_PRESETS[cityName];
    if (!coords) return;
    setFilters((prev) => ({
      ...prev,
      lat: String(coords.lat),
      lng: String(coords.lng),
      maxDistanceKm: prev.maxDistanceKm || '25',
      gpsLabel: `${cityName} GPS`,
      sort: 'nearest',
      page: 1
    }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: '',
      skill: '',
      location: '',
      minExperience: '',
      acceptingNew: false,
      minRating: '',
      rateBracket: 'all',
      lat: '',
      lng: '',
      maxDistanceKm: '',
      gpsLabel: '',
      sort: 'rating',
      page: 1
    });
    setSearchParams({});
  };

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.acceptingNew) {
      chips.push({ key: 'acceptingNew', label: 'Accepting new customers', clear: () => handleChange('acceptingNew', false) });
    }
    if (filters.category) {
      const cat = categories.find((c) => c._id === filters.category);
      chips.push({ key: 'category', label: cat?.name || 'Category', clear: () => handleChange('category', '') });
    }
    if (filters.rateBracket !== 'all') {
      const b = RATE_BRACKETS.find((r) => r.id === filters.rateBracket);
      chips.push({ key: 'rateBracket', label: b?.label || 'Rate', clear: () => handleChange('rateBracket', 'all') });
    }
    if (filters.location) {
      chips.push({ key: 'location', label: `City: ${filters.location}`, clear: () => handleChange('location', '') });
    }
    if (filters.skill) {
      chips.push({ key: 'skill', label: `Skill: ${filters.skill}`, clear: () => handleChange('skill', '') });
    }
    if (filters.lat && filters.lng) {
      chips.push({
        key: 'gps',
        label: `${filters.gpsLabel || 'GPS'} (${filters.maxDistanceKm || 'All'} km)`,
        clear: () =>
          setFilters((prev) => ({
            ...prev,
            lat: '',
            lng: '',
            maxDistanceKm: '',
            gpsLabel: '',
            sort: prev.sort === 'nearest' ? 'rating' : prev.sort,
            page: 1
          }))
      });
    }
    if (filters.minExperience) {
      chips.push({
        key: 'minExperience',
        label: `${filters.minExperience}+ yrs exp`,
        clear: () => handleChange('minExperience', '')
      });
    }
    if (filters.minRating) {
      chips.push({
        key: 'minRating',
        label: `${filters.minRating}★ & up`,
        clear: () => handleChange('minRating', '')
      });
    }
    return chips;
  }, [filters, categories]);

  const userCoords =
    filters.lat !== '' && filters.lng !== ''
      ? { lat: Number(filters.lat), lng: Number(filters.lng) }
      : CITY_PRESETS.Bengaluru;

  return (
    <PublicLayout>
      {/* Breadcrumb Strip matching reference */}
      <div className="bg-white dark:bg-[#1E1B18] border-b border-[#EAE6E1] dark:border-[#2F2A25]">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center gap-2 text-xs text-[#737373] dark:text-[#A39B91]">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-[#A66A46] transition-colors">
            <Home size={13} /> Home
          </Link>
          <ChevronRight size={13} />
          <span className="font-semibold text-[#A66A46]">All Skilled Workers</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Filter Sidebar Card */}
          <aside className="lg:col-span-3 bg-white dark:bg-[#1E1B18] border border-[#E6E2DC] dark:border-[#2F2A25] rounded-xl p-5 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#1A1A1A] dark:text-[#F5F2EE]">Filter</h2>
              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#A66A46] hover:underline inline-flex items-center gap-1"
                >
                  <RotateCcw size={12} /> Reset
                </button>
              )}
            </div>

            {/* Terracotta Pill Toggle */}
            <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
              <span className="text-xs font-medium text-[#374151] dark:text-[#D6CFC6]">Accepting new customers</span>
              <button
                type="button"
                role="switch"
                aria-checked={filters.acceptingNew}
                onClick={() => handleChange('acceptingNew', !filters.acceptingNew)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${filters.acceptingNew ? 'bg-[#A66A46]' : 'bg-[#D6D3CE] dark:bg-[#3A342E]'
                  }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${filters.acceptingNew ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                />
              </button>
            </label>

            {/* All Categories Radio List */}
            <div className="pt-4 border-t border-[#EFECE7] dark:border-[#2F2A25]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] dark:text-[#F5F2EE] mb-3">
                All Categories
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                <label className="flex items-center gap-2.5 text-xs text-[#374151] dark:text-[#D6CFC6] cursor-pointer">
                  <input
                    type="radio"
                    name="categoryFilter"
                    checked={filters.category === ''}
                    onChange={() => handleChange('category', '')}
                    className="accent-[#A66A46]"
                  />
                  <span>All Categories</span>
                </label>
                {categories.map((cat) => (
                  <label
                    key={cat._id}
                    className="flex items-center gap-2.5 text-xs text-[#374151] dark:text-[#D6CFC6] cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="categoryFilter"
                      checked={filters.category === cat._id}
                      onChange={() => handleChange('category', cat._id)}
                      className="accent-[#A66A46]"
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Hourly Rate Brackets */}
            <div className="pt-4 border-t border-[#EFECE7] dark:border-[#2F2A25]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] dark:text-[#F5F2EE] mb-3">
                Hourly Rate
              </h3>
              <div className="space-y-2">
                {RATE_BRACKETS.map((b) => (
                  <label
                    key={b.id}
                    className="flex items-center gap-2.5 text-xs text-[#374151] dark:text-[#D6CFC6] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={filters.rateBracket === b.id}
                      onChange={() => handleChange('rateBracket', b.id)}
                      className="rounded accent-[#A66A46]"
                    />
                    <span>{b.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Live GPS & Location Filtering */}
            <div className="pt-4 border-t border-[#EFECE7] dark:border-[#2F2A25] space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] dark:text-[#F5F2EE]">
                Location & GPS Radius
              </h3>
              <Input
                placeholder="City (e.g. Bengaluru)"
                value={filters.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={handleUseMyGps}
                disabled={gpsLoading}
              >
                <Navigation size={14} className="text-[#A66A46]" />
                {gpsLoading ? 'Detecting GPS...' : 'Use My Live GPS'}
              </Button>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(CITY_PRESETS).map((cityName) => (
                  <button
                    key={cityName}
                    type="button"
                    onClick={() => applyCityPreset(cityName)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${filters.gpsLabel === `${cityName} GPS`
                        ? 'bg-[#A66A46] text-white border-[#A66A46]'
                        : 'bg-[#F4F3F1] dark:bg-[#26221E] text-[#4B5563] dark:text-[#C5BEB5] border-[#E6E2DC] dark:border-[#36302A]'
                      }`}
                  >
                    {cityName} GPS
                  </button>
                ))}
              </div>
              {filters.lat !== '' && (
                <Select
                  label="Max GPS Distance"
                  value={filters.maxDistanceKm}
                  onChange={(e) => handleChange('maxDistanceKm', e.target.value)}
                  placeholder="Any distance"
                  options={[
                    { value: '5', label: 'Within 5 km' },
                    { value: '10', label: 'Within 10 km' },
                    { value: '25', label: 'Within 25 km' },
                    { value: '50', label: 'Within 50 km' }
                  ]}
                />
              )}
            </div>

            {/* Skill, Experience & Rating */}
            <div className="pt-4 border-t border-[#EFECE7] dark:border-[#2F2A25] space-y-3">
              <Input
                label="Specific Skill"
                placeholder="e.g. Wiring, AC"
                value={filters.skill}
                onChange={(e) => handleChange('skill', e.target.value)}
              />
              <Select
                label="Min Experience"
                value={filters.minExperience}
                onChange={(e) => handleChange('minExperience', e.target.value)}
                placeholder="Any Experience"
                options={[
                  { value: '1', label: '1+ Years' },
                  { value: '3', label: '3+ Years' },
                  { value: '5', label: '5+ Years' },
                  { value: '8', label: '8+ Years' }
                ]}
              />
              <Select
                label="Minimum Rating"
                value={filters.minRating}
                onChange={(e) => handleChange('minRating', e.target.value)}
                placeholder="Any Rating"
                options={[
                  { value: '4.5', label: '4.5★ & up' },
                  { value: '4', label: '4.0★ & up' },
                  { value: '3', label: '3.0★ & up' }
                ]}
              />
            </div>
          </aside>

          {/* Right Main Content */}
          <div className="lg:col-span-9 space-y-5">
            {/* Top Controls Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SearchBar
                value={filters.search}
                onChange={(e) => handleChange('search', e.target.value)}
                placeholder="Search by worker name, skill, or service..."
                className="sm:w-80"
              />

              <div className="flex flex-wrap items-center gap-3">
                {/* Grid / Map Toggle */}
                <div className="inline-flex rounded-lg border border-[#E6E2DC] dark:border-[#2F2A25] bg-white dark:bg-[#1E1B18] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${viewMode === 'grid'
                        ? 'bg-[#A66A46] text-white'
                        : 'text-[#5C5750] dark:text-[#C5BEB5] hover:text-[#1A1A1A]'
                      }`}
                  >
                    <LayoutGrid size={14} /> Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('map')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${viewMode === 'map'
                        ? 'bg-[#A66A46] text-white'
                        : 'text-[#5C5750] dark:text-[#C5BEB5] hover:text-[#1A1A1A]'
                      }`}
                  >
                    <MapIcon size={14} /> GPS Map
                  </button>
                </div>

                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#737373] dark:text-[#A39B91] whitespace-nowrap">
                    Sort by:
                  </span>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleChange('sort', e.target.value)}
                    className="bg-white dark:bg-[#1E1B18] border border-[#DFDBD4] dark:border-[#36302A] focus:border-[#A66A46] rounded-lg px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F2EE] focus:outline-none"
                  >
                    <option value="rating">Highest Ratings</option>
                    <option value="most_booked">Most Booked</option>
                    <option value="newest">Newest Providers</option>
                    <option value="experience">Most Experienced</option>
                    {filters.lat !== '' && <option value="nearest">Nearest Distance (GPS)</option>}
                    <option value="price_low">Rate: Low to High</option>
                    <option value="price_high">Rate: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filters Bar */}
            {activeChips.length > 0 && (
              <div className="bg-[#F4F3F1] dark:bg-[#26221E] border border-[#E6E2DC] dark:border-[#36302A] rounded-lg px-4 py-2.5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#5C5750] dark:text-[#B5AEA5] mr-1">Active Filters:</span>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#1E1B18] border border-[#E0DDD8] dark:border-[#3A342E] text-xs font-medium text-[#1A1A1A] dark:text-[#F5F2EE] hover:border-[#A66A46] transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X size={12} className="text-[#737373]" />
                  </button>
                ))}
              </div>
            )}

            {/* Section Heading */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-[#F5F2EE] tracking-tight">
                Reliable home repair and skilled services
              </h1>
              <span className="text-xs font-semibold text-[#737373] dark:text-[#A39B91]">
                {pagination.total || workers.length} verified professionals
              </span>
            </div>

            {loading ? (
              <Loader text="Finding verified professionals..." />
            ) : workers.length === 0 ? (
              <EmptyState
                title="No matching verified workers found"
                description="Try widening your city, GPS radius, or rate filters."
                actionText="Reset Filters"
                onAction={resetFilters}
              />
            ) : viewMode === 'map' ? (
              <WorkerMapView
                workers={workers}
                userCoords={userCoords}
                maxDistanceKm={filters.maxDistanceKm}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {workers.map((worker) => (
                    <WorkerCard key={worker._id} worker={worker} />
                  ))}
                </div>
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
                  className="mt-6"
                />
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default SearchWorkers;