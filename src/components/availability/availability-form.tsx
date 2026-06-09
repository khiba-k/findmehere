'use client';

import { useState } from 'react';
import type { BreakSlot, DayConfig, WeekDay } from '@/types/availability.types';
import { DAY_SHORT } from '@/types/availability.types';
import BreakItem from './break-item';

const BUFFER_OPTIONS = [
  { label: 'None', value: 0 },
  { label: '10 min', value: 10 },
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
];

interface AvailabilityFormProps {
  selectedDays: WeekDay[];
  initialConfig: DayConfig | null;
  hasMixedSettings: boolean;
  saving: boolean;
  onSave: (config: DayConfig) => void;
  onCancel: () => void;
}

export default function AvailabilityForm({
  selectedDays,
  initialConfig,
  hasMixedSettings,
  saving,
  onSave,
  onCancel,
}: AvailabilityFormProps) {
  const [start, setStart] = useState(initialConfig?.start ?? '09:00');
  const [end, setEnd] = useState(initialConfig?.end ?? '17:00');
  const [breaks, setBreaks] = useState<BreakSlot[]>(initialConfig?.breaks ?? []);
  const [bufferTime, setBufferTime] = useState(initialConfig?.bufferTime ?? 0);
  const [error, setError] = useState('');

  function handleSave() {
    if (!start || !end) {
      setError('Set both start and end times.');
      return;
    }
    if (start >= end) {
      setError('Start time must be before end time.');
      return;
    }
    setError('');
    onSave({ enabled: true, start, end, breaks, bufferTime });
  }

  function addBreak() {
    setBreaks(prev => [...prev, { start: '13:00', end: '14:00' }]);
  }

  const daysLabel = selectedDays.map(d => DAY_SHORT[d]).join(', ');

  return (
    <div className="bg-[#E0F2FE]/40 rounded-2xl p-5 border border-[#E0F2FE]">
      <p className="text-[14px] font-semibold text-[#1A1A2E] mb-4">
        Configure: {daysLabel}
      </p>

      {hasMixedSettings && (
        <div className="mb-4 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-[12px] text-amber-700">
            Selected days have different settings — saving will overwrite all of them.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-[11px] font-medium text-gray-400 mb-1.5">Start</label>
          <input
            type="time"
            value={start}
            onChange={e => setStart(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#1A1A2E] bg-white focus:outline-none focus:border-[#1A1A2E] transition-colors"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-gray-400 mb-1.5">End</label>
          <input
            type="time"
            value={end}
            onChange={e => setEnd(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#1A1A2E] bg-white focus:outline-none focus:border-[#1A1A2E] transition-colors"
          />
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-medium text-gray-400">Breaks</label>
          <button
            type="button"
            onClick={addBreak}
            className="text-[11px] font-medium text-[#FF0064] hover:opacity-70 transition-opacity"
          >
            + Add break
          </button>
        </div>
        {breaks.length === 0 ? (
          <p className="text-[12px] text-gray-300 py-1">No breaks added</p>
        ) : (
          <div className="flex flex-col gap-2">
            {breaks.map((b, i) => (
              <BreakItem
                key={i}
                breakSlot={b}
                index={i}
                onChange={updated =>
                  setBreaks(prev => prev.map((br, idx) => (idx === i ? updated : br)))
                }
                onRemove={() => setBreaks(prev => prev.filter((_, idx) => idx !== i))}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mb-5">
        <label className="block text-[11px] font-medium text-gray-400 mb-2">Buffer time</label>
        <div className="flex gap-2 flex-wrap">
          {BUFFER_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setBufferTime(opt.value)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                bufferTime === opt.value
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E]'
                  : 'bg-white text-gray-400 border-gray-200 hover:border-gray-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mb-3 text-[12px] text-[#FF0064]">{error}</p>}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-xl border border-gray-200 text-[13px] font-medium text-gray-500 hover:border-gray-400 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex-1 py-2.5 rounded-xl bg-[#1A1A2E] text-white text-[13px] font-medium hover:bg-[#2a2a3e] transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving…
            </>
          ) : (
            'Save'
          )}
        </button>
      </div>
    </div>
  );
}
