import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { IconTabs, type IconTabsProps } from './Tabs';

export interface FilterBarProps extends IconTabsProps {
  readonly query: string;
  readonly onQuery: (value: string) => void;
  readonly placeholder: string;
  /** Filtros extras, ao lado da busca. */
  readonly children?: ReactNode;
}

export const FilterBar = ({ query, onQuery, placeholder, children, ...tabs }: FilterBarProps) => (
  <section className="card-surface p-space-md flex flex-col gap-space-md">
    <IconTabs {...tabs} />
    <div className="flex flex-col gap-space-sm sm:flex-row sm:flex-wrap">
      <label className="relative min-w-0 flex-1 sm:min-w-64">
        <span className="sr-only">Buscar</span>
        <Icon name="search" size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg bg-surface-container-low py-2.5 pl-10 pr-3 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary"
        />
      </label>
      {children}
    </div>
  </section>
);

export interface FilterSelectProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}

export const FilterSelect = ({ label, value, onChange, options }: FilterSelectProps) => (
  <select
    aria-label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="min-w-0 cursor-pointer rounded-lg bg-surface-container-low px-3 py-2.5 font-label-md text-label-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
  >
    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
  </select>
);

export default FilterBar;
