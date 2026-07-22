import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLocation } from '../context/LocationContext';
import api from '../services/api';
import { ServiceCategory, ProviderProfile } from '../types';
import { ProviderCard } from '../components/ProviderCard';
import { BookingModal } from '../components/BookingModal';
import {
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  Wrench,
  Wind,
  Car,
  Laptop,
  Smartphone,
  Hammer,
  Sparkles,
  Star,
  CheckCircle2,
  Users,
  Clock,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = {
  Wrench,
  Zap,
  Wind,
  Car,
  Laptop,
  Smartphone,
  Hammer,
  Sparkles,
};

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { locationName, lat, lng } = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [topProviders, setTopProviders] = useState<ProviderProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Booking modal state
  const [bookingProvider, setBookingProvider] = useState<ProviderProfile | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, provRes] = await Promise.all([
          api.get('/categories'),
          api.get('/providers?verifiedOnly=true&sortBy=rating'),
        ]);

        setCategories(catRes.data);
        setTopProviders(provRes.data.slice(0, 6));
      } catch (err) {
        console.error('Failed to load landing page data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [lat, lng]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('q', searchQuery);
    if (selectedCategory) params.append('category', selectedCategory);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-teal-950 to-slate-900 text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-300 backdrop-blur-md mb-6">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>100% Verified Local Professionals in Tamil Nadu</span>
          </div>

          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl max-w-4xl mx-auto leading-tight">
            Need a trusted local expert? <span className="bg-gradient-to-r from-teal-300 via-emerald-400 to-teal-200 bg-clip-text text-transparent">We've got you covered.</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Find verified plumbers, electricians, mechanics, AC repair technicians, and laptop experts near you in minutes.
          </p>

          {/* Search Box Card */}
          <div className="mt-10 mx-auto max-w-4xl rounded-3xl bg-white/10 p-3 backdrop-blur-xl border border-white/20 shadow-2xl">
            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row items-center gap-2">
              
              {/* Query input */}
              <div className="flex flex-1 items-center gap-2 rounded-2xl bg-white px-4 py-3 text-slate-800 w-full">
                <Search className="h-5 w-5 text-teal-600 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="What service do you need? (e.g. Tap leak, AC wash)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none placeholder:text-slate-400"
                />
              </div>

              {/* Category dropdown */}
              <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-slate-800 w-full md:w-56">
                <Wrench className="h-5 w-5 text-slate-400 flex-shrink-0" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search CTA */}
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-500/30 hover:from-teal-600 hover:to-emerald-600 transition-all w-full md:w-auto"
              >
                <span>Find Services</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-300">
              <MapPin className="h-3.5 w-3.5 text-teal-400" />
              <span>Current Search Radius: <strong className="text-white font-semibold">{locationName}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="py-16 sm:py-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Explore Services</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Popular Service Categories</h2>
          </div>
          <Link
            to="/categories"
            className="mt-4 sm:mt-0 flex items-center gap-1 text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            <span>View All Categories</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {categories.map((cat) => {
            const IconComponent = CATEGORY_ICONS[cat.iconName] || Wrench;

            return (
              <div
                key={cat.id}
                onClick={() => navigate(`/search?category=${cat.slug}`)}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-teal-500 hover:-translate-y-1 transition-all cursor-pointer overflow-hidden"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors shadow-inner">
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900 group-hover:text-teal-700 text-base">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-400 group-hover:text-teal-600">
                  <span>{cat._count?.services || 5}+ Specialists</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-slate-900 py-16 sm:py-24 text-white relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-400">Simple 4-Step Process</span>
            <h2 className="text-3xl font-black text-white sm:text-4xl mt-1">How Namma Ooru Helper Works</h2>
            <p className="mt-3 text-slate-400 text-sm">Getting local doorstep service done has never been faster or easier.</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Search & Filter',
                desc: 'Type your requirement or select a category. Filter by neighborhood distance and rating.',
              },
              {
                step: '02',
                title: 'Choose a Provider',
                desc: 'Compare transparent price estimates, customer reviews, verified badges, and working hours.',
              },
              {
                step: '03',
                title: 'Book & Chat',
                desc: 'Select your convenient time slot and address. Chat in real-time with your provider.',
              },
              {
                step: '04',
                title: 'Get It Done',
                desc: 'The technician arrives at your doorstep, completes the repair, and you pay directly!',
              },
            ].map((item, idx) => (
              <div key={idx} className="relative rounded-3xl bg-slate-800/60 p-6 border border-slate-700/50 backdrop-blur-sm">
                <span className="text-4xl font-black text-teal-500/40 block mb-2">{item.step}</span>
                <h3 className="font-extrabold text-lg text-white mb-2">{item.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-16 sm:py-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-teal-600">The Local Advantage</span>
            <h2 className="text-3xl font-black text-slate-900 sm:text-4xl mt-1">
              Why Choose Namma Ooru Helper?
            </h2>
            <p className="mt-4 text-slate-600 text-sm leading-relaxed">
              We eliminate the uncertainty of finding local technicians. Every service provider listed is background-checked, locally situated in your neighborhood, and holds transparent pricing.
            </p>

            <div className="mt-8 space-y-4">
              {[
                { title: 'Verified Professionals', desc: 'Government ID and skill checks before listing.' },
                { title: 'Nearby Services', desc: 'Find technicians within 2-5 km for rapid doorstep response.' },
                { title: 'Transparent Pricing', desc: 'See upfront labor estimates with no hidden surprise costs.' },
                { title: 'Ratings & Authentic Reviews', desc: 'Reviews from customers who completed real bookings.' },
                { title: 'Quick & Flexible Booking', desc: 'Schedule same-day or future time slots with live tracking.' },
              ].map((feat, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-700 mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{feat.title}</h4>
                    <p className="text-xs text-slate-500">{feat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-3xl bg-gradient-to-tr from-teal-600 to-emerald-600 p-8 text-white shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md text-white font-black text-xl">
                  4.9★
                </div>
                <div>
                  <h4 className="font-extrabold text-lg text-white">Top Rated Marketplace</h4>
                  <p className="text-xs text-teal-100">Over 12,000+ completed local services</p>
                </div>
              </div>

              <blockquote className="rounded-2xl bg-white/10 p-5 backdrop-blur-md text-sm text-teal-50 italic">
                "Finding a plumber in Velachery during monsoon waterlogs was always tough. Namma Ooru Helper connected me with Selvam Plumbing within 10 minutes!"
              </blockquote>

              <div className="grid grid-cols-2 gap-4 border-t border-white/20 pt-4 text-center">
                <div>
                  <span className="block text-2xl font-black text-white">500+</span>
                  <span className="text-xs text-teal-100">Active Technicians</span>
                </div>
                <div>
                  <span className="block text-2xl font-black text-white">98%</span>
                  <span className="text-xs text-teal-100">Satisfaction Rate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROVIDERS */}
      <section className="bg-slate-100 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-600">Top Rated</span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Featured Verified Experts</h2>
            </div>
            <Link
              to="/search"
              className="mt-4 sm:mt-0 flex items-center gap-1 text-sm font-bold text-teal-700 hover:text-teal-800"
            >
              <span>Explore All Providers</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {topProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                onBookNow={(p) => {
                  setBookingProvider(p);
                  setIsBookingOpen(true);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* BOOKING MODAL */}
      <BookingModal
        provider={bookingProvider}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />
    </div>
  );
};
