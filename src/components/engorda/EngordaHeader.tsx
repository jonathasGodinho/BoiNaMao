import { engordaHeader } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface EngordaHeaderProps {
  readonly onAction: (kind: string) => void;
}

export const EngordaHeader = ({ onAction }: EngordaHeaderProps) => (
  <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md pt-space-xs">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-space-sm flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wide">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          {engordaHeader.eyebrow}
        </span>
        <span className="hidden sm:inline-block text-outline font-code-tabular text-label-sm">{engordaHeader.reference}</span>
      </div>
      <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">{engordaHeader.title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">{engordaHeader.description}</p>
    </div>
    <div className="flex items-center flex-wrap gap-space-sm self-start lg:self-center">
      {engordaHeader.actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => onAction(action.kind)}
          title={action.kind === 'export' ? 'Exportar Boletim de Desempenho' : undefined}
          className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg font-label-md text-label-md transition-colors ${
            action.kind === 'drawer'
              ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
              : 'bg-surface-container-lowest text-primary hover:bg-surface-container shadow-sm'
          }`}
        >
          <Icon name={action.icon} size={20} className={action.kind === 'cost' ? 'text-secondary' : ''} />
          <span className={action.kind === 'export' ? 'hidden xl:inline' : ''}>{action.label}</span>
        </button>
      ))}
    </div>
  </header>
);

export default EngordaHeader;
