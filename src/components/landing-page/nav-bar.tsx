"use client";

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 px-[5%] h-[68px] flex items-center justify-between">
      {/* Logo */}
      <div className="flex items-center gap-2 font-clash text-[22px] font-bold text-[#1A1A2E]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/findmehere-logo.png" alt="" className="w-8 h-8 object-contain" />
        FindMeHere
      </div>

      {/* Links */}
      <ul className="hidden md:flex gap-8 list-none">
        {["How it works", "Features", "Pricing", "Who it's for"].map((item) => (
          <li key={item}>
            <a
              href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
              className="text-sm font-medium text-gray-500 hover:text-[#1A1A2E] transition-colors no-underline"
            >
              {item}
            </a>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div className="flex items-center gap-2.5">
        <button className="hidden sm:block border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-[#1A1A2E] hover:border-[#0BBFB0] hover:text-[#0BBFB0] transition-all bg-transparent cursor-pointer">
          Log in
        </button>
        <button className="bg-[#0BBFB0] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#089088] hover:-translate-y-0.5 transition-all cursor-pointer border-none">
          Get your page →
        </button>
      </div>
    </nav>
  );
}