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

export default function BuffayTemplate({ user, availability, services, isPreview = false }: TemplateProps) {
  const { displayName, isCompany, companyName, profession, address, showLocation, bio, isActive, socialLinks } = user;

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
      className="font-[family-name:var(--font-nunito)] bg-[#FFF8E7] min-h-screen relative overflow-hidden"
      style={themeVarsStyle(TEMPLATE_THEMES.buffay)}
    >
      <div className="fixed top-4 left-4 z-50 w-12 h-12 rounded-full border-2 border-[#FFD166] bg-[#F4C2C2] flex items-center justify-center font-[family-name:var(--font-pacifico)] text-[15px] text-[#7A4F3A] shadow-md">
        {initials}
      </div>

      <div
        className="absolute -top-[60px] -right-[60px] w-[220px] h-[220px] bg-[#FFD166] opacity-40"
        style={{ borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%' }}
      />
      <div
        className="absolute -bottom-[40px] -left-[40px] w-[160px] h-[160px] bg-[#A8D8A8] opacity-40"
        style={{ borderRadius: '40% 60% 30% 70% / 60% 40% 50% 50%' }}
      />
      <div
        className="absolute top-[40%] -left-[30px] w-[100px] h-[100px] bg-[#FFB3C6] opacity-30"
        style={{ borderRadius: '50% 50% 40% 60% / 40% 60% 50% 50%' }}
      />

      <div className="relative z-[2] max-w-[420px] mx-auto px-6 pt-10 pb-12 flex flex-col items-center">
        <div
          className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#FFD166] bg-[#F4C2C2] flex items-center justify-center font-[family-name:var(--font-pacifico)] text-[32px] text-[#7A4F3A] mb-4 outline outline-[6px] outline-[#FFF8E7]"
        >
          {user.profilePicture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.profilePicture} alt={name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>

        <div className="bg-[#A8D8A8] text-[#2D6A4F] text-[12px] font-bold px-3.5 py-1 rounded-full tracking-wide mb-2.5 uppercase">
          {isActive ? 'Open for sessions' : 'Currently unavailable'}
        </div>

        <div className="font-[family-name:var(--font-pacifico)] text-[28px] text-[#5C3D2E] text-center leading-[1.2] mb-1.5">
          {name}
        </div>

        {title && (
          <div className="text-[14px] text-[#A0785A] text-center mb-4 font-semibold">{title}</div>
        )}

        {bio && (
          <div className="text-[14px] text-[#6B4F3A] text-center leading-[1.7] mb-6 max-w-[320px]">{bio}</div>
        )}

        <div className="flex gap-1.5 mb-7 flex-wrap justify-center">
          {WEEK_DAYS.map(day => {
            const enabled = availability?.days?.[day]?.enabled === true;
            return (
              <span
                key={day}
                className={`px-3 py-1 rounded-full text-[12px] font-bold ${
                  enabled ? 'bg-[#FFD166] text-[#7A4F3A]' : 'bg-[#EDE0C8] text-[#B8A48A]'
                }`}
              >
                {DAY_SHORT[day]}
              </span>
            );
          })}
        </div>

        <div className="flex gap-3 w-full justify-center mb-7">
          {isPreview ? (
            <span className="flex-1 text-center bg-[#FFD166]/50 text-[#5C3D2E]/50 rounded-[30px] px-7 py-3 font-bold text-[15px] cursor-not-allowed">
              Book a session
            </span>
          ) : (
            <a href="#book" className="flex-1 text-center bg-[#FFD166] text-[#5C3D2E] rounded-[30px] px-7 py-3 font-bold text-[15px] hover:opacity-90 transition-opacity">
              Book a session
            </a>
          )}
          {isPreview ? (
            <span className="flex-1 text-center bg-transparent text-[#5C3D2E]/50 border-2 border-[#5C3D2E]/50 rounded-[30px] px-7 py-3 font-bold text-[15px] cursor-not-allowed">
              Say hello
            </span>
          ) : (
            <a href="#contact" className="flex-1 text-center bg-transparent text-[#5C3D2E] border-2 border-[#5C3D2E] rounded-[30px] px-7 py-3 font-bold text-[15px] hover:bg-[#5C3D2E] hover:text-[#FFF8E7] transition-colors">
              Say hello
            </a>
          )}
        </div>

        {activeSocials.length > 0 && (
          <div className="flex gap-3.5 mb-7">
            {activeSocials.map(({ key, Icon }) =>
              isPreview ? (
                <span key={key} className="w-9 h-9 rounded-full bg-[#FFD166]/50 flex items-center justify-center text-[#7A4F3A]/50 cursor-not-allowed">
                  <Icon className="w-4 h-4" />
                </span>
              ) : (
                <a
                  key={key}
                  href={socialLinks![key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-[#FFD166] flex items-center justify-center text-[#7A4F3A] hover:opacity-80 transition-opacity"
                >
                  <Icon className="w-4 h-4" />
                </a>
              )
            )}
          </div>
        )}

      </div>

      <ServicesAndBooking user={user} availability={availability} services={services} isPreview={isPreview} />

      <ContactSection ownerUid={user.uid} ownerName={name} isPreview={isPreview} />

      <div className="text-[11px] text-[#B8A48A] text-center font-semibold tracking-wide px-6 py-8">
        Powered by{' '}
        <a
          href="https://findmehere.co.za/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#A8D8A8] underline hover:opacity-80 transition-opacity"
        >
          FindMeHere
        </a>{' '}
        · Get your own page
      </div>
    </div>
  );
}
