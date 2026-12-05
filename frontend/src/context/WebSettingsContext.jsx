import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import settingsService from '../services/settingsService';

export const DEFAULT_THEME = {
  primary_color: '#3da44e',
  theme_mode: 'system',
  theme_radius: 'medium',
  theme_font: 'inter',
};

const WebSettingsContext = createContext({
  siteName: 'Zillow Clone',
  siteDescription: 'Real Estate Platform',
  logo: null,
  favicon: null,
  ...DEFAULT_THEME,
  applySettings: () => {},
  loading: true,
  publicSettingsLoaded: false,
});

export const useWebSettings = () => useContext(WebSettingsContext);

export const WebSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    siteName: 'Zillow Clone',
    siteDescription: 'Real Estate Platform',
    logo: null,
    favicon: null,
    ...DEFAULT_THEME,
    loading: true,
    publicSettingsLoaded: false,
  });

  const applySettings = useCallback((data) => {
    setSettings((prev) => ({
      ...prev,
      siteName: data?.site_name ?? prev.siteName,
      siteDescription: data?.site_description ?? prev.siteDescription,
      logo: data?.logo ?? prev.logo,
      favicon: data?.favicon ?? prev.favicon,
      primary_color: data?.primary_color ?? prev.primary_color,
      theme_mode: data?.theme_mode ?? prev.theme_mode,
      theme_radius: data?.theme_radius ?? prev.theme_radius,
      theme_font: data?.theme_font ?? prev.theme_font,
      loading: false,
      publicSettingsLoaded: true,
    }));
  }, []);

  useEffect(() => {
    settingsService
      .getPublicWebSettings()
      .then(applySettings)
      .catch((error) => {
        console.error('Failed to load public web settings:', error);
        setSettings((prev) => ({ ...prev, loading: false }));
      });
  }, [applySettings]);

  useEffect(() => {
    if (!settings.loading) {
      document.title = settings.siteName;
      const faviconLink = document.querySelector("link[rel*='icon']");
      if (settings.favicon && faviconLink) {
        faviconLink.href = settings.favicon;
      }
    }
  }, [settings.loading, settings.siteName, settings.favicon]);

  return (
    <WebSettingsContext.Provider value={{ ...settings, applySettings }}>
      {children}
    </WebSettingsContext.Provider>
  );
};
