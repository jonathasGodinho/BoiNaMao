import { useCallback, useEffect, useState } from 'react';

const CHAVE_AUTENTICACAO = 'boinamao-autenticado';
const EVENTO_AUTENTICACAO = 'boinamao:auth';

export interface UseAuthResult {
  readonly autenticado: boolean;
  readonly entrar: () => void;
  readonly sair: () => void;
}

const lerAutenticacao = (): boolean => {
  try {
    return window.localStorage.getItem(CHAVE_AUTENTICACAO) === 'true';
  } catch {
    return false;
  }
};

export const useAuth = (): UseAuthResult => {
  const [autenticado, setAutenticado] = useState(lerAutenticacao);

  useEffect(() => {
    const sincronizar = () => setAutenticado(lerAutenticacao());
    window.addEventListener('storage', sincronizar);
    window.addEventListener(EVENTO_AUTENTICACAO, sincronizar);
    return () => {
      window.removeEventListener('storage', sincronizar);
      window.removeEventListener(EVENTO_AUTENTICACAO, sincronizar);
    };
  }, []);

  const entrar = useCallback(() => {
    window.localStorage.setItem(CHAVE_AUTENTICACAO, 'true');
    setAutenticado(true);
    window.dispatchEvent(new CustomEvent(EVENTO_AUTENTICACAO, { detail: true }));
  }, []);

  const sair = useCallback(() => {
    window.localStorage.removeItem(CHAVE_AUTENTICACAO);
    setAutenticado(false);
    window.dispatchEvent(new CustomEvent(EVENTO_AUTENTICACAO, { detail: false }));
  }, []);

  return { autenticado, entrar, sair };
};

export default useAuth;