import { useCallback, useEffect, useRef, useState } from 'react';

export interface ToastState {
  readonly visible: boolean;
  readonly title: string;
  readonly message: string;
  readonly icon: string;
}

export interface UseToastResult {
  readonly toast: ToastState;
  readonly showToast: (title: string, message: string, icon?: string) => void;
  readonly hideToast: () => void;
}

export const useToast = (): UseToastResult => {
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    title: '',
    message: '',
    icon: 'verified',
  });
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    setToast((current) => ({ ...current, visible: false }));
  }, []);

  const showToast = useCallback((title: string, message: string, icon = 'verified') => {
    if (timeout.current) clearTimeout(timeout.current);
    setToast({ visible: true, title, message, icon });
    timeout.current = setTimeout(() => {
      setToast((current) => ({ ...current, visible: false }));
    }, 4200);
  }, []);

  useEffect(() => () => {
    if (timeout.current) clearTimeout(timeout.current);
  }, []);

  return { toast, showToast, hideToast };
};
