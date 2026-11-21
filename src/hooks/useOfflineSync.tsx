import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const OFFLINE_KEY = 'boinamao-offline';
const QUEUE_KEY = 'boinamao-offline-fila';
const LAST_SYNC_KEY = 'boinamao-last-sync';

export interface RegistroOfflineInput {
  readonly modulo: string;
  readonly titulo: string;
  readonly detalhe: string;
  readonly icone: string;
  readonly payload?: unknown;
}

export interface RegistroOfflinePendente extends RegistroOfflineInput {
  readonly id: string;
  readonly criadoEm: string;
}

export interface OfflineSyncContextValue {
  readonly offline: boolean;
  readonly pending: readonly RegistroOfflinePendente[];
  readonly lastSyncAt: string | null;
  readonly toggleOffline: () => void;
  readonly enqueue: (input: RegistroOfflineInput) => RegistroOfflinePendente | null;
  readonly syncPending: () => number;
}

const carregarOffline = (): boolean => window.localStorage.getItem(OFFLINE_KEY) === 'true';

const carregarFila = (): readonly RegistroOfflinePendente[] => {
  try {
    const bruto = window.localStorage.getItem(QUEUE_KEY);
    if (!bruto) return [];
    const itens = JSON.parse(bruto) as readonly RegistroOfflinePendente[];
    if (!Array.isArray(itens)) return [];
    return itens.filter((item) => item && typeof item.id === 'string' && typeof item.titulo === 'string');
  } catch {
    return [];
  }
};

const carregarUltimaSincronizacao = (): string | null => window.localStorage.getItem(LAST_SYNC_KEY);

const novoId = (): string => `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const OfflineSyncContext = createContext<OfflineSyncContextValue | null>(null);

export interface OfflineSyncProviderProps {
  readonly children: ReactNode;
}

export const OfflineSyncProvider = ({ children }: OfflineSyncProviderProps) => {
  const [offline, setOffline] = useState<boolean>(carregarOffline);
  const [pending, setPending] = useState<readonly RegistroOfflinePendente[]>(carregarFila);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(carregarUltimaSincronizacao);

  useEffect(() => {
    window.localStorage.setItem(OFFLINE_KEY, String(offline));
  }, [offline]);

  useEffect(() => {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(pending));
  }, [pending]);

  useEffect(() => {
    if (lastSyncAt) window.localStorage.setItem(LAST_SYNC_KEY, lastSyncAt);
  }, [lastSyncAt]);

  const toggleOffline = useCallback(() => setOffline((current) => !current), []);

  const enqueue = useCallback((input: RegistroOfflineInput) => {
    if (!offline) return null;
    const registro: RegistroOfflinePendente = {
      ...input,
      id: novoId(),
      criadoEm: new Date().toISOString(),
    };
    setPending((current) => [registro, ...current]);
    return registro;
  }, [offline]);

  const syncPending = useCallback(() => {
    if (offline || pending.length === 0) return 0;
    const total = pending.length;
    setPending([]);
    setLastSyncAt(new Date().toISOString());
    return total;
  }, [offline, pending.length]);

  const value = useMemo<OfflineSyncContextValue>(
    () => ({ enqueue, lastSyncAt, offline, pending, syncPending, toggleOffline }),
    [enqueue, lastSyncAt, offline, pending, syncPending, toggleOffline],
  );

  return <OfflineSyncContext.Provider value={value}>{children}</OfflineSyncContext.Provider>;
};

export const useOfflineSync = (): OfflineSyncContextValue => {
  const context = useContext(OfflineSyncContext);
  if (!context) throw new Error('useOfflineSync must be used within OfflineSyncProvider');
  return context;
};

export const useRegistroOffline = () => {
  const { enqueue, offline } = useOfflineSync();
  return useCallback((input: RegistroOfflineInput) => {
    if (!offline) return false;
    enqueue(input);
    return true;
  }, [enqueue, offline]);
};

export default OfflineSyncProvider;
