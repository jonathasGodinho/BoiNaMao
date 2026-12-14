import { useCallback, useEffect, useState } from 'react';
import { CHAVE_SEM_CONTA, EVENTO_CONTA, desconectar, lerConta, type Conta } from '../utils/nuvem';

export interface UseAuthResult {
  readonly conta: Conta | null;
  /** Com conta, ou vendo o sistema só neste aparelho. */
  readonly autenticado: boolean;
  readonly entrarSemConta: () => void;
  readonly sair: () => Promise<void>;
}

const lerSemConta = (): boolean => window.localStorage.getItem(CHAVE_SEM_CONTA) === 'true';

export const useAuth = (): UseAuthResult => {
  const [conta, setConta] = useState(lerConta);
  const [semConta, setSemConta] = useState(lerSemConta);

  useEffect(() => {
    const sincronizar = () => {
      setConta((atual) => {
        const nova = lerConta();
        return JSON.stringify(nova) === JSON.stringify(atual) ? atual : nova;
      });
      setSemConta(lerSemConta());
    };
    window.addEventListener('storage', sincronizar);
    window.addEventListener(EVENTO_CONTA, sincronizar);
    return () => {
      window.removeEventListener('storage', sincronizar);
      window.removeEventListener(EVENTO_CONTA, sincronizar);
    };
  }, []);

  const entrarSemConta = useCallback(() => {
    window.localStorage.setItem(CHAVE_SEM_CONTA, 'true');
    window.dispatchEvent(new CustomEvent(EVENTO_CONTA));
  }, []);

  const sair = useCallback(async () => {
    window.localStorage.removeItem(CHAVE_SEM_CONTA);
    if (lerConta()) await desconectar();
    // Recomeça do zero, para nada da fazenda continuar na memória da página.
    window.location.assign('/');
  }, []);

  return { conta, autenticado: conta !== null || semConta, entrarSemConta, sair };
};

export default useAuth;
