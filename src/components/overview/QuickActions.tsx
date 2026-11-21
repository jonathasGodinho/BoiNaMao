import { quickActions } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface QuickActionsProps {
  readonly onAction: (id: string, message: string) => void;
}

const VARIANTS: Readonly<Record<string, string>> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-container shadow-sm',
  neutral: 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low shadow-sm',
  error: 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low shadow-sm',
  tertiary: 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low shadow-sm',
};

const ICON_VARIANTS: Readonly<Record<string, string>> = {
  primary: 'bg-surface-container-lowest/15 text-primary-fixed',
  neutral: 'bg-secondary-fixed/50 text-secondary',
  error: 'bg-error-container/60 text-error',
  tertiary: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

export const QuickActions = ({ onAction }: QuickActionsProps) => (
  <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-space-md" aria-label="Ações rápidas de campo">
    {quickActions.map((action) => (
      <button
        key={action.id}
        type="button"
        onClick={() => onAction(action.id, action.message)}
        className={`group relative flex items-center justify-between p-space-md rounded-xl transition-all text-left ${VARIANTS[action.variant]}`}
      >
        <span className="flex items-center gap-space-md">
          <span className={`w-12 h-12 rounded-lg flex items-center justify-center ${ICON_VARIANTS[action.variant]}`}>
            <Icon name={action.icon} size={26} />
          </span>
          <span className="flex flex-col">
            <span className={`font-label-md text-label-md ${action.variant === 'primary' ? 'text-on-primary' : 'text-primary'}`}>
              {action.title}
            </span>
            <span className={`font-body-sm text-body-sm ${action.variant === 'primary' ? 'text-primary-fixed-dim' : 'text-on-surface-variant'}`}>
              {action.subtitle}
            </span>
          </span>
        </span>
        <kbd className={`hidden sm:inline-block px-2 py-0.5 rounded font-code-tabular text-label-sm font-bold ${
          action.variant === 'primary' ? 'bg-primary-container text-primary-fixed shadow-inner' : 'bg-surface-container text-on-surface-variant'
        }`}>
          {action.shortcut}
        </kbd>
      </button>
    ))}
  </section>
);

export default QuickActions;
