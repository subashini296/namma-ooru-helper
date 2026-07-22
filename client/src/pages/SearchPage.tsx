import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { ProviderProfile, ServiceCategory } from '../types';
import { ProviderCard } from '../components/ProviderCard';
import { MapView } from '../components/MapView';
import { BookingModal } from '../components/BookingModal';
import { useLocation } from '../context/LocationContext';
import {
  Search,
  MapPin,
  Filter,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  Star,
  CheckCircle,
  X,
} from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lat, lng, locationName } = useLocation();

  // Filters state
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [maxDistance, setMaxDistance] = useState(searchParams.get('maxDistance') || '25');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [availableOnly, setAvailableOnly] = useState(searchParams.get('availableOnly') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'rating');

  // View state
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [isFilterMobileOpen, setIsFilterMobileOpen] = useState(false);

  // Data state
  const [providers, setProviders] = useState<ProviderProfile[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking Modal
  const [bookingProvider, setBookingProvider] = useState<ProviderProfile | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (q) params.append('q', q);
      if (category) params.append('category', category);
      if (area) params.append('area', area);
      if (minRating) params.append('minRating', minRating);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (maxDistance) params.append('maxDistance', maxDistance);
      if (verifiedOnly) params.append('verifiedOnly', 'true');
      if (availableOnly) params.append('availableOnly', 'true');
      if (sortBy) params.append('sortBy', sortBy);

      params.append('lat', lat.toString());
      params.append('lng', lng.toString());

      const res = await api.get(`/providers?${params.toString()}`);
      setProviders(res.data);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [q, category, area, minRating, maxPrice, maxDistance, verifiedOnly, availableOnly, sortBy, lat, lng]);

  const clearFilters = () => {
    setQ('');
    setCategory('');
    setArea('');
    setMinRating('');
    setMaxPrice('');
    setMaxDistance('25');
    setVerifiedOnly(false);
    setAvailableOnly(false);
    setSortBy('rating');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Top Header & Search Bar */}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row items-center gap-3">
            
            {/* Search Input */}
            <div className="flex flex-1 items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 w-full">
              <Search className="h-4 w-4 text-teal-600 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search services or provider name..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
              />
              {q && (
                <button onClick={() => setQ('')} className="text-slate-400 hover:text-slate-600">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 w-full md:w-56">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort options */}
            <div className="flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2.5 w-full md:w-48">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="rating">Sort: Highest Rated</option>
                <option value="nearest">Sort: Nearest First</option>
                <option value="price_asc">Sort: Price (Low to High)</option>
                <option value="price_desc">Sort: Price (High to Low)</option>
                <option value="reviews">Sort: Most Reviewed</option>
              </select>
            </div>

            {/* List vs Map Toggle */}
            <div className="flex items-center rounded-2xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'list' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="h-4 w-4" />
                <span>List</span>
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === 'map' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapIcon className="h-4 w-4" />
                <span>Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Layout (Sidebar Filters + Results) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-teal-600" />
                Filters
              </h3>
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-teal-600 hover:text-teal-800"
              >
                Reset All
              </button>
            </div>

            {/* Distance Slider */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                <span>Max Distance</span>
                <span className="text-teal-700">{maxDistance} km</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={maxDistance}
                onChange={(e) => setMaxDistance(e.target.value)}
                className="w-full accent-teal-600 cursor-pointer"
              />
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Minimum Rating
              </label>
              <div className="space-y-1.5">
                {[
                  { label: 'Any Rating', val: '' },
                  { label: '4.5★ & Above', val: '4.5' },
                  { label: '4.0★ & Above', val: '4.0' },
                  { label: '3.5★ & Above', val: '3.5' },
                ].map((item) => (
                  <label key={item.val} className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="minRating"
                      checked={minRating === item.val}
                      onChange={() => setMinRating(item.val)}
                      className="accent-teal-600"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Cap */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Max Price (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 1500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:border-teal-600 focus:outline-none"
              />
            </div>

            {/* Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="rounded accent-teal-600"
                />
                <span>Verified Providers Only</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                  className="rounded accent-teal-600"
                />
                <span>Available Now</span>
              </label>
            </div>
          </div>

          {/* Results Grid / Map */}
          <div className="lg:col-span-3">
            
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-semibold text-slate-500">
                Found <strong className="text-slate-900">{providers.length}</strong> service providers near{' '}
                <span className="text-teal-700 font-bold">{locationName}</span>
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : providers.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
                <Search className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="font-bold text-slate-900 text-lg">No service providers found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try broadening your distance slider or resetting your active search filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-teal-700"
                >
                  Reset Filters
                </button>
              </div>
            ) : viewMode === 'list' ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {providers.map((p) => (
                  <ProviderCard
                    key={p.id}
                    provider={p}
                    onBookNow={(prov) => {
                      setBookingProvider(prov);
                      setIsBookingOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <MapView
                providers={providers}
                centerLat={lat}
                centerLng={lng}
                onBookNow={(prov) => {
                  setBookingProvider(prov);
                  setIsBookingOpen(true);
                }}
              />
            )}
          </div>
        </div>
      </div>

      <BookingModal
        provider={bookingProvider}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
};
