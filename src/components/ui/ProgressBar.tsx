export interface ProgressBarProps {
  readonly value: number;
  readonly tone?: 'secondary' | 'primary';
  readonly height?: 'thin' | 'thick';
  readonly className?: string;
}

export const ProgressBar = ({ value, tone = 'secondary', height = 'thin', className = '' }: ProgressBarProps) => (
  <div
    className={`w-full bg-surface-container-high overflow-hidden ${height === 'thick' ? 'h-2.5 rounded-full' : 'h-2 rounded-full'} ${className}`}
    role="progressbar"
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div
      className={`h-full rounded-full transition-all duration-500 ${tone === 'primary' ? 'bg-primary' : 'bg-secondary'}`}
      style={{ width: `${value}%` }}
    />
  </div>
);

export default ProgressBar;
