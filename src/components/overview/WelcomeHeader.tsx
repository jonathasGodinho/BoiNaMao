import { locationOptions, overviewHeader } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface WelcomeHeaderProps {
  readonly location: string;
  readonly onFilter: (location: string) => void;
}

export const WelcomeHeader = ({ location, onFilter }: WelcomeHeaderProps) => (
  <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md bg-surface-container-lowest p-space-md rounded-xl shadow-sm sm:p-space-lg">
    <div className="flex flex-col">
      <div className="flex items-center gap-space-xs flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed-variant font-label-sm text-label-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
          {overviewHeader.season}
        </span>
        <span className="text-outline-variant">•</span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">{overviewHeader.herd}</span>
      </div>
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary tracking-tight mt-1 sm:font-headline-lg sm:text-headline-lg">{overviewHeader.title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant">{overviewHeader.description}</p>
    </div>

    <div className="flex flex-wrap items-center gap-space-sm self-start w-full sm:w-auto xl:self-auto">
      <div className="relative">
        <select
          aria-label="Localização / Pasto"
          value={location}
          onChange={(event) => onFilter(event.target.value)}
          className="appearance-none bg-surface-container-low text-on-surface font-label-md text-label-md py-2.5 pl-3.5 pr-9 rounded-lg hover:bg-surface-container transition-colors cursor-pointer outline-none min-w-0 flex-1 sm:flex-none max-w-full"
        >
          {locationOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <Icon name="expand_more" size={20} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
      </div>
      <button
        type="button"
        onClick={() => onFilter(location)}
        className="flex shrink-0 items-center gap-1.5 bg-surface-container text-primary font-label-md text-label-md px-3.5 py-2.5 rounded-lg hover:bg-surface-container-high transition-colors"
      >
        <Icon name="tune" size={18} />
        <span>{overviewHeader.filterLabel}</span>
      </button>
    </div>
  </section>
);

export default WelcomeHeader;
