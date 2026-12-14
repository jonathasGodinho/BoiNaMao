/** Disparado sempre que algo é gravado neste aparelho; `detail` traz a chave alterada. */
export const EVENTO_DADOS = 'boinamao:dados-atualizados';

export const CHAVES = {
  crias: 'boinamao-crias',
  agendamentos: 'boinamao-desmama-agendamentos',
  checklist: 'boinamao-desmama-checklist',
  pesagens: 'boinamao-engorda-pesagens',
  abatesAgendados: 'boinamao-engorda-agendados',
  leite: 'boinamao-leite-rebanho',
  ordenhas: 'boinamao-leite-ordenhas',
  saude: 'boinamao-saude-registros',
  protocolos: 'boinamao-saude-protocolos',
  custos: 'boinamao-custos',
  vendas: 'boinamao-vendas',
  animais: 'boinamao-animais',
  lotes: 'boinamao-lotes',
} as const;

export const ler = <T,>(chave: string, padrao: T): T => {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
};

export const gravar = (chave: string, valor: unknown): boolean => {
  try {
    const json = JSON.stringify(valor);
    if (window.localStorage.getItem(chave) === json) return true;
    window.localStorage.setItem(chave, json);
  } catch {
    return false;
  }
  window.dispatchEvent(new CustomEvent<string>(EVENTO_DADOS, { detail: chave }));
  return true;
};

/** Grava várias listas ou nenhuma: se faltar espaço no meio, devolve tudo como estava. */
export const gravarJuntos = (itens: readonly (readonly [chave: string, valor: unknown])[]): boolean => {
  const antes = itens.map(([chave]) => [chave, window.localStorage.getItem(chave)] as const);
  try {
    itens.forEach(([chave, valor]) => window.localStorage.setItem(chave, JSON.stringify(valor)));
  } catch {
    antes.forEach(([chave]) => window.localStorage.removeItem(chave));
    antes.forEach(([chave, valor]) => { if (valor !== null) window.localStorage.setItem(chave, valor); });
    return false;
  }
  itens.forEach(([chave]) => window.dispatchEvent(new CustomEvent<string>(EVENTO_DADOS, { detail: chave })));
  return true;
};
