"use client";

import Link from "next/link";

// Type the state values
type SlotState = "taken" | "open" | "selected";

const slotStyles: Record<SlotState, string> = {
  taken: "bg-gray-100 text-gray-400 line-through",
  open: "bg-[#E0FAF8] text-[#089088]",
  selected: "bg-[#0BBFB0] text-white",
};

// Type the slots array
const slots: { time: string; state: SlotState }[] = [
  { time: "09:00", state: "taken" },
  { time: "09:30", state: "open" },
  { time: "10:00", state: "taken" },
  { time: "10:30", state: "selected" },
  { time: "11:00", state: "open" },
  { time: "14:30", state: "open" },
];

const avatars = [
  { initials: "TM", bg: "bg-[#0BBFB0]" },
  { initials: "SN", bg: "bg-[#7C5CBF]" },
  { initials: "KB", bg: "bg-[#F5A623]" },
  { initials: "LD", bg: "bg-[#1A1A2E]" },
];

export default function Hero() {
  return (
    <section className="min-h-screen pt-[68px] px-[5%] grid grid-cols-1 md:grid-cols-2 items-center gap-16 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-[#0BBFB0]/10 pointer-events-none" />
      <div className="absolute bottom-0 left-[-80px] w-[350px] h-[350px] rounded-full bg-[#7C5CBF]/10 pointer-events-none" />

      {/* Left — copy */}
      <div className="relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-[#E0FAF8] border border-[#0BBFB0]/30 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[#089088] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#0BBFB0] animate-pulse" />
          Your professional presence, one link
        </div>

        {/* Headline */}
        <h1 className="font-clash text-[clamp(40px,5vw,62px)] font-bold leading-[1.1] text-[#1A1A2E] mb-5">
          Tell people <br />
          exactly where to{" "}
          <span className="relative inline-block text-[#0BBFB0]">
            find you
            <span className="absolute bottom-[2px] left-0 right-0 h-1 bg-[#F5A623] rounded-sm -skew-x-3" />
          </span>
        </h1>

        <p className="text-[17px] text-gray-500 leading-relaxed mb-9 max-w-[480px]">
          No website needed. Connect your Google or Microsoft calendar, set your
          availability, and share your link. Done in 10 minutes.
        </p>

        {/* Buttons */}
        <div className="flex gap-3.5 flex-wrap mb-11">
          <Link href="/auth" className="px-7 py-3.5 rounded-xl text-[15px] font-semibold bg-[#0BBFB0] text-white hover:bg-[#089088] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(11,191,176,0.35)] transition-all no-underline">
            Get Your Page →
          </Link>
          <a href="https://monica-g.findmehere.co.za" target="_blank" rel="noopener noreferrer" className="px-7 py-3.5 rounded-xl text-[15px] font-semibold bg-[#FEF3DC] text-[#1A1A2E] border border-[#F5A623] cursor-pointer hover:bg-[#F5A623] hover:text-white hover:-translate-y-0.5 transition-all">
            See an example
          </a>
        </div>

        {/* Social proof */}
        {/* <div className="flex items-center gap-3">
          <div className="flex">
            {avatars.map((av, i) => (
              <span
                key={i}
                className={`w-9 h-9 rounded-full border-2 border-white ${av.bg} flex items-center justify-center text-[13px] font-semibold text-white ${i !== 0 ? "-ml-2" : ""}`}
              >
                {av.initials}
              </span>
            ))}
          </div>
          <p className="text-[13px] text-gray-500">
            <strong className="text-[#1A1A2E]">Professionals across SA</strong>{" "}
            already use FindMeHere
          </p>
        </div> */}
      </div>

      {/* Right — phone mockup */}
      <div className="relative hidden md:flex items-center justify-center py-10">
        {/* Decorative shapes */}
        <div className="absolute top-[15%] right-[5%] w-14 h-14 bg-[#F5A623]/70 rounded-xl rotate-[15deg]" />
        <div className="absolute bottom-[25%] right-[8%] w-7 h-7 bg-[#7C5CBF]/50 rounded-full" />
        <div className="absolute top-[30%] left-[48%] w-4 h-4 bg-[#0BBFB0]/60 rotate-45" />

        {/* Floating notification badges */}
        <div className="absolute top-2 right-[-20px] z-20 bg-white rounded-xl px-3.5 py-2.5 shadow-[0_8px_24px_rgba(26,26,46,0.12)] flex items-center gap-2 animate-[float_3s_ease-in-out_infinite_0.5s]">
          <div className="w-8 h-8 rounded-lg bg-[#E0FAF8] flex items-center justify-center text-sm">📅</div>
          <div>
            <div className="text-[10px] text-gray-400">New booking</div>
            <div className="text-[12px] font-medium text-[#1A1A2E]">Dr Mokoena · 10:30</div>
          </div>
        </div>

        <div className="absolute bottom-8 left-[-30px] z-20 bg-white rounded-xl px-3.5 py-2.5 shadow-[0_8px_24px_rgba(26,26,46,0.12)] flex items-center gap-2 animate-[float_3.5s_ease-in-out_infinite_1s]">
          <div className="w-8 h-8 rounded-lg bg-[#FEF3DC] flex items-center justify-center text-sm">✅</div>
          <div>
            <div className="text-[10px] text-gray-400">Confirmed</div>
            <div className="text-[12px] font-medium text-[#1A1A2E]">Added to calendar</div>
          </div>
        </div>

        {/* Phone card */}
        <div className="relative z-10 w-[280px] bg-white rounded-[20px] border border-gray-100 shadow-[0_20px_60px_rgba(26,26,46,0.12)] overflow-hidden animate-[float_4s_ease-in-out_infinite]">
          {/* Dark header */}
          <div className="bg-[#1A1A2E] px-5 py-5 text-center">
            <div className="w-14 h-14 rounded-full bg-[#0BBFB0] border-[3px] border-white/20 mx-auto mb-2.5 flex items-center justify-center text-xl font-bold text-white">
              TM
            </div>
            <p className="font-clash text-[16px] font-semibold text-white mb-0.5">Dr. Thabo Mokoena</p>
            <p className="text-[11px] text-white/50 mb-2.5">Clinical Psychologist · Sandton</p>
            <div className="inline-flex items-center gap-1.5 bg-[#0BBFB0]/20 rounded-full px-2.5 py-1 text-[10px] font-semibold text-[#0BBFB0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0BBFB0] inline-block" />
              Accepting clients
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            {["Book", "About", "Contact"].map((tab, i) => (
              <div
                key={tab}
                className={`flex-1 py-2.5 text-[11px] font-medium text-center ${
                  i === 0
                    ? "text-[#0BBFB0] border-b-2 border-[#0BBFB0]"
                    : "text-gray-400"
                }`}
              >
                {tab}
              </div>
            ))}
          </div>

          {/* Body */}
          <div className="p-3.5">
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider mb-2">
              Thu 5 Jun — available times
            </p>
            <div className="grid grid-cols-3 gap-1.5 mb-3">
              {slots.map((slot) => (
                <div
                  key={slot.time}
                  className={`py-1.5 rounded-lg text-center text-[10px] font-medium ${slotStyles[slot.state]}`}
                >
                  {slot.time}
                </div>
              ))}
            </div>
            <button className="w-full py-2.5 bg-[#0BBFB0] text-white rounded-lg text-[12px] font-semibold border-none cursor-pointer">
              Confirm booking →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}