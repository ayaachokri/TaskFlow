import React from 'react';
import { Image, ImageSourcePropType } from 'react-native';

const ART: Record<string, ImageSourcePropType> = {
  stage0: require('../../assets/art/stage0.png'),
  stage1: require('../../assets/art/stage1.png'),
  stage2: require('../../assets/art/stage2.png'),
  stage3: require('../../assets/art/stage3.png'),
  stage4: require('../../assets/art/stage4.png'),
  tree: require('../../assets/art/tree.png'),
  tulip: require('../../assets/art/tulip.png'),
  mushroom: require('../../assets/art/mushroom.png'),
  sunflower: require('../../assets/art/sunflower.png'),
  butterfly: require('../../assets/art/butterfly.png'),
  goldenBloom: require('../../assets/art/goldenBloom.png'),
};

/** A decorative watercolor illustration. */
export default function Art({ name, size = 48 }: { name: string; size?: number }) {
  return <Image source={ART[name]} fadeDuration={0} style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no" />;
}
