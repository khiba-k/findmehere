'use client';

import { useState } from 'react';
import { Check, Copy, Loader2 } from 'lucide-react';

export interface PublishChecks {
  profile: boolean;
  availability: boolean;
  services: boolean;
}

interface Props {
  uid: string;
  subdomain: string;
  checks: PublishChecks;
  alreadyPublished: boolean;
}

const MISSING_COPY: Record<keyof PublishChecks, string> = {
  profile: 'Profile — needs displayName and bio',
  availability: 'Availability — needs at least one day configured',
  services: 'Services — needs at least one service',
};

export default function PreviewBanner({ uid, subdomain, checks, alreadyPublished }: Props) {
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(alreadyPublished);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const missingKeys = (Object.keys(checks) as (keyof PublishChecks)[]).filter(k => !checks[k]);
  const allPass = missingKeys.length === 0;
  const canPublish = allPass && !publishing;
  const liveUrl = `${subdomain}.findmehere.co.za`;

  async function handlePublish() {
    if (!canPublish) return;
    setPublishing(true);
    setError('');
    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uid }),
      });
      const data = await res.json() as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Something needs your attention before publishing.');
      }
      setPublished(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish');
    } finally {
      setPublishing(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(liveUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="sticky top-0 z-40 bg-[#1A1A2E] text-white">
      <div className="flex items-center justify-between gap-3 px-5 py-3 max-w-3xl mx-auto">
        {published ? (
          <>
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-green-400 shrink-0" />
              <p className="text-[13px] font-medium truncate">Your page is live!</p>
            </div>

            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-1.5 shrink-0">
              <span className="text-[12px] font-medium text-white/80 truncate max-w-[160px] sm:max-w-none">
                {liveUrl}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Copy live URL"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[13px] font-medium text-white/80">
              This is a preview — your page is not live yet.
            </p>

            <div className="relative group shrink-0">
              <button
                type="button"
                onClick={handlePublish}
                disabled={!canPublish}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold transition-opacity ${
                  canPublish ? 'bg-[#FF0064] hover:opacity-90' : 'bg-[#FF0064]/40 cursor-not-allowed'
                }`}
              >
                {publishing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {publishing ? 'Publishing…' : 'Publish'}
              </button>

              {!allPass && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white text-[#1A1A2E] text-[12px] rounded-xl shadow-lg p-3.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                  <p className="font-semibold mb-2">Before you can publish:</p>
                  <ul className="space-y-1.5 text-[#1A1A2E]/60">
                    {missingKeys.map(key => (
                      <li key={key}>• {MISSING_COPY[key]}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {error && (
        <p className="text-[12px] text-red-300 text-center pb-2 px-5">{error}</p>
      )}
    </div>
  );
}
