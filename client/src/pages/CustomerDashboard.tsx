import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Booking, Favorite } from '../types';
import { StatusStepper } from '../components/StatusStepper';
import { ChatModal } from '../components/ChatModal';
import { RatingStars } from '../components/RatingStars';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Heart,
  MessageSquare,
  Star,
  MapPin,
  XCircle,
  AlertCircle,
} from 'lucide-react';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  // Chat modal state
  const [activeChatBooking, setActiveChatBooking] = useState<Booking | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Review modal state
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, favoritesRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/favorites'),
      ]);
      setBookings(bookingsRes.data);
      setFavorites(favoritesRes.data);
    } catch (err) {
      console.error('Failed to load customer dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.put(`/bookings/${bookingId}/status`, { status: 'CANCELLED' });
      fetchDashboardData();
    } catch (err) {
      alert('Failed to cancel booking.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    try {
      setReviewSubmitting(true);
      setReviewError('');
      await api.post('/reviews', {
        bookingId: reviewBooking.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewBooking(null);
      setReviewComment('');
      fetchDashboardData();
    } catch (err: any) {
      setReviewError(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const activeBookings = bookings.filter((b) =>
    ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Header */}
        <div className="rounded-3xl bg-gradient-to-r from-teal-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl mb-8">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name}`}
              alt={user?.name}
              className="h-16 w-16 rounded-2xl bg-teal-800 object-cover ring-2 ring-teal-400"
            />
            <div>
              <h1 className="text-2xl font-black text-white sm:text-3xl">
                Vanakkam, {user?.name.split(' ')[0]}!
              </h1>
              <p className="text-xs text-slate-300 mt-1">Customer Dashboard & Active Service Tracking</p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 border-t border-slate-800 pt-6">
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-md">
              <span className="text-xs text-slate-400 block">Total Bookings</span>
              <strong className="text-xl font-black text-white">{bookings.length}</strong>
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-md">
              <span className="text-xs text-slate-400 block">Active Requests</span>
              <strong className="text-xl font-black text-teal-400">{activeBookings.length}</strong>
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-md">
              <span className="text-xs text-slate-400 block">Completed</span>
              <strong className="text-xl font-black text-emerald-400">
                {bookings.filter((b) => b.status === 'COMPLETED').length}
              </strong>
            </div>
            <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-md">
              <span className="text-xs text-slate-400 block">Saved Favorites</span>
              <strong className="text-xl font-black text-rose-400">{favorites.length}</strong>
            </div>
          </div>
        </div>

        {/* Active Bookings Live Tracking */}
        <div className="space-y-6 mb-12">
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Clock className="h-5 w-5 text-teal-600" />
            Live Active Service Trackers
          </h2>

          {loading ? (
            <div className="h-40 rounded-3xl bg-slate-200 animate-pulse" />
          ) : activeBookings.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-400">
              <p className="text-sm font-medium">No active bookings right now.</p>
            </div>
          ) : (
            activeBookings.map((b) => (
              <div key={b.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                      Booking #{b.id.slice(0, 8)}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">{b.serviceTitle}</h3>
                    <p className="text-xs text-slate-500">Provider: {b.provider?.providerProfile?.businessName || b.provider?.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveChatBooking(b);
                        setIsChatOpen(true);
                      }}
                      className="flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-700 hover:bg-teal-100"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Live Chat</span>
                    </button>
                    {b.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancelBooking(b.id)}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Progress Stepper */}
                <StatusStepper status={b.status} />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-teal-600" />
                    <span>{b.address}</span>
                  </div>
                  <div className="font-extrabold text-slate-900">Total Price: ₹{b.totalPrice}</div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Booking History */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm mb-12">
          <h2 className="text-xl font-extrabold text-slate-900 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-teal-600" />
            Booking History & Reviews
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-bold text-slate-900">{b.serviceTitle}</td>
                    <td className="px-4 py-3">{b.provider?.providerProfile?.businessName || b.provider?.name}</td>
                    <td className="px-4 py-3">{b.date} ({b.timeSlot})</td>
                    <td className="px-4 py-3 font-semibold">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                        b.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">₹{b.totalPrice}</td>
                    <td className="px-4 py-3 text-right">
                      {b.status === 'COMPLETED' && !b.review && (
                        <button
                          onClick={() => setReviewBooking(b)}
                          className="rounded-xl bg-amber-500 px-3 py-1 text-[11px] font-bold text-white shadow hover:bg-amber-600"
                        >
                          Write Review
                        </button>
                      )}
                      {b.review && (
                        <span className="text-[11px] font-semibold text-emerald-600">★ Reviewed ({b.review.rating}★)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Real-time Chat Modal */}
      <ChatModal
        booking={activeChatBooking}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />

      {/* Review Submission Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Leave a Review</h3>
            <p className="text-xs text-slate-500">for {reviewBooking.serviceTitle}</p>

            {reviewError && (
              <div className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">{reviewError}</div>
            )}

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Star Rating</label>
                <RatingStars
                  rating={reviewRating}
                  size={24}
                  interactive={true}
                  onRatingChange={(r) => setReviewRating(r)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Feedback</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Share details about punctuality, quality of work, and politeness..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 p-3 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="flex-1 rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="flex-1 rounded-xl bg-teal-600 py-2.5 text-xs font-bold text-white shadow hover:bg-teal-700"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
