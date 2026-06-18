'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getAvailabilityByUid, updateAvailability } from '@/lib/firebase/availability.services';
import { getUserById, updateUser } from '@/lib/firebase/users.services';
import type { Availability, DayConfig, DaysConfig, WeekDay } from '@/types/availability.types';
import type { Provider } from '@/types/user.types';
import { WEEK_DAYS, DAY_SHORT } from '@/types/availability.types';
import PageHeader from '@/components/layout/page-header';
import DayPills from './day-pills';
import AvailabilityForm from './availability-form';

const TIMEZONE_COUNTRY: Record<string, string> = {
  'Africa/Johannesburg': 'ZA',
  'Africa/Cape_Town': 'ZA',
  'Africa/Harare': 'ZW',
  'Africa/Lusaka': 'ZM',
  'Africa/Gaborone': 'BW',
  'Africa/Maputo': 'MZ',
  'Africa/Maseru': 'LS',
  'Africa/Mbabane': 'SZ',
  'Africa/Windhoek': 'NA',
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Africa/Nairobi': 'KE',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kampala': 'UG',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Addis_Ababa': 'ET',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Sao_Paulo': 'BR',
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Lisbon': 'PT',
  'Europe/Zurich': 'CH',
  'Europe/Warsaw': 'PL',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Moscow': 'RU',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Kolkata': 'IN',
  'Asia/Singapore': 'SG',
  'Asia/Hong_Kong': 'HK',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Kuala_Lumpur': 'MY',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Pacific/Auckland': 'NZ',
};

function configsMatch(a: DayConfig, b: DayConfig): boolean {
  return (
    a.start === b.start &&
    a.end === b.end &&
    (a.bufferTime ?? 0) === (b.bufferTime ?? 0) &&
    JSON.stringify(a.breaks ?? []) === JSON.stringify(b.breaks ?? [])
  );
}

