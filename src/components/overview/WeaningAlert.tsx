import { weaningAlert } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface WeaningAlertProps {
  readonly onViewList: () => void;
  readonly onSchedule: () => void;
}

export const WeaningAlert = ({ onViewList, onSchedule }: WeaningAlertProps) => (
  <section className="relative overflow-hidden bg-tertiary-fixed/30 rounded-xl p-space-lg shadow-sm">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
      <div className="flex flex-col max-w-2xl space-y-space-xs">
        <div className="flex items-center gap-space-xs flex-wrap">
          <span className="px-2.5 py-1 rounded-full bg-tertiary-container text-tertiary-fixed font-label-sm text-label-sm uppercase tracking-wide flex items-center gap-1">
            <Icon name="priority_high" size={16} />
            {weaningAlert.badge}
          </span>
          <span className="text-tertiary-container font-label-sm text-label-sm font-semibold">{weaningAlert.window}</span>
        </div>
        <div className="flex items-baseline gap-space-sm pt-1 flex-wrap">
          <h2 className="font-metric-xl text-metric-xl text-primary font-bold">{weaningAlert.count}</h2>
          <span className="font-headline-sm text-headline-sm text-tertiary-container font-semibold">{weaningAlert.headline}</span>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">{weaningAlert.description}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm pt-space-xs">
          {weaningAlert.groups.map((group) => (
            <div key={group.count} className="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-lowest shadow-sm gap-space-sm">
              <span className="flex items-center gap-space-xs">
                <Icon name={group.icon} size={22} className="text-secondary" />
                <span className="flex flex-col">
                  <span className="font-label-md text-label-md text-primary font-bold">{group.count}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{group.average}</span>
                </span>
              </span>
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm whitespace-nowrap">
                {group.destination}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col justify-between p-space-md rounded-xl bg-surface-container-lowest shadow-sm lg:w-80 shrink-0 space-y-space-md">
        <div>
          <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm gap-space-sm">
            <span>{weaningAlert.progressLabel}</span>
            <span className="font-code-tabular font-bold text-primary whitespace-nowrap">{weaningAlert.progressValue}</span>
          </div>
          <ProgressBar value={weaningAlert.progress} height="thick" className="mt-2" />
          <div className="flex justify-between font-body-sm text-body-sm text-on-surface-variant mt-1.5">
            <span>{weaningAlert.done}</span>
            <span>{weaningAlert.goal}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onViewList} className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary py-2.5 rounded-lg font-label-md text-label-md shadow-sm transition-colors">
            <Icon name="format_list_bulleted" size={18} />
            {weaningAlert.primaryAction}
          </button>
          <button type="button" onClick={onSchedule} className="w-full flex items-center justify-center gap-2 bg-surface-container-low hover:bg-surface-container text-primary py-2.5 rounded-lg font-label-md text-label-md transition-colors">
            <Icon name="event" size={18} />
            {weaningAlert.secondaryAction}
          </button>
        </div>
      </div>
    </div>
  </section>
);

export default WeaningAlert;
