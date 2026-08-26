import { useSettings } from './useSettings';
import { TRANSLATIONS, Language, TranslationKey } from '../constants/translations';

export function useTranslation() {
  const { settings } = useSettings();
  const lang = (settings.language as Language) || 'en';
  const dict = TRANSLATIONS[lang] ?? TRANSLATIONS.en;

  function t(key: TranslationKey): string {
    return dict[key] ?? key;
  }

  return { t, language: lang };
}