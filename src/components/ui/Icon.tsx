export interface IconProps {
  readonly name: string;
  readonly size?: 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28;
  readonly className?: string;
}

const SIZE_CLASSES: Readonly<Record<number, string>> = {
  14: 'text-[14px]',
  16: 'text-[16px]',
  18: 'text-[18px]',
  20: 'text-[20px]',
  22: 'text-[22px]',
  24: 'text-[24px]',
  26: 'text-[26px]',
  28: 'text-[28px]',
};

export const Icon = ({ name, size = 20, className = '' }: IconProps) => (
  <span
    className={`material-symbols-outlined leading-none ${SIZE_CLASSES[size] ?? SIZE_CLASSES[20]} ${className}`}
    aria-hidden="true"
  >
    {name}
  </span>
);

export default Icon;
