import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Achievement } from '../utils/achievements';
import { Icon, Sticker, Text, space } from '../design';

const TILTS = [-5, 4, -3, 6, -6, 3, -4];

/** A collectible achievement "stamp": bright and slightly tilted when earned, plain and locked otherwise. */
export default function Stamp({ achievement, index }: { achievement: Achievement; index: number }) {
  const { palette } = useTheme();
  const { t } = useTranslation();
  const reduce = useReduceMotion();
  const a = achievement;
  const pop = useRef(new Animated.Value(reduce || !a.unlocked ? 1 : 0.4)).current;
  useEffect(() => {
    if (reduce || !a.unlocked) return;
    Animated.sequence([
      Animated.delay(index * 70),
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }),
    ]).start();
  }, [a.unlocked, index, pop, reduce]);
  const title = t(a.titleKey);
  const status = a.unlocked ? '' : `${a.current}/${a.target}`;

  return (
    <View
      accessible
      accessibilityLabel={`${title}. ${t(a.descKey)}. ${a.unlocked ? t('completedLabel') : `${t('locked')} ${status}`}`}
      style={{ width: '33.333%', alignItems: 'center', marginBottom: space.lg, paddingHorizontal: 4 }}
    >
      <Animated.View style={{ opacity: pop.interpolate({ inputRange: [0.4, 1], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: pop }, { rotate: a.unlocked ? `${TILTS[index % TILTS.length]}deg` : '0deg' }] }}>
        <Sticker
          fill={a.unlocked ? palette[a.color] : palette.card}
          borderRadius={40}
          offset={a.unlocked ? 4 : 2}
          shadowColor={a.unlocked ? undefined : palette.primarySoft}
          faceStyle={{ width: 76, height: 76, alignItems: 'center', justifyContent: 'center', borderStyle: a.unlocked ? 'solid' : 'dashed' }}
        >
          <Icon name={a.unlocked ? a.icon : 'lock'} size={32} color={a.unlocked ? palette.onSticker : palette.textSecondary} />
        </Sticker>
      </Animated.View>
      <Text variant="caption" style={{ marginTop: space.sm, textAlign: 'center', fontFamily: 'DMSans_700Bold' }} numberOfLines={2}>
        {title}
      </Text>
      {!a.unlocked && <Text variant="caption" tone="muted">{status}</Text>}
    </View>
  );
}
