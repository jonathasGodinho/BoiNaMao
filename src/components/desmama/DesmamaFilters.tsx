import { desmamaTabs } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { IconTabs } from '../ui/Tabs';

export interface DesmamaFiltersProps {
  readonly query: string;
  readonly onQuery: (value: string) => void;
  readonly activeTab: string;
  readonly onTab: (id: string) => void;
  readonly visibleCount: number;
  readonly tabs?: typeof desmamaTabs;
}

export const DesmamaFilters = ({ query, onQuery, activeTab, onTab, visibleCount, tabs = desmamaTabs }: DesmamaFiltersProps) => (
  <section className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-md">
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-space-md">
      <IconTabs tabs={tabs} active={activeTab} onChange={onTab} />
      <div className="flex items-center gap-space-sm">
        <div className="relative flex-1 lg:w-80">
          <Icon name="search" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Buscar brinco, matriz, raça ou destino..."
            className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap hidden sm:inline">{visibleCount} crias</span>
      </div>
    </div>
  </section>
);

export default DesmamaFilters;
