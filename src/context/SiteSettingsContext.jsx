import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { DEFAULT_SITE_SETTINGS } from '../constants/schemas';
import { siteSettingsService } from '../services/siteSettingsService';

const SiteSettingsContext = createContext({
  siteSettings: DEFAULT_SITE_SETTINGS,
  loading: false,
  updateSettings: async () => {},
  resetSettings: async () => {},
  refreshSettings: async () => {},
});

function applyBrandDocumentTokens(settings) {
  if (typeof document === 'undefined' || !settings) return;
  const root = document.documentElement;
  if (settings.primaryColor) {
    root.style.setProperty('--color-primary', settings.primaryColor);
  }
  if (settings.secondaryColor) {
    root.style.setProperty('--color-secondary', settings.secondaryColor);
  }
  if (settings.faviconUrl) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = settings.faviconUrl;
  }
}

export function SiteSettingsProvider({ children }) {
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await siteSettingsService.getSiteSettings();
      if (res?.data) {
        const merged = { ...DEFAULT_SITE_SETTINGS, ...res.data };
        setSiteSettings(merged);
        applyBrandDocumentTokens(merged);
      }
    } catch {
      applyBrandDocumentTokens(DEFAULT_SITE_SETTINGS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = async (updates) => {
    const res = await siteSettingsService.updateSiteSettings(updates);
    if (res?.data) {
      const merged = { ...DEFAULT_SITE_SETTINGS, ...res.data };
      setSiteSettings(merged);
      applyBrandDocumentTokens(merged);
    }
    return res;
  };

  const resetSettings = async () => {
    const res = await siteSettingsService.resetSiteSettings();
    if (res?.data) {
      setSiteSettings(res.data);
      applyBrandDocumentTokens(res.data);
    }
    return res;
  };

  return (
    <SiteSettingsContext.Provider
      value={{ siteSettings, loading, updateSettings, resetSettings, refreshSettings }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
