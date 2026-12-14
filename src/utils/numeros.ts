/** Lê o primeiro número de um texto em formato brasileiro ou simples: "1.050,5 kg", "34.5 kg", "+1,589 kg/d". */
export const numeroBr = (texto: string | undefined | null): number | null => {
  const encontrado = (texto ?? '').match(/-?\d[\d.]*(?:,\d+)?/);
  if (!encontrado) return null;
  const bruto = encontrado[0];
  const milhar = bruto.includes(',') || /^-?\d{1,3}(?:\.\d{3})+$/.test(bruto);
  const valor = Number((milhar ? bruto.replace(/\./g, '') : bruto).replace(',', '.'));
  return Number.isFinite(valor) ? valor : null;
};

export const media = (valores: readonly (number | null)[]): number | null => {
  const validos = valores.filter((valor): valor is number => valor !== null);
  return validos.length ? validos.reduce((soma, valor) => soma + valor, 0) / validos.length : null;
};

export const formatar = (valor: number | null, casas = 0): string => valor === null
  ? '—'
  : valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

/** Litros com uma casa só quando precisa, igual em todas as telas. */
export const litros = (valor: number): string => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const plural = (total: number, um: string, varios: string): string => `${total} ${total === 1 ? um : varios}`;

/** Data de hoje (horário do aparelho) em AAAA-MM-DD. */
export const hojeIso = (): string => {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
};

export const dataBr = (iso: string): string => iso.split('-').reverse().join('/');
