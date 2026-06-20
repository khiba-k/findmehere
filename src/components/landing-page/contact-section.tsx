"use client";

import { useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactSection() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const canSubmit = name.trim() !== "" && emailRegex.test(email) && message.trim() !== "";

  return (
    <section id="contact" className="px-[5%] py-[80px] bg-white">
      <div className="max-w-[560px] mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-block bg-[#E0FAF8] text-[#089088] text-[12px] font-semibold px-3.5 py-1.5 rounded-full uppercase tracking-wider mb-3.5">
            Get in touch
          </span>
          <h2 className="font-clash text-[clamp(24px,3vw,38px)] font-bold text-[#1A1A2E]">
            Have a question?
          </h2>
          <p className="text-[15px] text-gray-500 mt-2">
            We&apos;ll get back to you as soon as possible.
          </p>
        </div>

        {/* Form */}
        <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>

          {/* Full name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1A1A2E]">Full name</label>
            <input
              type="text"
              placeholder="Jane Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder:text-gray-400 outline-none focus:border-[#0BBFB0] transition-colors"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1A1A2E]">Email</label>
            <input
              type="email"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder:text-gray-400 outline-none focus:border-[#0BBFB0] transition-colors"
            />
          </div>

          {/* Phone */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1A1A2E]">
              Phone number <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <PhoneInput
              defaultCountry="za"
              value={phone}
              onChange={setPhone}
              style={{ width: "100%" }}
              inputStyle={{
                flex: 1,
                width: "100%",
                paddingTop: "0.75rem",
                paddingBottom: "0.75rem",
                paddingLeft: "0.75rem",
                paddingRight: "1rem",
                borderRadius: "0 0.75rem 0.75rem 0",
                border: "1px solid #e5e7eb",
                borderLeft: "none",
                fontSize: "14px",
                color: "#1A1A2E",
                outline: "none",
              }}
              countrySelectorStyleProps={{
                buttonStyle: {
                  borderRadius: "0.75rem 0 0 0.75rem",
                  border: "1px solid #e5e7eb",
                  borderRight: "none",
                  paddingLeft: "0.75rem",
                  paddingRight: "0.5rem",
                  background: "white",
                },
              }}
            />
          </div>

          {/* Message */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-semibold text-[#1A1A2E]">Message</label>
            <textarea
              rows={4}
              placeholder="Tell us how we can help…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 text-[14px] text-[#1A1A2E] placeholder:text-gray-400 outline-none focus:border-[#0BBFB0] transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-1 bg-[#0BBFB0] text-white px-6 py-3.5 rounded-xl text-[14px] font-bold border-none transition-all self-stretch disabled:opacity-70 disabled:cursor-not-allowed enabled:cursor-pointer enabled:hover:bg-[#089088] enabled:hover:-translate-y-0.5 enabled:hover:shadow-[0_8px_24px_rgba(11,191,176,0.35)]"
          >
            Send message →
          </button>
        </form>
      </div>
    </section>
  );
}
