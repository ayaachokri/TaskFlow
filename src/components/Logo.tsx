import React from 'react';
import { Image } from 'react-native';

/** The Task Flow wreath, shown as a round medallion so it suits light and dark themes. */
export default function Logo({ size = 96 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/logo.png')}
      fadeDuration={0}
      accessibilityLabel="Task Flow"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}
