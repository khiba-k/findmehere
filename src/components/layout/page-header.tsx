'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { signOut } from '@/lib/firebase/auth.services';

interface Props {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: string;
}

export default function PageHeader({
  title,
  subtitle,
  badge,
  actions,
  maxWidth = 'max-w-none',
}: Props) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      router.replace('/auth');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="px-5 lg:pl-28 pt-5">
      <div
        className={`${maxWidth} mx-auto flex items-center justify-between gap-4 bg-white border border-gray-100 rounded-3xl px-5 py-3.5`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/findmehere-logo.png"
            alt="FindMeHere"
            className="w-12 h-12 shrink-0 object-contain"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-bold text-[#1A1A2E] truncate">{title}</h1>
              {badge}
            </div>
            {subtitle && (
              <p className="hidden sm:block text-[12px] text-gray-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actions}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-medium text-gray-400 hover:bg-gray-50 hover:text-[#FF0064] transition-colors disabled:opacity-50"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{loggingOut ? 'Logging out…' : 'Logout'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
