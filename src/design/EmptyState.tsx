import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import Button from './Button';
import Icon, { IconName } from './Icon';
import Sticker from './Sticker';
import Text from './Text';
import PixelArt from '../components/PixelArt';
import { space } from './tokens';

interface Props {
  icon: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  color?: string;
}

export default function EmptyState({ icon, title, body, actionLabel, onAction, color }: Props) {
  const { palette } = useTheme();
  const reduce = useReduceMotion();
  const enter = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (!reduce) Animated.timing(enter, { toValue: 1, duration: 380, useNativeDriver: true }).start();
  }, [enter, reduce]);
  return (
    <Animated.View style={{ alignItems: 'center', paddingVertical: space.xxl, paddingHorizontal: space.xl, opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>
      <Sticker fill={color ?? palette.sun} borderRadius={48} offset={5} faceStyle={{ width: 96, height: 96, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={40} color={palette.onSticker} />
      </Sticker>
      <View style={{ marginTop: space.lg }}><PixelArt name="stage1" /></View>
      <Text variant="h2" style={{ marginTop: space.xl, textAlign: 'center' }}>{title}</Text>
      {!!body && <Text tone="muted" style={{ marginTop: space.sm, textAlign: 'center' }}>{body}</Text>}
      {!!actionLabel && !!onAction && <Button label={actionLabel} onPress={onAction} size="md" style={{ marginTop: space.xl }} />}
    </Animated.View>
  );
}
