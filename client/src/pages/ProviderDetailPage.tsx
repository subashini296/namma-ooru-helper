import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { ProviderProfile, Service } from '../types';
import { RatingStars } from '../components/RatingStars';
import { MapView } from '../components/MapView';
import { BookingModal } from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import {
  MapPin,
  ShieldCheck,
  Clock,
  Phone,
  Heart,
  Calendar,
  CheckCircle,
  Wrench,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';

export const ProviderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/providers/${id}`);
        setProvider(res.data);
      } catch (err) {
        console.error('Failed to load provider profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!provider) return;

    try {
      const res = await api.post('/favorites/toggle', { providerProfileId: provider.id });
      setIsFavorite(res.data.isFavorite);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-800">Provider profile not found</h2>
        <button
          onClick={() => navigate('/search')}
          className="mt-4 rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white"
        >
          Back to Search
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Results</span>
        </button>

        {/* Hero Provider Header Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            <div className="flex items-start gap-5">
              <img
                src={
                  provider.user?.avatar ||
                  `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(provider.businessName)}`
                }
                alt={provider.businessName}
                className="h-20 w-20 rounded-3xl bg-teal-50 object-cover ring-4 ring-slate-100 shadow-md"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                    {provider.businessName}
                  </h1>
                  {provider.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700 border border-teal-200">
                      <ShieldCheck className="h-4 w-4 fill-teal-600 text-white" />
                      Verified Partner
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-teal-600" />
                    <span>{provider.address}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{provider.workingHours}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <RatingStars rating={provider.rating} size={16} />
                    <span className="text-sm font-extrabold text-slate-900">{provider.rating}</span>
                    <span className="text-xs text-slate-500">({provider.reviewCount} reviews)</span>
                  </div>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs font-bold text-emerald-600">
                    {provider.isAvailable ? '● Available Today' : 'Busy'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleToggleFavorite}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-all ${
                  isFavorite
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
                title="Save to Favorites"
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-rose-600' : ''}`} />
              </button>

              <a
                href={`tel:${provider.user?.phone || '+919876543210'}`}
                className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-teal-600" />
                <span>Call Provider</span>
              </a>

              <button
                onClick={() => {
                  setSelectedService(null);
                  setIsBookingOpen(true);
                }}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-teal-500/25 hover:from-teal-700 hover:to-emerald-700"
              >
                <Calendar className="h-4 w-4" />
                <span>Book Service</span>
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* About */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-lg mb-3">About the Business</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {provider.bio || 'Professional doorstep services across Chennai.'}
              </p>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div>
                  <span className="text-slate-400 block">Experience</span>
                  <strong className="text-slate-900 font-bold text-sm">{provider.experienceYears} Years</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Price Range</span>
                  <strong className="text-slate-900 font-bold text-sm">₹{provider.minPrice} - ₹{provider.maxPrice}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">City</span>
                  <strong className="text-slate-900 font-bold text-sm">{provider.city}</strong>
                </div>
              </div>
            </div>

            {/* Offered Services */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-lg mb-4">Offered Services & Rate Card</h3>
              
              <div className="space-y-3">
                {provider.services?.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-4 hover:border-teal-200 transition-all gap-3"
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{svc.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                      {svc.durationEstimate && (
                        <span className="inline-block mt-2 text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                          Est. Duration: {svc.durationEstimate}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2">
                      <span className="text-base font-black text-slate-900">₹{svc.price}</span>
                      <button
                        onClick={() => {
                          setSelectedService(svc);
                          setIsBookingOpen(true);
                        }}
                        className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                      >
                        Book This
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-lg mb-4">
                Verified Reviews ({provider.reviews?.length || 0})
              </h3>

              {provider.reviews && provider.reviews.length > 0 ? (
                <div className="space-y-4">
                  {provider.reviews.map((rev) => (
                    <div key={rev.id} className="rounded-2xl bg-slate-50 p-4 border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={rev.customer?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${rev.customer?.name}`}
                            alt={rev.customer?.name}
                            className="h-8 w-8 rounded-full bg-white object-cover"
                          />
                          <div>
                            <p className="font-bold text-slate-900 text-xs">{rev.customer?.name}</p>
                            <span className="text-[10px] text-slate-400">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating} size={14} />
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-normal">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No reviews submitted yet.</p>
              )}
            </div>
          </div>

          {/* Sidebar Location Map */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-base mb-3">Service Location Map</h3>
              <div className="h-64 rounded-2xl overflow-hidden">
                <MapView
                  providers={[provider]}
                  centerLat={provider.lat}
                  centerLng={provider.lng}
                  zoom={14}
                />
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Operating out of <strong>{provider.area}</strong>, covering surrounding areas up to 10 km.
              </p>
            </div>
          </div>
        </div>
      </div>

      <BookingModal
        provider={provider}
        preSelectedService={selectedService}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
};
