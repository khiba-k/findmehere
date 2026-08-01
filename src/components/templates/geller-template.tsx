import type { User } from '@/types/user.types';
import type { Availability } from '@/types/availability.types';
import type { Service } from '@/types/service.types';
import { WEEK_DAYS, DAY_SHORT } from '@/types/availability.types';
import ServicesAndBooking from '@/components/public/services-and-booking';
import ContactSection from '@/components/public/contact-section';
import { SOCIAL_ICONS } from './social-icons';
import { TEMPLATE_THEMES, themeVarsStyle } from './theme';

interface TemplateProps {
  user: User;
  availability: Availability | null;
  services: Service[];
  isPreview?: boolean;
}

function Divider() {
  return (
    <div className="w-full flex items-center gap-3 mb-5">
      <div className="flex-1 h-px bg-[#2C1810] opacity-30" />
      <div className="w-[5px] h-[5px] bg-[#C0392B] rotate-45" />
      <div className="flex-1 h-px bg-[#2C1810] opacity-30" />
    </div>
  );
}

export default function GellerTemplate({ user, availability, services, isPreview = false }: TemplateProps) {
  const { displayName, isCompany, companyName, profession, address, showLocation, bio, socialLinks } = user;

  const name = isCompany && companyName ? companyName : displayName;
  const initials = name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || '?';

  const location = showLocation !== false ? address : undefined;
  const title = [profession, location].filter(Boolean).join(' · ');
  const activeSocials = SOCIAL_ICONS.filter(({ key }) => socialLinks?.[key]);

  return (
    <div
      className="font-[family-name:var(--font-jost)] font-light bg-[#FAF7F2] min-h-screen relative"
      style={themeVarsStyle(TEMPLATE_THEMES.geller)}
    >
      <div className="bg-[#2C1810] h-1.5 w-full" />

      <div className="fixed top-4 left-4 z-50 w-11 h-11 rounded-full border border-[#2C1810] bg-[#2C1810] flex items-center justify-center font-[family-name:var(--font-cormorant)] font-semibold text-[14px] text-[#FAF7F2] shadow-md">
        {initials}
      </div>

      <div className="max-w-[420px] mx-auto px-8 py-12 flex flex-col items-center">
        <div className="w-[88px] h-[88px] rounded-full overflow-hidden border-2 border-[#2C1810] bg-[#2C1810] flex items-center justify-center font-[family-name:var(--font-cormorant)] font-semibold text-[28px] text-[#FAF7F2] mb-5">
          {user.profilePicture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.profilePicture} alt={name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>

        <div className="font-[family-name:var(--font-jost)] text-[10px] font-medium tracking-[0.18em] uppercase text-[#C0392B] mb-3">
          Accepting new clients
        </div>

        <div className="w-10 h-px bg-[#2C1810] mb-4" />

        <div className="font-[family-name:var(--font-cormorant)] font-semibold text-[32px] text-[#2C1810] text-center tracking-wide mb-1.5">
          {name}
        </div>

        {title && (
          <div className="font-light text-[12px] tracking-[0.14em] uppercase text-[#7A5C4A] text-center mb-5">
            {title}
          </div>
        )}

        <Divider />

        {bio && (
          <div className="font-light text-[13px] text-[#5C3D2E] text-center leading-[1.8] mb-6 max-w-[300px]">
            {bio}
          </div>
        )}

        <Divider />

        <div className="flex gap-1 mb-7 flex-wrap justify-center">
          {WEEK_DAYS.map(day => {
            const enabled = availability?.days?.[day]?.enabled === true;
            return (
              <span
                key={day}
                className={`px-2.5 py-1 border font-medium text-[10px] tracking-[0.1em] uppercase ${
                  enabled ? 'border-[#2C1810] text-[#2C1810]' : 'border-[#D4C5B5] text-[#D4C5B5]'
                }`}
              >
                {DAY_SHORT[day]}
              </span>
            );
          })}
        </div>

        <div className="flex gap-2.5 w-full mb-7">
          {isPreview ? (
            <span className="flex-1 text-center bg-[#2C1810]/40 text-[#FAF7F2] py-3.5 text-[11px] font-medium tracking-[0.14em] uppercase cursor-not-allowed">
              Book a session
            </span>
          ) : (
            <a href="#book" className="flex-1 text-center bg-[#2C1810] text-[#FAF7F2] py-3.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:opacity-90 transition-opacity">
              Book a session
            </a>
          )}
          {isPreview ? (
            <span className="flex-1 text-center bg-transparent text-[#2C1810]/40 border border-[#2C1810]/40 py-3.5 text-[11px] font-medium tracking-[0.14em] uppercase cursor-not-allowed">
              Enquire
            </span>
          ) : (
            <a href="#contact" className="flex-1 text-center bg-transparent text-[#2C1810] border border-[#2C1810] py-3.5 text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-[#2C1810] hover:text-[#FAF7F2] transition-colors">
              Enquire
            </a>
          )}
        </div>

        {activeSocials.length > 0 && (
          <div className="flex gap-4 mb-8">
            {activeSocials.map(({ key, Icon }) =>
              isPreview ? (
                <span key={key} className="w-8 h-8 border border-[#2C1810]/40 flex items-center justify-center text-[#2C1810]/40 cursor-not-allowed">
                  <Icon className="w-3.5 h-3.5" />
                </span>
              ) : (
                <a
                  key={key}
                  href={socialLinks![key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 border border-[#2C1810] flex items-center justify-center text-[#2C1810] hover:opacity-70 transition-opacity"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              )
            )}
          </div>
        )}

      </div>

      <ServicesAndBooking user={user} availability={availability} services={services} isPreview={isPreview} />

      <ContactSection ownerUid={user.uid} ownerName={name} isPreview={isPreview} />

      <div className="font-[family-name:var(--font-jost)] text-[10px] text-[#B8A48A] text-center tracking-[0.1em] uppercase px-6 py-8">
        Powered by{' '}
        <a
          href="https://findmehere.co.za/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#C0392B] underline hover:opacity-80 transition-opacity"
        >
          FindMeHere
        </a>{' '}
        · Get your own page
      </div>

      <div className="bg-[#2C1810] h-[3px] w-full" />
    </div>
  );
}
