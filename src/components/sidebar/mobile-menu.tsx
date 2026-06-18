'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, Check } from 'lucide-react';
import type { NavItem, CompletionState } from '@/types/sidebar.types';

interface MobileMenuProps {
  items: NavItem[];
  open: boolean;
  onClose: () => void;
  completion: CompletionState;
  isPublished: boolean;
}

export default function MobileMenu({
  items,
  open,
  onClose,
  completion,
  isPublished,
}: MobileMenuProps) {
  const pathname = usePathname();

  // close on route change
  useEffect(() => {
    onClose();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      {/* backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          aria-hidden
          onClick={onClose}
        />
      )}

      {/* floating menu block */}
      <div
        className={`fixed inset-x-5 bottom-24 z-40 bg-[#E0F2FE] rounded-3xl shadow-lg lg:hidden transition-all duration-300 ${
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {/* close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 rounded-full bg-[#1A1A2E]/10 flex items-center justify-center text-[#1A1A2E]/50 hover:bg-[#1A1A2E]/20 hover:text-[#1A1A2E] transition-colors"
          aria-label="Close menu"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <nav className="px-4 py-5 pt-12 flex flex-col gap-1">
          {items.map(({ id, label, href, Icon }) => {
            const isActive = pathname === href;
            const completed = completion[id as keyof CompletionState];
            const showCompletion = id === 'published' ? true : !isPublished;

            return (
              <Link
                key={id}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-3 rounded-2xl transition-colors ${
                  'hover:bg-[#1A1A2E]/5'
                }`}
              >
                <div className="relative shrink-0">
                  <Icon
                    className={`w-4 h-4 ${isActive ? 'text-[#FF0064]' : 'text-[#1A1A2E]/50'}`}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  {showCompletion && completed && (
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-green-400 border border-[#E0F2FE] flex items-center justify-center">
                      <Check className="w-1.5 h-1.5 text-white" strokeWidth={4} />
                    </span>
                  )}
                </div>
                <span
                  className={`text-[14px] font-medium ${
                    isActive ? 'text-[#1A1A2E]' : 'text-[#1A1A2E]/50'
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
