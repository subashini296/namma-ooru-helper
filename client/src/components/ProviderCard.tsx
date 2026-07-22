import React from 'react';
import { Link } from 'react-router-dom';
import { ProviderProfile } from '../types';
import { RatingStars } from './RatingStars';
import { MapPin, ShieldCheck, Clock, ArrowRight } from 'lucide-react';

interface ProviderCardProps {
  provider: ProviderProfile;
  onBookNow?: (provider: ProviderProfile) => void;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onBookNow }) => {
  const primaryCategory =
    provider.services && provider.services.length > 0 && provider.services[0].category
      ? provider.services[0].category.name
      : 'Local Expert';

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-xl hover:border-teal-300 hover:-translate-y-1 transition-all">
      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={
                  provider.user?.avatar ||
                  `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(provider.businessName)}`
                }
                alt={provider.businessName}
                className="h-14 w-14 rounded-2xl bg-teal-50 object-cover ring-2 ring-slate-100"
              />
              {provider.isAvailable && (
                <span
                  className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500"
                  title="Available Now"
                />
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-slate-900 group-hover:text-teal-700 transition-colors text-base">
                  {provider.businessName}
                </h3>
                {provider.isVerified && (
                  <span
                    className="inline-flex items-center gap-0.5 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700 border border-teal-200"
                    title="Verified Service Provider"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 fill-teal-600 text-white" />
                    Verified
                  </span>
                )}
              </div>
              <span className="inline-block mt-0.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                {primaryCategory}
              </span>
            </div>
          </div>
        </div>

        {/* Bio & Details */}
        <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {provider.bio || 'Professional doorstep services available in your neighborhood.'}
        </p>

        {/* Location & Experience Info */}
        <div className="mt-4 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-500 border-y border-slate-100 py-2.5">
          <div className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-teal-600" />
            <span className="font-medium text-slate-700">{provider.area}</span>
            {provider.distanceKm !== undefined && (
              <span className="text-teal-700 font-semibold">({provider.distanceKm} km away)</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>{provider.experienceYears} yrs exp</span>
          </div>
        </div>

        {/* Ratings & Price */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <RatingStars rating={provider.rating} size={14} />
            <span className="text-xs font-bold text-slate-800">{provider.rating}</span>
            <span className="text-xs text-slate-400">({provider.reviewCount})</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Price Estimate</span>
            <p className="text-sm font-extrabold text-slate-900">
              ₹{provider.minPrice} - ₹{provider.maxPrice}
            </p>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="mt-5 flex items-center gap-2 pt-2">
        <Link
          to={`/providers/${provider.id}`}
          className="flex-1 rounded-xl border border-slate-200 bg-white py-2 text-center text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all"
        >
          View Profile
        </Link>
        <button
          onClick={() => onBookNow && onBookNow(provider)}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-2 text-xs font-bold text-white shadow-sm hover:bg-teal-700 transition-all"
        >
          <span>Book Now</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
