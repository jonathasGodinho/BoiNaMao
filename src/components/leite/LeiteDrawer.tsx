import { useEffect, useState } from 'react';
import { leiteDrawer } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface OrdenhaDiariaPayload {
  readonly date: string;
  readonly liters: number;
  readonly notes: string;
  readonly checks: readonly boolean[];
}

export interface LeiteDrawerProps {
  readonly open: boolean;
  readonly initialDate?: string;
  readonly initialLitros?: number;
  readonly initialNotes?: string;
  readonly onClose: () => void;
  readonly onSave: (payload: OrdenhaDiariaPayload) => void;
}

const formatarLitros = (valor: number): string => valor.toLocaleString('pt-BR');

export const LeiteDrawer = ({ open, initialDate, initialLitros, initialNotes, onClose, onSave }: LeiteDrawerProps) => {
  const [date, setDate] = useState<string>(initialDate ?? leiteDrawer.dateValue);
  const [liters, setLiters] = useState<string>(initialLitros !== undefined ? String(initialLitros) : leiteDrawer.litersValue);
  const [notes, setNotes] = useState<string>(initialNotes ?? '');
  const [checks, setChecks] = useState<readonly boolean[]>([true, true, false]);

  useEffect(() => {
    if (!open) return;
    setDate(initialDate ?? leiteDrawer.dateValue);
    setLiters(initialLitros !== undefined ? String(initialLitros) : leiteDrawer.litersValue);
    setNotes(initialNotes ?? '');
  }, [open, initialDate, initialLitros, initialNotes]);

  const litrosNumero = Number(liters.replace(/\./g, '').replace(',', '.')) || 0;

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name="local_drink" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{leiteDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{leiteDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteDrawer.dateLabel}</span>
          <input
            type="date"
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

        <div className="p-space-md rounded-xl bg-secondary-fixed/40 flex items-baseline justify-between gap-space-sm">
          <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider font-semibold">Total do Dia</span>
          <span className="flex items-baseline gap-1">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{formatarLitros(litrosNumero)}</span>
            <span className="font-label-md text-label-md text-on-surface-variant">{leiteDrawer.litersUnit}</span>
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteDrawer.checksTitle}</span>
          {leiteDrawer.checks.map((check, index) => (
            <label key={check} className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low/60 cursor-pointer">
              <input
                type="checkbox"
                checked={checks[index]}
                onChange={() => setChecks((current) => current.map((value, i) => i === index ? !value : value))}
                className="accent-primary w-4 h-4 rounded mt-0.5"
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant">{check}</span>
            </label>
          ))}
        </div>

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
          onClick={() => onSave({ date, liters: litrosNumero, notes, checks })}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {leiteDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default LeiteDrawer;
