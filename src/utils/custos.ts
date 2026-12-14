import type { CustoRapidoPayload } from '../components/layout/CustoRapidoDrawer';
import type { CustoItem } from '../data/financeiro';
import type { DadosFazenda } from './dadosFazenda';
import { numeroBr } from './numeros';
import { comBrinco, localizarAnimal } from './rebanho';
import { chaveLote } from './resultados';

/** Do formulário para a lista, igual ao lançar e ao corrigir. */
export const montarCusto = (dados: DadosFazenda, lotes: readonly string[], payload: CustoRapidoPayload): Omit<CustoItem, 'id' | 'exemplo'> => {
  const animal = payload.animal ? localizarAnimal(dados, payload.animal)?.brinco ?? comBrinco(payload.animal) : '';
  return {
    date: payload.date,
    category: payload.category,
    // Lote digitado de novo com outra letra maiúscula é o mesmo lote.
    lot: lotes.find((item) => chaveLote(item) === chaveLote(payload.lot)) ?? payload.lot,
    ...(animal ? { animal } : {}),
    description: payload.description.trim() || payload.category,
    value: numeroBr(payload.value) ?? 0,
    ...(payload.notes.trim() ? { notes: payload.notes.trim() } : {}),
  };
};
