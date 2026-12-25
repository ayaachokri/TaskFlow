import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { useRewards } from '../hooks/useRewards';
import { useTranslation } from '../hooks/useTranslation';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { POINTS_PER_TASK } from '../constants/points';
import { getAchievements } from '../utils/achievements';
import { getLongestStreak } from '../utils/stats';
import CelebrationModal, { CelebrationItem } from '../components/CelebrationModal';
import { Icon, Sticker, Text } from '../design';

interface FeedbackValue {
  /** Flash a small "+10 pts" toast above the tab bar. */
  showPoints: (n: number, extra?: string) => void;
}

const FeedbackContext = createContext<FeedbackValue>({ showPoints: () => {} });
export const useFeedback = () => useContext(FeedbackContext);

interface Seen { ids: Set<string>; level: number }

/**
 * App-wide reward feedback:
 *  - a points toast when a task is completed
 *  - a celebration when a new stamp is earned or the level goes up (once each, remembered per user)
 * Existing progress is silently recorded the first time, so nothing is "celebrated" retroactively.
 */
export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { palette } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const { history: tasks, loading: tasksLoading } = useTasks();
  const { rewards, loading: rewardsLoading } = useRewards();

  const [queue, setQueue] = useState<CelebrationItem[]>([]);
  const [toast, setToast] = useState<{ id: number; text: string; extra?: string } | null>(null);
  const seen = useRef<Seen | null>(null);
  const loadingSeen = useRef<Promise<void> | null>(null);

  // ---- toast ----
  const anim = useRef(new Animated.Value(0)).current;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showPoints = useCallback((n: number, extra?: string) => {
    setToast({ id: Date.now(), text: t('pointsToast').replace('{n}', String(n)), extra });
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: reduce ? 0 : 220, useNativeDriver: true }).start();
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: reduce ? 0 : 260, useNativeDriver: true }).start(() => setToast(null));
    }, extra ? 2600 : 1600);
  }, [anim, reduce, t]);

  useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);

  // ---- celebrations ----
  useEffect(() => {
    seen.current = null;
    loadingSeen.current = null;
    setQueue([]);
  }, [user?.uid]);

  useEffect(() => {
    if (!user || tasksLoading || rewardsLoading) return;
    let cancelled = false;
    const key = `taskflow.celebrated.${user.uid}`;

    const done = tasks.filter((x) => x.completed).length;
    const achievements = getAchievements(done, getLongestStreak(tasks), rewards.filter((r) => r.redeemed).length);
    const level = 1 + Math.floor((done * POINTS_PER_TASK) / 100);
    const persist = () => {
      if (!seen.current) return;
      AsyncStorage.setItem(key, JSON.stringify({ ids: [...seen.current.ids], level: seen.current.level })).catch(() => {});
    };

    (async () => {
      if (!seen.current) {
        if (!loadingSeen.current) {
          loadingSeen.current = (async () => {
            let raw: string | null = null;
            try { raw = await AsyncStorage.getItem(key); } catch {}
            if (raw) {
              const p = JSON.parse(raw);
              seen.current = { ids: new Set<string>(p.ids ?? []), level: p.level ?? 1 };
            } else {
              // first time on this device: record current progress without celebrating it
              seen.current = { ids: new Set(achievements.filter((a) => a.unlocked).map((a) => a.id)), level };
              persist();
            }
          })();
        }
        await loadingSeen.current;
      }
      if (cancelled || !seen.current) return;

      const fresh: CelebrationItem[] = [];
      for (const a of achievements) {
        if (a.unlocked && !seen.current.ids.has(a.id)) {
          seen.current.ids.add(a.id);
          fresh.push({ kind: 'stamp', achievement: a });
        }
      }
      if (level > seen.current.level) {
        seen.current.level = level;
        fresh.push({ kind: 'level', level });
      }
      if (fresh.length > 0) {
        persist();
        setQueue((q) => [...q, ...fresh]);
      }
    })();

    return () => { cancelled = true; };
  }, [tasks, rewards, tasksLoading, rewardsLoading, user]);

  const current = queue[0];

  return (
    <FeedbackContext.Provider value={{ showPoints }}>
      {children}

      {toast && (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: insets.bottom + 96,
            alignItems: 'center',
            opacity: anim,
            transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
          }}
        >
          <Sticker fill={palette.sun} borderRadius={999} offset={3} faceStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 8 }}>
            <Icon name="star" size={16} color={palette.onSticker} filled />
            <View>
              <Text variant="bodyBold" tone="onSticker">{toast.text}</Text>
              {!!toast.extra && <Text variant="caption" tone="onSticker">{toast.extra}</Text>}
            </View>
          </Sticker>
        </Animated.View>
      )}

      {current && (
        <CelebrationModal
          key={current.kind === 'stamp' ? current.achievement.id : `level-${current.level}`}
          item={current}
          onClose={() => setQueue((q) => q.slice(1))}
        />
      )}
    </FeedbackContext.Provider>
  );
}
