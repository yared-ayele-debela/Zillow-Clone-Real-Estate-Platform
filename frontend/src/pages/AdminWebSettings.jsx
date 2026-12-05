import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../components/admin/AdminLayout';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_THEME, useWebSettings } from '../context/WebSettingsContext';
import {
  BRAND_PRESETS,
  buildTheme,
  PREVIEW_NEUTRALS,
  THEME_FONT_VALUES,
  THEME_RADIUS_VALUES,
} from '../utils/theme';
import adminService from '../services/adminService';

const FONTS = [
  { value: 'inter', label: 'Inter' },
  { value: 'system', label: 'System' },
  { value: 'humanist', label: 'Humanist' },
  { value: 'serif', label: 'Serif' },
];

const DEFAULT_SETTINGS = {
  site_name: 'Zillow Clone',
  site_description: 'Real Estate Platform',
  ...DEFAULT_THEME,
  maintenance_mode: false,
  allow_registration: true,
  require_email_verification: true,
  logo: null,
  favicon: null,
};

const AdminWebSettings = () => {
  const { applySettings } = useWebSettings();
  const { applyTheme } = useTheme();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [logoFile, setLogoFile] = useState(null);
  const [faviconFile, setFaviconFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const data = await adminService.getSettings();
        setSettings((prev) => ({ ...prev, ...(data?.site || {}) }));
      } catch (error) {
        console.error('Failed to load web settings:', error);
        alert(error.response?.data?.message || 'Failed to load web settings');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const previewTheme = useMemo(() => buildTheme(settings.primary_color), [settings.primary_color]);
  const previewMode = settings.theme_mode === 'system'
    ? (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : settings.theme_mode;
  const previewStyle = {
    ...PREVIEW_NEUTRALS[previewMode],
    '--primary': previewTheme.primary,
    '--primary-hover': previewTheme.primaryHover,
    '--primary-soft': previewTheme.primarySoft,
    '--on-primary': previewTheme.onPrimary,
    '--primary-text': previewMode === 'dark' ? previewTheme.primaryTextDark : previewTheme.primaryTextLight,
    '--font-family': THEME_FONT_VALUES[settings.theme_font] || THEME_FONT_VALUES.inter,
    ...(THEME_RADIUS_VALUES[settings.theme_radius] || THEME_RADIUS_VALUES.medium),
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await adminService.updateSiteSettings(settings, logoFile, faviconFile);
      if (response?.site) {
        setSettings((prev) => ({ ...prev, ...response.site }));
        applySettings(response.site);
        applyTheme({
          primary_color: response.site.primary_color,
          theme_mode: response.site.theme_mode,
          theme_radius: response.site.theme_radius,
          theme_font: response.site.theme_font,
        });
      }
      setLogoFile(null);
      setFaviconFile(null);
      alert('Web settings saved successfully');
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const validationMessage = validationErrors
        ? Object.entries(validationErrors)
            .map(([field, messages]) => `${field}: ${messages.join(' ')}`)
            .join('\n')
        : null;
      alert(validationMessage || error.response?.data?.message || 'Failed to save web settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const resetAppearance = () => {
    setSettings((current) => ({
      ...current,
      primary_color: DEFAULT_THEME.primary_color,
      theme_mode: DEFAULT_THEME.theme_mode,
      theme_radius: DEFAULT_THEME.theme_radius,
      theme_font: DEFAULT_THEME.theme_font,
    }));
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex min-h-screen items-center justify-center bg-bg text-text-muted">
          Loading web settings...
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-8xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold text-text">Web Settings</h1>

        <div className="space-y-6">
          <section aria-labelledby="general-heading" className="space-y-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div>
              <h2 id="general-heading" className="text-xl font-semibold text-text">General</h2>
              <p className="mt-1 text-sm text-text-muted">Manage the identity and access rules for your website.</p>
            </div>

            <div>
              <label htmlFor="site-name" className="mb-1 block text-sm font-medium text-text">Site Name</label>
              <input
                id="site-name"
                type="text"
                value={settings.site_name}
                onChange={(event) => updateSetting('site_name', event.target.value)}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-text"
              />
            </div>
            <div>
              <label htmlFor="site-description" className="mb-1 block text-sm font-medium text-text">Site Description</label>
              <textarea
                id="site-description"
                value={settings.site_description}
                onChange={(event) => updateSetting('site_description', event.target.value)}
                rows={3}
                className="w-full rounded-md border border-border bg-surface px-3 py-2 text-text"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-text">Logo</label>
                <div className="flex items-center gap-4">
                  {(settings.logo || logoFile) && (
                    <img
                      src={logoFile ? URL.createObjectURL(logoFile) : settings.logo}
                      alt="Logo preview"
                      className="h-16 rounded border border-border object-contain"
                    />
                  )}
                  <div>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/gif,image/svg+xml,image/webp"
                      onChange={(event) => setLogoFile(event.target.files?.[0] || null)}
                      className="block w-full text-sm text-text-muted file:mr-4 file:rounded-md file:border-0 file:bg-primary-soft file:px-4 file:py-2 file:text-primary"
                    />
                    <p className="mt-1 text-xs text-text-muted">PNG, JPG, GIF, SVG, WebP. Max 2MB.</p>
                  </div>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-text">Favicon</label>
                <div className="flex items-center gap-4">
                  {(settings.favicon || faviconFile) && (
                    <img
                      src={faviconFile ? URL.createObjectURL(faviconFile) : settings.favicon}
                      alt="Favicon preview"
                      className="h-8 w-8 rounded border border-border object-contain"
                    />
                  )}
                  <div>
                    <input
                      type="file"
                      accept="image/png,image/gif,image/jpeg,image/jpg,image/x-icon"
                      onChange={(event) => setFaviconFile(event.target.files?.[0] || null)}
                      className="block w-full text-sm text-text-muted file:mr-4 file:rounded-md file:border-0 file:bg-primary-soft file:px-4 file:py-2 file:text-primary"
                    />
                    <p className="mt-1 text-xs text-text-muted">PNG, GIF, ICO. Max 1MB.</p>
                  </div>
                </div>
              </div>
            </div>

            <fieldset className="flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5">
              <legend className="sr-only">Site access options</legend>
              {[
                ['maintenance_mode', 'Maintenance Mode'],
                ['allow_registration', 'Allow Registration'],
                ['require_email_verification', 'Require Email Verification'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-text">
                  <input
                    type="checkbox"
                    checked={Boolean(settings[key])}
                    onChange={(event) => updateSetting(key, event.target.checked)}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          </section>

          <section aria-labelledby="appearance-heading" className="space-y-6 rounded-xl border border-border bg-surface p-6 shadow-sm">
            <div>
              <h2 id="appearance-heading" className="text-xl font-semibold text-text">Appearance</h2>
              <p className="mt-1 text-sm text-text-muted">Choose your brand accent and the visual style used across the platform.</p>
            </div>

            <div>
              <label htmlFor="brand-color" className="mb-2 block text-sm font-medium text-text">Brand color</label>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  id="brand-color"
                  type="color"
                  value={settings.primary_color}
                  onChange={(event) => updateSetting('primary_color', event.target.value)}
                  className="h-11 w-14 cursor-pointer rounded border border-border bg-surface p-1"
                />
                <span className="font-mono text-sm uppercase text-text-muted">{settings.primary_color}</span>
                <div className="flex flex-wrap gap-2" aria-label="Brand color presets">
                  {BRAND_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      aria-label={`${preset.name} preset`}
                      title={preset.name}
                      onClick={() => updateSetting('primary_color', preset.color)}
                      className={`h-8 w-8 rounded-full border-2 ${settings.primary_color.toLowerCase() === preset.color ? 'border-text' : 'border-border'}`}
                      style={{ backgroundColor: preset.color }}
                    />
                  ))}
                </div>
              </div>
              {previewTheme.adjusted && (
                <p role="status" className="mt-2 text-sm text-warning">
                  This color will be adjusted to {previewTheme.primary} so button text meets WCAG AA contrast.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <label className="block text-sm font-medium text-text">
                Mode
                <select
                  value={settings.theme_mode}
                  onChange={(event) => updateSetting('theme_mode', event.target.value)}
                  className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-text"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-text">
                Corner radius
                <select
                  value={settings.theme_radius}
                  onChange={(event) => updateSetting('theme_radius', event.target.value)}
                  className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-text"
                >
                  <option value="sharp">Sharp</option>
                  <option value="medium">Medium</option>
                  <option value="round">Round</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-text">
                Font
                <select
                  value={settings.theme_font}
                  onChange={(event) => updateSetting('theme_font', event.target.value)}
                  className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2 text-text"
                >
                  {FONTS.map((font) => (
                    <option key={font.value} value={font.value}>{font.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl border border-border p-4" data-theme={previewMode} style={previewStyle}>
              <h3 className="mb-3 text-sm font-semibold text-text">Live preview</h3>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text">Featured property</span>
                    <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">New</span>
                  </div>
                  <p className="text-sm text-text-muted">A preview of cards, labels, and typography.</p>
                  <input
                    aria-label="Preview input"
                    readOnly
                    value="Search by neighborhood"
                    className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-text"
                  />
                  <button type="button" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary">
                    View listing
                  </button>
                </div>
                <div className="overflow-hidden rounded-lg border border-border bg-surface">
                  <div className="grid grid-cols-3 bg-surface-2 px-3 py-2 text-xs font-semibold text-text-muted">
                    <span>Property</span><span>Status</span><span>Price</span>
                  </div>
                  <div className="grid grid-cols-3 items-center border-t border-border px-3 py-3 text-sm text-text">
                    <span>Modern home</span><span className="text-success">Available</span><span>$485,000</span>
                  </div>
                </div>
              </div>
            </div>

            <button type="button" onClick={resetAppearance} className="text-sm font-medium text-primary hover:underline">
              Reset to default
            </button>
          </section>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-primary px-5 py-2.5 font-semibold text-on-primary hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Web Settings'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminWebSettings;
