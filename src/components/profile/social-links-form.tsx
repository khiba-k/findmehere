'use client';

import type { SocialLinks } from '@/types/user.types';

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

type PlatformKey = keyof SocialLinks;

const PLATFORMS: { key: PlatformKey; label: string; placeholder: string; Icon: React.FC<{ className?: string }> }[] = [
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourhandle', Icon: InstagramIcon },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourhandle', Icon: LinkedInIcon },
  { key: 'twitter', label: 'Twitter / X', placeholder: 'https://twitter.com/yourhandle', Icon: TwitterIcon },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourpage', Icon: FacebookIcon },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourhandle', Icon: TikTokIcon },
];

interface Props {
  value: SocialLinks;
  onChange: (value: SocialLinks) => void;
}

export default function SocialLinksForm({ value, onChange }: Props) {
  function handleChange(key: PlatformKey, val: string) {
    onChange({ ...value, [key]: val });
  }

  return (
    <div className="flex flex-col gap-3">
      {PLATFORMS.map(({ key, label, placeholder, Icon }) => (
        <div key={key}>
          <label className="block text-[12px] font-medium text-gray-400 mb-1">{label}</label>
          <div className="flex items-center gap-2.5 border border-gray-200 rounded-xl px-3.5 focus-within:border-[#1A1A2E] transition-colors">
            <Icon className="w-4 h-4 text-gray-300 shrink-0" />
            <input
              type="text"
              value={value[key] ?? ''}
              onChange={e => handleChange(key, e.target.value)}
              placeholder={placeholder}
              className="flex-1 py-2.5 text-[13px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
