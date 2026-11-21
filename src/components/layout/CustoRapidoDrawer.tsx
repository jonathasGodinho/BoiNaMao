import { useState } from 'react';
import { custoRapidoDrawer } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface CustoRapidoPayload {
  readonly category: string;
  readonly lot: string;
  readonly description: string;
  readonly value: string;
  readonly date: string;
  readonly recurring: boolean;
  readonly notes: string;
}

export interface CustoRapidoDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onSave: (payload: CustoRapidoPayload) => void;
}

export const CustoRapidoDrawer = ({ open, onClose, onSave }: CustoRapidoDrawerProps) => {
  const [category, setCategory] = useState<string>(custoRapidoDrawer.categories[0]);
  const [lot, setLot] = useState<string>(custoRapidoDrawer.lots[0]);
  const [description, setDescription] = useState<string>('');
  const [value, setValue] = useState<string>(custoRapidoDrawer.valueValue);
  const [date, setDate] = useState<string>(custoRapidoDrawer.dateValue);
  const [recurring, setRecurring] = useState(false);
  const [notes, setNotes] = useState<string>('');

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
            <Icon name="receipt_long" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{custoRapidoDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{custoRapidoDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.categoryLabel}</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {custoRapidoDrawer.categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.lotLabel}</span>
          <select
            value={lot}
            onChange={(event) => setLot(event.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {custoRapidoDrawer.lots.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.descriptionLabel}</span>
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={custoRapidoDrawer.descriptionPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </label>

        <div className="grid grid-cols-2 gap-space-sm">
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.valueLabel}</span>
            <input
              type="text"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.dateLabel}</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </div>

        <label className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low/60 cursor-pointer">
          <input type="checkbox" checked={recurring} onChange={() => setRecurring((current) => !current)} className="accent-primary w-4 h-4 rounded mt-0.5" />
          <span className="font-body-sm text-body-sm text-on-surface-variant">{custoRapidoDrawer.recurringLabel}</span>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={custoRapidoDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {custoRapidoDrawer.cancel}
        </button>
        <button
          type="button"
          onClick={() => onSave({ category, lot, description, value, date, recurring, notes })}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {custoRapidoDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default CustoRapidoDrawer;
