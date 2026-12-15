import { useCallback } from 'react';
import type { DadosFazenda } from '../utils/dadosFazenda';
import { apagarAnimal, oQueSomeAoApagar } from '../utils/fichaAnimal';
import { useAppToast } from './useAppToast';
import { useRegistroOffline } from './useOfflineSync';

/** Apaga um animal de todas as telas, depois de mostrar o que vai sumir. Devolve true se apagou. */
export const useApagarAnimal = (): ((dados: DadosFazenda, brinco: string) => boolean) => {
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  return useCallback((dados: DadosFazenda, brinco: string) => {
    const aviso = `Apagar ${brinco}?\n\n${oQueSomeAoApagar(dados, brinco)}\n\nUse para cadastro errado. Se o animal foi vendido ou morreu, registre a venda ou a baixa em vez de apagar. Não dá para desfazer.`;
    if (!window.confirm(aviso)) return false;
    if (!apagarAnimal(brinco)) {
      showToast('Não foi salvo', 'O aparelho está sem espaço. Nada foi alterado.', 'error');
      return false;
    }
    registrar({ modulo: 'Rebanho', titulo: 'Cadastro apagado', detalhe: brinco, icone: 'delete', payload: { brinco } });
    showToast('Animal apagado', `${brinco} saiu de todas as telas.`, 'delete');
    return true;
  }, [registrar, showToast]);
};

export default useApagarAnimal;
