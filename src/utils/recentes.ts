/** Animais cadastrados há pouco: aparecem no topo das listas, destacados, para a pessoa achar na hora. */
const CHAVE = 'boinamao-recem-cadastrados';
export const EVENTO_RECENTE = 'boinamao:recente';
const VALIDADE = 30 * 60 * 1000;

type Recentes = Readonly<Record<string, number>>;

const normal = (brinco: string): string => brinco.trim().replace(/^#/, '').toLowerCase();

/** Brinco (sem #, minúsculo) e quando foi cadastrado. Some sozinho depois de 30 minutos ou ao fechar a aba. */
export const lerRecentes = (): Recentes => {
  try {
    const salvos = JSON.parse(window.sessionStorage.getItem(CHAVE) ?? '{}') as Record<string, unknown>;
    const agora = Date.now();
    return Object.fromEntries(Object.entries(salvos).filter((par): par is [string, number] => typeof par[1] === 'number' && agora - par[1] < VALIDADE));
  } catch {
    return {};
  }
};

export const marcarRecente = (brinco: string): void => {
  if (!normal(brinco)) return;
  try {
    window.sessionStorage.setItem(CHAVE, JSON.stringify({ ...lerRecentes(), [normal(brinco)]: Date.now() }));
  } catch {
    // Sem espaço: só perde o destaque, o cadastro já foi salvo.
  }
  window.dispatchEvent(new CustomEvent(EVENTO_RECENTE));
};

export const ehRecente = (recentes: Recentes, brinco: string): boolean => normal(brinco) in recentes;
