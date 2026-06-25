import { MapPin, ExternalLink, Phone } from 'lucide-react';
import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import ServicesSection from './services-section';
import ServicesAndBooking from './services-and-booking';
import ContactSection from './contact-section';

// ── Social platform SVG icons ──────────────────────────────────────────────

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function TwitterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.84a8.17 8.17 0 004.77 1.52V6.87a4.84 4.84 0 01-1-.18z" />
    </svg>
  );
}

// ── Props ──────────────────────────────────────────────────────────────────

interface Props {
  user: User;
  availability: Availability | null;
  services?: Service[];
  isPreview?: boolean;
}

// ── Component ──────────────────────────────────────────────────────────────

export default function HeroPage({ user, availability, services = [], isPreview = false }: Props) {
  const {
    displayName,
    profilePicture,
    bio,
    address,
    lat,
    lng,
    showLocation,
    socialLinks,
    isCompany,
    companyName,
    profession,
    phone,
    showPhone,
  } = user;

  const name = isCompany && companyName ? companyName : displayName;
  const showAddress = showLocation !== false && !!address;
  const googleMapsUrl = lat != null && lng != null
    ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address ?? '')}`;

  type SocialKey = 'instagram' | 'linkedin' | 'twitter' | 'facebook' | 'tiktok';
  const socials: { key: SocialKey; Icon: React.FC<{ className?: string }> }[] = [
    { key: 'instagram', Icon: InstagramIcon },
    { key: 'linkedin', Icon: LinkedInIcon },
    { key: 'twitter', Icon: TwitterIcon },
    { key: 'facebook', Icon: FacebookIcon },
    { key: 'tiktok', Icon: TikTokIcon },
  ];

  const activeSocials = socials.filter(({ key }) => socialLinks?.[key]);
  const initial = name?.charAt(0).toUpperCase() ?? '?';

  return (
    <div className="bg-white">
      <div
        className="min-h-screen relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #E0F2FE 0%, #F0F9FF 45%, #FFFFFF 100%)' }}
      >
        {/* ── Decorative floating shapes ───────────────────────────────── */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden hidden lg:block">
          <span className="absolute top-28 left-[44%] w-3 h-3 rounded-full bg-[#1A1A2E]/60" />
          <span className="absolute top-44 right-16 w-16 h-7 rounded-full bg-[#FF0064]/25 rotate-12" />
          <span className="absolute bottom-36 left-[36%] w-12 h-12 rounded-full bg-[#7DD3FC]/50" />
          <span className="absolute bottom-28 right-28 w-9 h-9 rounded-2xl bg-[#1A1A2E]/10 rotate-12" />
        </div>

        {/* ── Nav bar ───────────────────────────────────────────────────── */}
        <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-6 max-w-6xl mx-auto">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/findmehere-pink.png" alt="" className="w-8 h-8 object-contain shrink-0" />
            <span className="font-clash font-bold text-[17px] text-[#1A1A2E] truncate">{name}</span>
          </div>

          {/* nav tabs — "About" is the current page; other tabs to come later */}
          <nav className="hidden sm:flex items-center gap-8">
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[14px] font-semibold text-[#1A1A2E]">About</span>
              <span className="flex gap-0.5">
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
              </span>
            </div>

            {services.length > 0 && (
              <a
                href="#services"
                className="flex flex-col items-center gap-1.5 text-[14px] font-medium text-[#1A1A2E]/50 hover:text-[#1A1A2E] transition-colors"
              >
                <span>Services</span>
                <span className="flex gap-0.5 opacity-0">
                  <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                  <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                  <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                </span>
              </a>
            )}

            <a
              href="#contact"
              className="flex flex-col items-center gap-1.5 text-[14px] font-medium text-[#1A1A2E]/50 hover:text-[#1A1A2E] transition-colors"
            >
              <span>Contact</span>
              <span className="flex gap-0.5 opacity-0">
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
                <span className="w-1 h-1 rounded-full bg-[#1A1A2E]" />
              </span>
            </a>
          </nav>

          {isPreview ? (
            <span className="shrink-0 px-5 py-2.5 rounded-full border border-[#1A1A2E]/15 text-[13px] font-semibold text-[#1A1A2E]/30 cursor-not-allowed">
              Book Now
            </span>
          ) : (
            <a
              href="#book"
              className="shrink-0 px-5 py-2.5 rounded-full border border-[#1A1A2E]/20 text-[13px] font-semibold text-[#1A1A2E] hover:bg-[#1A1A2E] hover:text-white transition-colors"
            >
              Book Now
            </a>
          )}
        </header>

        {/* ── Hero content ──────────────────────────────────────────────── */}
        <main className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 pt-6 pb-20 lg:pt-14 grid lg:grid-cols-2 gap-12 items-center">

          {/* Left: headline + CTA */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <h1 className="font-clash font-bold text-[#1A1A2E] leading-[1.18] text-[27px] sm:text-[34px] lg:text-[40px] max-w-md">
              {bio || `Hi, I'm ${name}`}
            </h1>

            {profession && (
              <span className="mt-3 inline-flex px-3.5 py-1 rounded-full bg-[#E0F2FE] text-[12px] font-semibold text-[#1A1A2E]/60">
                {profession}
              </span>
            )}

            {showPhone && phone && (
              <div className="flex items-center gap-1.5 mt-3 text-[13px] text-[#1A1A2E]/45">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                {isPreview ? (
                  <span>{phone}</span>
                ) : (
                  <a href={`tel:${phone}`} className="hover:text-[#FF0064] transition-colors">{phone}</a>
                )}
              </div>
            )}

            {showAddress && (
              <div className="flex flex-col items-center lg:items-start gap-1.5 mt-4">
                <div className="flex items-center gap-1.5 text-[13px] text-[#1A1A2E]/45">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{address}</span>
                </div>
                {isPreview ? (
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1A1A2E]/25 cursor-not-allowed">
                    <ExternalLink className="w-3 h-3" />
                    Open in Google Maps
                  </span>
                ) : (
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[12px] font-semibold text-[#FF0064] hover:opacity-80 transition-opacity"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Open in Google Maps
                  </a>
                )}
              </div>
            )}

            <div className="mt-8">
              {isPreview ? (
                <span className="inline-flex px-7 py-3.5 rounded-2xl bg-[#1A1A2E]/30 text-white text-[14px] font-semibold cursor-not-allowed">
                  Book Now
                </span>
              ) : (
                <a
                  href="#book"
                  className="inline-flex px-7 py-3.5 rounded-2xl bg-[#1A1A2E] text-white text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-lg"
                >
                  Book Now
                </a>
              )}
            </div>

            {/* Social links */}
            {activeSocials.length > 0 && (
              <div className="flex items-center gap-3 mt-8">
                {activeSocials.map(({ key, Icon }) =>
                  isPreview ? (
                    <span
                      key={key}
                      className="w-8 h-8 rounded-lg bg-white border border-[#1A1A2E]/10 flex items-center justify-center text-[#1A1A2E]/25 cursor-not-allowed"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <a
                      key={key}
                      href={socialLinks![key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-lg bg-white border border-[#1A1A2E]/10 flex items-center justify-center text-[#1A1A2E]/40 hover:text-[#1A1A2E] hover:border-[#1A1A2E]/30 transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </a>
                  )
                )}
              </div>
            )}
          </div>

          {/* Right: photo */}
          <div className="relative flex justify-center lg:justify-end order-first lg:order-last">
            <div className="relative w-[240px] h-[240px] sm:w-[320px] sm:h-[320px]">
              {/* decorative circles around the photo */}
              <span className="absolute -top-4 -right-2 w-9 h-9 rounded-full bg-[#7DD3FC]" />
              <span className="absolute bottom-6 -left-6 w-14 h-14 rounded-full bg-[#FF0064]/15" />

              <div
                className="w-full h-full overflow-hidden shadow-xl bg-[#E0F2FE] relative"
                style={{ borderRadius: '38% 62% 63% 37% / 41% 44% 56% 59%' }}
              >
                {profilePicture ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profilePicture} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl font-clash font-bold text-[#1A1A2E]/30">
                    {initial}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ── Services + booking — reached by scrolling or clicking Book Now ── */}
      {isPreview ? (
        <ServicesSection services={services} isPreview onSelectService={() => {}} />
      ) : (
        <ServicesAndBooking user={user} availability={availability} services={services} />
      )}

      {/* ── Contact form ──────────────────────────────────────────────── */}
      <ContactSection ownerUid={user.uid} ownerName={user.displayName} isPreview={isPreview} />

      {/* ── Branding footer ──────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-1.5 py-8 bg-white">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FF0064]" />
        <span className="text-[11px] text-[#1A1A2E]/30 font-medium">Powered by FindMeHere</span>
      </div>
    </div>
  );
}
