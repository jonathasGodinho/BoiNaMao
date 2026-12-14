import { quickActions } from '../../data/mockData';
import { usePermissoes } from '../../hooks/usePermissoes';
import { Icon } from '../ui/Icon';

export interface QuickActionsProps {
  readonly onAction: (id: string) => void;
}

const COR_ICONE: Readonly<Record<string, string>> = {
  primary: 'bg-surface-container-lowest/15',
  neutral: 'bg-surface-container text-primary',
  error: 'bg-error-container text-on-error-container',
  tertiary: 'bg-surface-container text-primary',
};

export const QuickActions = ({ onAction }: QuickActionsProps) => {
  const pode = usePermissoes();

  return (
  <section className="grid grid-cols-2 gap-space-sm md:grid-cols-4" aria-label="Registrar">
    {quickActions.filter((action) => pode(action.exige)).map((action) => {
      const principal = action.variant === 'primary';
      return (
        <button
          key={action.id}
          type="button"
          onClick={() => onAction(action.id)}
          className={`flex min-w-0 items-center gap-space-sm rounded-xl p-3 text-left shadow-sm transition-colors ${
            principal ? 'bg-primary text-on-primary hover:bg-primary/90' : 'bg-surface-container-lowest text-primary hover:bg-surface-container'
          }`}
        >
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${COR_ICONE[action.variant]}`}>
            <Icon name={action.icon} size={22} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-label-md text-label-md">{action.title}</span>
            <span className={`hidden font-body-sm text-body-sm sm:block ${principal ? '' : 'text-on-surface-variant'}`}>{action.subtitle}</span>
          </span>
          <kbd title={`Atalho no teclado: ${action.shortcut}`} className={`hidden rounded px-2 py-0.5 text-label-sm font-bold lg:block ${principal ? 'bg-surface-container-lowest/15' : 'bg-surface-container text-on-surface-variant'}`}>
            {action.shortcut}
          </kbd>
        </button>
      );
    })}
  </section>
  );
};

export default QuickActions;
