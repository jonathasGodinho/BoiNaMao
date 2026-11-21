import { useEffect, useState } from 'react';

export type PersistentStateSetter<T> = (value: T | ((current: T) => T)) => void;

export const usePersistentState = <T,>(key: string, initial: T | (() => T)): readonly [T, PersistentStateSetter<T>] => {
  const [value, setValue] = useState<T>(() => {
    try {
      const bruto = window.localStorage.getItem(key);
      if (bruto) return JSON.parse(bruto) as T;
    } catch {
      return typeof initial === 'function' ? (initial as () => T)() : initial;
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
  }, [key, value]);

  return [value, setValue] as const;
};

export default usePersistentState;
