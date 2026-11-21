import { criaFilters } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface CriaFiltersProps {
  readonly query: string;
  readonly onQuery: (value: string) => void;
  readonly pasture: string;
  readonly onPasture: (value: string) => void;
  readonly status: string;
  readonly onStatus: (value: string) => void;
  readonly sex: string;
  readonly onSex: (value: string) => void;
  readonly visibleCount: number;
  readonly harvest: string;
  readonly onHarvest: (value: string) => void;
  readonly statusChips?: readonly string[];
  readonly sexChips?: readonly string[];
}

const chipClass = (active: boolean) =>
  `px-3 py-1.5 rounded-full font-label-sm text-label-sm whitespace-nowrap transition-colors ${
    active
      ? 'bg-primary text-on-primary font-semibold shadow-sm'
      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
  }`;

const chipKey = (label: string): string =>
  label.startsWith('Todos') ? 'todos'
    : label.startsWith('Ativos') ? 'ativo'
    : label.startsWith('Baixas') ? 'baixa'
    : label.startsWith('Desmamados') ? 'desmamado'
    : label.startsWith('Machos') ? 'macho'
    : label.startsWith('Fêmeas') ? 'femea'
    : 'todos';

export const CriaFilters = ({
  query, onQuery, pasture, onPasture, status, onStatus, sex, onSex, visibleCount, harvest, onHarvest,
  statusChips = criaFilters.statusChips, sexChips = criaFilters.sexChips,
}: CriaFiltersProps) => (
  <section className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm mb-space-md flex flex-col gap-space-md">
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
      <div className="relative flex-1 lg:max-w-md">
        <Icon name="search" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={criaFilters.searchPlaceholder}
          className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
        />
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-space-sm">
        <div className="relative">
          <select
            aria-label="Safra / Ciclo"
            value={harvest}
            onChange={(event) => onHarvest(event.target.value)}
            className="appearance-none bg-surface-container-low text-on-surface font-label-md text-label-md py-2.5 pl-3.5 pr-9 rounded-lg outline-none cursor-pointer"
          >
            {criaFilters.harvestOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
          <Icon name="expand_more" size={18} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        </div>
        <div className="relative">
          <select
            aria-label="Pasto"
            value={pasture}
            onChange={(event) => onPasture(event.target.value)}
            className="appearance-none bg-surface-container-low text-on-surface font-label-md text-label-md py-2.5 pl-3.5 pr-9 rounded-lg outline-none cursor-pointer"
          >
            {criaFilters.pastureOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <Icon name="expand_more" size={18} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{visibleCount} registros</span>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{criaFilters.statusLabel}</span>
        {statusChips.map((chip) => (
          <button key={chip} type="button" onClick={() => onStatus(chipKey(chip))} className={chipClass(status === chipKey(chip))}>
            {chip}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{criaFilters.sexLabel}</span>
        {sexChips.map((chip) => (
          <button key={chip} type="button" onClick={() => onSex(chipKey(chip))} className={chipClass(sex === chipKey(chip))}>
            {chip}
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default CriaFilters;
