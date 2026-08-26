import { useEffect } from 'react';
import { useSettings } from './useSettings';
import { useTheme } from '../context/ThemeContext';

export function useThemeSync() {
  const { settings, loading } = useSettings();
  const { setThemeId } = useTheme();

  useEffect(() => {
    if (!loading && settings.themeId) {
      setThemeId(settings.themeId);
    }
  }, [loading, settings.themeId]);
}