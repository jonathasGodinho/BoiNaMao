import { phaseBanner } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface PhaseBannerProps {
  readonly onViewGroup: () => void;
  readonly onSimulate: () => void;
  readonly closed?: boolean;
}

export const PhaseBanner = ({ onViewGroup, onSimulate, closed = false }: PhaseBannerProps) => (
  <section className="bg-gradient-to-r from-tertiary-fixed via-tertiary-fixed/90 to-surface-container-low p-space-md rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-space-md">
    <div className="flex items-center gap-space-md">
      <span className="w-12 h-12 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center shrink-0">
        <Icon name={phaseBanner.icon} size={28} />
      </span>
      <div>
        <span className="flex items-center gap-2">
          <span className="font-label-sm text-label-sm text-tertiary-container uppercase tracking-wider font-bold">{phaseBanner.badge}</span>
          {closed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold">
              <Icon name="check_circle" size={14} />
              LOTE FECHADO
            </span>
          )}
        </span>
        <h2 className="font-headline-sm text-headline-sm text-primary font-bold mt-0.5">{phaseBanner.title}</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-3xl">{phaseBanner.description}</p>
      </div>
    </div>
    <div className="flex flex-col sm:flex-row md:flex-col xl:flex-row gap-space-sm shrink-0">
      <button type="button" onClick={onViewGroup} className="px-3.5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md">
        {phaseBanner.actions[0]}
      </button>
      <button type="button" onClick={onSimulate} className="px-3.5 py-2.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container font-label-md text-label-md">
        {phaseBanner.actions[1]}
      </button>
    </div>
  </section>
);

export default PhaseBanner;
