import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { useSettings } from '../hooks/useSettings';
import { updateSettings } from '../services/settingsService';
import { useTranslation } from '../hooks/useTranslation';
import { UserSettings } from '../types/settings';
import { LANGUAGES, Language } from '../constants/translations';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: Props) {
  const { theme, themeId, setThemeId, themes } = useTheme();
  const { user } = useAuth();
  const { settings, loading } = useSettings();
  const { t } = useTranslation();
  const [loggingOut, setLoggingOut] = useState(false);

  function handleToggle(key: keyof UserSettings, value: boolean) {
    if (!user) return;
    updateSettings(user.uid, { [key]: value } as Partial<UserSettings>);
  }

  function handleThemeSelect(id: string) {
    setThemeId(id);
    if (user) updateSettings(user.uid, { themeId: id });
  }

  function handleLanguageSelect(code: Language) {
    if (user) updateSettings(user.uid, { language: code });
  }

  async function handleLogout() {
    setLoggingOut(true);
    await logoutUser();
    setLoggingOut(false);
  }

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Pressable onPress={() => navigation.goBack()} style={{ marginBottom: 12 }}>
        <Text style={{ color: theme.primary }}>{t('back')}</Text>
      </Pressable>

      <Text style={[styles.title, { color: theme.text }]}>{t('settings')}</Text>

      <Section title={t('appearance')} theme={theme}>
        <Text style={[styles.label, { color: theme.text, marginBottom: 10 }]}>{t('theme')}</Text>
        <View style={styles.swatchGrid}>
          {themes.map((def) => (
            <Pressable key={def.id} onPress={() => handleThemeSelect(def.id)} style={styles.swatchWrap}>
              <View
                style={[
                  styles.swatch,
                  {
                    backgroundColor: def.colors.background,
                    borderColor: themeId === def.id ? def.colors.primary : theme.border,
                    borderWidth: themeId === def.id ? 3 : 1,
                  },
                ]}
              >
                <View style={[styles.swatchDot, { backgroundColor: def.colors.primary }]} />
                <View style={[styles.swatchDot, { backgroundColor: def.colors.surface, borderWidth: 1, borderColor: def.colors.border }]} />
              </View>
              <Text
                numberOfLines={1}
                style={{ color: theme.textSecondary, fontSize: 10, marginTop: 4, width: 68, textAlign: 'center' }}
              >
                {def.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title={t('notifications')} theme={theme}>
        <SettingRow theme={theme} label={t('taskReminders')} description={t('taskRemindersDesc')}
          value={settings.notificationsEnabled} onChange={(v) => handleToggle('notificationsEnabled', v)} />
      </Section>

      <Section title={t('sound')} theme={theme}>
        <SettingRow theme={theme} label={t('soundEffects')} description={t('soundEffectsDesc')}
          value={settings.soundEnabled} onChange={(v) => handleToggle('soundEnabled', v)} />
      </Section>

      <Section title={t('focus')} theme={theme}>
        <SettingRow theme={theme} label={t('focusMode')} description={t('focusModeDesc')}
          value={settings.focusModeEnabled} onChange={(v) => handleToggle('focusModeEnabled', v)} />
        <SettingRow theme={theme} label={t('appBlocking')} description={t('appBlockingDesc')}
          value={settings.appBlockingEnabled} onChange={(v) => handleToggle('appBlockingEnabled', v)} />
      </Section>

      <Section title={t('language')} theme={theme}>
        <View style={styles.pillRow}>
          {LANGUAGES.map((lang) => (
            <Pressable
              key={lang.code}
              onPress={() => handleLanguageSelect(lang.code)}
              style={[
                styles.pill,
                { borderColor: theme.border, backgroundColor: settings.language === lang.code ? theme.primary : 'transparent' },
              ]}
            >
              <Text style={{ color: settings.language === lang.code ? '#fff' : theme.text, fontSize: 13 }}>
                {lang.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Section>

      <Section title={t('accessibility')} theme={theme}>
        <SettingRow theme={theme} label={t('largeText')} description={t('largeTextDesc')}
          value={settings.largeTextEnabled} onChange={(v) => handleToggle('largeTextEnabled', v)} />
      </Section>

      <Pressable style={[styles.logoutButton, { borderColor: theme.border }]} onPress={handleLogout} disabled={loggingOut}>
        {loggingOut ? <ActivityIndicator color={theme.text} /> : <Text style={{ color: '#EF4444', fontWeight: '600' }}>{t('logOut')}</Text>}
      </Pressable>
    </ScrollView>
  );
}

function Section({ title, theme, children }: { title: string; theme: any; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{title.toUpperCase()}</Text>
      <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>{children}</View>
    </View>
  );
}

function SettingRow({ theme, label, description, value, onChange }: {
  theme: any; label: string; description?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        {!!description && <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>{description}</Text>}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: theme.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, paddingTop: 60, paddingBottom: 60 },
  centered: { justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', marginBottom: 8, letterSpacing: 0.5 },
  sectionCard: { borderWidth: 1, borderRadius: 14, padding: 14 },
  label: { fontSize: 14, fontWeight: '600' },
  pillRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pill: { borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  logoutButton: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  swatchGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  swatchWrap: { alignItems: 'center' },
  swatch: { width: 52, height: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  swatchDot: { width: 14, height: 14, borderRadius: 7 },
});