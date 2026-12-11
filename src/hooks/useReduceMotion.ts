import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// One shared subscription for the whole app (many components read this).
let current = false;
let started = false;
const listeners = new Set<(v: boolean) => void>();

function start() {
  if (started) return;
  started = true;
  AccessibilityInfo.isReduceMotionEnabled().then((v) => { current = v; listeners.forEach((l) => l(v)); }).catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { current = v; listeners.forEach((l) => l(v)); });
}

/** True when the OS "reduce motion" accessibility setting is on. */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(current);
  useEffect(() => {
    start();
    listeners.add(setReduce);
    setReduce(current);
    return () => { listeners.delete(setReduce); };
  }, []);
  return reduce;
}
