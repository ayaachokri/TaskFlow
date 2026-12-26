import PixelArt from './PixelArt';
import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Achievement } from '../utils/achievements';
import { Icon, Text, space } from '../design';

const PLATES = ['stage1', 'tulip', 'tree', 'mushroom', 'sunflower', 'butterfly', 'goldenBloom'];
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
        <View
          style={{
            width: 80, height: 92, alignItems: 'center', justifyContent: 'center',
            borderTopLeftRadius: 40, borderTopRightRadius: 40, borderBottomLeftRadius: 8, borderBottomRightRadius: 8,
            backgroundColor: a.unlocked ? palette.primarySoft : 'transparent',
            borderWidth: a.unlocked ? 2 : 1, borderColor: a.unlocked ? palette.sun : palette.border,
          }}
        >
          <View style={{ opacity: a.unlocked ? 1 : 0.25 }}>
            <PixelArt name={PLATES[index % PLATES.length]} pixel={6} />
          </View>
          {!a.unlocked && (
            <View style={{ position: 'absolute', right: 6, bottom: 6 }}>
              <Icon name="lock" size={14} color={palette.textSecondary} />
            </View>
          )}
        </View>
      </Animated.View>
      <Text variant="caption" style={{ marginTop: space.sm, textAlign: 'center', fontFamily: 'DMSans_700Bold' }} numberOfLines={2}>
        {title}
      </Text>
      {!a.unlocked && <Text variant="caption" tone="muted">{status}</Text>}
    </View>
  );
}
