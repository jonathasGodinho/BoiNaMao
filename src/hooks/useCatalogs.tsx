import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cadastroVacaDrawer } from '../data/mockData';

const STORAGE_KEY = 'boinamao-catalogs';

export interface CatalogsState {
  readonly breeds: readonly string[];
  readonly pastures: readonly string[];
}

export interface CatalogsContextValue {
  readonly catalogs: CatalogsState;
  readonly addBreed: (value: string) => string;
  readonly addPasture: (value: string) => string;
  readonly resetCatalogs: () => void;
}

const DEFAULT_CATALOGS: CatalogsState = {
  breeds: [...cadastroVacaDrawer.breeds],
  pastures: [...cadastroVacaDrawer.pastures],
};

const normalizar = (valor: string): string => valor.trim().replace(/\s+/g, ' ');

const carregarCatalogos = (): CatalogsState => {
  try {
    const bruto = window.localStorage.getItem(STORAGE_KEY);
    if (!bruto) return DEFAULT_CATALOGS;
    const salvo = JSON.parse(bruto) as Partial<CatalogsState>;
    return {
      breeds: Array.isArray(salvo.breeds) ? [...new Set([...DEFAULT_CATALOGS.breeds, ...salvo.breeds.filter((item): item is string => typeof item === 'string' && !!normalizar(item))].map(normalizar))] : [...DEFAULT_CATALOGS.breeds],
      pastures: Array.isArray(salvo.pastures) ? [...new Set([...DEFAULT_CATALOGS.pastures, ...salvo.pastures.filter((item): item is string => typeof item === 'string' && !!normalizar(item))].map(normalizar))] : [...DEFAULT_CATALOGS.pastures],
    };
  } catch {
    return DEFAULT_CATALOGS;
  }
};

const adicionar = (opcoes: readonly string[], valor: string): { readonly opcoes: readonly string[]; readonly escolhido: string } => {
  const nome = normalizar(valor);
  if (!nome) return { opcoes, escolhido: '' };
  const existente = opcoes.find((opcao) => opcao.toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR'));
  if (existente) return { opcoes, escolhido: existente };
  return { opcoes: [...opcoes, nome], escolhido: nome };
};

const CatalogsContext = createContext<CatalogsContextValue | null>(null);

export interface CatalogsProviderProps {
  readonly children: ReactNode;
}

export const CatalogsProvider = ({ children }: CatalogsProviderProps) => {
  const [catalogs, setCatalogs] = useState<CatalogsState>(carregarCatalogos);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(catalogs));
  }, [catalogs]);

  const addBreed = useCallback((value: string) => {
    const resultado = adicionar(catalogs.breeds, value);
    setCatalogs((current) => ({ ...current, breeds: resultado.opcoes }));
    return resultado.escolhido;
  }, [catalogs.breeds]);

  const addPasture = useCallback((value: string) => {
    const resultado = adicionar(catalogs.pastures, value);
    setCatalogs((current) => ({ ...current, pastures: resultado.opcoes }));
    return resultado.escolhido;
  }, [catalogs.pastures]);

  const resetCatalogs = useCallback(() => setCatalogs(DEFAULT_CATALOGS), []);

  const value = useMemo<CatalogsContextValue>(
    () => ({ catalogs, addBreed, addPasture, resetCatalogs }),
    [addBreed, addPasture, catalogs, resetCatalogs],
  );

  return <CatalogsContext.Provider value={value}>{children}</CatalogsContext.Provider>;
};

export const useCatalogs = (): CatalogsContextValue => {
  const context = useContext(CatalogsContext);
  if (!context) throw new Error('useCatalogs must be used within CatalogsProvider');
  return context;
};

export default CatalogsProvider;
