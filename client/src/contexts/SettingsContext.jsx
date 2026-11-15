import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, apiMessage } from '../lib/api';

const SettingsContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Tropical High School',
  shortName: 'THS',
  motto: 'In God We Trust',
  tagline: 'Where dreams are made real',
  location: 'Idudi',
  district: 'Bugweri District',
  region: 'Eastern Uganda',
  country: 'Uganda',
  schoolType: 'Mixed day and boarding secondary school',
  levels: 'O-Level (S1–S4) and A-Level (S5–S6)',
  sections: 'Day and boarding',
  unebCentre: 'U3834',
  regulator: 'Ministry of Education and Sports (MOES)',
  objectives: [],
  logoUrl: '',
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [coreValues, setCoreValues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLoading(true);
    setError('');
    try {
      const [settingsResponse, schoolResponse] = await Promise.all([api.get('/settings'), api.get('/school')]);
      setSettings(settingsResponse.data?.data?.settings || {});
      setProfile({ ...DEFAULT_PROFILE, ...(schoolResponse.data?.data?.profile || {}) });
      setCoreValues(schoolResponse.data?.data?.coreValues || []);
    } catch (requestError) {
      setError(apiMessage(requestError, 'The school information could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      settings,
      profile,
      coreValues,
      loading,
      error,
      reload: load,
      setting: (key, fallback = null) => (settings?.[key] === undefined ? fallback : settings[key]),
      contact: settings?.contact_details || {},
      socials: settings?.social_links || {},
      seo: settings?.seo_defaults || {},
      identity: settings?.site_identity || {},
      footer: settings?.footer || {},
    }),
    [settings, profile, coreValues, loading, error, load],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
