import React from 'react';
import { ShieldCheck, Heart, MapPin, Users, Wrench } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-600 text-white shadow-xl">
            <Wrench className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-black text-slate-900">About Namma Ooru Helper</h1>
          <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Empowering Tamil Nadu communities by connecting residents directly with background-verified local service providers.
          </p>
        </div>

        {/* Story Section */}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">Our Mission</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Finding reliable plumbers, electricians, mechanics, and technicians in Indian urban areas shouldn't depend on informal word-of-mouth or unverified directory numbers. 
            Namma Ooru Helper brings structure, transparency, and trust to the hyperlocal local services marketplace.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            Whether you need emergency drainage clearance in T. Nagar, an inverter short circuit fix in Velachery, or an AC wet wash in Adyar, our platform enables instant discovery, live tracking, fair pricing, and real-time communication.
          </p>
        </div>

        {/* Pillars */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <ShieldCheck className="h-8 w-8 text-teal-600 mb-3" />
            <h3 className="font-extrabold text-slate-900 text-base">Verified Professionals</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Every provider undergoes identity and skill checks prior to platform verification.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <MapPin className="h-8 w-8 text-teal-600 mb-3" />
            <h3 className="font-extrabold text-slate-900 text-base">Hyperlocal Discovery</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Find technicians within 2-5 km radius for faster response times.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <Heart className="h-8 w-8 text-teal-600 mb-3" />
            <h3 className="font-extrabold text-slate-900 text-base">Fair & Transparent</h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Upfront price estimates with no hidden surprise platform markups.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
