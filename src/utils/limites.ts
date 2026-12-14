import type { OrdenhaDiaria } from '../data/mockData';
import { diasEntre } from './datas';
import { dataBr, formatar, litros, media, plural } from './numeros';
import { KG_POR_ARROBA } from './pesagem';

// Conferência do que é digitado. "erro" não deixa salvar; "aviso" mostra o que está estranho e pede confirmação.

export const PESO_MAXIMO = 1500;
const PESO_MINIMO = 10;
export const ARROBAS_MAXIMAS = PESO_MAXIMO / KG_POR_ARROBA;

const quilos = (peso: number): string => `${formatar(peso, 1)} kg`;

export const erroDePeso = (peso: number): string => {
  if (peso > PESO_MAXIMO) return `${quilos(peso)} é peso demais para um animal. Confira se faltou a vírgula.`;
  return peso > 0 && peso < PESO_MINIMO ? `${quilos(peso)} é peso de menos para um animal. Confira o número.` : '';
};

export const erroDePesoAoNascer = (peso: number): string => peso > 90 || (peso > 0 && peso < 8)
  ? `${quilos(peso)} não é peso de bezerro ao nascer. Confira se faltou a vírgula.` : '';

export const avisoDePesoAoNascer = (peso: number): string => !erroDePesoAoNascer(peso) && peso > 0 && (peso > 60 || peso < 18)
  ? `${quilos(peso)} é fora do comum para um bezerro ao nascer.` : '';

/** Mais de 3 kg por dia, para cima ou para baixo, quase sempre é erro de digitação. Até 40 kg pode ser bucho cheio ou vazio. */
export const avisoDeGanho = (base: number | null, dias: number | null, peso: number): string => {
  if (base === null || base <= 0 || dias === null || peso <= 0 || erroDePeso(peso)) return '';
  const diferenca = peso - base;
  if (Math.abs(diferenca) <= Math.max(40, 3 * dias)) return '';
  return `O peso ${diferenca > 0 ? 'subiu' : 'caiu'} ${quilos(Math.abs(diferenca))} em ${plural(dias, 'dia', 'dias')}: de ${quilos(base)} para ${quilos(peso)}.`;
};

/** Compara com os dias próximos; sem histórico, com o número de vacas em lactação. */
export const avisoDeOrdenha = (ordenhas: readonly OrdenhaDiaria[], emLactacao: number, data: string, total: number): string => {
  if (!data || total <= 0) return '';
  const proximas = ordenhas.filter((item) => item.date !== data && Math.abs(diasEntre(item.date, data) ?? Infinity) <= 30);
  const normal = proximas.length >= 3 ? media(proximas.map((item) => item.liters)) : null;
  if (normal !== null && normal > 0) {
    return total > normal * 2 || total < normal / 2
      ? `${litros(total)} litros em ${dataBr(data)} é muito diferente dos outros dias, que ficam perto de ${litros(Math.round(normal))} litros.` : '';
  }
  return emLactacao > 0 && total / emLactacao > 60
    ? `${litros(total)} litros dá ${litros(total / emLactacao)} litros por vaca em lactação.` : '';
};

export const confirmarMesmoAssim = (aviso: string): boolean => !aviso || window.confirm(`${aviso}\n\nConfira o número. Está certo e quer salvar assim mesmo?`);
