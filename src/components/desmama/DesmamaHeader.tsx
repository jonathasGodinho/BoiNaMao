import { desmamaHeader } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface DesmamaHeaderProps {
  readonly onAction: (kind: string) => void;
}

const BUTTON_TONES: Readonly<Record<string, string>> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-container',
  neutral: 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container',
};

export const DesmamaHeader = ({ onAction }: DesmamaHeaderProps) => (
  <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-space-md">
    <div>
      <div className="flex items-center gap-space-sm flex-wrap">
        <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">{desmamaHeader.eyebrow}</span>
        <span className="font-code-tabular font-bold text-label-sm px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">{desmamaHeader.reference}</span>
      </div>
      <h1 className="font-display text-display text-primary mt-space-sm">{desmamaHeader.title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs max-w-3xl">{desmamaHeader.description}</p>
    </div>
    <div className="flex flex-wrap items-center gap-space-sm shrink-0">
      {desmamaHeader.actions.map((action) => (
        <button
          key={action.kind}
          type="button"
          onClick={() => onAction(action.kind)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg font-label-md text-label-md transition-colors ${BUTTON_TONES[action.variant]}`}
        >
          <Icon name={action.icon} size={18} />
          {action.label}
        </button>
      ))}
    </div>
  </section>
);

export default DesmamaHeader;
