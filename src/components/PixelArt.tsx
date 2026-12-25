import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

// L leaf, S stem, P coral, Y sun, V lilac, B brown soil/trunk, . empty
export const ART: Record<string, string[]> = {
  stage0: ['........', '........', '........', '........', '........', '...BB...', '.BBBBBB.', 'BBBBBBBB'],
  stage1: ['........', '........', '........', '.LL..LL.', '..LSSL..', '...SS...', '.BBSSBB.', 'BBBBBBBB'],
  stage2: ['........', '...LL...', '.LLSLL..', '...S.LL.', '...SSL..', '...S....', '.BBSBBB.', 'BBBBBBBB'],
  stage3: ['..PPPP..', '.PPYYPP.', '..PPPP..', '.LL.S...', '..LLSLL.', '....SL..', '.BBBSBB.', 'BBBBBBBB'],
  stage4: ['.LLLLLL.', 'LLPLLYLL', 'LLLLPLLL', '.LYLLLL.', '...BB...', 'P..BB..Y', 'S..BB..S', 'BBBBBBBB'],
  tulip: ['........', '.P.PP.P.', '.PPPPPP.', '..PPPP..', '...SS...', '.L.SS.L.', '..LSSL..', '...SS...'],
  mushroom: ['........', '..PPPP..', '.PYPPPP.', 'PPPPPYPP', '..YYYY..', '...YY...', '...YY...', '..YYYY..'],
  sunflower: ['..YYYY..', '.YYBBYY.', '.YYBBYY.', '..YYYY..', '...S....', '.LLS....', '...SLL..', '...S....'],
  butterfly: ['........', 'VV....VV', 'VVVBBVVV', 'VYVBBVYV', '.VVBBVV.', '..VBBV..', '........', '........'],
  tree: ['..LLLL..', '.LLLLLL.', 'LLLLLLLL', 'LLLLLLLL', '.LLBBLL.', '...BB...', '...BB...', '..BBBB..'],
  goldenBloom: ['..YYYY..', '.YYYYYY.', 'YYYBBYYY', 'YYYBBYYY', '.YYYYYY.', '..YYYY..', '.LLSS...', '...SSLL.'],
  spring: ['........', '.PP..PP.', 'PPYPPPYP', '.PP..PP.', '..S...S.', '.LS...SL', '..S...S.', '........'],
  summer: ['Y..YY..Y', '.Y....Y.', '..YYYY..', 'Y.YYYY.Y', 'Y.YYYY.Y', '..YYYY..', '.Y....Y.', 'Y..YY..Y'],
  autumn: ['....PP..', '..PPPPP.', '.PPPBPPP', 'PPPBPPPP', 'PPBPPPP.', '.BPPPP..', '.B......', 'B.......'],
  winter: ['...VV...', 'V..VV..V', '.V.VV.V.', 'VVVVVVVV', 'VVVVVVVV', '.V.VV.V.', 'V..VV..V', '...VV...'],
};

export default function PixelArt({ name, pixel = 5 }: { name: string; pixel?: number }) {
  const { palette } = useTheme();
  const colors: Record<string, string> = { L: palette.mint, S: palette.primary, P: palette.coral, Y: palette.sun, V: palette.lilac, B: '#8A6A4F' };
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {ART[name].map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {row.split('').map((c, x) => (
            <View key={x} style={{ width: pixel, height: pixel, backgroundColor: colors[c] }} />
          ))}
        </View>
      ))}
    </View>
  );
}
