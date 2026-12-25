import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import type { PlannedReminder } from '../utils/reminders';
import { SchedulableTriggerInputTypes } from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    console.warn('Must use a physical device for push notifications');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  return finalStatus === 'granted';
}

// Serialised so two quick task changes cannot interleave and leave stale reminders.
let queue: Promise<void> = Promise.resolve();

export function syncReminders(planned: PlannedReminder[]): Promise<void> {
  queue = queue.then(async () => {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    const sig = (p: PlannedReminder) => `${p.date}|${p.body}`;
    const wanted = new Map(planned.map((p) => [p.id, sig(p)]));
    const kept = new Set<string>();
    for (const n of pending) {
      // Anything outdated (including reminders scheduled by older app versions) is cancelled.
      if (wanted.get(n.identifier) === n.content.data?.sig) kept.add(n.identifier);
      else await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
    for (const p of planned) {
      if (kept.has(p.id)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: p.id,
        content: { title: p.title, body: p.body, data: { sig: sig(p) } },
        trigger: { type: SchedulableTriggerInputTypes.DATE, date: p.date, channelId: 'default' },
      });
    }
  }).catch((err) => console.warn('reminder sync failed:', err));
  return queue;
}
