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

export default function GreenTemplate({ user, availability, services, isPreview = false }: TemplateProps) {
  const { displayName, isCompany, companyName, profession, address, showLocation, bio, socialLinks } = user;

  const name = isCompany && companyName ? companyName : displayName;
  const initials = name
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('') || '?';
  const firstInitial = name?.charAt(0).toUpperCase() ?? '?';

  const location = showLocation !== false ? address : undefined;
  const title = [profession, location].filter(Boolean).join(' · ');
  const activeSocials = SOCIAL_ICONS.filter(({ key }) => socialLinks?.[key]);

  return (
    <div
      className="font-[family-name:var(--font-dm-sans)] font-light bg-[#FDF8F5] min-h-screen relative overflow-hidden"
      style={themeVarsStyle(TEMPLATE_THEMES.green)}
    >
      <div className="absolute top-0 left-0 w-[5px] h-full bg-[#C4956A]" />

      <div
        className="absolute top-12 -right-[10px] font-[family-name:var(--font-playfair)] font-black text-[100px] leading-none text-[#F0E6DC] pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        {firstInitial}
      </div>

      <div className="fixed top-4 left-4 z-50 w-11 h-11 rounded shrink-0 bg-[#3D2314] flex items-center justify-center font-[family-name:var(--font-playfair)] font-bold text-[14px] text-[#FDF8F5] shadow-md">
        {initials}
      </div>

      <div className="relative z-[1] max-w-[420px] mx-auto pt-12 pb-12 pr-8 pl-10">
        <div className="flex items-start gap-5 mb-7">
          <div className="w-20 h-20 rounded shrink-0 overflow-hidden bg-[#3D2314] flex items-center justify-center font-[family-name:var(--font-playfair)] font-bold text-[26px] text-[#FDF8F5]">
            {user.profilePicture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.profilePicture} alt={name} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="flex flex-col justify-center pt-1">
            <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-[#C4956A] mb-1.5">
              Available now
            </div>
            <div className="font-[family-name:var(--font-playfair)] font-black text-[26px] text-[#3D2314] leading-[1.1] mb-1">
              {name}
            </div>
            {title && (
              <div className="font-light text-[12px] text-[#9E7B60] tracking-[0.06em]">{title}</div>
            )}
          </div>
        </div>

        <div className="w-full h-px bg-[#D4B99A] mb-5" />

        {bio && (
          <div className="font-light text-[13px] text-[#5C3D2A] leading-[1.8] mb-6">{bio}</div>
        )}

        <div className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#9E7B60] mb-2.5">
          Availability
        </div>
        <div className="flex gap-1.5 mb-7 flex-wrap">
          {WEEK_DAYS.map(day => {
            const enabled = availability?.days?.[day]?.enabled === true;
            return (
              <span
                key={day}
                className={`px-3 py-1 text-[11px] font-medium tracking-[0.06em] ${
                  enabled ? 'bg-[#3D2314] text-[#FDF8F5]' : 'bg-transparent border border-[#D4B99A] text-[#D4B99A]'
                }`}
              >
                {DAY_SHORT[day]}
              </span>
            );
          })}
        </div>

        <div className="flex gap-2.5 mb-7">
          {isPreview ? (
            <span className="flex-[1.5] text-center bg-[#C4956A]/40 text-[#FDF8F5] py-3.5 text-[12px] font-medium tracking-[0.1em] uppercase cursor-not-allowed">
              Book a session
            </span>
          ) : (
            <a href="#book" className="flex-[1.5] text-center bg-[#C4956A] text-[#FDF8F5] py-3.5 text-[12px] font-medium tracking-[0.1em] uppercase hover:opacity-90 transition-opacity">
              Book a session
            </a>
          )}
          {isPreview ? (
            <span className="flex-1 text-center bg-transparent text-[#3D2314]/40 border border-[#3D2314]/40 py-3.5 text-[12px] font-medium tracking-[0.1em] uppercase cursor-not-allowed">
              Contact
            </span>
          ) : (
            <a href="#contact" className="flex-1 text-center bg-transparent text-[#3D2314] border border-[#3D2314] py-3.5 text-[12px] font-medium tracking-[0.1em] uppercase hover:bg-[#3D2314] hover:text-[#FDF8F5] transition-colors">
              Contact
            </a>
          )}
        </div>

        <div className="flex gap-2.5">
          {activeSocials.map(({ key, Icon }) =>
            isPreview ? (
              <span key={key} className="w-[30px] h-[30px] rounded-sm bg-[#F0E6DC]/60 flex items-center justify-center text-[#3D2314]/40 cursor-not-allowed">
                <Icon className="w-3.5 h-3.5" />
              </span>
            ) : (
              <a
                key={key}
                href={socialLinks![key]}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[30px] h-[30px] rounded-sm bg-[#F0E6DC] flex items-center justify-center text-[#3D2314] hover:opacity-70 transition-opacity"
              >
                <Icon className="w-3.5 h-3.5" />
              </a>
            )
          )}
        </div>
      </div>

      <ServicesAndBooking user={user} availability={availability} services={services} isPreview={isPreview} />

      <ContactSection ownerUid={user.uid} ownerName={name} isPreview={isPreview} />

      <div className="text-[10px] text-[#C4956A] tracking-[0.08em] uppercase font-medium text-center px-6 py-8">
        Powered by{' '}
        <a
          href="https://findmehere.co.za/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#3D2314] underline hover:opacity-70 transition-opacity"
        >
          FindMeHere
        </a>
      </div>
    </div>
  );
}
