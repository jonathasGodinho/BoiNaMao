import { leiteBanner } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface LeiteBannerProps {
  readonly onViewPending: () => void;
  readonly onLaunchCollective: () => void;
}

export const LeiteBanner = ({ onViewPending, onLaunchCollective }: LeiteBannerProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col lg:flex-row">
    <div className="p-space-lg flex-1 flex flex-col gap-space-md">
      <div className="flex items-center gap-space-md">
        <span className="w-12 h-12 rounded-xl bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center shrink-0">
          <Icon name="science" size={28} />
        </span>
        <div>
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">{leiteBanner.badge}</span>
          <h2 className="font-headline-md text-headline-md text-primary font-bold mt-0.5">{leiteBanner.title}</h2>
        </div>
      </div>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">{leiteBanner.description}</p>
      <div className="flex flex-wrap gap-space-sm">
        {leiteBanner.groups.map((group) => (
          <span key={group.icon} className="inline-flex items-center gap-space-sm px-space-md py-2 rounded-lg bg-surface-container-low">
            <Icon name={group.icon} size={20} className="text-secondary" />
            <span className="flex flex-col">
              <span className="font-label-md text-label-md text-primary font-bold">{group.label}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{group.meta}</span>
            </span>
          </span>
        ))}
      </div>
      <div className="max-w-xl">
        <div className="flex items-center justify-between gap-space-sm mb-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold uppercase tracking-wider">{leiteBanner.progressLabel}</span>
          <span className="font-code-tabular font-bold text-label-sm text-primary">{leiteBanner.progressValue}</span>
        </div>
        <ProgressBar value={leiteBanner.progress} />
      </div>
    </div>
    <div className="p-space-lg bg-surface-container-low/60 flex flex-row lg:flex-col xl:flex-row items-center justify-center gap-space-sm shrink-0">
      <button type="button" onClick={onViewPending} className="px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md transition-colors">
        {leiteBanner.actions[0]}
      </button>
      <button type="button" onClick={onLaunchCollective} className="px-4 py-2.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container font-label-md text-label-md transition-colors">
        {leiteBanner.actions[1]}
      </button>
    </div>
  </section>
);

export default LeiteBanner;
