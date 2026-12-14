import { useEffect, useState } from 'react';
import { EVENTO_DADOS } from '../utils/armazenamento';
import { lerDadosFazenda, type DadosFazenda } from '../utils/dadosFazenda';

/** Todos os registros gravados, atualizados a cada lançamento. */
export const useDadosFazenda = (): DadosFazenda => {
  const [dados, setDados] = useState(lerDadosFazenda);

  useEffect(() => {
    const atualizar = () => setDados(lerDadosFazenda());
    window.addEventListener(EVENTO_DADOS, atualizar);
    window.addEventListener('storage', atualizar);
    return () => {
      window.removeEventListener(EVENTO_DADOS, atualizar);
      window.removeEventListener('storage', atualizar);
    };
  }, []);

  return dados;
};

export default useDadosFazenda;
