import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { subscribeToSettings } from '../services/settingsService';
import { UserSettings, DEFAULT_SETTINGS } from '../types/settings';

interface SettingsContextValue {
  settings: UserSettings;
  loading: boolean;
}

// Before login (no saved settings yet) fall back to the device language.
function deviceSettings(): UserSettings {
  let lang = 'en';
  try {
    lang = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  } catch {}
  return { ...DEFAULT_SETTINGS, language: lang };
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

// One Firestore listener for the whole app. Previously every useSettings() /
// useTranslation() call opened its own.
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>(deviceSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSettings(deviceSettings());
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribeToSettings(
      user.uid,
      (updated) => {
        setSettings(updated);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [user]);

  return <SettingsContext.Provider value={{ settings, loading }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
