import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Booking, ProviderProfile } from '../types';
import { ChatModal } from '../components/ChatModal';
import { RatingStars } from '../components/RatingStars';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Star,
  MessageSquare,
  Power,
  Wrench,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export const ProviderDashboard: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profile, setProfile] = useState<ProviderProfile | null>(user?.providerProfile || null);
  const [isAvailable, setIsAvailable] = useState<boolean>(user?.providerProfile?.isAvailable ?? true);
  const [loading, setLoading] = useState(true);

  // Chat modal
  const [activeChatBooking, setActiveChatBooking] = useState<Booking | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState<'requests' | 'analytics' | 'settings'>('requests');

  // Profile Edit State
  const [businessName, setBusinessName] = useState(profile?.businessName || user?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [minPrice, setMinPrice] = useState(profile?.minPrice || 300);
  const [maxPrice, setMaxPrice] = useState(profile?.maxPrice || 2000);
  const [workingHours, setWorkingHours] = useState(profile?.workingHours || '9:00 AM - 7:00 PM');
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchProviderData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, meRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/auth/me'),
      ]);
      setBookings(bookingsRes.data);
      if (meRes.data.user?.providerProfile) {
        const provProf = meRes.data.user.providerProfile;
        setProfile(provProf);
        setIsAvailable(provProf.isAvailable);
        setBusinessName(provProf.businessName);
        setBio(provProf.bio || '');
        setMinPrice(provProf.minPrice);
        setMaxPrice(provProf.maxPrice);
        setWorkingHours(provProf.workingHours);
      }
    } catch (err) {
      console.error('Failed to load provider data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviderData();
  }, []);

  const handleToggleAvailability = async () => {
    try {
      const nextState = !isAvailable;
      setIsAvailable(nextState);
      await api.put('/providers/availability', { isAvailable: nextState });
    } catch (err) {
      console.error('Failed to toggle availability:', err);
      setIsAvailable(!isAvailable);
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status: newStatus });
      fetchProviderData();
    } catch (err) {
      alert('Failed to update booking status');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      await api.put('/providers/profile', {
        businessName,
        bio,
        minPrice,
        maxPrice,
        workingHours,
      });
      alert('Business profile updated successfully!');
      fetchProviderData();
    } catch (err) {
      alert('Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Metrics
  const pendingRequests = bookings.filter((b) => b.status === 'PENDING');
  const activeJobs = bookings.filter((b) => ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status));
  const completedJobs = bookings.filter((b) => b.status === 'COMPLETED');
  const totalEarnings = completedJobs.reduce((sum, b) => sum + b.totalPrice, 0);

  // Earnings Chart Data
  const chartData = [
    { name: 'Mon', earnings: 1200 },
    { name: 'Tue', earnings: 1850 },
    { name: 'Wed', earnings: 900 },
    { name: 'Thu', earnings: 2400 },
    { name: 'Fri', earnings: 3100 },
    { name: 'Sat', earnings: 4200 },
    { name: 'Sun', earnings: 2800 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Banner */}
        <div className="rounded-3xl bg-slate-900 p-6 sm:p-8 text-white shadow-xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
              alt={user?.name}
              className="h-16 w-16 rounded-2xl bg-teal-800 object-cover ring-2 ring-teal-400"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white sm:text-3xl">
                  {profile?.businessName || user?.name}
                </h1>
                {profile?.isVerified && (
                  <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 text-xs font-bold text-teal-300 border border-teal-500/30">
                    ✓ Verified Partner
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Service Provider Dashboard & Booking Requests</p>
            </div>
          </div>

          {/* Availability Toggle Button */}
          <button
            onClick={handleToggleAvailability}
            className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold shadow-lg transition-all ${
              isAvailable
                ? 'bg-emerald-500 text-white shadow-emerald-500/25 hover:bg-emerald-600'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Power className="h-4 w-4" />
            <span>{isAvailable ? 'Status: AVAILABLE (Online)' : 'Status: AWAY (Offline)'}</span>
          </button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Earnings</span>
            <p className="text-2xl font-black text-slate-900 mt-1">₹{totalEarnings}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Requests</span>
            <p className="text-2xl font-black text-amber-500 mt-1">{pendingRequests.length}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Jobs</span>
            <p className="text-2xl font-black text-emerald-600 mt-1">{completedJobs.length}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Rating</span>
            <p className="text-2xl font-black text-teal-600 mt-1">★ {profile?.rating || '5.0'}</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-200 mb-6 gap-4">
          <button
            onClick={() => setActiveTab('requests')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'requests' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'
            }`}
          >
            Booking Requests ({pendingRequests.length + activeJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'analytics' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'
            }`}
          >
            Earnings Analytics
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'settings' ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500'
            }`}
          >
            Business Profile Settings
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            <h2 className="text-lg font-extrabold text-slate-900">Manage Service Orders</h2>

            {bookings.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-400">
                No booking orders received yet.
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div key={b.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[11px] font-bold text-teal-600 uppercase">
                          Customer: {b.customer?.name} ({b.customer?.phone || 'No phone'})
                        </span>
                        <h3 className="font-extrabold text-slate-900 text-base">{b.serviceTitle}</h3>
                        <p className="text-xs text-slate-500">Address: {b.address}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setActiveChatBooking(b);
                            setIsChatOpen(true);
                          }}
                          className="flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Chat Customer</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                      <div>
                        <span>Date: <strong>{b.date}</strong> ({b.timeSlot})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 block text-[10px]">Fee Amount</span>
                        <span className="font-black text-slate-900 text-sm">₹{b.totalPrice}</span>
                      </div>
                    </div>

                    {/* Status Controller Actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                      {b.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleUpdateBookingStatus(b.id, 'ACCEPTED')}
                            className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-teal-700"
                          >
                            Accept Order
                          </button>
                          <button
                            onClick={() => handleUpdateBookingStatus(b.id, 'REJECTED')}
                            className="rounded-xl bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-200"
                          >
                            Decline
                          </button>
                        </>
                      )}

                      {b.status === 'ACCEPTED' && (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, 'ON_THE_WAY')}
                          className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-teal-700"
                        >
                          Mark Status: On The Way
                        </button>
                      )}

                      {b.status === 'ON_THE_WAY' && (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, 'IN_PROGRESS')}
                          className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow hover:bg-amber-600"
                        >
                          Mark Status: Work In Progress
                        </button>
                      )}

                      {b.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleUpdateBookingStatus(b.id, 'COMPLETED')}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-700"
                        >
                          Mark Completed & Collect Payment
                        </button>
                      )}

                      {b.status === 'COMPLETED' && (
                        <span className="text-xs font-bold text-emerald-600">✓ Completed & Paid</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-extrabold text-slate-900">Weekly Earnings Overview</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip formatter={(value) => [`₹${value}`, 'Earnings']} />
                  <Bar dataKey="earnings" fill="#0d9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Profile Settings Tab */}
        {activeTab === 'settings' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm max-w-2xl">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4">Edit Business Information</h2>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Business Bio / Description</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Price (₹)</label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Max Price (₹)</label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Working Hours</label>
                <input
                  type="text"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-2xl bg-teal-600 px-6 py-3 text-xs font-extrabold text-white shadow hover:bg-teal-700"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        )}
      </div>

      <ChatModal
        booking={activeChatBooking}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
};
