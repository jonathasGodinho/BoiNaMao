import { criaKpis, type CriaKpi } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface CriaKpisProps {
  readonly onSelect: (kpi: CriaKpi) => void;
  readonly valueOverrides?: Readonly<Record<string, string>>;
}

export const CriaKpis = ({ onSelect, valueOverrides }: CriaKpisProps) => (
  <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-space-md mb-space-lg">
    {criaKpis.map((kpi) => (
      <button
        key={kpi.id}
        type="button"
        onClick={() => onSelect(kpi)}
        className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between text-left transition-transform hover:-translate-y-0.5 hover:shadow-md"
      >
        <div>
          <div className="flex items-start justify-between gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider leading-snug">{kpi.label}</span>
            <span className="text-secondary shrink-0"><Icon name={kpi.icon} size={20} /></span>
          </div>
          <div className="flex items-baseline gap-1 mt-2 flex-wrap">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{valueOverrides?.[kpi.id] ?? kpi.value}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{kpi.context}</span>
          </div>
          {kpi.progress !== undefined && <ProgressBar value={kpi.progress} className="mt-2" />}
        </div>
        <div className="mt-space-md flex flex-col gap-1">
          {kpi.details.map((detail) => (
            <span key={detail} className="font-body-sm text-body-sm text-on-surface-variant">{detail}</span>
          ))}
          {kpi.badge && (
            <span className={`w-fit mt-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
              kpi.badgeTone === 'warning'
                ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                : 'bg-secondary-fixed text-on-secondary-fixed-variant'
            }`}>
              {kpi.badge}
            </span>
          )}
        </div>
      </button>
    ))}
  </section>
);

export default CriaKpis;
