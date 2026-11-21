import { useCallback, useState } from 'react';

export interface UseQuickDrawerResult {
  readonly open: boolean;
  readonly kind: string;
  readonly openDrawer: (kind?: string) => void;
  readonly closeDrawer: () => void;
}

export const useQuickDrawer = (): UseQuickDrawerResult => {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('parto');

  const openDrawer = useCallback((nextKind = 'parto') => {
    setKind(nextKind);
    setOpen(true);
  }, []);

  const closeDrawer = useCallback(() => setOpen(false), []);

  return { open, kind, openDrawer, closeDrawer };
};
