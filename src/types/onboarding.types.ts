export interface OnboardingData {
  displayName: string;
  isCompany: boolean;
  companyName?: string;
  phone?: string;
  profession?: string;
  profilePicture?: string;
  profilePictureFile?: File;
  bio?: string;
  socialLinks?: {
    instagram?: string;
    linkedin?: string;
    twitter?: string;
    facebook?: string;
    tiktok?: string;
  };
  subdomain: string;
  address?: string;
  lat?: number;
  lng?: number;
  showLocation: boolean;
}

export type OnboardingStep =
  | 'name'
  | 'avatar'
  | 'bio'
  | 'social'
  | 'subdomain'
  | 'location';

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  'name',
  'avatar',
  'bio',
  'social',
  'subdomain',
  'location',
] as const;

export interface StepProps {
  data: Partial<OnboardingData>;
  onNext: (data: Partial<OnboardingData>) => void;
  onBack: () => void;
  uid?: string;
  isFirst?: boolean;
  isLast?: boolean;
  saving?: boolean;
}
