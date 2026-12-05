import { colord, extend } from 'colord';
import a11yPlugin from 'colord/plugins/a11y';

extend([a11yPlugin]);

const DARK_TEXT = '#111827';
const WHITE_TEXT = '#ffffff';

const adjustForContrast = (color, background, direction) => {
  let adjusted = colord(color);
  for (let attempt = 0; attempt < 100 && !adjusted.isReadable(background); attempt += 1) {
    adjusted = direction === 'darken' ? adjusted.darken(0.02) : adjusted.lighten(0.02);
  }
  return adjusted;
};

export const BRAND_PRESETS = [
  { name: 'Green', color: '#3da44e' },
  { name: 'Blue', color: '#2563eb' },
  { name: 'Purple', color: '#7c3aed' },
  { name: 'Orange', color: '#c2410c' },
  { name: 'Slate', color: '#475569' },
];

export const THEME_RADIUS_VALUES = {
  sharp: {
    '--radius-sm': '2px',
    '--radius': '6px',
    '--radius-lg': '8px',
    '--radius-xl': '10px',
    '--radius-2xl': '12px',
    '--radius-3xl': '14px',
  },
  medium: {
    '--radius-sm': '4px',
    '--radius': '12px',
    '--radius-lg': '14px',
    '--radius-xl': '17px',
    '--radius-2xl': '22px',
    '--radius-3xl': '26px',
  },
  round: {
    '--radius-sm': '8px',
    '--radius': '20px',
    '--radius-lg': '23px',
    '--radius-xl': '28px',
    '--radius-2xl': '36px',
    '--radius-3xl': '44px',
  },
};

export const THEME_FONT_VALUES = {
  system: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  inter: 'Inter, ui-sans-serif, system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  humanist: '"Trebuchet MS", "Segoe UI", sans-serif',
};

export const PREVIEW_NEUTRALS = {
  light: {
    '--bg': '#f5f7f6',
    '--surface': '#ffffff',
    '--surface-2': '#edf2ef',
    '--border': '#d6dfda',
    '--text': '#17211c',
    '--text-muted': '#52615a',
    '--success': '#166534',
    '--success-soft': 'rgba(22, 101, 52, 0.12)',
    '--success-fill': '#166534',
    '--warning': '#92400e',
    '--warning-soft': 'rgba(146, 64, 14, 0.12)',
    '--warning-fill': '#92400e',
    '--danger': '#b91c1c',
    '--danger-soft': 'rgba(185, 28, 28, 0.12)',
    '--danger-fill': '#b91c1c',
    '--overlay': 'rgb(15 23 42 / 0.55)',
    '--text-inverse': '#ffffff',
  },
  dark: {
    '--bg': '#101815',
    '--surface': '#17211c',
    '--surface-2': '#202c26',
    '--border': '#34433b',
    '--text': '#f1f5f2',
    '--text-muted': '#b8c5bd',
    '--success': '#4ade80',
    '--success-soft': 'rgba(74, 222, 128, 0.14)',
    '--success-fill': '#166534',
    '--warning': '#fbbf24',
    '--warning-soft': 'rgba(251, 191, 36, 0.14)',
    '--warning-fill': '#92400e',
    '--danger': '#f87171',
    '--danger-soft': 'rgba(248, 113, 113, 0.14)',
    '--danger-fill': '#b91c1c',
    '--overlay': 'rgb(0 0 0 / 0.7)',
    '--text-inverse': '#ffffff',
  },
};

export const buildTheme = (brandColor) => {
  if (!colord(brandColor).isValid()) {
    throw new Error(`Invalid brand color: ${brandColor}`);
  }

  const originalColor = colord(brandColor).toHex();
  const whiteContrast = colord(originalColor).contrast(WHITE_TEXT);
  const darkContrast = colord(originalColor).contrast(DARK_TEXT);
  const onPrimary = darkContrast >= whiteContrast ? DARK_TEXT : WHITE_TEXT;
  let adjustedColor = colord(originalColor);

  for (let attempt = 0; attempt < 100 && !colord(onPrimary).isReadable(adjustedColor.toHex()); attempt += 1) {
    adjustedColor = onPrimary === WHITE_TEXT
      ? adjustedColor.darken(0.02)
      : adjustedColor.lighten(0.02);
  }

  const primary = adjustedColor.toHex();
  const primaryTextLight = adjustForContrast(primary, '#ffffff', 'darken').toHex();
  const primaryTextDark = adjustForContrast(primary, '#17211c', 'lighten').toHex();
  return {
    primary,
    primaryHover: onPrimary === WHITE_TEXT
      ? adjustedColor.darken(0.1).toHex()
      : adjustedColor.lighten(0.1).toHex(),
    primarySoft: adjustedColor.alpha(0.12).toRgbString(),
    onPrimary,
    primaryTextLight,
    primaryTextDark,
    adjusted: primary.toLowerCase() !== originalColor.toLowerCase(),
    contrastRatio: adjustedColor.contrast(onPrimary),
  };
};
