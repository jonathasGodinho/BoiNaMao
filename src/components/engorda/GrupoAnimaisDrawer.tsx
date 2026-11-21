import { useMemo, useState } from 'react';
import { fechamentoLote, grupoDrawer, type GrupoAbateAnimal } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface GrupoAnimaisDrawerProps {
  readonly open: boolean;
  readonly animals: readonly GrupoAbateAnimal[];
  readonly agendados: readonly string[];
  readonly closed: boolean;
  readonly onClose: () => void;
  readonly onToggleAgendamento: (animal: GrupoAbateAnimal) => void;
  readonly onWeigh: (animal: GrupoAbateAnimal) => void;
  readonly onExport: (animals: readonly GrupoAbateAnimal[]) => void;
  readonly onSimulate: () => void;
}

const decimal = (valor: number): string => valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const GrupoAnimaisDrawer = ({
  open,
  animals,
  agendados,
  closed,
  onClose,
  onToggleAgendamento,
  onWeigh,
  onExport,
  onSimulate,
}: GrupoAnimaisDrawerProps) => {
  const [busca, setBusca] = useState('');
  const [somenteProntos, setSomenteProntos] = useState(false);

  const resumo = useMemo(() => ({
    pesoMedio: animals.reduce((total, animal) => total + animal.weightKg, 0) / Math.max(animals.length, 1),
    gmdMedio: animals.reduce((total, animal) => total + animal.gmd, 0) / Math.max(animals.length, 1),
    prontos: animals.filter((animal) => animal.daysToSlaughter === 0).length,
  }), [animals]);

  const visiveis = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return animals.filter((animal) => {
      const matchBusca = !termo
        || animal.tag.toLowerCase().includes(termo)
        || animal.breed.toLowerCase().includes(termo);
      const matchPronto = !somenteProntos || animal.daysToSlaughter === 0;
      return matchBusca && matchPronto;
    });
  }, [animals, busca, somenteProntos]);

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-2xl bg-surface-container-lowest shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
      aria-hidden={!open}
      aria-label={grupoDrawer.title}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-start justify-between gap-space-sm">
        <div className="flex items-start gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center shrink-0">
            <Icon name="groups" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-fixed-dim font-semibold">{grupoDrawer.eyebrow}</span>
            <span className="font-headline-sm text-headline-sm font-bold">{grupoDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{grupoDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 px-space-md py-space-sm bg-secondary-fixed/40 border-b border-surface-variant">
        <div>
          <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider">{grupoDrawer.averageLabel}</span>
          <span className="block font-code-tabular font-bold text-primary">{decimal(resumo.pesoMedio)} kg</span>
        </div>
        <div>
          <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider">{grupoDrawer.gmdLabel}</span>
          <span className="block font-code-tabular font-bold text-primary">+{decimal(resumo.gmdMedio)} kg/d</span>
        </div>
        <div>
          <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider">{grupoDrawer.readyLabel}</span>
          <span className="block font-code-tabular font-bold text-primary">{resumo.prontos} / {animals.length}</span>
        </div>
      </div>

      <div className="p-space-md flex flex-col sm:flex-row gap-space-sm border-b border-surface-variant">
        <label className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
            <Icon name="search" size={18} />
          </span>
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder={grupoDrawer.searchPlaceholder}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary"
          />
        </label>
        <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container-low cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={somenteProntos}
            onChange={(event) => setSomenteProntos(event.target.checked)}
            className="accent-primary w-4 h-4"
          />
          <span className="font-label-md text-label-md text-on-surface-variant">{grupoDrawer.readyOnly}</span>
        </label>
      </div>

      <div className="flex-1 overflow-y-auto p-space-md flex flex-col gap-2">
        {visiveis.length === 0 && (
          <div className="py-10 text-center font-body-md text-body-md text-on-surface-variant">{grupoDrawer.empty}</div>
        )}
        {visiveis.map((animal) => {
          const agendado = agendados.includes(animal.tag);
          return (
            <article key={animal.id} className="p-space-sm rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center gap-space-sm">
              <span className="w-11 h-11 rounded-lg bg-surface-container-lowest text-primary font-code-tabular font-bold flex items-center justify-center shrink-0">
                {animal.tag}
              </span>
              <div className="flex-1 min-w-0">
                <span className="block font-body-sm text-body-sm text-on-surface-variant truncate">{animal.breed}</span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 font-code-tabular font-bold text-primary">
                  <span>{decimal(animal.weightKg)} kg</span>
                  <span className="text-secondary">{decimal(animal.arroba)} @</span>
                  <span className="text-on-surface-variant">GMD +{decimal(animal.gmd)}</span>
                  <span className="text-on-surface-variant">ECC {animal.score.split(' ')[0]}</span>
                </span>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                <span className={`px-2 py-1 rounded-full font-label-sm text-label-sm font-semibold whitespace-nowrap ${
                  closed
                    ? 'bg-primary text-on-primary'
                    : agendado
                      ? 'bg-secondary-container text-on-secondary-container'
                      : animal.daysToSlaughter === 0
                        ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                        : 'bg-surface-container-high text-on-surface-variant'
                }`}>
                  {closed
                    ? fechamentoLote.confirmed
                    : agendado
                      ? grupoDrawer.scheduled
                      : animal.daysToSlaughter === 0
                        ? grupoDrawer.ready
                        : `${animal.daysToSlaughter} d p/ abate`}
                </span>
                {!closed && (
                  <button
                    type="button"
                    title={agendado ? grupoDrawer.unschedule : grupoDrawer.schedule}
                    onClick={() => onToggleAgendamento(animal)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-container ${
                      agendado ? 'bg-secondary text-on-secondary' : 'text-on-surface-variant'
                    }`}
                  >
                    <Icon name={agendado ? 'event_available' : 'event'} size={18} />
                  </button>
                )}
                <button
                  type="button"
                  title={grupoDrawer.weigh}
                  onClick={() => onWeigh(animal)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:bg-surface-container"
                >
                  <Icon name="scale" size={18} />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row gap-space-sm">
        <button
          type="button"
          onClick={() => onExport(visiveis)}
          className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container flex items-center justify-center gap-1.5"
        >
          <Icon name="file_download" size={18} />
          {grupoDrawer.export}
        </button>
        <button
          type="button"
          onClick={onSimulate}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="calculate" size={18} />
          {grupoDrawer.simulate}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="sm:hidden py-2.5 rounded-lg text-on-surface-variant font-label-md text-label-md"
        >
          {grupoDrawer.cancel}
        </button>
      </div>
    </aside>
  );
};

export default GrupoAnimaisDrawer;