function Toggle({
  checked,
  onChange,
  saving = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  saving?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      {saving && (
        <span className="w-3 h-3 border-[1.5px] border-gray-300 border-t-transparent rounded-full animate-spin" />
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none ${
          checked ? 'bg-[#1A1A2E]' : 'bg-gray-200'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

function Spinner() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <span className="w-5 h-5 border-2 border-[#FF0064] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AvailabilityPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth');
  }, [authLoading, user, router]);

  if (authLoading || !user) return <Spinner />;
  return <AvailabilityEditor uid={user.uid} />;
}

function AvailabilityEditor({ uid }: { uid: string }) {
  const [loading, setLoading] = useState(true);
  const [isActive, setIsActive] = useState(false);
  const [days, setDays] = useState<DaysConfig>({});
  const [timezone, setTimezone] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'UTC';
    }
  });
  const [blockPublicHolidays, setBlockPublicHolidays] = useState(false);
  const [calendarSynced, setCalendarSynced] = useState(false);
  const [authProvider, setAuthProvider] = useState<Provider | null>(null);
  const [selectedDays, setSelectedDays] = useState<WeekDay[]>([]);
  const [savingConfig, setSavingConfig] = useState(false);
  const [savingField, setSavingField] = useState<keyof Availability | null>(null);
  const [confirmClear, setConfirmClear] = useState<WeekDay | null>(null);
  const [tzSearch, setTzSearch] = useState('');
  const [tzOpen, setTzOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const tzRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.all([getAvailabilityByUid(uid), getUserById(uid)])
      .then(([availability, firestoreUser]) => {
        if (availability) {
          setIsActive(availability.isActive ?? false);
          setDays(availability.days ?? {});
          if (availability.timezone) setTimezone(availability.timezone);
          setBlockPublicHolidays(availability.blockPublicHolidays ?? false);
          setCalendarSynced(availability.calendarSynced ?? false);
        }
        if (firestoreUser) {
          setAuthProvider(firestoreUser.provider);
        }
      })
      .finally(() => setLoading(false));
  }, [uid]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (tzRef.current && !tzRef.current.contains(e.target as Node)) {
        setTzOpen(false);
        setTzSearch('');
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const allTimezones = useMemo(() => {
    try {
      return (
        Intl as unknown as { supportedValuesOf: (key: string) => string[] }
      ).supportedValuesOf('timeZone');
    } catch {
      return [] as string[];
    }
  }, []);

  const filteredTz = useMemo(
    () =>
      allTimezones
        .filter(tz => tz.toLowerCase().includes(tzSearch.toLowerCase()))
        .slice(0, 60),
    [allTimezones, tzSearch]
  );

  const countryName = useMemo(() => {
    const code = TIMEZONE_COUNTRY[timezone];
    if (!code) return null;
    try {
      return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? null;
    } catch {
      return null;
    }
  }, [timezone]);

  const configuredDays = useMemo(
    () => WEEK_DAYS.filter(d => days[d]?.enabled),
    [days]
  );

  const { formInitialConfig, hasMixedSettings } = useMemo(() => {
    const configuredSelected = selectedDays.filter(d => days[d]?.enabled);
    if (configuredSelected.length === 0) {
      return { formInitialConfig: null, hasMixedSettings: false };
    }
    const first = days[configuredSelected[0]]!;
    const allMatch = configuredSelected.every(d => configsMatch(days[d]!, first));
    return allMatch
      ? { formInitialConfig: first, hasMixedSettings: false }
      : { formInitialConfig: null, hasMixedSettings: true };
  }, [selectedDays, days]);

  async function handleToggle(
    field: 'isActive' | 'blockPublicHolidays',
    value: boolean
  ) {
    if (field === 'isActive') setIsActive(value);
    else setBlockPublicHolidays(value);

    setSavingField(field);
    try {
      await updateAvailability(uid, { [field]: value });
    } finally {
      setSavingField(null);
    }
  }

  async function handleCalendarSyncToggle(enable: boolean) {
    if (enable) {
      // Redirect to OAuth consent — callback sets calendarSynced: true
      const provider = authProvider ?? 'google';
      window.location.href = `/api/auth/${provider}?uid=${uid}`;
      return;
    }

    // Disable: clear both documents
    setCalendarSynced(false);
    setSavingField('calendarSynced');
    try {
      await Promise.all([
        updateAvailability(uid, { calendarSynced: false }),
        updateUser(uid, { calendarConnected: false }),
      ]);
    } finally {
      setSavingField(null);
    }
  }

  async function handleSaveConfig(config: DayConfig) {
    const newDays: DaysConfig = { ...days };
    selectedDays.forEach(d => {
      newDays[d] = { ...config, enabled: true };
    });
    setDays(newDays);
    setSelectedDays([]);
    setSavingConfig(true);
    try {
      await updateAvailability(uid, { days: newDays });
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleClearDay(day: WeekDay) {
    const newDays: DaysConfig = { ...days, [day]: { enabled: false } };
    setDays(newDays);
    setConfirmClear(null);
    await updateAvailability(uid, { days: newDays });
  }

  async function handleTimezoneSelect(tz: string) {
    setTimezone(tz);
    setTzOpen(false);
    setTzSearch('');
    await updateAvailability(uid, { timezone: tz });
  }

  if (loading) return <Spinner />;

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        title="Your availability"
        subtitle="Set when clients can book time with you."
      />

      <div className="px-5 py-6 max-w-lg lg:max-w-4xl mx-auto">
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:gap-y-0">

          {/* ── Left column: days & hours ───────────────────────────── */}
          <div className="space-y-8">
            {/* 1. Taking bookings */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[15px] font-semibold text-[#1A1A2E]">Taking bookings</p>
                <p className="text-[12px] text-gray-400 mt-0.5">Allow clients to book time with you</p>
              </div>
              <Toggle
                checked={isActive}
                onChange={v => void handleToggle('isActive', v)}
                saving={savingField === 'isActive'}
              />
            </div>

            <div className="h-px bg-gray-100" />

            {/* 2. Day pills */}
            <div>
              <p className="text-[13px] font-semibold text-[#1A1A2E] mb-4">Working days & hours</p>
              <DayPills
                selectedDays={selectedDays}
                configuredDays={configuredDays}
                onToggle={day =>
                  setSelectedDays(prev =>
                    prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
                  )
                }
              />
            </div>

            {/* 3. Form */}
            {selectedDays.length > 0 && (
              <AvailabilityForm
                key={selectedDays.join(',')}
                selectedDays={selectedDays}
                initialConfig={formInitialConfig}
                hasMixedSettings={hasMixedSettings}
                saving={savingConfig}
                onSave={handleSaveConfig}
                onCancel={() => setSelectedDays([])}
              />
            )}

            {/* 4. Configured days list */}
            {configuredDays.length > 0 && (
              <div>
                <p className="text-[12px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  Configured
                </p>
                <div className="flex flex-col gap-2">
                  {configuredDays.map(day => {
                    const cfg = days[day]!;
                    const isConfirming = confirmClear === day;
                    return (
                      <div
                        key={day}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/60"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-semibold text-[#1A1A2E]">
                            {DAY_SHORT[day]}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {cfg.start} – {cfg.end}
                            {(cfg.breaks?.length ?? 0) > 0 &&
                              ` · ${cfg.breaks!.length} break${cfg.breaks!.length > 1 ? 's' : ''}`}
                            {(cfg.bufferTime ?? 0) > 0 && ` · ${cfg.bufferTime} min buffer`}
                          </p>
                        </div>
                        {isConfirming ? (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleClearDay(day)}
                              className="text-[12px] font-medium text-[#FF0064]"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClear(null)}
                              className="text-[12px] text-gray-400"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedDays([day])}
                              className="px-3 py-1.5 text-[12px] font-medium text-[#1A1A2E] border border-gray-200 rounded-lg hover:border-[#1A1A2E] transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClear(day)}
                              className="px-3 py-1.5 text-[12px] font-medium text-gray-400 border border-gray-200 rounded-lg hover:border-[#FF0064] hover:text-[#FF0064] transition-colors"
                            >
                              Clear
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Right column: settings ──────────────────────────────── */}
          <div className="space-y-5 pb-8">
            <p className="text-[13px] font-semibold text-[#1A1A2E]">Settings</p>

            {/* Timezone */}
            <div>
              <label className="block text-[12px] font-medium text-gray-400 mb-1.5">Timezone</label>
              <div ref={tzRef} className="relative">
                <input
                  type="text"
                  value={tzOpen ? tzSearch : timezone}
                  onFocus={() => {
                    setTzOpen(true);
                    setTzSearch('');
                  }}
                  onChange={e => setTzSearch(e.target.value)}
                  placeholder="Search timezones…"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-[13px] text-[#1A1A2E] bg-white focus:outline-none focus:border-[#1A1A2E] transition-colors"
                />
                {tzOpen && filteredTz.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 max-h-48 overflow-y-auto">
                    {filteredTz.map(tz => (
                      <button
                        key={tz}
                        type="button"
                        onClick={() => handleTimezoneSelect(tz)}
                        className={`w-full text-left px-4 py-2.5 text-[13px] hover:bg-[#E0F2FE] transition-colors ${
                          tz === timezone ? 'text-[#FF0064] font-medium' : 'text-[#1A1A2E]'
                        }`}
                      >
                        {tz}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Block public holidays */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[14px] font-medium text-[#1A1A2E]">Block public holidays</p>
                {countryName && (
                  <p className="text-[11px] text-gray-400 mt-0.5">Detected: {countryName}</p>
                )}
                {!countryName && (
                  <p className="text-[11px] text-gray-400 mt-0.5">Set your timezone to auto-detect</p>
                )}
              </div>
              <Toggle
                checked={blockPublicHolidays}
                onChange={v => void handleToggle('blockPublicHolidays', v)}
                saving={savingField === 'blockPublicHolidays'}
              />
            </div>

            {/* Calendar sync */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <p className="text-[14px] font-medium text-[#1A1A2E]">Sync with my calendar</p>
                <div className="relative">
                  <button
                    type="button"
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onFocus={() => setShowTooltip(true)}
                    onBlur={() => setShowTooltip(false)}
                    className="w-[18px] h-[18px] rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-400 hover:bg-[#E0F2FE] transition-colors"
                  >
                    i
                  </button>
                  {showTooltip && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-[#1A1A2E] text-white text-[11px] leading-relaxed rounded-xl px-3 py-2.5 z-30 shadow-lg pointer-events-none">
                      We&apos;ll read your Google or Microsoft calendar to show your real availability, and write a calendar event when you confirm a booking. You can disconnect anytime.
                      <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1A1A2E]" />
                    </div>
                  )}
                </div>
              </div>
              <Toggle
                checked={calendarSynced}
                onChange={v => void handleCalendarSyncToggle(v)}
                saving={savingField === 'calendarSynced'}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
