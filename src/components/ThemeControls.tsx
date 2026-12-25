import React, { useEffect, useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { Theme, THEMES } from '../constants/theme';
import { contrastRatio, readableOn } from '../design/palette';
import { Button, Card, Chip, Text } from '../design';
import { space } from '../design/tokens';

const KEYS = ['background', 'surface', 'card', 'text', 'textSecondary', 'primary', 'border'] as const;
const HEX = /^#[0-9a-fA-F]{6}$/;

/** System/light/dark switch plus the editor for personal themes. Built-in themes are never changed. */
export default function ThemeControls({ onSelect }: { onSelect: (id: string) => void }) {
  const { theme, palette, themeId, themes, saveCustomTheme, deleteCustomTheme } = useTheme();
  const { t } = useTranslation();
  const current = themes.find((x) => x.id === themeId);
  const isCustom = themeId.startsWith('custom-');
  const [draft, setDraft] = useState<Theme | null>(null);
  const [name, setName] = useState('');
  useEffect(() => setDraft(null), [themeId]);

  const valid = !!draft && KEYS.every((k) => HEX.test(draft[k]));
  const lowContrast = valid && [draft!.background, draft!.card, draft!.surface].some((bg) => contrastRatio(draft!.text, bg) < 4.5);

  function open() {
    setDraft({ ...theme });
    setName(isCustom ? current!.name : `${current?.name ?? 'TaskFlow'} +`);
  }
  function save(asCopy: boolean) {
    const id = isCustom && !asCopy ? themeId : `custom-${Date.now()}`;
    const isDark = readableOn(draft!.background) === '#FFFFFF';
    saveCustomTheme({ id, name: name.trim() || 'TaskFlow', colors: { ...draft!, isDark } });
    setDraft(null);
    onSelect(id);
  }
  function remove() {
    Alert.alert(t('deleteTheme'), current!.name, [
      { text: t('cancel'), style: 'cancel' },
      { text: t('deleteTheme'), style: 'destructive', onPress: () => { deleteCustomTheme(themeId); onSelect('system'); } },
    ]);
  }
  const input = { borderWidth: 2, borderColor: palette.ink, borderRadius: 10, color: palette.text, backgroundColor: palette.card, minHeight: 44, paddingHorizontal: space.md };

  return (
    <View style={{ marginBottom: space.xl, gap: space.md }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {[['system', t('systemMode')], [THEMES[0].id, t('lightMode')], [THEMES[1].id, t('darkMode')]].map(([id, label]) => (
          <Chip key={id} label={label} selected={themeId === id} onPress={() => onSelect(id)} />
        ))}
      </View>
      {!draft ? (
        <Button label={t('customizeColors')} variant="secondary" onPress={open} />
      ) : (
        <Card>
          <View style={{ gap: space.md }}>
            <TextInput value={name} onChangeText={setName} maxLength={30} accessibilityLabel={t('themeName')} placeholder={t('themeName')} placeholderTextColor={palette.textSecondary} style={input} />
            {KEYS.map((k) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, borderWidth: 2, borderColor: palette.ink, backgroundColor: HEX.test(draft[k]) ? draft[k] : 'transparent' }} />
                <Text variant="small" style={{ flex: 1 }}>{t(`color_${k}`)}</Text>
                <TextInput value={draft[k]} onChangeText={(v) => setDraft({ ...draft, [k]: v.trim() })} autoCapitalize="characters" autoCorrect={false} maxLength={7} accessibilityLabel={t(`color_${k}`)} style={[input, { width: 110 }]} />
              </View>
            ))}
            {valid && (
              <View style={{ backgroundColor: draft.background, borderRadius: 12, padding: space.md }}>
                <View style={{ backgroundColor: draft.card, borderColor: draft.border, borderWidth: 2, borderRadius: 10, padding: space.md, gap: space.xs }}>
                  <Text style={{ color: draft.text }}>{name}</Text>
                  <Text variant="small" style={{ color: draft.textSecondary }}>{t('themePreview')}</Text>
                  <View style={{ backgroundColor: draft.primary, borderRadius: 8, padding: space.sm }}>
                    <Text variant="small" style={{ color: readableOn(draft.primary), textAlign: 'center' }}>{t('addTask')}</Text>
                  </View>
                </View>
              </View>
            )}
            {!valid && <Text variant="small">{t('badHex')}</Text>}
            {lowContrast && <Text variant="small">⚠ {t('lowContrast')}</Text>}
            <Button label={t('saveTheme')} onPress={() => save(false)} disabled={!valid} />
            {isCustom && <Button label={t('saveCopy')} variant="secondary" onPress={() => save(true)} disabled={!valid} />}
            {isCustom && <Button label={t('deleteTheme')} variant="danger" onPress={remove} />}
            <Button label={t('cancel')} variant="ghost" onPress={() => setDraft(null)} />
          </View>
        </Card>
      )}
    </View>
  );
}
