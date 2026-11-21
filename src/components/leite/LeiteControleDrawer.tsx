import { useEffect, useState } from 'react';
import { leiteControleDrawer, type LeiteRecord } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface ControleLeiteiroPayload {
  readonly tag: string;
  readonly date: string;
  readonly milk: string;
  readonly fat: string;
  readonly protein: string;
  readonly ccs: string;
  readonly notes: string;
}

export interface LeiteControleDrawerProps {
  readonly open: boolean;
  readonly cows: readonly LeiteRecord[];
  readonly initialTag?: string;
  readonly onClose: () => void;
  readonly onSave: (payload: ControleLeiteiroPayload) => void;
}

export const LeiteControleDrawer = ({ open, cows, initialTag, onClose, onSave }: LeiteControleDrawerProps) => {
  const [tag, setTag] = useState(initialTag ?? cows[0]?.tag ?? '');
  const [date, setDate] = useState<string>(leiteControleDrawer.dateValue);
  const [milk, setMilk] = useState<string>(leiteControleDrawer.milkValue);
  const [fat, setFat] = useState<string>(leiteControleDrawer.fatValue);
  const [protein, setProtein] = useState<string>(leiteControleDrawer.proteinValue);
  const [ccs, setCcs] = useState<string>(leiteControleDrawer.ccsValue);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setTag(initialTag ?? cows[0]?.tag ?? '');
    setDate(leiteControleDrawer.dateValue);
    setMilk(leiteControleDrawer.milkValue);
    setFat(leiteControleDrawer.fatValue);
    setProtein(leiteControleDrawer.proteinValue);
    setCcs(leiteControleDrawer.ccsValue);
    setNotes('');
  }, [open, initialTag, cows]);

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
            <Icon name="science" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{leiteControleDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{leiteControleDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="px-space-md py-2.5 bg-secondary-fixed/50 flex items-center gap-2 font-body-sm text-body-sm text-on-secondary-fixed-variant">
        <Icon name="event" size={16} />
        A prova de produção será registrada no prontuário da vaca e no calendário da safra.
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.cowLabel}</span>
          <select
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {cows.map((cow) => (
              <option key={cow.id} value={cow.tag}>{cow.tag} — {cow.breed}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.dateLabel}</span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.milkLabel}</span>
          <input
            type="text"
            inputMode="decimal"
            value={milk}
            onChange={(event) => setMilk(event.target.value)}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-space-sm">
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.fatLabel}</span>
            <input
              type="text"
              inputMode="decimal"
              value={fat}
              onChange={(event) => setFat(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular text-body-md outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.proteinLabel}</span>
            <input
              type="text"
              inputMode="decimal"
              value={protein}
              onChange={(event) => setProtein(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular text-body-md outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.ccsLabel}</span>
          <input
            type="text"
            inputMode="numeric"
            value={ccs}
            onChange={(event) => setCcs(event.target.value)}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular text-body-md outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{leiteControleDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={leiteControleDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {leiteControleDrawer.cancel}
        </button>
        <button
          type="button"
          disabled={!tag || !date || !milk.trim()}
          onClick={() => onSave({ tag, date, milk, fat, protein, ccs, notes })}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {leiteControleDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default LeiteControleDrawer;
