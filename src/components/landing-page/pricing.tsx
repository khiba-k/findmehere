const pricingFeatures = [
  "Your own yourname.findmehere.co.za page",
  "Google & Microsoft calendar sync",
  "Unlimited bookings",
  "Profile, services & pricing section",
  "Contact form included",
  "Email confirmations for you & your client",
];

import Link from "next/link";

export default function Pricing() {
  return (
    <section id="pricing" className="bg-gray-50 px-[5%] py-[90px]">
      <div className="text-center mb-0">
        <span className="inline-block bg-[#FEF3DC] text-[#B87800] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3.5">
          Pricing
        </span>
        <h2 className="font-clash text-[clamp(28px,3.5vw,44px)] font-bold text-[#1A1A2E] mb-3.5">
          Simple, honest pricing
        </h2>
        <p className="text-[16px] text-gray-500 leading-relaxed max-w-[520px] mx-auto">
          One plan. Everything included. Less than a tank of petrol a month.
        </p>
      </div>

      <div className="bg-white border-2 border-[#0BBFB0] rounded-[20px] p-10 max-w-[420px] mx-auto mt-14 text-center shadow-[0_20px_60px_rgba(11,191,176,0.15)]">
        <span className="inline-block bg-[#E0FAF8] text-[#089088] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider">
          Professional
        </span>

        <div className="font-clash text-[56px] font-bold text-[#1A1A2E] mt-4 mb-1 leading-none">
          R280<span className="text-[20px] text-gray-400 font-normal">/mo</span>
        </div>
        <p className="text-[14px] text-gray-400 mb-7">
          Billed monthly. Cancel anytime.
        </p>

        <ul className="list-none text-left mb-7 flex flex-col gap-2.5">
          {pricingFeatures.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[14px] text-[#1A1A2E]">
              <span className="w-5 h-5 rounded-full bg-[#E0FAF8] flex items-center justify-center text-[11px] shrink-0 text-[#0BBFB0] font-bold">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>

        <Link href="/auth" className="block w-full py-3.5 rounded-xl text-[15px] font-semibold bg-[#0BBFB0] text-white text-center hover:bg-[#089088] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,191,176,0.35)] transition-all no-underline">
          Get started today →
        </Link>
      </div>
    </section>
  );
}