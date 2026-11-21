import { leiteKpis, type EngordaKpi } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface LeiteKpisProps {
  readonly onSelect: (kpi: EngordaKpi) => void;
  readonly herdCount?: number;
  readonly dailyLitros?: number;
}

export const LeiteKpis = ({ onSelect, herdCount, dailyLitros }: LeiteKpisProps) => (
  <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-space-md">
    {leiteKpis.map((kpi) => (
      <button
        key={kpi.id}
        type="button"
        onClick={() => onSelect(kpi)}
        className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow relative overflow-hidden"
      >
        <div>
          <div className="flex items-start justify-between gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider leading-snug">{kpi.label}</span>
            <span className={`p-1.5 rounded-lg shrink-0 ${
              kpi.badgeTone === 'warning' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-secondary-fixed text-on-secondary-fixed-variant'
            }`}>
              <Icon name={kpi.icon} size={20} />
            </span>
          </div>
          <div className="flex items-baseline gap-1 mt-2 flex-wrap">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">
              {kpi.id === 'rebanho' && herdCount !== undefined ? String(herdCount)
                : kpi.id === 'producao' && dailyLitros !== undefined ? dailyLitros.toLocaleString('pt-BR')
                  : kpi.value}
            </span>
            <span className="font-code-tabular text-body-sm text-on-surface-variant">{kpi.unit}</span>
          </div>
          {kpi.badge && (
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
              kpi.badgeTone === 'success' ? 'bg-secondary-fixed text-on-secondary-fixed-variant' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
            }`}>
              {kpi.badge}
            </span>
          )}
          {kpi.progress !== undefined && <ProgressBar value={kpi.progress} className="mt-2" />}
        </div>
        <div className="mt-4 pt-3 border-t border-surface-variant flex flex-col gap-1 -mx-space-md -mb-space-md px-space-md pb-space-md rounded-b-xl bg-surface-container-low/50">
          {kpi.details.map((detail, index) => (
            <div key={`${detail.label}-${index}`} className="flex items-center justify-between gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <span>{detail.label}</span>
              <span className="font-code-tabular font-semibold text-on-surface">{detail.value}</span>
            </div>
          ))}
        </div>
      </button>
    ))}
  </section>
);

export default LeiteKpis;
