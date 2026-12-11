import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES, Theme, ThemeDefinition, DEFAULT_LIGHT_THEME_ID, DEFAULT_DARK_THEME_ID } from '../constants/theme';
import { buildPalette, Palette } from '../design/palette';

const THEME_STORAGE_KEY = 'taskflow.themeId';

interface ThemeContextValue {
  theme: Theme;
  palette: Palette; // theme + derived design tokens (ink, onPrimary, sticker colours…)
  isDark: boolean;
  themeId: string;
  setThemeId: (id: string) => void;
  themes: ThemeDefinition[];
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeId, setThemeIdState] = useState<string>(
    systemScheme === 'dark' ? DEFAULT_DARK_THEME_ID : DEFAULT_LIGHT_THEME_ID
  );

  // Restore the last-used theme immediately on launch, before Firestore settings arrive
  // (removes the flash of the system-default theme).
  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved && THEMES.some((t) => t.id === saved)) setThemeIdState(saved);
      })
      .catch(() => {});
  }, []);

  const setThemeId = useCallback((id: string) => {
    setThemeIdState(id);
    AsyncStorage.setItem(THEME_STORAGE_KEY, id).catch(() => {});
  }, []);

  const themeDef = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  const value = useMemo(
    () => ({
      theme: themeDef.colors,
      palette: buildPalette(themeDef.colors),
      isDark: themeDef.colors.isDark,
      themeId,
      setThemeId,
      themes: THEMES,
    }),
    [themeId, themeDef, setThemeId]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
