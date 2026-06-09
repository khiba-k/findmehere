import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: 'profile' | 'availability' | 'services' | 'published';
  label: string;
  href: string;
  Icon: LucideIcon;
}

export interface CompletionState {
  profile: boolean;
  availability: boolean;
  services: boolean;
  published: boolean;
}
