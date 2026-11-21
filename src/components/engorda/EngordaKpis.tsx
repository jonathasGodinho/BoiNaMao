import { engordaKpis, type EngordaKpi } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface EngordaKpisProps {
  readonly onSelect: (kpi: EngordaKpi) => void;
}

export const EngordaKpis = ({ onSelect }: EngordaKpisProps) => (
  <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-space-md">
    {engordaKpis.map((kpi) => (
      <button
        key={kpi.id}
        type="button"
        onClick={() => onSelect(kpi)}
        className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between text-left hover:shadow-md transition-shadow relative overflow-hidden"
      >
        <div>
          <div className="flex items-start justify-between gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider leading-snug">{kpi.label}</span>
            <span className="p-1.5 rounded-lg bg-surface-container-low text-secondary shrink-0"><Icon name={kpi.icon} size={20} /></span>
          </div>
          <div className="flex items-baseline gap-1 mt-2 flex-wrap">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{kpi.value}</span>
            <span className="font-code-tabular text-body-sm text-on-surface-variant">{kpi.unit}</span>
          </div>
          {kpi.badge && (
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${kpi.badgeTone === 'success' ? 'bg-secondary-fixed text-on-secondary-fixed-variant' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'}`}>
              {kpi.badge}
            </span>
          )}
          {kpi.progress !== undefined && <ProgressBar value={kpi.progress} className="mt-2" />}
        </div>
        <div className="mt-4 pt-3 border-t border-surface-variant flex flex-col gap-1 -mx-space-md -mb-space-md px-space-md pb-space-md rounded-b-xl bg-surface-container-low/50">
          {kpi.details.map((detail, index) => (
            <div key={`${detail.label}-${index}`} className="flex items-center justify-between gap-space-xs font-body-sm text-body-sm text-on-surface-variant">
              <span>{detail.label}</span>
              <span className={`font-code-tabular font-semibold ${index === 1 && kpi.id === 'gmd' ? 'text-secondary' : 'text-on-surface'}`}>{detail.value}</span>
            </div>
          ))}
          {kpi.sparkline && (
            <div className="flex items-center justify-between gap-space-sm pt-2">
              <span className="font-body-sm text-body-sm text-on-surface-variant">28 dias (Rodada #07)</span>
              <svg className="w-20 h-6 text-secondary" viewBox="0 0 80 24" fill="none" aria-hidden="true">
                <path d="M2 18 L18 16 L34 11 L50 13 L66 6 L78 3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      </button>
    ))}
  </section>
);

export default EngordaKpis;
