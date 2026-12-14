import { Icon } from './Icon';

export interface IconTabsProps {
  readonly tabs: readonly { readonly id: string; readonly label: string; readonly badge?: string; readonly icon: string }[];
  readonly active: string;
  readonly onChange: (id: string) => void;
}

export const IconTabs = ({ tabs, active, onChange }: IconTabsProps) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        aria-pressed={active === tab.id}
        onClick={() => onChange(tab.id)}
        className={`flex min-h-11 items-center gap-2 px-3.5 py-2 rounded-lg font-label-md text-label-md whitespace-nowrap transition-colors ${
          active === tab.id
            ? 'bg-primary text-on-primary shadow-sm'
            : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <Icon name={tab.icon} size={18} />
        <span>{tab.label}</span>
        {tab.badge !== undefined && <span className={`px-1.5 py-0.5 rounded-full text-label-sm font-bold ${active === tab.id ? 'bg-surface-container-lowest/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
          {tab.badge}
        </span>}
      </button>
    ))}
  </div>
);
