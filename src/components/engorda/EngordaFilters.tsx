import { engordaFilters } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface EngordaFiltersProps {
  readonly query: string;
  readonly onQuery: (value: string) => void;
  readonly phase: number;
  readonly onPhase: (index: number) => void;
  readonly onFilters: () => void;
  readonly round: string;
  readonly onRound: (value: string) => void;
  readonly lot: string;
  readonly onLot: (value: string) => void;
}

export const EngordaFilters = ({ query, onQuery, phase, onPhase, onFilters, round, onRound, lot, onLot }: EngordaFiltersProps) => (
  <section className="flex flex-col gap-space-sm bg-surface-container-lowest p-space-md rounded-xl shadow-sm">
    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md">
      <div className="flex flex-col sm:flex-row gap-space-sm flex-wrap">
        <div className="flex flex-col gap-1 relative min-w-[240px]">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{engordaFilters.roundLabel}</span>
          <span className="relative flex items-center">
            <Icon name={engordaFilters.roundIcon} size={20} className="absolute left-3 text-secondary pointer-events-none" />
            <select
              aria-label={engordaFilters.roundLabel}
              value={round}
              onChange={(event) => onRound(event.target.value)}
              className="appearance-none w-full bg-surface-container-low pl-10 pr-8 py-2.5 rounded-lg text-on-surface font-label-md text-label-md cursor-pointer outline-none focus:ring-2 focus:ring-primary"
            >
              {engordaFilters.roundOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
            <Icon name="expand_more" size={18} className="absolute right-2.5 text-on-surface-variant pointer-events-none" />
          </span>
        </div>
        <div className="flex flex-col gap-1 relative min-w-[280px]">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{engordaFilters.lotLabel}</span>
          <span className="relative flex items-center">
            <Icon name={engordaFilters.lotIcon} size={20} className="absolute left-3 text-secondary pointer-events-none" />
            <select
              aria-label={engordaFilters.lotLabel}
              value={lot}
              onChange={(event) => onLot(event.target.value)}
              className="appearance-none w-full bg-surface-container-low pl-10 pr-8 py-2.5 rounded-lg text-on-surface font-label-md text-label-md cursor-pointer outline-none focus:ring-2 focus:ring-primary"
            >
              {engordaFilters.lotOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
            <Icon name="expand_more" size={18} className="absolute right-2.5 text-on-surface-variant pointer-events-none" />
          </span>
        </div>
      </div>

      <div className="flex items-end gap-space-sm flex-1 xl:max-w-md">
        <div className="relative flex-1">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-1">{engordaFilters.searchLabel}</span>
          <Icon name="search" size={20} className="absolute left-3 top-[calc(50%+8px)] -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder={engordaFilters.searchPlaceholder}
            className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </div>
        <button type="button" onClick={onFilters} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-container-high">
          <Icon name="tune" size={18} />
          <span className="hidden sm:inline">{engordaFilters.filterButton}</span>
        </button>
      </div>
    </div>

    <div className="flex items-center gap-2 pt-space-xs overflow-x-auto pb-1">
      {engordaFilters.phases.map((item, index) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onPhase(index)}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-full font-label-md text-label-md whitespace-nowrap transition-colors ${
            phase === index ? 'bg-primary text-on-primary shadow-sm' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
          }`}
        >
          {item.label}
          <span className={`px-1.5 py-0.5 rounded-full text-label-sm font-bold ${phase === index ? 'bg-surface-container-lowest/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
            {item.count}
          </span>
        </button>
      ))}
    </div>
  </section>
);

export default EngordaFilters;
