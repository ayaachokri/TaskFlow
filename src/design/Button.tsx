import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Sticker from './Sticker';
import Text from './Text';
import Icon, { IconName } from './Icon';
import { HIT, radius, space } from './tokens';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'md' | 'lg';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  icon,
  loading,
  disabled,
  style,
}: Props) {
  const { palette } = useTheme();
  const isDisabled = disabled || loading;
  const minHeight = size === 'lg' ? 52 : HIT;

  if (variant === 'ghost') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[{ minHeight: HIT, alignItems: 'center', justifyContent: 'center', opacity: isDisabled ? 0.5 : 1 }, style]}
      >
        <Text variant="bodyBold" tone="muted">{label}</Text>
      </Pressable>
    );
  }

  const fill = variant === 'primary' ? palette.primary : variant === 'danger' ? palette.coral : palette.card;
  const textColor = variant === 'primary' ? palette.onPrimary : variant === 'danger' ? palette.onSticker : palette.text;

  return (
    <Sticker
      fill={fill}
      borderRadius={radius.lg}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={label}
      style={style}
      faceStyle={{ minHeight, paddingHorizontal: space.xl, alignItems: 'center', justifyContent: 'center' }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <>
            {icon && <Icon name={icon} size={20} color={textColor} />}
            <Text variant="bodyBold" color={textColor}>{label}</Text>
          </>
        )}
      </View>
    </Sticker>
  );
}
