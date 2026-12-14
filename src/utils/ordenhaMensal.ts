import type { OrdenhaDiaria } from '../data/mockData';
import { hojeIso } from './numeros';

const NOMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export interface MesOrdenha {
  /** AAAA-MM */
  readonly mes: string;
  /** "Dezembro de 2026" */
  readonly nome: string;
  /** "dez/26" */
  readonly curto: string;
  readonly total: number;
  /** Média dos dias lançados. */
  readonly media: number;
  readonly diasLancados: number;
  readonly diasDoMes: number;
  /** Fecha sozinho quando o mês acaba ou quando todos os dias (28 a 31) estão lançados. */
  readonly fechado: boolean;
  /** Dias que já passaram e não têm ordenha. */
  readonly faltam: readonly number[];
  readonly dias: readonly OrdenhaDiaria[];
}

export const mesDe = (iso: string): string => iso.slice(0, 7);

/** "2026-12" vira "Dezembro de 2026". */
export const nomeDoMes = (mes: string): string => `${NOMES[Number(mes.slice(5)) - 1]} de ${mes.slice(0, 4)}`;

const montarMes = (mes: string, dias: readonly OrdenhaDiaria[]): MesOrdenha => {
  const hoje = hojeIso();
  const [ano, numero] = mes.split('-').map(Number);
  const diasDoMes = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  const total = dias.reduce((soma, dia) => soma + dia.liters, 0);
  const lancados = new Set(dias.map((dia) => Number(dia.date.slice(8))));
  const ultimoDia = mes < mesDe(hoje) ? diasDoMes : mes === mesDe(hoje) ? Number(hoje.slice(8)) : 0;
  const nome = NOMES[numero - 1];
  return {
    mes,
    nome: nomeDoMes(mes),
    curto: `${nome.slice(0, 3).toLowerCase()}/${String(ano).slice(2)}`,
    total,
    media: dias.length ? total / dias.length : 0,
    diasLancados: lancados.size,
    diasDoMes,
    fechado: mes < mesDe(hoje) || lancados.size === diasDoMes,
    faltam: Array.from({ length: ultimoDia }, (_, indice) => indice + 1).filter((dia) => !lancados.has(dia)),
    dias,
  };
};

/** Meses com ordenha, do mais antigo para o mais novo. O mês atual aparece mesmo sem lançamento. */
export const ordenhasPorMes = (ordenhas: readonly OrdenhaDiaria[]): readonly MesOrdenha[] => {
  if (ordenhas.length === 0) return [];
  const meses = new Map<string, OrdenhaDiaria[]>([[mesDe(hojeIso()), []]]);
  [...ordenhas].sort((a, b) => a.date.localeCompare(b.date)).forEach((dia) => {
    const mes = mesDe(dia.date);
    meses.set(mes, [...(meses.get(mes) ?? []), dia]);
  });
  return [...meses.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([mes, dias]) => montarMes(mes, dias));
};
