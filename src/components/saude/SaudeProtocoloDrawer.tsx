import { useEffect, useState } from 'react';
import { saudeProtocoloDrawer, type SaudeProtocol } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface SaudeProtocoloPayload extends SaudeProtocol {
  readonly notes: string;
}

export interface SaudeProtocoloDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onSave: (payload: SaudeProtocoloPayload) => void;
}

export const SaudeProtocoloDrawer = ({ open, onClose, onSave }: SaudeProtocoloDrawerProps) => {
  const [title, setTitle] = useState('');
  const [typeIndex, setTypeIndex] = useState(0);
  const [detail, setDetail] = useState('');
  const [next, setNext] = useState('');
  const [tone, setTone] = useState<SaudeProtocol['tone']>('neutral');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setTypeIndex(0);
    setDetail('');
    setNext('');
    setTone('neutral');
    setNotes('');
  }, [open]);

  const selectedType = saudeProtocoloDrawer.types[typeIndex] ?? saudeProtocoloDrawer.types[0];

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
            <Icon name="vaccines" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{saudeProtocoloDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{saudeProtocoloDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="px-space-md py-2.5 bg-secondary-fixed/50 flex items-center gap-2 font-body-sm text-body-sm text-on-secondary-fixed-variant">
        <Icon name="event" size={16} />
        O protocolo será adicionado aos Protocolos Ativos e ao calendário sanitário da safra.
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.nameLabel}</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={saudeProtocoloDrawer.namePlaceholder}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.typeLabel}</span>
          <select
            value={String(typeIndex)}
            onChange={(event) => setTypeIndex(Number(event.target.value))}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {saudeProtocoloDrawer.types.map((type, index) => (
              <option key={type.label} value={index}>{type.label}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.detailLabel}</span>
          <input
            type="text"
            value={detail}
            onChange={(event) => setDetail(event.target.value)}
            placeholder={saudeProtocoloDrawer.detailPlaceholder}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.nextLabel}</span>
          <input
            type="text"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            placeholder={saudeProtocoloDrawer.nextPlaceholder}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.toneLabel}</span>
          <select
            value={tone}
            onChange={(event) => setTone(event.target.value as SaudeProtocol['tone'])}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {saudeProtocoloDrawer.tones.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeProtocoloDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={saudeProtocoloDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {saudeProtocoloDrawer.cancel}
        </button>
        <button
          type="button"
          onClick={() => onSave({ title: title.trim(), icon: selectedType.icon, detail: detail.trim(), next: next.trim(), tone, notes })}
          disabled={!title.trim() || !detail.trim() || !next.trim()}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {saudeProtocoloDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default SaudeProtocoloDrawer;
