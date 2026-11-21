import { useEffect } from 'react';

export interface UseKeyboardShortcutsProps {
  readonly shortcuts: Readonly<Record<string, () => void>>;
  readonly enabled?: boolean;
}

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

export const useKeyboardShortcuts = ({ shortcuts, enabled = true }: UseKeyboardShortcutsProps): void => {
  useEffect(() => {
    if (!enabled) return;

    const handler = (event: KeyboardEvent) => {
      const active = document.activeElement;
      if (active && TYPING_TAGS.includes(active.tagName)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const action = shortcuts[event.key.toUpperCase()];
      if (action) {
        event.preventDefault();
        action();
      }
    };

    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shortcuts, enabled]);
};
