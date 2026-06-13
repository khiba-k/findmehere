'use client';

import { useState } from 'react';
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
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col gap-3 hover:border-[#E0F2FE] transition-colors">
      {/* Top row: name + price */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] font-semibold text-[#1A1A2E] leading-snug">{service.name}</p>
        {service.isFree ? (
          <span className="shrink-0 px-2.5 py-1 bg-[#E0F2FE] text-[#1A1A2E]/70 text-[11px] font-medium rounded-full">
            Free
          </span>
        ) : (
          <span className="shrink-0 text-[14px] font-bold text-[#1A1A2E]">
            R {service.price?.toLocaleString()}
          </span>
        )}
      </div>

      {/* Meta */}
      <p className="text-[13px] text-gray-400">
        {formatDuration(service.duration)}
        <span className="mx-1.5">·</span>
        {MEETING_LABELS[service.meetingType]}
      </p>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-50">
        <button
          type="button"
          onClick={onEdit}
          disabled={deleting}
          className="px-3 py-1.5 text-[12px] font-medium text-[#1A1A2E] border border-gray-200 rounded-lg hover:border-[#1A1A2E] transition-colors disabled:opacity-50"
        >
          Edit
        </button>

        {confirming ? (
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-gray-400">Delete this service?</span>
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
  );
}
