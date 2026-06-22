"use client";
import { useState } from "react";
import Link from "next/link";

export default function CTASection() {
  const [name, setName] = useState("");

  return (
    <section className="relative bg-gradient-to-br from-[#0BBFB0] to-[#089088] px-[5%] py-[90px] text-center overflow-hidden">
      {/* Background circles */}
      <div className="absolute top-[-50%] left-[-10%] w-[400px] h-[400px] rounded-full bg-white/[0.06] pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-5%] w-[300px] h-[300px] rounded-full bg-white/[0.06] pointer-events-none" />

      <div className="relative z-10">
        <h2 className="font-clash text-[clamp(28px,4vw,48px)] font-bold text-white mb-3.5">
          Ready to be found?
        </h2>
        <p className="text-[17px] text-white/80 mb-8">
          Claim your yourname.findmehere.co.za page today.
        </p>

        <div className="flex gap-2.5 max-w-[440px] mx-auto flex-col sm:flex-row">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="yourname or company name"
            className="flex-1 px-4 py-3.5 rounded-xl border-2 border-white/40 bg-white text-[14px] font-medium text-[#1A1A2E] outline-none placeholder:text-gray-400 focus:border-white transition-colors"
          />
          <Link href="/auth" className="bg-[#1A1A2E] text-white px-6 py-3.5 rounded-xl text-[14px] font-bold hover:bg-black whitespace-nowrap transition-colors no-underline">
            Claim your page →
          </Link>
        </div>

        {name && (
          <p className="mt-3 text-white/70 text-[13px]">
            Your page will be:{" "}
            <span className="font-semibold text-white">
              {name.toLowerCase().replace(/\s+/g, "")}.findmehere.co.za
            </span>
          </p>
        )}
      </div>
    </section>
  );
}