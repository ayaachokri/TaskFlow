import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Achievement } from '../utils/achievements';
import Confetti from './Confetti';
import PixelArt from './PixelArt';
import { effects } from '../services/effects';
import { Button, Icon, Sticker, Text, space } from '../design';

export type CelebrationItem =
  | { kind: 'stamp'; achievement: Achievement }
  | { kind: 'level'; level: number };

/** Full-screen reward moment: the stamp "presses" onto the card, confetti bursts, tap to dismiss. */
export default function CelebrationModal({ item, onClose }: { item: CelebrationItem; onClose: () => void }) {
  const { palette } = useTheme();
  const { t } = useTranslation();
  const reduce = useReduceMotion();
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(reduce ? 1 : 2.6)).current;

  useEffect(() => {
    effects.celebrate();
    Animated.timing(fade, { toValue: 1, duration: reduce ? 0 : 220, useNativeDriver: true }).start();
    if (!reduce) Animated.spring(scale, { toValue: 1, friction: 5, tension: 130, useNativeDriver: true }).start();
    const id = setTimeout(onClose, 8000);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isStamp = item.kind === 'stamp';
  const fill = isStamp ? palette[item.achievement.color] : palette.sun;
  const heading = isStamp ? t('celebrateStamp') : t('celebrateLevel');
  const title = isStamp ? t(item.achievement.titleKey) : `${t('level')} ${item.level}`;
  const body = isStamp ? t(item.achievement.descKey) : t('levelReached').replace('{n}', String(item.level));

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <Pressable
          onPress={onClose}
          accessibilityLabel={t('close')}
          style={{ flex: 1, backgroundColor: 'rgba(10,8,20,0.62)', alignItems: 'center', justifyContent: 'center', padding: space.xl }}
        >
          {!reduce && <Confetti />}
          <Sticker fill={palette.card} borderRadius={28} offset={6} style={{ width: '100%', maxWidth: 340 }} faceStyle={{ padding: space.xl, alignItems: 'center' }}>
            <View accessible accessibilityLiveRegion="polite" accessibilityLabel={`${heading} ${title}. ${body}`} style={{ alignItems: 'center' }}>
              {isStamp && <PixelArt name="goldenBloom" pixel={4} />}
              <Text variant="label" tone="muted">{heading}</Text>
              <Animated.View style={{ marginVertical: space.xl, transform: [{ scale }, { rotate: '-8deg' }] }}>
                <Sticker fill={fill} borderRadius={64} offset={5} faceStyle={{ width: 128, height: 128, alignItems: 'center', justifyContent: 'center' }}>
                  {isStamp ? (
                    <Icon name={item.achievement.icon} size={60} color={palette.onSticker} />
                  ) : (
                    <Text variant="display" tone="onSticker" style={{ fontSize: 56, lineHeight: 60 }}>{item.level}</Text>
                  )}
                </Sticker>
              </Animated.View>
              <Text variant="h1" style={{ textAlign: 'center' }}>{title}</Text>
              <Text tone="muted" style={{ textAlign: 'center', marginTop: space.sm }}>{body}</Text>
            </View>
            <Button label={t('niceBtn')} onPress={onClose} style={{ marginTop: space.xl, alignSelf: 'stretch' }} />
          </Sticker>
        </Pressable>
      </Animated.View>
    </Modal>
  );
}
