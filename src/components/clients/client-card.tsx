'use client';

import Link from 'next/link';
import { Mail, Phone, CalendarDays, Layers } from 'lucide-react';
import type { Client } from '@/types/client.types';

interface ClientCardProps {
  client: Client;
}

function formatDate(value: unknown): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date((value as { seconds: number }).seconds * 1000);
  return d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ClientCard({ client }: ClientCardProps) {
  return (
    <div className="bg-gray-50/60 rounded-2xl border border-gray-100 px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-[#1A1A2E] truncate">{client.name}</p>

          <div className="mt-1.5 flex flex-col gap-1">
            <a
              href={`mailto:${client.email}`}
              className="flex items-center gap-1.5 text-[12px] text-[#1A1A2E]/50 hover:text-[#FF0064] transition-colors w-fit"
            >
              <Mail className="w-3 h-3 shrink-0" />
              {client.email}
            </a>
            {client.phone && (
              <a
                href={`tel:${client.phone}`}
                className="flex items-center gap-1.5 text-[12px] text-[#1A1A2E]/50 hover:text-[#FF0064] transition-colors w-fit"
              >
                <Phone className="w-3 h-3 shrink-0" />
                {client.phone}
              </a>
            )}
          </div>

          <div className="mt-2.5 flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[12px] text-[#1A1A2E]/40">
              <Layers className="w-3 h-3 shrink-0" />
              {client.totalBookings} {client.totalBookings === 1 ? 'appointment' : 'appointments'}
            </span>
            <span className="flex items-center gap-1.5 text-[12px] text-[#1A1A2E]/40">
              <CalendarDays className="w-3 h-3 shrink-0" />
              Last: {formatDate(client.lastBookingDate)}
            </span>
          </div>
        </div>

        <Link
          href={`/bookings?email=${encodeURIComponent(client.email)}`}
          className="shrink-0 self-center px-3 py-1.5 text-[12px] font-medium text-[#1A1A2E] border border-gray-200 rounded-lg hover:border-[#1A1A2E] transition-colors"
        >
          Appointments
        </Link>
      </div>
    </div>
  );
}
