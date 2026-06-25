'use client';

import { useState } from 'react';
import { MapPin, Video, ExternalLink, Copy, Check, Mail, Phone } from 'lucide-react';
import type { Booking } from '@/types/booking.types';
import type { DisplayStatus } from '@/lib/booking-status';

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-ZA', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour}:${m.toString().padStart(2, '0')} ${period}`;
}

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-600 border border-amber-200',
  confirmed: 'bg-green-50 text-green-600 border border-green-200',
  declined: 'bg-red-50 text-red-500 border border-red-200',
  cancelled: 'bg-slate-100 text-slate-500 border border-slate-200',
  completed: 'bg-blue-50 text-blue-500 border border-blue-200',
  expired: 'bg-gray-50 text-gray-400 border border-gray-200',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
  completed: 'Completed',
  expired: 'Expired',
};

interface Props {
  booking: Booking;
  displayStatus: DisplayStatus;
  serviceName: string;
  ownerUid: string;
  onStatusChange: (bookingId: string, status: 'confirmed' | 'declined' | 'cancelled', meetLink?: string | null) => void;
}

export default function BookingCard({ booking, displayStatus, serviceName, ownerUid, onStatusChange }: Props) {
  const [loading, setLoading] = useState<'confirm' | 'decline' | 'cancel' | null>(null);
  const [confirmAction, setConfirmAction] = useState<'decline' | 'cancel' | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  function handleCopyLink() {
    if (!booking.meetLink) return;
    navigator.clipboard.writeText(booking.meetLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleConfirm() {
    setLoading('confirm');
    setError('');
    try {
      const res = await fetch('/api/bookings/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.bookingId, ownerUid }),
      });
      const data = await res.json() as { success?: boolean; meetLink?: string | null; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to confirm');
      onStatusChange(booking.bookingId, 'confirmed', data.meetLink);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(null);
    }
  }

  async function handleDecline() {
    setLoading('decline');
    setError('');
    try {
      const res = await fetch('/api/bookings/decline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.bookingId }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to decline');
      onStatusChange(booking.bookingId, 'declined');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(null);
    }
  }

  async function handleCancel() {
    setLoading('cancel');
    setError('');
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.bookingId }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to cancel');
      onStatusChange(booking.bookingId, 'cancelled');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="bg-gray-50/60 border border-gray-100 rounded-2xl p-4">
      {/* Top row: name + status badge */}
      <div className="flex items-start justify-between gap-3 mb-1">
        <p className="font-semibold text-[15px] text-[#1A1A2E] leading-snug">{booking.bookerName}</p>
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${STATUS_BADGE[displayStatus] ?? STATUS_BADGE.expired}`}>
          {STATUS_LABEL[displayStatus] ?? displayStatus}
        </span>
      </div>

      {/* Service name */}
      <p className="text-[13px] text-[#1A1A2E]/55 mb-1.5">{serviceName}</p>

      {/* Booker contact */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mb-2.5">
        <a href={`mailto:${booking.bookerEmail}`} className="flex items-center gap-1 text-[12px] text-[#1A1A2E]/40 hover:text-[#FF0064] transition-colors no-underline">
          <Mail className="w-3 h-3 shrink-0" />
          {booking.bookerEmail}
        </a>
        {booking.bookerPhone && (
          <a href={`tel:${booking.bookerPhone}`} className="flex items-center gap-1 text-[12px] text-[#1A1A2E]/40 hover:text-[#FF0064] transition-colors no-underline">
            <Phone className="w-3 h-3 shrink-0" />
            {booking.bookerPhone}
          </a>
        )}
      </div>

      {/* Date + time + meeting type */}
      <div className="flex items-center gap-3 text-[12px] text-[#1A1A2E]/40 mb-1">
        <span>{formatDate(booking.date)}</span>
        <span>·</span>
        <span>{formatTime(booking.startTime)} – {formatTime(booking.endTime)}</span>
        <span>·</span>
        <span className="flex items-center gap-1">
          {booking.meetingType === 'virtual'
            ? <><Video className="w-3 h-3" /> Virtual</>
            : <><MapPin className="w-3 h-3" /> In-person</>
          }
        </span>
      </div>

      {/* Meet/Teams link — only shown when virtual + upcoming confirmed (not yet completed) */}
      {displayStatus === 'confirmed' && booking.meetingType === 'virtual' && booking.meetLink && (
        <div className="mt-2.5 flex items-center gap-2 p-2.5 bg-[#E0F2FE]/50 rounded-xl border border-[#E0F2FE]">
          <a
            href={booking.meetLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[12px] font-semibold text-[#FF0064] hover:opacity-80 transition-opacity shrink-0"
          >
            <ExternalLink className="w-3 h-3" />
            Join meeting
          </a>
          <span className="text-[#1A1A2E]/15 select-none">|</span>
          <span className="text-[11px] text-[#1A1A2E]/40 truncate flex-1 font-mono">{booking.meetLink}</span>
          <button
            type="button"
            onClick={handleCopyLink}
            className="shrink-0 text-[#1A1A2E]/30 hover:text-[#1A1A2E]/60 transition-colors"
            aria-label="Copy meeting link"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}

      {/* Error */}
      {error && <p className="text-[11px] text-red-500 mt-2">{error}</p>}

      {/* Confirm modal */}
      {confirmAction && (
        <div className="mt-3.5 p-3.5 bg-red-50 border border-red-100 rounded-xl">
          <p className="text-[13px] font-semibold text-[#1A1A2E] mb-0.5">
            {confirmAction === 'decline' ? 'Decline this booking?' : 'Cancel this booking?'}
          </p>
          <p className="text-[12px] text-[#1A1A2E]/50 mb-3">
            {confirmAction === 'decline'
              ? 'The booker will be notified by email.'
              : 'The booker will be notified by email.'}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (confirmAction === 'decline') handleDecline();
                else handleCancel();
                setConfirmAction(null);
              }}
              disabled={!!loading}
              className="flex-1 py-2 bg-red-500 text-white text-[13px] font-semibold rounded-xl disabled:opacity-40 transition-opacity"
            >
              {loading ? (confirmAction === 'decline' ? 'Declining…' : 'Cancelling…') : (confirmAction === 'decline' ? 'Yes, decline' : 'Yes, cancel')}
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              disabled={!!loading}
              className="flex-1 py-2 bg-white text-[#1A1A2E] text-[13px] font-semibold rounded-xl border border-gray-200 disabled:opacity-40 transition-opacity"
            >
              Keep it
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      {!confirmAction && displayStatus === 'pending' && (
        <div className="flex gap-2 mt-3.5">
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!!loading}
            className="flex-1 py-2.5 bg-[#1A1A2E] text-white text-[13px] font-semibold rounded-xl disabled:opacity-40 transition-opacity"
          >
            {loading === 'confirm' ? 'Confirming…' : 'Confirm'}
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('decline')}
            disabled={!!loading}
            className="flex-1 py-2.5 bg-red-50 text-red-500 text-[13px] font-semibold rounded-xl border border-red-100 disabled:opacity-40 transition-opacity"
          >
            Decline
          </button>
        </div>
      )}

      {!confirmAction && displayStatus === 'confirmed' && (
        <div className="mt-3.5">
          <button
            type="button"
            onClick={() => setConfirmAction('cancel')}
            disabled={!!loading}
            className="py-2 px-4 text-[12px] font-semibold text-[#1A1A2E]/40 border border-gray-200 rounded-xl disabled:opacity-40 hover:border-red-200 hover:text-red-400 transition-colors"
          >
            Cancel booking
          </button>
        </div>
      )}
    </div>
  );
}
