import { hojeIso, plural } from './numeros';

const partes = (iso: string): readonly [number, number, number] => {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return [ano, mes, dia];
};

const paraIso = (data: Date): string => data.toISOString().slice(0, 10);

export const ehIso = (texto: string | null | undefined): texto is string => /^\d{4}-\d{2}-\d{2}$/.test(texto ?? '');

export const somarDias = (iso: string, dias: number): string => {
  const [ano, mes, dia] = partes(iso);
  return paraIso(new Date(Date.UTC(ano, mes - 1, dia + dias)));
};

/** Mesmo dia do mês; quando ele não existe (31/02), usa o último dia do mês. */
export const somarMeses = (iso: string, meses: number): string => {
  const [ano, mes, dia] = partes(iso);
  const ultimoDia = new Date(Date.UTC(ano, mes + meses, 0)).getUTCDate();
  return paraIso(new Date(Date.UTC(ano, mes - 1 + meses, Math.min(dia, ultimoDia))));
};

export const diasAtras = (dias: number): string => somarDias(hojeIso(), -dias);

export const diasEntre = (inicio: string | null | undefined, fim: string | null | undefined): number | null => {
  if (!inicio || !fim) return null;
  const dias = Math.round((Date.parse(`${fim}T00:00:00Z`) - Date.parse(`${inicio}T00:00:00Z`)) / 86400000);
  return Number.isFinite(dias) ? dias : null;
};

/** "12 dias", "9 meses e 12 dias", "2 anos e 1 mês". */
export const textoIdade = (nascimento: string, ate: string): string => {
  let meses = 0;
  while (meses < 600 && somarMeses(nascimento, meses + 1) <= ate) meses += 1;
  const dias = Math.max(0, diasEntre(somarMeses(nascimento, meses), ate) ?? 0);
  if (meses >= 24) {
    const resto = meses % 12;
    return `${plural(Math.floor(meses / 12), 'ano', 'anos')}${resto ? ` e ${plural(resto, 'mês', 'meses')}` : ''}`;
  }
  if (!meses) return plural(dias, 'dia', 'dias');
  return `${plural(meses, 'mês', 'meses')}${dias ? ` e ${plural(dias, 'dia', 'dias')}` : ''}`;
};

/** Safra de julho a junho, no formato "2025/2026". */
export const safraDe = (iso: string): string => {
  const [ano, mes] = partes(iso);
  const inicio = mes >= 7 ? ano : ano - 1;
  return `${inicio}/${inicio + 1}`;
};
