
export interface UserSettings {
  themeId: string;
  themeMigrated?: boolean;
  gardenItems?: string[];
  gardenOnHome?: boolean;
  gardenSeasonal?: boolean;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  language: string;
  focusModeEnabled: boolean;
  appBlockingEnabled: boolean;
  largeTextEnabled: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  themeId: '',
  notificationsEnabled: true,
  soundEnabled: true,
  hapticsEnabled: true,
  language: 'en',
  focusModeEnabled: false,
  appBlockingEnabled: false,
  largeTextEnabled: false,
};