import { CUSTO_GERAL } from './animais';
import { diasAtras } from '../utils/datas';
import { formatar, plural } from '../utils/numeros';

export interface CustoItem {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly date: string;
  readonly category: string;
  /** Nome do lote, ou "Fazenda toda". Vazio quando o custo é de um animal só. */
  readonly lot: string;
  readonly animal?: string;
  readonly description: string;
  readonly value: number;
  readonly notes?: string;
}

export interface VendaItem {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly date: string;
  readonly animal: string;
  /** Brincos do lote, quando a venda veio de um fechamento. */
  readonly animais?: readonly string[];
  /** Quanto coube a cada brinco de `animais`, na mesma ordem. */
  readonly valores?: readonly number[];
  readonly buyer: string;
  /** Zero quando a venda foi por cabeça. */
  readonly arrobas: number;
  readonly porCabeca?: boolean;
  readonly price: number;
  readonly total: number;
}

export const custosIniciais: readonly CustoItem[] = [
  { id: 'ex-custo-1', exemplo: true, date: diasAtras(6), category: 'Nutrição', lot: 'Confinamento B3', description: 'Ração 18% proteína', value: 12480 },
  { id: 'ex-custo-2', exemplo: true, date: diasAtras(7), category: 'Sanidade', lot: 'Pasto 04', description: 'Vacinas', value: 2360 },
  { id: 'ex-custo-3', exemplo: true, date: diasAtras(9), category: 'Mão de obra', lot: CUSTO_GERAL, description: 'Diária curral leiteiro', value: 980 },
];

export const vendasIniciais: readonly VendaItem[] = [
  { id: 'ex-venda-1', exemplo: true, date: diasAtras(8), animal: '#3188', buyer: 'Frigorífico Vale Verde', arrobas: 18.5, price: 315, total: 5827.5 },
  { id: 'ex-venda-2', exemplo: true, date: diasAtras(12), animal: '#3176', buyer: 'Frigorífico Vale Verde', arrobas: 17.2, price: 315, total: 5418 },
  { id: 'ex-venda-3', exemplo: true, date: diasAtras(16), animal: '#3140', buyer: 'Atacado Regional', arrobas: 20.1, price: 322, total: 6472.2 },
];

export const textoQuantidade = (venda: VendaItem): string => venda.porCabeca
  ? plural(venda.animais?.length ?? 1, 'cabeça', 'cabeças')
  : `${formatar(venda.arrobas, 1)} @`;

export const textoDestino = (custo: CustoItem): string => custo.animal ? `Animal ${custo.animal}` : custo.lot || CUSTO_GERAL;
