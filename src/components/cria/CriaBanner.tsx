import { criaBanner } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface CriaBannerProps {
  readonly onViewLitter: () => void;
  readonly onOpenCurral: () => void;
}

export const CriaBanner = ({ onViewLitter, onOpenCurral }: CriaBannerProps) => (
  <section className="bg-surface-container-low p-space-lg rounded-xl mb-space-lg shadow-sm flex flex-col lg:flex-row items-center justify-between gap-space-md">
    <div className="flex items-center gap-space-md">
      <span className="w-12 h-12 rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center shrink-0">
        <Icon name="balance" size={28} />
      </span>
      <div>
        <span className="font-label-sm text-label-sm text-tertiary-container uppercase tracking-wider font-semibold">{criaBanner.badge}</span>
        <h2 className="font-headline-sm text-headline-sm text-primary font-bold mt-0.5">{criaBanner.title}</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-3xl">{criaBanner.description}</p>
      </div>
    </div>
    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-space-sm shrink-0">
      <button type="button" onClick={onViewLitter} className="px-3.5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md transition-colors">
        {criaBanner.actions[0]}
      </button>
      <button type="button" onClick={onOpenCurral} className="px-3.5 py-2.5 rounded-lg bg-surface-container-lowest text-primary hover:bg-surface-container font-label-md text-label-md transition-colors">
        {criaBanner.actions[1]}
      </button>
    </div>
  </section>
);

export default CriaBanner;
