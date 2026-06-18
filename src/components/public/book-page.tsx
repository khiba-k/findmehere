import Link from 'next/link';
import { ArrowLeft, Clock, MapPin, Video, Users } from 'lucide-react';
import type { User } from '@/types/user.types';
import type { Service } from '@/types/service.types';

interface Props {
  user: User;
  services: Service[];
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function formatPrice(service: Service) {
  if (service.isFree) return 'Free';
  if (service.price == null) return null;
  return `R${service.price.toLocaleString('en-ZA')}`;
}

function MeetingIcon({ type }: { type: Service['meetingType'] }) {
  if (type === 'virtual') return <Video className="w-3.5 h-3.5" />;
  if (type === 'inperson') return <MapPin className="w-3.5 h-3.5" />;
  return <Users className="w-3.5 h-3.5" />;
}

export default function BookPage({ user, services }: Props) {
  const name = user.isCompany && user.companyName ? user.companyName : user.displayName;
  const initial = name?.charAt(0).toUpperCase() ?? '?';

  return (
    <div className="min-h-screen bg-[#1A1A2E] flex flex-col">

      {/* ── Dark hero header ───────────────────────────────────────────── */}
      <div className="relative flex flex-col items-center px-6 pt-6 pb-28">

        {/* Back link */}
        <div className="w-full max-w-sm mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-white/40 hover:text-white/70 transition-colors text-[13px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to profile
          </Link>
        </div>

        {/* Profile photo */}
        <div className="relative mb-5">
          <div className="w-[88px] h-[88px] rounded-full overflow-hidden ring-[3px] ring-[#FF0064] ring-offset-4 ring-offset-[#1A1A2E]">
            {user.profilePicture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.profilePicture} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#E0F2FE] flex items-center justify-center text-2xl font-clash font-bold text-[#1A1A2E]/60">
                {initial}
              </div>
            )}
          </div>
          {/* Pink glow */}
          <div className="absolute inset-0 rounded-full bg-[#FF0064]/20 blur-xl -z-10 scale-150" />
        </div>

        {/* Name */}
        <h1 className="font-clash font-bold text-white text-[28px] sm:text-[34px] text-center leading-tight mb-2">
          Book with {name}
        </h1>

        {/* Bio */}
        {user.bio && (
          <p className="text-white/40 text-[13px] text-center max-w-[260px] leading-relaxed">
            {user.bio}
          </p>
        )}
      </div>

      {/* ── White content card ─────────────────────────────────────────── */}
      <div className="flex-1 bg-white rounded-t-[2rem] -mt-20 relative z-10 flex flex-col px-5 pt-8 pb-8">

        {/* Services */}
        {services.length > 0 ? (
          <>
            <h2 className="font-clash font-bold text-[#1A1A2E] text-[18px] mb-1">
              Choose a service
            </h2>
            <p className="text-[12px] text-[#1A1A2E]/40 mb-5">
              Select what you&apos;d like to book
            </p>

            <div className="space-y-3 mb-8">
              {services.map(service => (
                <div
                  key={service.serviceId}
                  className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 bg-gray-50/40 opacity-60 cursor-not-allowed"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] flex items-center justify-center text-[#1A1A2E]/50 shrink-0">
                    <MeetingIcon type={service.meetingType} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-semibold text-[#1A1A2E] truncate">{service.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-[11px] text-[#1A1A2E]/40">
                        <Clock className="w-3 h-3" />
                        {formatDuration(service.duration)}
                      </span>
                      {formatPrice(service) && (
                        <span className="text-[11px] text-[#1A1A2E]/40">·</span>
                      )}
                      {formatPrice(service) && (
                        <span className="text-[11px] font-medium text-[#1A1A2E]/50">
                          {formatPrice(service)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Select chip */}
                  <div className="text-[11px] font-semibold text-[#1A1A2E]/25 bg-gray-100 px-3 py-1.5 rounded-xl shrink-0">
                    Select
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center py-10 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-[#E0F2FE] flex items-center justify-center mb-4">
              <Clock className="w-7 h-7 text-[#1A1A2E]/30" />
            </div>
            <p className="font-clash font-bold text-[#1A1A2E] text-[17px] mb-1">
              Services coming soon
            </p>
            <p className="text-[12px] text-[#1A1A2E]/40 text-center max-w-[200px]">
              {name} is still setting up their booking page.
            </p>
          </div>
        )}

        {/* Coming soon CTA */}
        <div className="mt-auto space-y-3">
          <div className="flex items-center justify-center gap-2 py-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF0064] animate-pulse" />
            <span className="text-[12px] font-semibold text-[#FF0064]">Booking opens soon</span>
          </div>

          <button
            type="button"
            disabled
            className="w-full py-4 bg-[#1A1A2E] text-white text-[15px] font-semibold rounded-2xl opacity-30 cursor-not-allowed"
          >
            Pick a date & time
          </button>
        </div>

        {/* Branding */}
        <div className="flex items-center justify-center gap-1.5 mt-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF0064]" />
          <span className="text-[11px] text-[#1A1A2E]/25 font-medium">Powered by FindMeHere</span>
        </div>
      </div>
    </div>
  );
}
