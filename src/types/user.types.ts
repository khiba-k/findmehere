export type Provider = 'google' | 'microsoft';
export type MeetingType = 'inperson' | 'virtual' | 'both';
export type CalendarProvider = 'google' | 'microsoft';

export interface SocialLinks {
  instagram?: string;
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  tiktok?: string;
}

export interface User {
  uid: string;
  email: string;
  provider: Provider;
  accessToken: string;
  refreshToken: string;
  createdAt: Date;
  isActive: boolean;
  subdomain: string;
  displayName: string;
  isCompany: boolean;
  companyName?: string;
  phone?: string;
  showPhone?: boolean;
  profession?: string;
  bio?: string;
  profilePicture?: string;
  address?: string;
  lat?: number;
  lng?: number;
  showLocation?: boolean;
  meetingType: MeetingType;
  calendarProvider?: CalendarProvider;
  calendarConnected?: boolean;
  calendarAccessToken?: string;
  calendarRefreshToken?: string;
  calendarTokenExpiresAt?: number;
  socialLinks?: SocialLinks;
}
