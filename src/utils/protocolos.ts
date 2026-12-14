import type { SaudeProtocol } from '../data/mockData';
import { somarDias } from './datas';
import { dataBr, hojeIso } from './numeros';
import type { Tom } from './rebanho';

// A situação do protocolo sai da data, para nunca dizer "em dia" quando já passou.

const DIAS_DE_AVISO = 7;

export const REPETICOES: readonly { readonly dias: number; readonly label: string }[] = [
  { dias: 0, label: 'Não repete' },
  { dias: 15, label: 'A cada 15 dias' },
  { dias: 30, label: 'A cada 30 dias' },
  { dias: 60, label: 'A cada 60 dias' },
  { dias: 90, label: 'A cada 3 meses' },
  { dias: 180, label: 'A cada 6 meses' },
  { dias: 365, label: 'Uma vez por ano' },
];

export const situacaoProtocolo = (item: SaudeProtocol): { readonly texto: string; readonly tom: Tom; readonly quando: string } => {
  const hoje = hojeIso();
  if (item.date) {
    if (item.date < hoje) return { texto: 'Atrasado', tom: 'error', quando: `Era para ${dataBr(item.date)}` };
    const perto = item.date <= somarDias(hoje, DIAS_DE_AVISO);
    return { texto: perto ? 'Fazer logo' : 'Em dia', tom: perto ? 'warning' : 'success', quando: `Próxima: ${dataBr(item.date)}` };
  }
  return item.doneAt
    ? { texto: 'Feito', tom: 'success', quando: 'Sem próxima data' }
    : { texto: 'Rotina', tom: 'neutral', quando: item.next || 'Sem data' };
};

/** Feito hoje: se repete, já marca a próxima data. */
export const concluirProtocolo = (item: SaudeProtocol): SaudeProtocol => ({
  ...item, doneAt: hojeIso(), date: item.repeat ? somarDias(hojeIso(), item.repeat) : undefined,
});

/** O que vence primeiro fica em cima; sem data, no fim. */
export const protocolosEmOrdem = (itens: readonly SaudeProtocol[]): readonly SaudeProtocol[] =>
  [...itens].sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
