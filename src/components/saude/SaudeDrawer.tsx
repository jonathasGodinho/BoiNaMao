import { useEffect, useState } from 'react';
import { saudeDrawer } from '../../data/mockData';
import { useAppSettings } from '../../hooks/useAppSettings';
import { hojeIso } from '../../utils/numeros';
import { Icon } from '../ui/Icon';

export type TipoRegistroSaude = 'baixa' | 'atendimento';

export interface SaudePayload {
  readonly tipo: TipoRegistroSaude;
  readonly tag: string;
  readonly date: string;
  readonly cause: string;
  readonly severity: string;
  readonly vet: string;
  readonly destination: string;
  readonly checks: readonly boolean[];
  readonly notes: string;
}

export interface SaudeDrawerProps {
  readonly open: boolean;
  readonly tipo: TipoRegistroSaude;
  readonly recordTag?: string;
  readonly conferir: (brinco: string) => { readonly ajuda: string; readonly erro: string };
  readonly onClose: () => void;
  readonly onSave: (payload: SaudePayload) => void;
}

export const SaudeDrawer = ({ open, tipo, recordTag, conferir, onClose, onSave }: SaudeDrawerProps) => {
  const { settings } = useAppSettings();
  const baixa = tipo === 'baixa';
  const destinos = baixa ? saudeDrawer.destinationOptions : saudeDrawer.treatmentPlaces;
  const responsavel = settings.veterinarianName.trim() || saudeDrawer.vetOptions[0];
  const opcoesVeterinario = [responsavel, ...saudeDrawer.vetOptions.filter((option) => option !== responsavel)];
  const [tag, setTag] = useState<string>(recordTag ?? '');
  const [date, setDate] = useState<string>(hojeIso);
  const [cause, setCause] = useState('');
  const [outra, setOutra] = useState('');
  const [severity, setSeverity] = useState<string>(saudeDrawer.severityOptions[0]);
  const [vet, setVet] = useState<string>(responsavel);
  const [destination, setDestination] = useState<string>(destinos[0]);
  const [checks, setChecks] = useState<readonly boolean[]>(saudeDrawer.checks.map(() => false));
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setTag(recordTag ?? '');
    setDate(hojeIso());
    setCause('');
    setOutra('');
    setVet(responsavel);
    setDestination(destinos[0]);
    setSeverity(saudeDrawer.severityOptions[1]);
    setChecks(saudeDrawer.checks.map(() => false));
    setNotes('');
  }, [open, recordTag, responsavel, destinos]);

  const { ajuda, erro } = conferir(tag);
  const escreve = cause === saudeDrawer.otherCause;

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
            <Icon name={baixa ? 'report' : 'medical_services'} size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{baixa ? saudeDrawer.title : 'Registrar atendimento'}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{recordTag ? `Animal ${recordTag}` : saudeDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      {baixa && (
        <div className="px-space-md py-2.5 bg-error-container flex items-center gap-2 font-body-sm text-body-sm text-on-error-container">
          <Icon name="warning" size={16} />
          O animal sai das listas da Cria, da Desmama, do Leite e da Engorda.
        </div>
      )}

      <form
        id="saude-form"
        className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md"
        onSubmit={(event) => {
          event.preventDefault();
          if (erro || !cause || (escreve && !outra.trim())) return;
          onSave({ tipo, tag, date, cause: escreve ? outra.trim() : cause, severity, vet, destination, checks, notes });
        }}
      >
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.idLabel}</span>
          <input
            type="text"
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            required
            placeholder={saudeDrawer.idPlaceholder}
            className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
          {erro ? <span role="alert" className="font-body-sm text-body-sm text-error">{erro}</span> : <span className="font-body-sm text-body-sm text-on-surface-variant">{ajuda}</span>}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.dateLabel}</span>
          <input type="date" required max={hojeIso()} value={date} onChange={(event) => setDate(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{baixa ? saudeDrawer.causeLabel : 'Diagnóstico *'}</span>
          <select required value={cause} onChange={(event) => setCause(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            <option value="" disabled>Escolha</option>
            {saudeDrawer.causeOptions.map((option) => <option key={option}>{option}</option>)}
            <option>{saudeDrawer.otherCause}</option>
          </select>
        </label>

        {escreve && (
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{baixa ? 'Qual foi a causa? *' : 'Qual é o problema? *'}</span>
            <input
              type="text"
              required
              value={outra}
              onChange={(event) => setOutra(event.target.value)}
              placeholder="Escreva aqui"
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
            />
          </label>
        )}

        <div className={`grid gap-space-sm ${baixa ? '' : 'grid-cols-2'}`}>
          {!baixa && <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.severityLabel}</span>
            <select value={severity} onChange={(event) => setSeverity(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
              {saudeDrawer.severityOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>}
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.vetLabel}</span>
            <select value={vet} onChange={(event) => setVet(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary cursor-pointer">
              {opcoesVeterinario.map((option) => <option key={option}>{option}</option>)}
            </select>
            <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1">
              <Icon name="link" size={14} />
              Definido em Configurações
            </span>
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{baixa ? saudeDrawer.destinationLabel : 'Onde o animal está'}</span>
          <select value={destination} onChange={(event) => setDestination(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            {destinos.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        {baixa && <div className="flex flex-col gap-2">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.checklistTitle}</span>
          {saudeDrawer.checks.map((check, index) => (
            <label key={check} className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low/60 cursor-pointer">
              <input
                type="checkbox"
                checked={checks[index]}
                onChange={() => setChecks((current) => current.map((value, i) => i === index ? !value : value))}
                className="accent-primary w-5 h-5 shrink-0 rounded mt-0.5"
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant">{check}</span>
            </label>
          ))}
        </div>}

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{saudeDrawer.notesLabel}</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={saudeDrawer.notesPlaceholder}
            className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary resize-none placeholder:text-on-surface-variant"
          />
        </label>
      </form>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {saudeDrawer.cancel}
        </button>
        <button
          type="submit"
          form="saude-form"
          disabled={Boolean(erro)}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {baixa ? saudeDrawer.save : 'Salvar atendimento'}
        </button>
      </div>
    </aside>
  );
};

export default SaudeDrawer;
