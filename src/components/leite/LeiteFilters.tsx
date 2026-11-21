import { leiteTabs } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { IconTabs } from '../ui/Tabs';

export interface LeiteFiltersProps {
  readonly query: string;
  readonly onQuery: (value: string) => void;
  readonly activeTab: string;
  readonly onTab: (id: string) => void;
  readonly visibleCount: number;
  readonly tabs?: readonly { readonly id: string; readonly label: string; readonly badge: string; readonly icon: string }[];
}

export const LeiteFilters = ({ query, onQuery, activeTab, onTab, visibleCount, tabs = leiteTabs }: LeiteFiltersProps) => (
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
            placeholder="Buscar brinco, raça, lote ou status..."
            className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap hidden sm:inline">{visibleCount} vacas</span>
      </div>
    </div>
  </section>
);

export default LeiteFilters;
