import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildTheme,
  THEME_FONT_VALUES,
  THEME_RADIUS_VALUES,
} from '../utils/theme';
import { DEFAULT_THEME, useWebSettings } from './WebSettingsContext';

const THEME_STORAGE_KEY = 'zillow-like-theme';
const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  warning: null,
  applyTheme: () => {},
});

const resolveMode = (mode) => {
  if (mode !== 'system') return mode;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const readCachedTheme = () => {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!stored) return DEFAULT_THEME;
    const parsed = JSON.parse(stored);
    return {
      primary_color: parsed.primary_color || DEFAULT_THEME.primary_color,
      theme_mode: parsed.theme_mode || DEFAULT_THEME.theme_mode,
      theme_radius: parsed.theme_radius || DEFAULT_THEME.theme_radius,
      theme_font: parsed.theme_font || DEFAULT_THEME.theme_font,
    };
  } catch (error) {
    console.warn('Ignoring invalid cached theme settings:', error);
    return DEFAULT_THEME;
  }
};

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const webSettings = useWebSettings();
  const [theme, setTheme] = useState(readCachedTheme);
  const [warning, setWarning] = useState(null);

  const applyTheme = useCallback((preferences) => {
    const next = {
      primary_color: preferences.primary_color || DEFAULT_THEME.primary_color,
      theme_mode: preferences.theme_mode || DEFAULT_THEME.theme_mode,
      theme_radius: preferences.theme_radius || DEFAULT_THEME.theme_radius,
      theme_font: preferences.theme_font || DEFAULT_THEME.theme_font,
    };
    const brand = buildTheme(next.primary_color);
    const root = document.documentElement;
    const resolvedMode = resolveMode(next.theme_mode);
    const tokens = {
      '--primary': brand.primary,
      '--primary-hover': brand.primaryHover,
      '--primary-soft': brand.primarySoft,
      '--on-primary': brand.onPrimary,
      '--primary-text': resolvedMode === 'dark' ? brand.primaryTextDark : brand.primaryTextLight,
      '--font-family': THEME_FONT_VALUES[next.theme_font] || THEME_FONT_VALUES.inter,
      ...(THEME_RADIUS_VALUES[next.theme_radius] || THEME_RADIUS_VALUES.medium),
    };

    root.dataset.theme = resolvedMode;
    Object.entries(tokens).forEach(([name, value]) => root.style.setProperty(name, value));
    setTheme(next);
    setWarning(brand.adjusted
      ? `The selected brand color was adjusted to ${brand.primary} to meet WCAG AA contrast.`
      : null);

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({
        ...next,
        resolved_mode: resolvedMode,
        tokens,
      }));
    } catch (error) {
      console.warn('Unable to cache theme settings:', error);
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--bg').trim();

    return brand;
  }, []);

  useEffect(() => {
    if (!webSettings.loading && webSettings.publicSettingsLoaded) {
      applyTheme({
        primary_color: webSettings.primary_color,
        theme_mode: webSettings.theme_mode,
        theme_radius: webSettings.theme_radius,
        theme_font: webSettings.theme_font,
      });
    }
  }, [
    webSettings.loading,
    webSettings.publicSettingsLoaded,
    webSettings.primary_color,
    webSettings.theme_mode,
    webSettings.theme_radius,
    webSettings.theme_font,
    applyTheme,
  ]);

  useEffect(() => {
    if (theme.theme_mode !== 'system' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = () => applyTheme(theme);
    mediaQuery.addEventListener?.('change', updateSystemTheme);
    return () => mediaQuery.removeEventListener?.('change', updateSystemTheme);
  }, [theme, applyTheme]);

  const value = useMemo(() => ({ theme, warning, applyTheme }), [theme, warning, applyTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export { THEME_STORAGE_KEY };
