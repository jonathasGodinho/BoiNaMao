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
    className={`fixed bottom-6 right-6 z-[60] max-w-sm bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-2xl flex items-start gap-3 transition-all duration-300 ${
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
    <button type="button" onClick={onClose} className="rounded p-0.5 hover:bg-surface-container-lowest/15" aria-label="Fechar aviso">
      <Icon name="close" size={16} />
    </button>
  </div>
);

export default Toast;
