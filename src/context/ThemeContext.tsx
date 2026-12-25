import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES, Theme, ThemeDefinition, DEFAULT_LIGHT_THEME_ID, DEFAULT_DARK_THEME_ID } from '../constants/theme';
import { buildPalette, Palette } from '../design/palette';

const THEME_STORAGE_KEY = 'taskflow.themeId';
const CUSTOM_KEY = 'taskflow.customThemes';

interface ThemeContextValue {
  theme: Theme;
  palette: Palette; // theme + derived design tokens (ink, onPrimary, sticker colours…)
  isDark: boolean;
  themeId: string;
  setThemeId: (id: string) => void;
  themes: ThemeDefinition[];
  saveCustomTheme: (def: ThemeDefinition) => void;
  deleteCustomTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeId, setThemeIdState] = useState<string>('system');
  const [custom, setCustom] = useState<ThemeDefinition[]>([]);

  // Restore the last-used theme immediately on launch, before Firestore settings arrive
  // (removes the flash of the system-default theme).
  useEffect(() => {
    AsyncStorage.getItem(CUSTOM_KEY)
      .then((raw) => raw && setCustom(JSON.parse(raw)))
      .catch(() => {});
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => saved && setThemeIdState(saved))
      .catch(() => {});
  }, []);

  const setThemeId = useCallback((id: string) => {
    setThemeIdState(id);
    AsyncStorage.setItem(THEME_STORAGE_KEY, id).catch(() => {});
  }, []);

  const persist = useCallback((next: (list: ThemeDefinition[]) => ThemeDefinition[]) => {
    setCustom((list) => {
      const updated = next(list);
      AsyncStorage.setItem(CUSTOM_KEY, JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);
  const saveCustomTheme = useCallback(
    (def: ThemeDefinition) => persist((list) => [...list.filter((x) => x.id !== def.id), def]), [persist]);
  const deleteCustomTheme = useCallback(
    (id: string) => persist((list) => list.filter((x) => x.id !== id)), [persist]);

  const themes = useMemo(() => [...THEMES, ...custom], [custom]);
  // 'system' (and a theme that only exists on another device) follows the phone's light/dark setting.
  const fallbackId = systemScheme === 'dark' ? DEFAULT_DARK_THEME_ID : DEFAULT_LIGHT_THEME_ID;
  const themeDef = themes.find((t) => t.id === themeId) ?? themes.find((t) => t.id === fallbackId)!;

  const value = useMemo(
    () => ({
      theme: themeDef.colors,
      palette: buildPalette(themeDef.colors),
      isDark: themeDef.colors.isDark,
      themeId,
      setThemeId,
      themes,
      saveCustomTheme,
      deleteCustomTheme,
    }),
    [themeId, themeDef, themes, setThemeId, saveCustomTheme, deleteCustomTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
