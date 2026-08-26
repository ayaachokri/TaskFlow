export type Language = 'en' | 'fr';

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
];

const en = {
  welcome: 'Welcome',
  noTasksYet: 'No tasks yet',
  completed: 'completed',
  tapToAddFirstTask: 'Tap + to add your first task.',
  stats: 'Stats',
  rewards: 'Rewards',
  account: 'Account',
  settings: 'Settings',
  appearance: 'Appearance',
  theme: 'Theme',
  notifications: 'Notifications',
  taskReminders: 'Task reminders',
  taskRemindersDesc: '1 day and 1 hour before due tasks',
  sound: 'Sound',
  soundEffects: 'Sound effects',
  soundEffectsDesc: 'Play a sound on task completion',
  focus: 'Focus',
  focusMode: 'Focus Mode',
  focusModeDesc: 'Coming soon — hides distractions while you work',
  appBlocking: 'App Blocking',
  appBlockingDesc: 'Coming soon — blocks distracting apps during Focus Mode',
  language: 'Language',
  accessibility: 'Accessibility',
  largeText: 'Large text',
  largeTextDesc: 'Increase text size across the app',
  logOut: 'Log Out',
  back: '← Back',
};

const fr: typeof en = {
  welcome: 'Bienvenue',
  noTasksYet: 'Aucune tâche pour le moment',
  completed: 'terminées',
  tapToAddFirstTask: 'Appuyez sur + pour ajouter votre première tâche.',
  stats: 'Stats',
  rewards: 'Récompenses',
  account: 'Compte',
  settings: 'Paramètres',
  appearance: 'Apparence',
  theme: 'Thème',
  notifications: 'Notifications',
  taskReminders: 'Rappels de tâches',
  taskRemindersDesc: "1 jour et 1 heure avant l'échéance",
  sound: 'Son',
  soundEffects: 'Effets sonores',
  soundEffectsDesc: "Jouer un son à la fin d'une tâche",
  focus: 'Concentration',
  focusMode: 'Mode Concentration',
  focusModeDesc: 'Bientôt disponible — masque les distractions',
  appBlocking: "Blocage d'applications",
  appBlockingDesc: 'Bientôt disponible — bloque les applications distrayantes',
  language: 'Langue',
  accessibility: 'Accessibilité',
  largeText: 'Texte agrandi',
  largeTextDesc: "Augmente la taille du texte dans l'application",
  logOut: 'Déconnexion',
  back: '← Retour',
};

export const TRANSLATIONS: Record<Language, typeof en> = { en, fr };
export type TranslationKey = keyof typeof en;