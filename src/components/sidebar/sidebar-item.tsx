'use client';

import Link from 'next/link';
import { Check } from 'lucide-react';
import type { NavItem } from '@/types/sidebar.types';

interface SidebarItemProps {
  item: NavItem;
  isActive: boolean;
  completed: boolean;
  showCompletion: boolean;
  expanded: boolean;
}

export default function SidebarItem({
  item,
  isActive,
  completed,
  showCompletion,
  expanded,
}: SidebarItemProps) {
  const { label, href, Icon } = item;

  return (
    <div className="relative group">
      <Link
        href={href}
        className={`flex items-center rounded-2xl transition-colors ${
          expanded ? 'gap-3 px-3 py-2.5' : 'p-2.5 justify-center'
        } hover:bg-[#1A1A2E]/5`}
      >
        {/* icon + completion badge */}
        <div className="relative shrink-0">
          <Icon
            className={`w-4 h-4 transition-colors ${
              isActive ? 'text-[#FF0064]' : 'text-[#1A1A2E]/50'
            }`}
            strokeWidth={isActive ? 2.5 : 2}
          />
          {showCompletion && completed && (
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-green-400 border border-[#E0F2FE] flex items-center justify-center">
              <Check className="w-1.5 h-1.5 text-white" strokeWidth={4} />
            </span>
          )}
        </div>

        {/* label — visible only when expanded */}
        <span
          className={`text-[13px] font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${
            isActive ? 'text-[#1A1A2E]' : 'text-[#1A1A2E]/50'
          } ${expanded ? 'max-w-[140px] opacity-100' : 'max-w-0 opacity-0'}`}
        >
          {label}
        </span>
      </Link>

      {/* tooltip — only when collapsed */}
      {!expanded && (
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-4 px-3 py-1.5 bg-[#1A1A2E] text-white text-[12px] font-medium rounded-xl whitespace-nowrap shadow-lg border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50">
          {label}
        </div>
      )}
    </div>
  );
}
