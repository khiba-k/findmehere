'use client';

import { useState } from 'react';
import { X, Mail, Phone, MapPin, Video, Calendar, Clock } from 'lucide-react';
import { updateBooking } from '@/lib/firebase/bookings.services';
import type { Booking } from '@/types/booking.types';

interface Props {
  booking: Booking;
  serviceName: string;
  onClose: () => void;
  onCancelled: () => void;
}

function formatTime(t: string) {
  const [h, m] = t.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

export default function BookingDetailModal({ booking, serviceName, onClose, onCancelled }: Props) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel() {
    setCancelling(true);
    setError(null);
    try {
      await updateBooking(booking.bookingId, {
        status: 'declined',
        cancelledAt: new Date(),
      });
      onCancelled();
      onClose();
    } catch {
      setError('Failed to cancel booking. Please try again.');
      setCancelling(false);
    }
  }

  const formattedDate = new Date(`${booking.date}T00:00:00`).toLocaleDateString('en-ZA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF0064]/10 text-[#FF0064] mb-2">
              FindMeHere Booking
            </span>
            <h2 className="text-lg font-semibold text-[#1A1A2E]">{serviceName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#1A1A2E]/5 text-[#1A1A2E]/40 hover:text-[#1A1A2E]/70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-2 space-y-3">
          {/* Date / time */}
          <div className="flex gap-3">
            <div className="flex items-start gap-2.5 flex-1 p-3 rounded-2xl bg-[#1A1A2E]/[0.03]">
              <Calendar className="w-4 h-4 text-[#1A1A2E]/50 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#1A1A2E]/40 font-medium">Date</p>
                <p className="text-sm text-[#1A1A2E] font-medium">{formattedDate}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 flex-1 p-3 rounded-2xl bg-[#1A1A2E]/[0.03]">
              <Clock className="w-4 h-4 text-[#1A1A2E]/50 mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#1A1A2E]/40 font-medium">Time</p>
                <p className="text-sm text-[#1A1A2E] font-medium">
                  {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                </p>
              </div>
            </div>
          </div>

          {/* Meeting type */}
          <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#1A1A2E]/[0.03]">
            {booking.meetingType === 'virtual' ? (
              <Video className="w-4 h-4 text-[#1A1A2E]/50 mt-0.5 shrink-0" />
            ) : (
              <MapPin className="w-4 h-4 text-[#1A1A2E]/50 mt-0.5 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-[11px] text-[#1A1A2E]/40 font-medium">Meeting type</p>
              <p className="text-sm text-[#1A1A2E] font-medium capitalize">{booking.meetingType}</p>
              {booking.meetLink && (
                <a
                  href={booking.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#0EA5E9] hover:underline break-all"
                >
                  {booking.meetLink}
                </a>
              )}
            </div>
          </div>

          {/* Booker info */}
          <div className="p-3 rounded-2xl bg-[#1A1A2E]/[0.03] space-y-2">
            <p className="text-[11px] text-[#1A1A2E]/40 font-medium">Client</p>
            <p className="text-sm font-semibold text-[#1A1A2E]">{booking.bookerName}</p>
            <div className="flex items-center gap-2 text-sm text-[#1A1A2E]/60">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{booking.bookerEmail}</span>
            </div>
            {booking.bookerPhone && (
              <div className="flex items-center gap-2 text-sm text-[#1A1A2E]/60">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{booking.bookerPhone}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-4">
          {error && (
            <p className="text-xs text-red-500 mb-3 text-center">{error}</p>
          )}

          {!confirmCancel ? (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="w-full py-2.5 rounded-2xl border border-red-200 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
            >
              Cancel booking
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-center text-[#1A1A2E]/50 mb-3">
                This will notify the client. Are you sure?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="flex-1 py-2.5 rounded-2xl border border-[#1A1A2E]/10 text-[#1A1A2E]/60 text-sm font-medium hover:bg-[#1A1A2E]/5 transition-colors"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="flex-1 py-2.5 rounded-2xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-60"
                >
                  {cancelling ? 'Cancelling…' : 'Yes, cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
