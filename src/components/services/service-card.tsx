'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Service } from '@/types/service.types';

const MEETING_LABELS = {
  inperson: 'In person',
  virtual: 'Virtual',
  both: 'In person & virtual',
} as const;

function formatDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

interface ServiceCardProps {
  service: Service;
  onEdit: () => void;
  onDelete: () => void;
  deleting: boolean;
}

export default function ServiceCard({ service, onEdit, onDelete, deleting }: ServiceCardProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="bg-gray-50/60 rounded-2xl border border-gray-100 px-5 py-4 transition-colors">
      {/* Single row: name · meta · price · actions */}
      <div className="flex items-center gap-3">
        {/* Name + meta */}
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-[#1A1A2E] truncate">{service.name}</p>
          <div className="flex items-center justify-between mt-0.5 pr-1">
            <p className="text-[12px] text-gray-400">
              {formatDuration(service.duration)}
              <span className="mx-1.5">·</span>
              {MEETING_LABELS[service.meetingType]}
            </p>
            {service.isFree ? (
              <span className="text-[12px] text-gray-400">Free</span>
            ) : (
              <span className="text-[12px] text-gray-400">R {service.price?.toLocaleString()}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="shrink-0 flex items-center gap-2 pl-2 border-l border-gray-100">
          <Link
            href={`/bookings?service=${service.serviceId}`}
            className="px-3 py-1.5 text-[12px] font-medium text-[#1A1A2E]/50 border border-gray-200 rounded-lg hover:border-[#1A1A2E] hover:text-[#1A1A2E] transition-colors"
          >
            Appointments
          </Link>
          <button
            type="button"
            onClick={onEdit}
            disabled={deleting}
            className="px-3 py-1.5 text-[12px] font-medium text-[#1A1A2E] border border-gray-200 rounded-lg hover:border-[#1A1A2E] transition-colors disabled:opacity-50"
          >
            Edit
          </button>

          {confirming ? (
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-gray-400 hidden sm:inline">Delete?</span>
              <button
                type="button"
                onClick={() => { onDelete(); setConfirming(false); }}
                disabled={deleting}
                className="text-[12px] font-medium text-[#FF0064] disabled:opacity-50"
              >
                {deleting ? 'Deleting…' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="text-[12px] text-gray-400"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={deleting}
              className="text-[12px] font-medium text-gray-400 hover:text-[#FF0064] transition-colors disabled:opacity-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
