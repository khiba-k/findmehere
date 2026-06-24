'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';

interface Props {
  ownerUid: string;
  ownerName: string;
  isPreview?: boolean;
}

export default function ContactSection({ ownerUid, ownerName, isPreview = false }: Props) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isPreview) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerUid, senderName, senderEmail, senderPhone, subject, message }),
      });
      if (!res.ok) throw new Error('Failed');
      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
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

        {sent ? (
          <div className="text-center py-8">
            <p className="text-[16px] font-semibold text-[#1A1A2E] mb-1">Message sent!</p>
            <p className="text-[14px] text-[#1A1A2E]/50">{ownerName} will get back to you soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#1A1A2E]/50 mb-1.5">
                Your name
              </label>
              <input
                type="text"
                required
                disabled={isPreview}
                value={senderName}
                onChange={e => setSenderName(e.target.value)}
                placeholder="Jane Smith"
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
                value={senderEmail}
                onChange={e => setSenderEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#1A1A2E]/50 mb-1.5">
                Phone <span className="text-[#1A1A2E]/30">(optional)</span>
              </label>
              <PhoneInput
                defaultCountry="za"
                value={senderPhone}
                onChange={setSenderPhone}
                disabled={isPreview}
                style={{ width: '100%' }}
                inputStyle={{
                  width: '100%',
                  height: '48px',
                  fontSize: '14px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0 12px 12px 0',
                  color: '#1A1A2E',
                  backgroundColor: isPreview ? '#f9fafb' : '#fff',
                }}
                countrySelectorStyleProps={{
                  buttonStyle: {
                    height: '48px',
                    border: '1px solid #e5e7eb',
                    borderRight: 'none',
                    borderRadius: '12px 0 0 12px',
                    backgroundColor: isPreview ? '#f9fafb' : '#fff',
                    paddingLeft: '10px',
                    paddingRight: '8px',
                  },
                }}
              />
            </div>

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

            {error && <p className="text-[12px] text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={isPreview || submitting}
              className="mt-2 w-full py-3.5 rounded-2xl bg-[#FF0064] text-white text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
