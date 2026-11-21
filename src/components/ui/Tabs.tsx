import { Icon } from './Icon';

export interface TabsProps {
  readonly tabs: readonly { readonly label: string; readonly badge?: string }[];
  readonly active: number;
  readonly onChange: (index: number) => void;
  readonly className?: string;
}

export const Tabs = ({ tabs, active, onChange, className = '' }: TabsProps) => (
  <div className={`flex items-center p-1 bg-surface-container-low rounded-lg overflow-x-auto max-w-full ${className}`}>
    {tabs.map((tab, index) => (
      <button
        key={tab.label}
        type="button"
        onClick={() => onChange(index)}
        className={`px-3.5 py-1.5 rounded-lg font-label-md text-label-md whitespace-nowrap transition-colors ${
          active === index
            ? 'bg-surface-container-lowest text-primary font-semibold shadow-sm'
            : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          {tab.label}
          {tab.badge && (
            <span className="px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-label-sm font-bold">
              {tab.badge}
            </span>
          )}
        </span>
      </button>
    ))}
  </div>
);

export interface IconTabsProps {
  readonly tabs: readonly { readonly id: string; readonly label: string; readonly badge: string; readonly icon: string }[];
  readonly active: string;
  readonly onChange: (id: string) => void;
}

export const IconTabs = ({ tabs, active, onChange }: IconTabsProps) => (
  <div className="flex items-center gap-1 overflow-x-auto pb-1">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChange(tab.id)}
        className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-label-md text-label-md whitespace-nowrap transition-colors ${
          active === tab.id
            ? 'bg-primary text-on-primary shadow-sm'
            : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <Icon name={tab.icon} size={18} />
        <span>{tab.label}</span>
        <span className={`px-1.5 py-0.5 rounded-full text-label-sm font-bold ${active === tab.id ? 'bg-surface-container-lowest/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}>
          {tab.badge}
        </span>
      </button>
    ))}
  </div>
);
