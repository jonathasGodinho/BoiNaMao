import type { ReactNode } from 'react';

export interface BadgeProps {
  readonly children: ReactNode;
  readonly tone?: 'success' | 'warning' | 'error' | 'neutral' | 'outline';
  readonly icon?: string;
  readonly className?: string;
  readonly uppercase?: boolean;
}

const TONE_CLASSES: Readonly<Record<string, string>> = {
  success: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container text-on-surface-variant',
  outline: 'bg-secondary-container text-on-secondary-fixed-variant',
};

export const Badge = ({
  children,
  tone = 'neutral',
  icon,
  className = '',
  uppercase = false,
}: BadgeProps) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold ${TONE_CLASSES[tone]} ${uppercase ? 'uppercase tracking-wide' : ''} ${className}`}
  >
    {icon && <span className="material-symbols-outlined text-[14px] leading-none">{icon}</span>}
    {children}
  </span>
);

export default Badge;
