import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: 'profile' | 'availability' | 'services' | 'published' | 'calendar' | 'bookings' | 'clients' | 'billing';
  label: string;
  href: string;
  Icon: LucideIcon;
  showCompletion?: boolean;
}

export interface CompletionState {
  profile: boolean;
  availability: boolean;
  services: boolean;
  published: boolean;
}
