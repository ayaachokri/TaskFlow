import { useEffect } from 'react';
import { useSettings } from './useSettings';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { updateSettings } from '../services/settingsService';

export function useThemeSync() {
  const { settings, loading } = useSettings();
  const { setThemeId } = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    if (loading || !settings.themeId) return;
    // 'moonlight' was the old automatic default: move it to the botanical System theme once.
    if (user && settings.themeId === 'moonlight' && !settings.themeMigrated) {
      setThemeId('system');
      updateSettings(user.uid, { themeId: 'system', themeMigrated: true });
      return;
    }
    setThemeId(settings.themeId);
  }, [loading, settings.themeId]);
}
