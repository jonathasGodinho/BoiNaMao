import { useEffect, useState } from 'react';
import { EVENTO_DADOS, gravar, ler } from '../utils/armazenamento';

export type PersistentStateSetter<T> = (value: T | ((current: T) => T)) => void;

export const usePersistentState = <T,>(key: string, initial: T | (() => T)): readonly [T, PersistentStateSetter<T>] => {
  const [value, setValue] = useState<T>(() => ler(key, typeof initial === 'function' ? (initial as () => T)() : initial));

  useEffect(() => {
    gravar(key, value);
  }, [key, value]);

  // A mesma chave pode estar aberta em outra tela ou aba: acompanha o que foi gravado por lá.
  useEffect(() => {
    const atualizar = () => setValue((atual) => {
      const gravado = ler(key, atual);
      return JSON.stringify(gravado) === JSON.stringify(atual) ? atual : gravado;
    });
    const aoGravar = (event: Event) => {
      if ((event as CustomEvent<string>).detail === key) atualizar();
    };
    const aoMudarOutraAba = (event: StorageEvent) => {
      if (event.key === key) atualizar();
    };
    window.addEventListener(EVENTO_DADOS, aoGravar);
    window.addEventListener('storage', aoMudarOutraAba);
    return () => {
      window.removeEventListener(EVENTO_DADOS, aoGravar);
      window.removeEventListener('storage', aoMudarOutraAba);
    };
  }, [key]);

  return [value, setValue] as const;
};

export default usePersistentState;
