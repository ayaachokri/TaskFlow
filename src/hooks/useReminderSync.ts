import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useTasks } from './useTasks';
import { useSettings } from '../context/SettingsContext';
import { syncReminders } from '../services/notificationService';
import { planReminders } from '../utils/reminders';

/** Mounted once: keeps the phone's scheduled reminders matched to the saved tasks. */
export function useReminderSync() {
  const { tasks, loading, error } = useTasks();
  const { settings, loading: settingsLoading } = useSettings();

  useEffect(() => {
    if (loading || settingsLoading || error) return;
    const run = () => syncReminders(planReminders(tasks, settings.notificationsEnabled));
    run();
    // Re-run on return to the app (e.g. permission was just granted in system settings).
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') run(); });
    return () => sub.remove();
  }, [tasks, loading, error, settings.notificationsEnabled, settingsLoading]);
}
