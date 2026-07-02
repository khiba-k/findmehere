'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { User, Clock, CalendarDays, Briefcase, Eye, Handshake, Users, CreditCard, ChevronRight, ChevronLeft, Menu } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useSidebar } from '@/hooks/use-sidebar';
import type { NavItem, CompletionState } from '@/types/sidebar.types';
import SidebarItem from './sidebar-item';
import MobileMenu from './mobile-menu';

const PRIMARY_NAV_ITEMS: NavItem[] = [
  { id: 'profile', label: 'Profile', href: '/profile', Icon: User },
  { id: 'availability', label: 'Availability', href: '/availability', Icon: Clock },
  { id: 'services', label: 'Services', href: '/services', Icon: Briefcase },
  { id: 'published', label: 'Preview & Publish', href: '/preview', Icon: Eye },
];

const SECONDARY_NAV_ITEMS: NavItem[] = [
  { id: 'calendar', label: 'Calendar', href: '/calendar', Icon: CalendarDays, showCompletion: false },
  { id: 'bookings', label: 'Bookings', href: '/bookings', Icon: Handshake, showCompletion: false },
  { id: 'clients', label: 'Clients', href: '/clients', Icon: Users, showCompletion: false },
  { id: 'billing', label: 'Billing', href: '/billing', Icon: CreditCard, showCompletion: false },
];

const NAV_ITEMS: NavItem[] = [...PRIMARY_NAV_ITEMS, ...SECONDARY_NAV_ITEMS];

export default function FloatingSidebar() {
  const { user } = useAuth();
  const { expanded, toggle, completion, loading } = useSidebar(user?.uid ?? null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  if (!user || loading) return null;

  const isPublished = completion.published;

  return (
    <>
      {/* ── Desktop floating sidebar ────────────────────────────── */}
      <aside
        className={`hidden lg:flex fixed left-5 top-1/2 -translate-y-1/2 z-50 flex-col bg-[#E0F2FE] rounded-3xl shadow-lg py-4 px-2 transition-all duration-300 ${
          expanded ? 'w-48' : 'w-14'
        }`}
      >
        <nav className="flex flex-col gap-1">
          {PRIMARY_NAV_ITEMS.map(item => (
            <SidebarItem
              key={item.id}
              item={item}
              isActive={pathname === item.href}
              completed={completion[item.id as keyof CompletionState] ?? false}
              showCompletion={item.id === 'published' ? true : item.showCompletion !== false && !isPublished}
              expanded={expanded}
            />
          ))}

          {/* separator */}
          <div className="my-2 mx-1 h-px bg-[#1A1A2E]/10" />

          {SECONDARY_NAV_ITEMS.map(item => (
            <SidebarItem
              key={item.id}
              item={item}
              isActive={pathname === item.href}
              completed={completion[item.id as keyof CompletionState] ?? false}
              showCompletion={item.id === 'published' ? true : item.showCompletion !== false && !isPublished}
              expanded={expanded}
            />
          ))}
        </nav>

        {/* separator */}
        <div className="my-2 mx-1 h-px bg-[#1A1A2E]/10" />

        {/* expand / collapse toggle */}
        <button
          type="button"
          onClick={toggle}
          className={`flex items-center rounded-2xl transition-colors hover:bg-[#1A1A2E]/5 text-[#1A1A2E]/40 hover:text-[#1A1A2E]/70 ${
            expanded ? 'px-3 py-2.5 gap-3' : 'p-2.5 justify-center'
          }`}
          aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {expanded ? (
            <ChevronLeft className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )}
          <span
            className={`text-[12px] font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
              expanded ? 'max-w-[80px] opacity-100' : 'max-w-0 opacity-0'
            }`}
          >
            Collapse
          </span>
        </button>
      </aside>

      {/* ── Mobile FAB ──────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setMobileOpen(v => !v)}
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#E0F2FE] shadow-lg flex items-center justify-center text-[#1A1A2E] hover:opacity-90 transition-opacity lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* ── Mobile menu ─────────────────────────────────────────── */}
      <MobileMenu
        items={NAV_ITEMS}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        completion={completion}
        isPublished={isPublished}
      />
    </>
  );
}
