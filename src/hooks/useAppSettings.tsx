import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { brand, profile, saudeDrawer } from '../data/mockData';
import { EVENTO_DADOS, gravar } from '../utils/armazenamento';

const STORAGE_KEY = 'boinamao-settings';

export interface AppSettings {
  readonly userName: string;
  readonly userRole: string;
  readonly farmName: string;
  readonly userPhoto: string;
  readonly veterinarianName: string;
}

export interface AppSettingsContextValue {
  readonly settings: AppSettings;
  readonly updateSettings: (patch: Partial<AppSettings>) => void;
  readonly resetSettings: () => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  userName: profile.name,
  userRole: profile.role,
  farmName: brand.farm,
  userPhoto: profile.avatarUrl,
  veterinarianName: saudeDrawer.vetOptions[0],
};

const carregarConfiguracoes = (): AppSettings => {
  try {
    const bruto = window.localStorage.getItem(STORAGE_KEY);
    if (!bruto) return DEFAULT_SETTINGS;
    const salvo = JSON.parse(bruto) as Partial<AppSettings>;
    return {
      userName: salvo.userName?.trim() || DEFAULT_SETTINGS.userName,
      userRole: salvo.userRole?.trim() || DEFAULT_SETTINGS.userRole,
      farmName: salvo.farmName?.trim() || DEFAULT_SETTINGS.farmName,
      userPhoto: salvo.userPhoto?.trim() || DEFAULT_SETTINGS.userPhoto,
      veterinarianName: salvo.veterinarianName?.trim() || DEFAULT_SETTINGS.veterinarianName,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

export interface AppSettingsProviderProps {
  readonly children: ReactNode;
}

export const AppSettingsProvider = ({ children }: AppSettingsProviderProps) => {
  const [settings, setSettings] = useState<AppSettings>(carregarConfiguracoes);

  useEffect(() => {
    gravar(STORAGE_KEY, settings);
  }, [settings]);

  // O que chega de outro aparelho da fazenda também vale aqui.
  useEffect(() => {
    const aoGravar = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== STORAGE_KEY) return;
      setSettings((atual) => {
        const gravado = carregarConfiguracoes();
        return JSON.stringify(gravado) === JSON.stringify(atual) ? atual : gravado;
      });
    };
    window.addEventListener(EVENTO_DADOS, aoGravar);
    return () => window.removeEventListener(EVENTO_DADOS, aoGravar);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const value = useMemo<AppSettingsContextValue>(
    () => ({ settings, updateSettings, resetSettings }),
    [resetSettings, settings, updateSettings],
  );

  return <AppSettingsContext.Provider value={value}>{children}</AppSettingsContext.Provider>;
};

export const useAppSettings = (): AppSettingsContextValue => {
  const context = useContext(AppSettingsContext);
  if (!context) throw new Error('useAppSettings must be used within AppSettingsProvider');
  return context;
};

export default AppSettingsProvider;
