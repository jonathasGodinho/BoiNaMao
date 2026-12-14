import type { GrupoAbateAnimal, WeighingRecord } from '../data/mockData';
import { diasEntre } from './datas';
import { numeroBr } from './numeros';

export const KG_POR_ARROBA = 30;
export const ARROBA_ABATE = 20;
export const ARROBA_ACABAMENTO = 18.5;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Registros antigos só trazem a data no texto ("16,4 @ • 14/Abr"), todos da safra de 2026. */
const dataDoTexto = (texto: string): string | null => {
  const partes = texto.match(/(\d{1,2})\/([A-Za-z]{3})/);
  const mes = partes ? MESES.indexOf(partes[2].toLowerCase()) : -1;
  return partes && mes >= 0 ? `2026-${String(mes + 1).padStart(2, '0')}-${partes[1].padStart(2, '0')}` : null;
};

export const dataAtual = (registro: WeighingRecord): string | null => registro.currentDate ?? dataDoTexto(registro.currentArroba);
export const dataAnterior = (registro: WeighingRecord): string | null => registro.previousDate ?? dataDoTexto(registro.previousArroba);

export const normalizarBrinco = (brinco: string): string => brinco.trim().replace(/^#/, '').toLowerCase();

/** Sem pesagem anterior válida não existe ganho diário. */
export const ganhoDiario = (item: WeighingRecord): number | null => (numeroBr(item.previousWeight) ?? 0) > 0 ? numeroBr(item.dailyGain) : null;

export interface CalculoPesagem {
  /** Peso e data usados como pesagem anterior; nulos na primeira pesagem. */
  readonly pesoBase: number | null;
  readonly dataBase: string | null;
  readonly dias: number | null;
  readonly ganho: number | null;
  readonly gmd: number | null;
  /** Segunda pesagem no mesmo dia: corrige a última em vez de criar outra. */
  readonly correcao: boolean;
  readonly dataInvalida: boolean;
}

export const calcularPesagem = (ultimo: WeighingRecord | undefined, peso: number, data: string): CalculoPesagem => {
  const ultimaData = ultimo ? dataAtual(ultimo) : null;
  const correcao = Boolean(ultimaData) && ultimaData === data;
  const pesoLido = ultimo ? numeroBr(correcao ? ultimo.previousWeight : ultimo.currentWeight) : null;
  const pesoBase = pesoLido && pesoLido > 0 ? pesoLido : null;
  const dataBase = ultimo && pesoBase !== null ? (correcao ? dataAnterior(ultimo) : ultimaData) : null;
  const dias = diasEntre(dataBase, data);
  const ganho = pesoBase === null ? null : peso - pesoBase;
  return {
    pesoBase,
    dataBase,
    dias,
    ganho,
    gmd: ganho !== null && dias !== null && dias > 0 ? ganho / dias : null,
    correcao,
    dataInvalida: ultimaData !== null && data < ultimaData,
  };
};

/** Animais com 18,5 @ ou mais, com previsão de dias até 20 @ pelo ganho real de cada um. */
export const animaisEmAcabamento = (pesagens: readonly WeighingRecord[]): readonly GrupoAbateAnimal[] => pesagens
  .map((item) => ({ item, peso: numeroBr(item.currentWeight) ?? 0, gmd: numeroBr(item.dailyGain) ?? 0 }))
  .filter(({ peso }) => peso / KG_POR_ARROBA >= ARROBA_ACABAMENTO)
  .map(({ item, peso, gmd }) => {
    const falta = ARROBA_ABATE * KG_POR_ARROBA - peso;
    return {
      id: item.id,
      tag: item.tag,
      breed: item.breed,
      weightKg: peso,
      arroba: peso / KG_POR_ARROBA,
      gmd,
      score: item.bodyScore ?? '—',
      daysToSlaughter: falta <= 0 ? 0 : gmd > 0 ? Math.ceil(falta / gmd) : -1,
    };
  });
