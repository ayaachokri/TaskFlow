import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { readableOn } from './palette';
import Sticker from './Sticker';
import Text from './Text';
import Icon, { IconName } from './Icon';
import { HIT, radius, space } from './tokens';

interface Props {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string; // fill when selected (defaults to primary)
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export default function Chip({ label, selected, onPress, color, icon, style }: Props) {
  const { palette } = useTheme();
  const fill = selected ? color ?? palette.primary : palette.primarySoft;
  const textColor = selected ? readableOn(fill) : palette.text;
  return (
    <Sticker
      fill={fill}
      borderRadius={radius.md}
      offset={2}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      style={style}
      faceStyle={{ minHeight: HIT - 4, paddingHorizontal: space.md, justifyContent: 'center', borderWidth: 0, borderTopRightRadius: 3, borderBottomLeftRadius: 3 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
        {icon && <Icon name={icon} size={16} color={textColor} />}
        <Text variant="small" color={textColor} style={{ fontFamily: 'DMSans_700Bold' }}>{label}</Text>
      </View>
    </Sticker>
  );
}
