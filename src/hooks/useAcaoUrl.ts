import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { usePermissoes, type Exige } from './usePermissoes';

/** As demais ações dos links são lançamentos. */
const EXIGE: Readonly<Record<string, Exige>> = { grupo: 'consulta', lote: 'vender', fechamento: 'vender' };

/** Atende links como ?acao=baixa&brinco=3820, também quando o mesmo atalho é usado duas vezes seguidas. */
export const useAcaoUrl = (atender: (parametros: URLSearchParams) => void): void => {
  const { key, search } = useLocation();
  const pode = usePermissoes();
  const atual = useRef(atender);
  atual.current = (parametros) => {
    const acao = parametros.get('acao');
    if (acao && !pode(EXIGE[acao])) parametros.delete('acao');
    atender(parametros);
  };

  useEffect(() => {
    if (search) atual.current(new URLSearchParams(search));
  }, [key, search]);
};

export default useAcaoUrl;
