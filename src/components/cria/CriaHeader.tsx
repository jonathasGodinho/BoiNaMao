import { criaHeader } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface CriaHeaderProps {
  readonly onAction: (kind: string) => void;
}

export const CriaHeader = ({ onAction }: CriaHeaderProps) => (
  <section className="flex flex-col gap-space-md mb-space-lg pt-space-md">
    <div className="flex flex-col md:flex-row md:items-start justify-between gap-space-md">
      <div className="max-w-3xl flex flex-col gap-1">
        <span className="inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-fixed-variant font-label-sm text-label-sm">
          <Icon name="verified" size={16} />
          {criaHeader.eyebrow}
        </span>
        <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{criaHeader.title}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">{criaHeader.description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-space-sm self-start md:self-auto">
        {criaHeader.actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => onAction(action.kind)}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg font-label-md text-label-md transition-colors ${
              action.variant === 'primary'
                ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
                : 'bg-surface-container-lowest text-primary hover:bg-surface-container shadow-sm'
            }`}
          >
            <Icon name={action.icon} size={18} />
            {action.label}
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default CriaHeader;
