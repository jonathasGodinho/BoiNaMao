import { useEffect, useState } from 'react';
import { CUSTO_GERAL } from '../../data/animais';
import { custoRapidoDrawer } from '../../data/mockData';
import type { CustoItem } from '../../data/financeiro';
import { formatar, hojeIso, numeroBr } from '../../utils/numeros';
import { chaveLote, ehGeral } from '../../utils/resultados';
import { Icon } from '../ui/Icon';

export interface CustoRapidoPayload {
  readonly category: string;
  readonly lot: string;
  /** Brinco, quando o custo é de um animal só. */
  readonly animal: string;
  readonly description: string;
  readonly value: string;
  readonly date: string;
  readonly notes: string;
}

export interface CustoRapidoDrawerProps {
  readonly open: boolean;
  /** Custo já lançado, para corrigir. */
  readonly original?: CustoItem;
  readonly lotes: readonly string[];
  /** Diz de quem é o brinco digitado. */
  readonly ajudaBrinco: (brinco: string) => string;
  readonly onClose: () => void;
  readonly onSave: (payload: CustoRapidoPayload) => void;
}

const UM_ANIMAL = '__animal__';
const LOTE_NOVO = '__lote__';

export const CustoRapidoDrawer = ({ open, original, lotes, ajudaBrinco, onClose, onSave }: CustoRapidoDrawerProps) => {
  const [category, setCategory] = useState<string>(custoRapidoDrawer.categories[0]);
  const [destino, setDestino] = useState<string>(CUSTO_GERAL);
  const [nome, setNome] = useState('');
  const [description, setDescription] = useState<string>('');
  const [value, setValue] = useState<string>('');
  const [date, setDate] = useState<string>(hojeIso);
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const lote = original && !original.animal && !ehGeral(original.lot) ? original.lot : '';
    const conhecido = lotes.find((item) => chaveLote(item) === chaveLote(lote));
    setCategory(original?.category ?? custoRapidoDrawer.categories[0]);
    setDestino(original?.animal ? UM_ANIMAL : lote ? conhecido ?? LOTE_NOVO : CUSTO_GERAL);
    setNome(original?.animal ?? (conhecido ? '' : lote));
    setDescription(original?.description ?? '');
    setValue(original ? formatar(original.value, 2) : '');
    setDate(original?.date ?? hojeIso());
    setNotes(original?.notes ?? '');
    // Os lotes só servem para abrir o formulário: mudar a lista não pode apagar o que já foi digitado.
  }, [open, original]);

  const categorias = [...new Set<string>([...custoRapidoDrawer.categories, category])];

  const escreve = destino === UM_ANIMAL || destino === LOTE_NOVO;
  const lot = destino === UM_ANIMAL ? '' : destino === LOTE_NOVO ? nome.trim() : destino;
  const animal = destino === UM_ANIMAL ? nome.trim() : '';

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
            <Icon name="receipt_long" size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{original ? 'Corrigir custo' : custoRapidoDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{custoRapidoDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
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
            {categorias.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.lotLabel}</span>
          <select
            value={destino}
            onChange={(event) => { setDestino(event.target.value); setNome(''); }}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
          >
            <option value={CUSTO_GERAL}>{CUSTO_GERAL}</option>
            {lotes.length > 0 && <optgroup label="Lotes">{lotes.map((item) => <option key={item} value={item}>{item}</option>)}</optgroup>}
            <option value={UM_ANIMAL}>Um animal só</option>
            <option value={LOTE_NOVO}>Outro lote (digitar o nome)</option>
          </select>
        </label>

        {escreve && (
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{destino === UM_ANIMAL ? 'Brinco do animal *' : 'Nome do lote *'}</span>
            <input
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              placeholder={destino === UM_ANIMAL ? 'Digite o brinco' : 'Digite o nome do lote'}
              className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
            />
            <span className="font-body-sm text-body-sm text-on-surface-variant">{destino === UM_ANIMAL ? ajudaBrinco(nome) : 'Depois, na tela Lucro, escolha quais animais são do lote.'}</span>
          </label>
        )}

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
              inputMode="decimal"
              placeholder="Digite o valor"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{custoRapidoDrawer.dateLabel}</span>
            <input
              type="date"
              max={hojeIso()}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </div>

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
          disabled={(numeroBr(value) ?? 0) <= 0 || !date || (escreve && !nome.trim())}
          onClick={() => onSave({ category, lot, animal, description, value, date, notes })}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {original ? 'Salvar correção' : custoRapidoDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default CustoRapidoDrawer;
