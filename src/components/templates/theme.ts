import type { CSSProperties } from 'react';
import type { Template } from '@/types/user.types';

// CSS custom properties consumed by the shared services/booking/contact
// sections (ServicesSection, EmbeddedBookingSection + its steps, ContactSection).
// Each token has a fallback baked into every `var(--t-x, fallback)` usage at
// the call site, matching the original hardcoded design — so anything that
// doesn't set these vars (e.g. the standalone /book route) renders unchanged.
export interface TemplateThemeVars {
  accent: string; // primary CTA / interactive color
  accentText: string; // text/icon color on top of a solid `accent` background
  text: string; // primary ink color (headings, dark-solid surfaces)
  sectionBg: string; // alt-band section background + soft info panels
  border: string; // card/input hairline borders
  displayFont: string; // heading font-family
  radius: string; // corner radius for cards/buttons/pills/inputs
}

export const TEMPLATE_THEMES: Record<Template, TemplateThemeVars> = {
  buffay: {
    accent: '#FFD166',
    accentText: '#5C3D2E',
    text: '#5C3D2E',
    sectionBg: '#FFF3D6',
    border: '#EDE0C8',
    displayFont: 'var(--font-pacifico)',
    radius: '1.25rem',
  },
  geller: {
    accent: '#2C1810',
    accentText: '#FAF7F2',
    text: '#2C1810',
    sectionBg: '#F3EEE5',
    border: '#D9CBBB',
    displayFont: 'var(--font-cormorant)',
    radius: '0px',
  },
  green: {
    accent: '#C4956A',
    accentText: '#FDF8F5',
    text: '#3D2314',
    sectionBg: '#F7EFE8',
    border: '#D4B99A',
    displayFont: 'var(--font-playfair)',
    radius: '0.125rem',
  },
};

export function themeVarsStyle(theme: TemplateThemeVars): CSSProperties {
  return {
    '--t-accent': theme.accent,
    '--t-accent-text': theme.accentText,
    '--t-text': theme.text,
    '--t-section-bg': theme.sectionBg,
    '--t-border': theme.border,
    '--t-display-font': theme.displayFont,
    '--t-radius': theme.radius,
  } as CSSProperties;
}
