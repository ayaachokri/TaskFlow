import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Icon, IconName, Sticker, Text, space } from '../design';
import { TranslationKey } from '../constants/translations';
import { effects } from '../services/effects';

const TABS: Record<string, { icon: IconName; label: TranslationKey }> = {
  Home: { icon: 'home', label: 'today' },
  Plan: { icon: 'calendar', label: 'plan' },
  Rewards: { icon: 'gift', label: 'rewards' },
  Account: { icon: 'user', label: 'me' },
};

function TabItem({ name, focused, onPress }: { name: string; focused: boolean; onPress: () => void }) {
  const { palette } = useTheme();
  const { t } = useTranslation();
  const reduce = useReduceMotion();
  const meta = TABS[name];
  const pop = useRef(new Animated.Value(1)).current;

  // the icon gives a little bounce when its tab becomes active
  useEffect(() => {
    if (!focused || reduce) return;
    pop.setValue(0.8);
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 200, useNativeDriver: true }).start();
  }, [focused, pop, reduce]);

  return (
    <Pressable
      onPress={() => { if (!focused) effects.tap(); onPress(); }}
      accessibilityRole="tab"
      accessibilityLabel={t(meta.label)}
      accessibilityState={{ selected: focused }}
      style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 6,
          borderRadius: 10,
          borderBottomWidth: 2,
          borderBottomColor: focused ? palette.sun : 'transparent', // gold bookmark
          backgroundColor: focused ? palette.primarySoft : 'transparent',
        }}
      >
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Icon name={meta.icon} size={22} color={focused ? palette.text : palette.textSecondary} />
        </Animated.View>
      </View>
      <Text variant="caption" tone={focused ? 'text' : 'muted'} style={{ marginTop: 2, fontFamily: focused ? 'DMSans_700Bold' : undefined }}>
        {t(meta.label)}
      </Text>
    </Pressable>
  );
}

export default function TabBar({ state, navigation }: BottomTabBarProps) {
  const { palette } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const items = state.routes.map((route, index) => {
    const focused = state.index === index;
    const onPress = () => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
    };
    return <TabItem key={route.key} name={route.name} focused={focused} onPress={onPress} />;
  });

  // The centre "add" button sits between the 2nd and 3rd tab.
  const mid = Math.ceil(items.length / 2);
  const addButton = (
    <View key="add" style={{ width: 76, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ borderWidth: 2, borderColor: palette.sun, borderRadius: 20, padding: 2 }}>
      <Sticker
        fill={palette.primary}
        borderRadius={16}
        onPress={() => (navigation as any).navigate('AddEditTask')}
        accessibilityLabel={t('addTask')}
        faceStyle={{ width: 50, height: 50, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="plus" size={28} color={palette.onPrimary} strokeWidth={3} />
      </Sticker>
      </View>
    </View>
  );

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: palette.card,
        borderTopWidth: 1,
        borderTopColor: palette.border,
        paddingTop: space.sm,
        paddingBottom: Math.max(insets.bottom, space.sm),
        paddingHorizontal: space.sm,
      }}
    >
      {[...items.slice(0, mid), addButton, ...items.slice(mid)]}
    </View>
  );
}
