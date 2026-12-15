import { useEffect, useState } from 'react';
import { EVENTO_RECENTE, ehRecente, lerRecentes, type GrupoRecente } from '../utils/recentes';

export interface UseRecentesResult {
  /** Foi cadastrado há pouco? */
  readonly recente: (brinco: string) => boolean;
  /** Muda a cada cadastro novo: serve para voltar a lista para "Todos" e para a página 1. */
  readonly ultimo: number;
}

export const useRecentes = (grupo: GrupoRecente = 'cadastro'): UseRecentesResult => {
  const [recentes, setRecentes] = useState(() => lerRecentes(grupo));
  useEffect(() => {
    const atualizar = () => setRecentes(lerRecentes(grupo));
    window.addEventListener(EVENTO_RECENTE, atualizar);
    return () => window.removeEventListener(EVENTO_RECENTE, atualizar);
  }, [grupo]);
  return {
    recente: (brinco) => ehRecente(recentes, brinco),
    ultimo: Math.max(0, ...Object.values(recentes)),
  };
};
