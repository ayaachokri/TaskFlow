import type { IconName } from '../design/Icon';
import type { TranslationKey } from '../constants/translations';

export type StampColor = 'sun' | 'coral' | 'mint' | 'sky' | 'lilac';

export interface Achievement {
  id: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: IconName;
  color: StampColor;
  current: number; // progress toward target (capped)
  target: number;
  unlocked: boolean;
}

function make(
  id: string,
  titleKey: TranslationKey,
  descKey: TranslationKey,
  icon: IconName,
  color: StampColor,
  value: number,
  target: number
): Achievement {
  return { id, titleKey, descKey, icon, color, current: Math.min(value, target), target, unlocked: value >= target };
}

export function getAchievements(totalCompleted: number, longestStreak: number, rewardsRedeemed: number): Achievement[] {
  return [
    make('first-step', 'achFirstTitle', 'achFirstDesc', 'sparkle', 'sun', totalCompleted, 1),
    make('getting-started', 'achTenTitle', 'achTenDesc', 'chart', 'sky', totalCompleted, 10),
    make('task-master', 'achFiftyTitle', 'achFiftyDesc', 'star', 'lilac', totalCompleted, 50),
    make('streak-starter', 'achStreak3Title', 'achStreak3Desc', 'flame', 'coral', longestStreak, 3),
    make('on-fire', 'achStreak7Title', 'achStreak7Desc', 'flame', 'sun', longestStreak, 7),
    make('consistent', 'achStreak30Title', 'achStreak30Desc', 'calendar', 'mint', longestStreak, 30),
    make('reward-seeker', 'achRewardTitle', 'achRewardDesc', 'gift', 'lilac', rewardsRedeemed, 1),
  ];
}
