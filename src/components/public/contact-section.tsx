'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

interface Props {
  isPreview?: boolean;
}

// UI only for now — not wired up to send anything yet.
export default function ContactSection({ isPreview = false }: Props) {
  const [subject, setSubject] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
  }

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-[14px] text-[#1A1A2E] placeholder-gray-300 focus:outline-none focus:border-[#FF0064] focus:ring-1 focus:ring-[#FF0064] transition-colors disabled:bg-gray-50 disabled:text-gray-400';

  return (
    <section id="contact" className="bg-[#E0F2FE] px-6 sm:px-10 py-16 sm:py-20 scroll-mt-6">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] font-semibold text-[#FF0064] uppercase tracking-widest mb-2">
            Contact
          </p>
          <h2 className="font-clash font-bold text-[26px] sm:text-[30px] text-[#1A1A2E]">
            Get in touch
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-[12px] font-medium text-[#1A1A2E]/50 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              required
              disabled={isPreview}
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="What's this about?"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#1A1A2E]/50 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              disabled={isPreview}
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#1A1A2E]/50 mb-1.5">
              Message
            </label>
            <textarea
              required
              disabled={isPreview}
              rows={3}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write your message…"
              className={`${inputClass} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={isPreview}
            className="mt-2 w-full py-3.5 rounded-2xl bg-[#FF0064] text-white text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            Send message
          </button>
        </form>
      </div>
    </section>
  );
}
