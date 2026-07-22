import React, { useState } from 'react';
import { ProviderProfile, Service } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, Clock, MapPin, CheckCircle, AlertCircle } from 'lucide-react';

interface BookingModalProps {
  provider: ProviderProfile | null;
  isOpen: boolean;
  onClose: () => void;
  preSelectedService?: Service | null;
}

const TIME_SLOTS = [
  '08:00 AM - 09:30 AM',
  '09:30 AM - 11:00 AM',
  '11:00 AM - 12:30 PM',
  '02:00 PM - 03:30 PM',
  '03:30 PM - 05:00 PM',
  '05:00 PM - 06:30 PM',
  '06:30 PM - 08:00 PM',
];

export const BookingModal: React.FC<BookingModalProps> = ({
  provider,
  isOpen,
  onClose,
  preSelectedService,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [selectedService, setSelectedService] = useState<Service | null>(
    preSelectedService || (provider?.services && provider.services.length > 0 ? provider.services[0] : null)
  );
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[1]);
  const [address, setAddress] = useState<string>('');
  const [issueDescription, setIssueDescription] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);

  if (!isOpen || !provider) return null;

  const calculatedPrice = selectedService ? selectedService.price : provider.minPrice;
  const serviceTitle = selectedService ? selectedService.title : 'General Doorstep Service';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=book');
      return;
    }

    if (!address.trim()) {
      setError('Please enter your full service address.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      await api.post('/bookings', {
        providerProfileId: provider.id,
        serviceId: selectedService?.id,
        serviceTitle,
        date,
        timeSlot,
        address,
        issueDescription,
        totalPrice: calculatedPrice,
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        navigate('/my-bookings');
      }, 1800);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to place booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">Book Service</h3>
            <p className="text-xs text-slate-500">with {provider.businessName}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle className="h-10 w-10" />
            </div>
            <h4 className="font-bold text-xl text-slate-900">Booking Confirmed!</h4>
            <p className="text-sm text-slate-600">
              Your service request has been sent to {provider.businessName}. You can track status live in your dashboard.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
                <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Select Specific Service */}
            {provider.services && provider.services.length > 0 && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Select Service Option
                </label>
                <div className="space-y-2">
                  {provider.services.map((svc) => (
                    <div
                      key={svc.id}
                      onClick={() => setSelectedService(svc)}
                      className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                        selectedService?.id === svc.id
                          ? 'border-teal-600 bg-teal-50/50 ring-2 ring-teal-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{svc.title}</p>
                        <p className="text-xs text-slate-500">{svc.description}</p>
                      </div>
                      <span className="font-extrabold text-teal-700 text-sm whitespace-nowrap">₹{svc.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Date & Time Slot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Service Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none"
                    required
                  />
                  <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Service Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Your Doorstep Address
              </label>
              <div className="relative">
                <textarea
                  rows={2}
                  placeholder="e.g. Flat 3B, Lake View Apartments, 42 Usman Road, T. Nagar"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Problem Details */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Issue Description / Special Notes
              </label>
              <textarea
                rows={2}
                placeholder="Describe the issue (e.g. Kitchen tap leaking continuously)"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:bg-white focus:border-teal-600 focus:outline-none"
              />
            </div>

            {/* Price Summary */}
            <div className="rounded-2xl bg-slate-100 p-4 flex items-center justify-between border border-slate-200">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase">Estimated Total</span>
                <p className="text-xs text-slate-600 font-medium">Pay directly after service completion</p>
              </div>
              <span className="text-xl font-extrabold text-slate-900">₹{calculatedPrice}</span>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 py-3 font-bold text-white shadow-lg shadow-teal-500/25 hover:from-teal-700 hover:to-emerald-700 disabled:opacity-50 transition-all text-sm"
            >
              {submitting ? 'Confirming Booking...' : 'Confirm & Request Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
