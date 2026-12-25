import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToTasks } from '../services/taskservice';
import { Task } from '../types/task';

interface UseTasksResult {
  history: Task[]; // includes deleted completed tasks: use for points, achievements and stats
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

export function useTasks(): UseTasksResult {
  const { user } = useAuth();
  const [history, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToTasks(
      user.uid,
      (updatedTasks) => {
        setTasks(updatedTasks);
        setLoading(false);
        setError(null);
      },
      (message) => {
        setError(message);
        setLoading(false);
      }
    );

    return unsubscribe; // detach listener when Home unmounts or user changes
  }, [user]);

  const tasks = useMemo(() => history.filter((t) => !t.archived), [history]);

  return { tasks, history, loading, error };
}