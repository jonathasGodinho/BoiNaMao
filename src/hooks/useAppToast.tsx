import { createContext, useContext, type ReactNode } from 'react';
import { useToast, type UseToastResult } from './useToast';

const ToastContext = createContext<UseToastResult | null>(null);

export interface ToastProviderProps {
  readonly children: ReactNode;
}

export const ToastProvider = ({ children }: ToastProviderProps) => {
  const value = useToast();
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
};

export const useAppToast = (): UseToastResult => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useAppToast must be used within ToastProvider');
  return context;
};
