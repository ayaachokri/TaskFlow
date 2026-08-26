import React, { createContext, useContext, useState, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { THEMES, Theme, ThemeDefinition, DEFAULT_LIGHT_THEME_ID, DEFAULT_DARK_THEME_ID } from '../constants/theme';
import { useTranslation } from '../hooks/useTranslation';


interface ThemeContextValue {
  theme: Theme;
  themeId: string;
  setThemeId: (id: string) => void;
  themes: ThemeDefinition[];
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeId, setThemeId] = useState<string>(
    systemScheme === 'dark' ? DEFAULT_DARK_THEME_ID : DEFAULT_LIGHT_THEME_ID
  );

  const themeDef = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  const value = useMemo(
    () => ({ theme: themeDef.colors, themeId, setThemeId, themes: THEMES }),
    [themeId, themeDef]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}