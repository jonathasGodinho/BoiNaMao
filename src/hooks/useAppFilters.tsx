import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createContext, useContext } from 'react';
import { criaFilters } from '../data/mockData';

export const harvestOptions: readonly string[] = [...criaFilters.harvestOptions, 'Todas as safras'];

export interface AppFiltersContextValue {
  readonly harvest: string;
  readonly setHarvest: (value: string) => void;
  readonly location: string;
  readonly setLocation: (value: string) => void;
  readonly matchesHarvest: (filters: readonly string[]) => boolean;
  readonly matchesLocation: (text: string) => boolean;
}

const AppFiltersContext = createContext<AppFiltersContextValue | null>(null);

const LOCATION_TERMS: Readonly<Record<string, string>> = {
  pasto04: 'pasto 04',
  pasto12: 'pasto 12',
  piquete02: 'piquete 02',
  piquete07: 'piquete 07',
};

export interface AppFiltersProviderProps {
  readonly children: ReactNode;
}

export const AppFiltersProvider = ({ children }: AppFiltersProviderProps) => {
  const [harvest, setHarvest] = useState<string>(() => window.localStorage.getItem('boinamao-filtro-safra') ?? harvestOptions[0]);
  const [location, setLocation] = useState<string>(() => window.localStorage.getItem('boinamao-filtro-localizacao') ?? 'todos');

  useEffect(() => {
    window.localStorage.setItem('boinamao-filtro-safra', harvest);
  }, [harvest]);

  useEffect(() => {
    window.localStorage.setItem('boinamao-filtro-localizacao', location);
  }, [location]);

  const matchesHarvest = useCallback((filters: readonly string[]) => {
    if (harvest === 'Todas as safras') return true;
    const recordHarvest = filters.find((item) => item.startsWith('Safra ')) ?? criaFilters.harvestOptions[0];
    return recordHarvest === harvest;
  }, [harvest]);

  const matchesLocation = useCallback((text: string) => {
    if (location === 'todos') return true;
    const termo = LOCATION_TERMS[location] ?? '';
    return !termo || text.toLowerCase().includes(termo);
  }, [location]);

  const value = useMemo<AppFiltersContextValue>(
    () => ({ harvest, location, matchesHarvest, matchesLocation, setHarvest, setLocation }),
    [harvest, location, matchesHarvest, matchesLocation],
  );

  return <AppFiltersContext.Provider value={value}>{children}</AppFiltersContext.Provider>;
};

export const useAppFilters = (): AppFiltersContextValue => {
  const context = useContext(AppFiltersContext);
  if (!context) throw new Error('useAppFilters must be used within AppFiltersProvider');
  return context;
};

export default AppFiltersProvider;
