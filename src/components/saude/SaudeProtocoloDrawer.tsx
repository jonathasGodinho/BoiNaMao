import { useState } from 'react';
import { saudeProtocoloDrawer, type SaudeProtocol } from '../../data/mockData';
import { REPETICOES } from '../../utils/protocolos';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

export type SaudeProtocoloPayload = Omit<SaudeProtocol, 'id' | 'exemplo' | 'doneAt'>;

export interface SaudeProtocoloDrawerProps {
  /** Protocolo para corrigir, "novo" para criar, null com a gaveta fechada. */
  readonly alvo: SaudeProtocol | 'novo' | null;
  readonly onClose: () => void;
  readonly onSave: (payload: SaudeProtocoloPayload) => void;
}

const Conteudo = ({ original, onClose, onSave }: { readonly original: SaudeProtocol | null; readonly onClose: () => void; readonly onSave: SaudeProtocoloDrawerProps['onSave'] }) => {
  const [title, setTitle] = useState(original?.title ?? '');
  const [icon, setIcon] = useState<string>(original?.icon ?? saudeProtocoloDrawer.types[0].icon);
  const [detail, setDetail] = useState(original?.detail ?? '');
  const [date, setDate] = useState(original?.date ?? '');
  const [repeat, setRepeat] = useState(original?.repeat ?? 0);
  const [next, setNext] = useState(original?.next ?? '');
  const [notes, setNotes] = useState(original?.notes ?? '');
  const falta = !title.trim() ? 'Falta o nome.'
    : !detail.trim() ? 'Falta dizer para quais animais.'
      : !date && !next.trim() && !original?.doneAt ? 'Escolha a data ou escreva quando fazer.' : '';

  return (
    <>
      <GavetaTopo titulo={original ? 'Corrigir protocolo' : 'Novo protocolo'} descricao="Vacina ou cuidado que a fazenda precisa lembrar." onClose={onClose} />
      <form
        id="protocolo-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (falta) return;
          onSave({
            title: title.trim(), icon, detail: detail.trim(), notes: notes.trim() || undefined,
            date: date || undefined, repeat: date && repeat ? repeat : undefined, next: date ? undefined : next.trim() || undefined,
          });
        }}
        className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md"
      >
        <label className={ROTULO}>
          Nome
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Vacina de brucelose" className={CAMPO} />
        </label>
        <label className={ROTULO}>
          Tipo
          <select value={icon} onChange={(event) => setIcon(event.target.value)} className={CAMPO}>
            {saudeProtocoloDrawer.types.map((tipo) => <option key={tipo.icon} value={tipo.icon}>{tipo.label}</option>)}
          </select>
        </label>
        <label className={ROTULO}>
          Para quais animais
          <input value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="Ex.: todas as vacas do Pasto 12" className={CAMPO} />
        </label>
        <label className={ROTULO}>
          Próxima data
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className={CAMPO} />
        </label>
        {date ? (
          <label className={ROTULO}>
            Repetir
            <select value={repeat} onChange={(event) => setRepeat(Number(event.target.value))} className={CAMPO}>
              {REPETICOES.map((item) => <option key={item.dias} value={item.dias}>{item.label}</option>)}
            </select>
            <span className="font-body-sm text-body-sm">Ao tocar em "Feito", o sistema já marca a próxima data.</span>
          </label>
        ) : (
          <label className={ROTULO}>
            Sem data certa? Escreva quando fazer
            <input value={next} onChange={(event) => setNext(event.target.value)} placeholder="Ex.: em todo nascimento" className={CAMPO} />
          </label>
        )}
        <label className={ROTULO}>
          Observações
          <textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Se quiser" className={`${CAMPO} resize-none`} />
        </label>
      </form>
      <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-md">
        {falta && <p className="font-body-sm text-body-sm text-on-surface-variant">{falta}</p>}
        <div className="flex gap-space-sm">
          <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Cancelar</button>
          <button type="submit" form="protocolo-form" disabled={Boolean(falta)} className={BOTAO_PRINCIPAL}>
            <Icon name="done_all" size={18} />
            {original ? 'Salvar correção' : 'Salvar protocolo'}
          </button>
        </div>
      </div>
    </>
  );
};

export const SaudeProtocoloDrawer = ({ alvo, onClose, onSave }: SaudeProtocoloDrawerProps) => (
  <Gaveta open={alvo !== null} titulo="Protocolo">
    {alvo && <Conteudo key={alvo === 'novo' ? 'novo' : alvo.id} original={alvo === 'novo' ? null : alvo} onClose={onClose} onSave={onSave} />}
  </Gaveta>
);

export default SaudeProtocoloDrawer;
