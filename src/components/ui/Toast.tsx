import { Icon } from './Icon';

export interface ToastProps {
  readonly visible: boolean;
  readonly title: string;
  readonly message: string;
  readonly icon?: string;
  readonly onClose: () => void;
}

export const Toast = ({ visible, title, message, icon = 'verified', onClose }: ToastProps) => (
  <div
    className={`fixed bottom-4 left-4 right-4 z-[60] pb-safe bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-2xl flex items-start gap-3 transition-all duration-300 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm ${
      visible ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0 pointer-events-none'
    }`}
    role="status"
    aria-live="polite"
  >
    <Icon name={icon} size={22} className="mt-0.5" />
    <div className="flex-1">
      <p className="font-label-md text-label-md font-bold">{title}</p>
      <p className="font-body-sm text-body-sm text-primary-fixed-dim mt-0.5">{message}</p>
    </div>
    <button type="button" onClick={onClose} className="flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-surface-container-lowest/15" aria-label="Fechar aviso">
      <Icon name="close" size={16} />
    </button>
  </div>
);

export default Toast;
