import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Sticker from './Sticker';
import Icon, { IconName } from './Icon';
import { HIT } from './tokens';

interface Props {
  icon: IconName;
  onPress: () => void;
  label: string; // accessibility label (required: icon-only buttons need one)
  fill?: string;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
}

export default function IconButton({ icon, onPress, label, fill, iconColor, style }: Props) {
  const { palette } = useTheme();
  return (
    <Sticker
      fill={fill ?? palette.card}
      borderRadius={HIT / 2}
      offset={3}
      onPress={onPress}
      accessibilityLabel={label}
      style={style}
      faceStyle={{ width: HIT, height: HIT, alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} size={20} color={iconColor ?? palette.ink} />
    </Sticker>
  );
}
