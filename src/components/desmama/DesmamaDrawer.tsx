import { useEffect, useState } from 'react';
import { desmamaSchedule } from '../../data/mockData';
import { hojeIso } from '../../utils/numeros';
import { Icon } from '../ui/Icon';

export interface DesmamaAgendamentoPayload {
  readonly tag: string;
  readonly date: string;
  readonly time: string;
  readonly curral: string;
  readonly destination: string;
  readonly notes: string;
}

export interface DesmamaDrawerProps {
  readonly open: boolean;
  readonly recordTag?: string;
  readonly onClose: () => void;
  readonly onSave: (payload: DesmamaAgendamentoPayload) => void;
}

export const DesmamaDrawer = ({ open, recordTag, onClose, onSave }: DesmamaDrawerProps) => {
  const [date, setDate] = useState<string>(hojeIso);
  const [time, setTime] = useState<string>(desmamaSchedule.timeValue);
  const [curral, setCurral] = useState<string>(desmamaSchedule.curralOptions[0]);
  const [destination, setDestination] = useState<string>(desmamaSchedule.destinationOptions[0]);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setDate(hojeIso());
    setNotes('');
  }, [open, recordTag]);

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
            <Icon name="event" size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{desmamaSchedule.title}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{recordTag ? `Cria ${recordTag}` : desmamaSchedule.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <form
        id="desmama-form"
        className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md"
        onSubmit={(event) => {
          event.preventDefault();
          onSave({ tag: recordTag || 'Todas as crias', date, time, curral, destination, notes });
        }}
      >
        <div className="grid grid-cols-2 gap-space-sm">
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{desmamaSchedule.dateLabel}</span>
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{desmamaSchedule.timeLabel}</span>
            <input type="time" required value={time} onChange={(event) => setTime(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{desmamaSchedule.curralLabel}</span>
          <select value={curral} onChange={(event) => setCurral(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            {desmamaSchedule.curralOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{desmamaSchedule.destinationLabel}</span>
          <select value={destination} onChange={(event) => setDestination(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            {desmamaSchedule.destinationOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{desmamaSchedule.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={desmamaSchedule.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </form>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {desmamaSchedule.cancel}
        </button>
        <button
          type="submit"
          form="desmama-form"
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {desmamaSchedule.save}
        </button>
      </div>
    </aside>
  );
};

export default DesmamaDrawer;
