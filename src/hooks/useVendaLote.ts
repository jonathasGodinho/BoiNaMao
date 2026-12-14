import { useCallback, useState } from 'react';
import { vendasIniciais, type VendaItem } from '../data/financeiro';
import { CHAVES } from '../utils/armazenamento';
import { formatar, hojeIso, moeda, plural } from '../utils/numeros';
import { normalizarBrinco } from '../utils/pesagem';
import { useAppToast } from './useAppToast';
import { useRegistroOffline } from './useOfflineSync';
import { usePersistentState } from './usePersistentState';

export interface VendaLoteDados {
  readonly brincos: readonly string[];
  /** Quanto coube a cada brinco, para saber o lucro de cada animal. */
  readonly valores: readonly number[];
  readonly comprador: string;
  /** Preço por animal em vez de por arroba; nesse caso as arrobas ficam em zero. */
  readonly porCabeca: boolean;
  readonly arrobas: number;
  readonly preco: number;
  readonly total: number;
}

export interface VendaLote {
  /** Brincos que abrem já marcados; null com a venda fechada. */
  readonly marcados: readonly string[] | null;
  readonly abrir: (brincos?: readonly string[]) => void;
  readonly fechar: () => void;
  readonly confirmar: (lote: VendaLoteDados) => void;
}

/** Venda de vários animais de uma vez. Fica na página, e não na gaveta, para gravar mesmo quando a gaveta fecha. */
export const useVendaLote = (): VendaLote => {
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const [, setVendas] = usePersistentState<readonly VendaItem[]>(CHAVES.vendas, vendasIniciais);
  const [, setAgendados] = usePersistentState<readonly string[]>(CHAVES.abatesAgendados, []);
  const [marcados, setMarcados] = useState<readonly string[] | null>(null);

  const abrir = useCallback((brincos: readonly string[] = []) => setMarcados(brincos), []);
  const fechar = useCallback(() => setMarcados(null), []);

  const confirmar = useCallback((lote: VendaLoteDados) => {
    const saida = new Set(lote.brincos.map(normalizarBrinco));
    const venda: VendaItem = {
      id: `v-lote-${Date.now()}`,
      date: hojeIso(),
      animal: `Lote: ${lote.brincos.join(', ')}`,
      animais: lote.brincos,
      valores: lote.valores,
      buyer: lote.comprador,
      arrobas: lote.arrobas,
      price: lote.preco,
      total: lote.total,
      ...(lote.porCabeca ? { porCabeca: true } : {}),
    };
    setVendas((current) => [venda, ...current]);
    setAgendados((current) => current.filter((tag) => !saida.has(normalizarBrinco(tag))));
    setMarcados(null);
    registrar({
      modulo: 'Dinheiro',
      titulo: 'Venda de lote',
      detalhe: `${plural(lote.brincos.length, 'animal', 'animais')}${lote.porCabeca ? '' : ` • ${formatar(lote.arrobas, 1)} @`} • ${moeda(lote.total)} • ${lote.comprador}`,
      icone: 'sell',
      payload: venda,
    });
    showToast('Lote vendido', `${plural(lote.brincos.length, 'animal saiu', 'animais saíram')} do rebanho. Venda de ${moeda(lote.total)} em Dinheiro.`, 'sell');
  }, [registrar, setAgendados, setVendas, showToast]);

  return { marcados, abrir, fechar, confirmar };
};

export default useVendaLote;
