import { useEffect } from 'react';
import { useSettings } from './useSettings';
import { configureEffects } from '../services/effects';

/** Keeps the sound / haptics module in sync with the user's settings. Call once near the app root. */
export function useEffectsSync() {
  const { settings } = useSettings();
  useEffect(() => {
    configureEffects({ sound: settings.soundEnabled, haptics: settings.hapticsEnabled });
  }, [settings.soundEnabled, settings.hapticsEnabled]);
}
