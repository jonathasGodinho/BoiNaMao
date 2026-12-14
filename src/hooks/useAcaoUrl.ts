import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Atende links como ?acao=baixa&brinco=3820, também quando o mesmo atalho é usado duas vezes seguidas. */
export const useAcaoUrl = (atender: (parametros: URLSearchParams) => void): void => {
  const { key, search } = useLocation();
  const atual = useRef(atender);
  atual.current = atender;

  useEffect(() => {
    if (search) atual.current(new URLSearchParams(search));
  }, [key, search]);
};

export default useAcaoUrl;
