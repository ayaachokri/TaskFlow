import { Alert, LayoutAnimation } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { toggleTaskCompletion, deleteTask } from '../services/taskservice';
import { Task } from '../types/task';
import { RootStackParamList } from '../navigation/types';
import { localize } from '../utils/messages';
import { useTranslation } from './useTranslation';
import { useReduceMotion } from './useReduceMotion';
import { useFeedback } from '../context/FeedbackContext';
import { POINTS_PER_TASK } from '../constants/points';
import { effects } from '../services/effects';
import { dayLabel, formatTime } from '../utils/dates';

/** Shared complete / open / delete handlers for every screen that lists tasks. */
export function useTaskActions() {
  const { t, language } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const reduce = useReduceMotion();
  const { showPoints } = useFeedback();
  const animateList = () => { if (!reduce) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); };

  async function handleToggle(task: Task) {
    animateList();
    const completing = !task.completed;
    const { error, nextDueDate } = await toggleTaskCompletion(task.id, completing, task.notificationIds, task);
    if (error) {
      Alert.alert(t('error'), localize(error, t));
    } else if (completing) {
      effects.complete();
      let extra: string | undefined;
      if (nextDueDate) {
        const d = new Date(nextDueDate);
        const when = `${dayLabel(d, language, { today: t('today'), tomorrow: t('dueTomorrow') })} · ${formatTime(d, language)}`;
        extra = t('nextUp').replace('{date}', when);
      }
      showPoints(POINTS_PER_TASK, extra);
    } else {
      effects.tap();
    }
  }

  function handlePress(task: Task) {
    navigation.navigate('AddEditTask', { taskId: task.id });
  }

  function handleDelete(task: Task) {
    effects.warning();
    Alert.alert(t('deleteTaskQ'), t('deleteTaskBody').replace('{title}', task.title), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          animateList();
          const { error } = await deleteTask(task.id, task.notificationIds);
          if (error) Alert.alert(t('error'), localize(error, t));
        },
      },
    ]);
  }

  return { handleToggle, handlePress, handleDelete };
}
