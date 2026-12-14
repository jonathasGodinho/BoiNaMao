import { useEffect, useState } from 'react';
import { leiteDrawer, type OrdenhaDiaria } from '../../data/mockData';
import { confirmarMesmoAssim } from '../../utils/limites';
import { hojeIso, numeroBr } from '../../utils/numeros';
import { Icon } from '../ui/Icon';

export interface OrdenhaDiariaPayload {
  readonly date: string;
  readonly liters: number;
  readonly notes: string;
}

export interface LeiteDrawerProps {
  readonly open: boolean;
  /** Dia que está sendo corrigido. */
  readonly registro?: OrdenhaDiaria;
  /** Dia já escolhido, para lançar um que ficou faltando. */
  readonly data?: string;
  readonly ordenhas: readonly OrdenhaDiaria[];
  /** Diz o que está estranho no total digitado. */
  readonly avisar: (data: string, litros: number) => string;
  readonly onClose: () => void;
  readonly onSave: (payload: OrdenhaDiariaPayload) => void;
}

const formatarLitros = (valor: number): string => valor.toLocaleString('pt-BR');

export const LeiteDrawer = ({ open, registro, data, ordenhas, avisar, onClose, onSave }: LeiteDrawerProps) => {
  const [date, setDate] = useState<string>(hojeIso);
  const [liters, setLiters] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setDate(registro?.date ?? data ?? hojeIso());
    setLiters(registro ? formatarLitros(registro.liters) : '');
    setNotes(registro?.notes ?? '');
  }, [open, registro, data]);

  const litrosNumero = numeroBr(liters) ?? 0;
  const aviso = avisar(date, litrosNumero);
  const jaLancada = ordenhas.find((item) => item.date === date);

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-50 flex flex-col transform transition-[transform,visibility] duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'invisible translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name="local_drink" size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{leiteDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{leiteDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteDrawer.dateLabel}</span>
          <input
            type="date"
            max={hojeIso()}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteDrawer.litersLabel}</span>
          <div className="flex items-center gap-space-sm">
            <input
              type="text"
              inputMode="decimal"
              value={liters}
              onChange={(event) => setLiters(event.target.value)}
              className="flex-1 px-3 py-3 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-headline-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="font-label-md text-label-md text-on-surface-variant font-bold">{leiteDrawer.litersUnit}</span>
          </div>
        </label>

        {aviso && <p role="alert" className="font-body-md text-body-md text-error">{aviso} Confira se faltou a vírgula.</p>}

        {jaLancada && (
          <p role="status" className="rounded-lg bg-tertiary-fixed p-space-sm font-body-md text-body-md text-on-tertiary-fixed">
            Este dia já tem {formatarLitros(jaLancada.liters)} L. Ao salvar, o novo total fica no lugar.
          </p>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={leiteDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {leiteDrawer.cancel}
        </button>
        <button
          type="button"
          disabled={litrosNumero <= 0 || !date}
          onClick={() => { if (confirmarMesmoAssim(aviso)) onSave({ date, liters: litrosNumero, notes }); }}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {leiteDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default LeiteDrawer;
