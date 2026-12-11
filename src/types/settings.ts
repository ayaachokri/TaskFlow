
export interface UserSettings {
  themeId: string;
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  language: string;
  focusModeEnabled: boolean;
  appBlockingEnabled: boolean;
  largeTextEnabled: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  themeId: 'moonlight',
  notificationsEnabled: true,
  soundEnabled: true,
  hapticsEnabled: true,
  language: 'en',
  focusModeEnabled: false,
  appBlockingEnabled: false,
  largeTextEnabled: false,
};