import React from 'react';
import { BookingStatus } from '../types';
import { Clock, CheckCircle2, Truck, Wrench, XCircle } from 'lucide-react';

interface StatusStepperProps {
  status: BookingStatus;
}

const STEPS: { key: BookingStatus; label: string; icon: any }[] = [
  { key: 'PENDING', label: 'Pending', icon: Clock },
  { key: 'ACCEPTED', label: 'Accepted', icon: CheckCircle2 },
  { key: 'ON_THE_WAY', label: 'On The Way', icon: Truck },
  { key: 'IN_PROGRESS', label: 'In Progress', icon: Wrench },
  { key: 'COMPLETED', label: 'Completed', icon: CheckCircle2 },
];

export const StatusStepper: React.FC<StatusStepperProps> = ({ status }) => {
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-rose-700 border border-rose-200">
        <XCircle className="h-5 w-5 flex-shrink-0 text-rose-600" />
        <span className="font-semibold text-sm">
          Booking {status === 'REJECTED' ? 'Rejected by Provider' : 'Cancelled'}
        </span>
      </div>
    );
  }

  const getStepIndex = (st: BookingStatus) => {
    return STEPS.findIndex((s) => s.key === st);
  };

  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full py-4">
      <div className="relative flex items-center justify-between">
        {/* Background track line */}
        <div className="absolute left-0 top-1/2 -z-0 h-1 w-full -translate-y-1/2 bg-slate-200 rounded" />
        {/* Active track line */}
        <div
          className="absolute left-0 top-1/2 -z-0 h-1 -translate-y-1/2 bg-teal-600 rounded transition-all duration-500"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center gap-1.5 bg-slate-50 px-1">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
                  isDone
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : isCurrent
                    ? 'border-teal-600 bg-white text-teal-600 ring-4 ring-teal-100 font-bold'
                    : 'border-slate-300 bg-white text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span
                className={`text-xs font-medium ${
                  isCurrent
                    ? 'text-teal-700 font-semibold'
                    : isDone
                    ? 'text-slate-800'
                    : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
