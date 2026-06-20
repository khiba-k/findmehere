function InstagramIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Who it's for", href: "#who-its-for" },
  { label: "Contact", href: "#contact" },
];

const socials = [
  { label: "Instagram", href: "#", Icon: InstagramIcon },
  { label: "Facebook", href: "#", Icon: FacebookIcon },
  { label: "LinkedIn", href: "#", Icon: LinkedInIcon },
];

export default function Footer() {
  return (
    <footer className="bg-[#1A1A2E] px-[5%] pt-14 pb-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 mb-12">

        {/* Brand */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 font-clash text-[18px] font-bold text-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/findmehere-logo.png" alt="" className="w-8 h-8 object-contain" />
            FindMeHere
          </div>
          <p className="text-[13px] text-white/40 leading-relaxed max-w-[220px]">
            Your professional presence and booking page — one link.
          </p>
          <div className="flex items-center gap-3">
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-colors"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* Quick nav */}
        <div>
          <p className="text-[11px] font-semibold text-white/30 uppercase tracking-widest mb-4">Navigate</p>
          <ul className="flex flex-col gap-2.5">
            {navLinks.map(({ label, href }) => (
              <li key={label}>
                <a href={href} className="text-[14px] text-white/50 hover:text-white transition-colors no-underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Legal */}
        <div>
          <p className="text-[11px] font-semibold text-white/30 uppercase tracking-widest mb-4">Legal</p>
          <ul className="flex flex-col gap-2.5">
            <li>
              <a href="/privacy-policy" className="text-[14px] text-white/50 hover:text-white transition-colors no-underline">
                Privacy policy
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10 pt-6">
        <p className="text-[12px] text-white/30">© 2026 FindMeHere · findmehere.co.za</p>
      </div>
    </footer>
  );
}
