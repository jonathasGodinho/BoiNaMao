import { useEffect, useState } from 'react';
import { cadastroVacaDrawer } from '../../data/mockData';
import { hojeIso } from '../../utils/numeros';
import { useCatalogs } from '../../hooks/useCatalogs';
import { CatalogSelect } from '../ui/CatalogSelect';
import { Icon } from '../ui/Icon';

export interface CadastroVacaPayload {
  readonly tag: string;
  readonly breed: string;
  readonly pasture: string;
  readonly birth: string;
  readonly status: string;
  readonly days: string;
  readonly notes: string;
}

export interface CadastroVacaDrawerProps {
  readonly open: boolean;
  /** Devolve o motivo quando o brinco não pode ser usado. */
  readonly conferir: (brinco: string) => string;
  readonly onClose: () => void;
  readonly onSave: (payload: CadastroVacaPayload) => void;
}

export const CadastroVacaDrawer = ({ open, conferir, onClose, onSave }: CadastroVacaDrawerProps) => {
  const { catalogs, addBreed, addPasture } = useCatalogs();
  const [tag, setTag] = useState<string>('');
  const [breed, setBreed] = useState<string>(catalogs.breeds[0]);
  const [birth, setBirth] = useState<string>('');
  const [pasture, setPasture] = useState<string>(catalogs.pastures[0]);
  const [status, setStatus] = useState<string>(cadastroVacaDrawer.statuses[0]);
  const [days, setDays] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setTag('');
    setBirth('');
    setDays('');
    setNotes('');
  }, [open]);

  const erro = conferir(tag);
  const emLactacao = status === cadastroVacaDrawer.statuses[0];

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-[60] flex flex-col transform transition-[transform,visibility] duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'invisible translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name="pets" size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{cadastroVacaDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{cadastroVacaDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{cadastroVacaDrawer.tagLabel}</span>
          <input
            type="text"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            placeholder="Ex.: #1520"
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
          {erro && <span role="alert" className="font-body-sm text-body-sm text-error">{erro}</span>}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
          <CatalogSelect
            label={cadastroVacaDrawer.breedLabel}
            value={breed}
            options={catalogs.breeds}
            addLabel="Nova raça"
            newTitle="Cadastrar nova raça"
            newPlaceholder="Ex.: Simmental, Simental, Holandês Vermelho..."
            onChange={setBreed}
            onAdd={addBreed}
          />
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{cadastroVacaDrawer.birthLabel}</span>
            <input
              type="date"
              max={hojeIso()}
              value={birth}
              onChange={(event) => setBirth(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </div>

        <CatalogSelect
          label={cadastroVacaDrawer.pastureLabel}
          value={pasture}
          options={catalogs.pastures}
          addLabel="Novo pasto"
          newTitle="Cadastrar novo lote / pasto"
          newPlaceholder="Ex.: Pasto 18 - Recria, Pasto 21 - Leite..."
          onChange={setPasture}
          onAdd={addPasture}
        />

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{cadastroVacaDrawer.statusLabel}</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            {cadastroVacaDrawer.statuses.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>

        {emLactacao && (
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{cadastroVacaDrawer.daysLabel}</span>
            <input
              type="text"
              inputMode="numeric"
              value={days}
              onChange={(event) => setDays(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{cadastroVacaDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={cadastroVacaDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {cadastroVacaDrawer.cancel}
        </button>
        <button
          type="button"
          disabled={!tag.trim() || !birth || Boolean(erro)}
          onClick={() => onSave({ tag: tag.trim(), breed, pasture, birth, status, days, notes })}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {cadastroVacaDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default CadastroVacaDrawer;
