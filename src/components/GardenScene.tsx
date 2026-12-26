import React from 'react';
import { Image, View } from 'react-native';

const LAYERS = {
  base: require('../../assets/garden/base.png'),
  tree: require('../../assets/garden/tree.png'),
  fence: require('../../assets/garden/fence.png'),
  tulip: require('../../assets/garden/tulip.png'),
  sunflower: require('../../assets/garden/sunflower.png'),
  mushroom: require('../../assets/garden/mushroom.png'),
  pond: require('../../assets/garden/pond.png'),
  lantern: require('../../assets/garden/lantern.png'),
  butterfly: require('../../assets/garden/butterfly.png'),
};

/** The cottage garden. Fence, pond and lanterns arrive with growth stages; the rest is what you planted. */
export default function GardenScene({ stage, planted }: { stage: number; planted: string[] }) {
  const earned: Record<string, boolean> = { base: true, fence: stage >= 2, pond: stage >= 3, lantern: stage >= 4 };
  return (
    // gilded double frame, like a journal cover
    <View style={{ borderWidth: 3, borderColor: '#B8964E', borderRadius: 10, padding: 3, backgroundColor: '#1F3D34' }}>
      <View style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 4, overflow: 'hidden' }}>
        {(Object.keys(LAYERS) as (keyof typeof LAYERS)[])
          .filter((k) => earned[k] || planted.includes(k))
          .map((k) => (
            <Image key={k} source={LAYERS[k]} fadeDuration={0} resizeMode="stretch" style={{ position: 'absolute', width: '100%', height: '100%' }} />
          ))}
      </View>
    </View>
  );
}
