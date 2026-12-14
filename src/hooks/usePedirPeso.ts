import { useCallback } from 'react';
import { diasEntre } from '../utils/datas';
import { avisoDeGanho, confirmarMesmoAssim, erroDePeso } from '../utils/limites';
import { hojeIso, numeroBr } from '../utils/numeros';
import { useAppToast } from './useAppToast';

export interface PesoAnterior {
  readonly peso: number | null;
  readonly data: string | null;
}

/** Pergunta o peso de hoje e confere; devolve nulo quando a pessoa desiste ou o peso não serve. */
export const usePedirPeso = (): ((titulo: string, anterior: PesoAnterior) => number | null) => {
  const { showToast } = useAppToast();
  return useCallback((titulo, anterior) => {
    const resposta = window.prompt(`${titulo} na balança (kg):`);
    if (resposta === null) return null;
    const peso = numeroBr(resposta);
    const erro = peso === null || peso <= 0 ? 'Digite o peso em kg, por exemplo 185,5.' : erroDePeso(peso);
    if (peso === null || erro) {
      showToast('Pesagem não salva', erro, 'error');
      return null;
    }
    return confirmarMesmoAssim(avisoDeGanho(anterior.peso, diasEntre(anterior.data, hojeIso()), peso)) ? peso : null;
  }, [showToast]);
};

export default usePedirPeso;
