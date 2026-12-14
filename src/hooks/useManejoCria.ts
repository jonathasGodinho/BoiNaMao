import { useCallback } from 'react';
import { criaRecords } from '../data/exemplos';
import type { CriaRecord } from '../data/mockData';
import { CHAVES } from '../utils/armazenamento';
import { formatar, hojeIso } from '../utils/numeros';
import { pesarCria } from '../utils/rebanho';
import { useAppToast } from './useAppToast';
import { useRegistroOffline } from './useOfflineSync';
import { usePedirPeso } from './usePedirPeso';
import { usePersistentState } from './usePersistentState';

/** Ações sobre as crias, iguais em Crias, em Desmama e na ficha do animal, porque a lista é a mesma. */
export const useManejoCria = () => {
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const pedirPeso = usePedirPeso();
  const [, setCrias] = usePersistentState<readonly CriaRecord[]>(CHAVES.crias, criaRecords);

  const alterar = useCallback((id: string, mudar: (cria: CriaRecord) => CriaRecord) => {
    setCrias((current) => current.map((item) => item.id === id ? mudar(item) : item));
  }, [setCrias]);

  const pesar = useCallback((cria: CriaRecord) => {
    // Pesar de novo no mesmo dia corrige: compara com a pesagem de antes.
    const corrige = cria.weightDate === hojeIso();
    const peso = pedirPeso(`Peso da cria ${cria.calfTag}`, corrige ? { peso: cria.baseWeight, data: cria.baseDate } : { peso: cria.weight, data: cria.weightDate });
    if (peso === null) return;
    alterar(cria.id, (item) => pesarCria(item, peso));
    registrar({
      modulo: 'Cria',
      titulo: 'Pesagem de cria',
      detalhe: `${cria.calfTag} • ${formatar(peso, 1)} kg`,
      icone: 'scale',
      payload: { tag: cria.calfTag, peso, data: hojeIso() },
    });
    showToast('Pesagem salva', `${cria.calfTag}: ${formatar(peso, 1)} kg. Salvo neste aparelho.`, 'scale');
  }, [alterar, pedirPeso, registrar, showToast]);

  const desmamar = useCallback((cria: CriaRecord) => {
    if (!window.confirm(`Marcar a cria ${cria.calfTag} como desmamada hoje? Ela sai da fila da desmama.`)) return;
    alterar(cria.id, (item) => ({ ...item, weanedAt: hojeIso() }));
    registrar({
      modulo: 'Desmama',
      titulo: 'Desmama concluída',
      detalhe: cria.calfTag,
      icone: 'task_alt',
      payload: { tag: cria.calfTag, data: hojeIso() },
    });
    showToast('Desmama concluída', `${cria.calfTag} saiu da fila. Para desfazer, abra a aba Desmamadas.`, 'task_alt');
  }, [alterar, registrar, showToast]);

  const desfazerDesmama = useCallback((cria: CriaRecord) => {
    alterar(cria.id, (item) => ({ ...item, weanedAt: undefined }));
    registrar({ modulo: 'Desmama', titulo: 'Desmama desfeita', detalhe: cria.calfTag, icone: 'undo', payload: { tag: cria.calfTag } });
    showToast('Desmama desfeita', `${cria.calfTag} voltou para junto da mãe.`, 'undo');
  }, [alterar, registrar, showToast]);

  return { setCrias, pesar, desmamar, desfazerDesmama };
};

export default useManejoCria;
