import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Switch, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import ThemeControls from '../components/ThemeControls';
import AppearanceOptions from '../components/AppearanceOptions';
import { useAuth } from '../context/AuthContext';
import { logoutUser } from '../services/authService';
import { useSettings } from '../hooks/useSettings';
import { updateSettings } from '../services/settingsService';
import { useTranslation } from '../hooks/useTranslation';
import { UserSettings } from '../types/settings';
import { LANGUAGES, Language } from '../constants/translations';
import { AppStackParamList } from '../navigation/types';
import { BORDER, Button, Card, Chip, Icon, Screen, Text, space } from '../design';

type Props = NativeStackScreenProps<AppStackParamList, 'Settings'>;

function ToggleRow({ label, desc, value, onChange }: { label: string; desc?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { palette } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52 }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyBold">{label}</Text>
        {!!desc && <Text variant="caption" tone="muted">{desc}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ false: palette.primarySoft, true: palette.primary }}
        thumbColor={palette.card}
        ios_backgroundColor={palette.primarySoft}
      />
    </View>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const { palette, themeId, setThemeId, themes } = useTheme();
  const { user } = useAuth();
  const { settings, loading } = useSettings();
  const { t } = useTranslation();
  const [loggingOut, setLoggingOut] = useState(false);

  // Focus Mode and App Blocking stay hidden until they are implemented
  // (their saved values are untouched in Firestore).
  function handleToggle(key: keyof UserSettings, value: boolean) {
    if (!user) return;
    updateSettings(user.uid, { [key]: value } as Partial<UserSettings>);
  }
  function handleThemeSelect(id: string) {
    setThemeId(id);
    if (user) updateSettings(user.uid, { themeId: id, themeMigrated: true });
  }
  function handleLanguageSelect(code: Language) {
    if (user) updateSettings(user.uid, { language: code });
  }
  async function handleLogout() {
    setLoggingOut(true);
    await logoutUser();
    setLoggingOut(false);
  }

  const back = { onBack: () => navigation.goBack(), backLabel: t('back') };

  if (loading) {
    return <Screen title={t('settings')} {...back}><ActivityIndicator color={palette.primary} style={{ marginTop: space.xxl }} /></Screen>;
  }

  return (
    <Screen title={t('settings')} {...back}>
      <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('theme')}</Text>
      <ThemeControls onSelect={handleThemeSelect} />
      <AppearanceOptions />
      <Card padding={space.md} style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md, justifyContent: 'center' }}>
          {themes.map((def) => {
            const selected = def.id === themeId;
            return (
              <Pressable
                key={def.id}
                onPress={() => handleThemeSelect(def.id)}
                accessibilityRole="button"
                accessibilityLabel={def.name}
                accessibilityState={{ selected }}
                hitSlop={4}
                style={{ alignItems: 'center', width: 64 }}
              >
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    borderWidth: selected ? 3 : BORDER,
                    borderColor: palette.ink,
                    backgroundColor: def.colors.background,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: def.colors.primary, borderWidth: 2, borderColor: palette.ink, alignItems: 'center', justifyContent: 'center' }}>
                    {selected && <Icon name="check" size={14} color={palette.ink} strokeWidth={3.2} />}
                  </View>
                </View>
                <Text variant="caption" tone={selected ? 'text' : 'muted'} numberOfLines={1} style={{ marginTop: 4, fontFamily: selected ? 'DMSans_700Bold' : undefined }}>{def.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('notifications')}</Text>
      <Card style={{ marginBottom: space.xl }}>
        <ToggleRow label={t('taskReminders')} desc={t('taskRemindersDesc')} value={settings.notificationsEnabled} onChange={(v) => handleToggle('notificationsEnabled', v)} />
      </Card>

      <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('feedbackSection')}</Text>
      <Card style={{ marginBottom: space.xl, gap: space.sm }}>
        <ToggleRow label={t('soundEffects')} desc={t('soundEffectsDesc')} value={settings.soundEnabled} onChange={(v) => handleToggle('soundEnabled', v)} />
        <ToggleRow label={t('haptics')} desc={t('hapticsDesc')} value={settings.hapticsEnabled} onChange={(v) => handleToggle('hapticsEnabled', v)} />
      </Card>

      <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('language')}</Text>
      <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.xl }}>
        {LANGUAGES.map((lang) => (
          <Chip key={lang.code} label={lang.label} selected={settings.language === lang.code} onPress={() => handleLanguageSelect(lang.code)} />
        ))}
      </View>

      <Text variant="label" tone="muted" style={{ marginBottom: space.md }}>{t('accessibility')}</Text>
      <Card style={{ marginBottom: space.xxl }}>
        <ToggleRow label={t('largeText')} desc={t('largeTextDesc')} value={settings.largeTextEnabled} onChange={(v) => handleToggle('largeTextEnabled', v)} />
      </Card>

      <Button label={t('logOut')} onPress={handleLogout} variant="danger" loading={loggingOut} />
    </Screen>
  );
}
