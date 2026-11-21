import { overviewKpis, type OverviewKpi } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface OverviewKpisProps {
  readonly onCauses: () => void;
}

const KpiCard = ({ kpi, onCauses }: { readonly kpi: OverviewKpi; readonly onCauses: () => void }) => (
  <article className="flex min-w-0 flex-col justify-between card-surface p-space-md space-y-space-md sm:p-space-lg">
    <div>
      <div className="flex items-start justify-between gap-space-sm">
        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{kpi.eyebrow}</span>
          <span className="font-headline-sm text-headline-sm text-primary font-bold mt-0.5">{kpi.title}</span>
        </div>
        <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${kpi.iconTone === 'secondary' ? 'bg-secondary-fixed/40 text-secondary' : 'bg-surface-container-high text-primary'}`}>
          <Icon name={kpi.icon} size={22} />
        </span>
      </div>

      {kpi.rows && (
        <div className="mt-space-md space-y-space-xs">
          {kpi.rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between p-space-xs rounded-lg bg-surface-container-low gap-space-sm">
              <span className="flex flex-col pl-1">
                <span className="font-body-sm text-body-sm text-on-surface-variant">{row.label}</span>
                <span className="font-metric-lg text-metric-lg text-primary font-bold tabular-nums">{row.value}</span>
              </span>
              <span className="flex flex-col items-end pr-1">
                <span className="max-w-full px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold text-wrap text-right">{row.meta}</span>
                {row.status && <span className="font-body-sm text-body-sm text-secondary font-medium mt-0.5 whitespace-nowrap">{row.status}</span>}
              </span>
            </div>
          ))}
        </div>
      )}

      {kpi.grid && (
        <div className="grid grid-cols-2 gap-space-sm mt-space-md">
          {kpi.grid.map((cell) => (
            <div key={cell.label} className="p-space-xs rounded-lg bg-surface-container-low flex flex-col">
              <span className="font-body-sm text-body-sm text-on-surface-variant">{cell.label}</span>
              <span className={`font-metric-lg text-metric-lg font-bold tabular-nums ${cell.accent ? 'text-secondary' : 'text-primary'}`}>{cell.value}</span>
              <span className={`font-code-tabular text-body-sm ${cell.accent ? 'text-secondary font-medium' : 'text-on-surface-variant'}`}>{cell.meta}</span>
            </div>
          ))}
        </div>
      )}

      {kpi.bigValue && (
        <div className="flex flex-wrap items-baseline justify-between mt-space-md gap-space-sm">
          <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{kpi.bigValue}</span>
          <span className="max-w-full px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold text-wrap">{kpi.bigMeta}</span>
        </div>
      )}
    </div>

    {kpi.footer && (
      <div className="pt-space-xs flex flex-wrap items-center justify-between text-on-surface-variant font-body-sm text-body-sm gap-space-sm">
        <span className="flex items-center gap-1">
          <Icon name="info" size={16} className="text-error" />
          {kpi.footer}
        </span>
        {kpi.footerLink && (
          <button type="button" onClick={onCauses} className="font-label-sm text-label-sm text-secondary font-semibold hover:underline whitespace-nowrap">
            {kpi.footerLink}
          </button>
        )}
      </div>
    )}

    {kpi.segments && (
      <div className="space-y-1.5 pt-space-xs">
        {kpi.segments.map((segment) => (
          <div key={segment.label}>
            <div className="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant">
              <span>{segment.label}</span>
            </div>
            <div className="w-full flex h-2 rounded-full overflow-hidden bg-surface-container mt-1">
              <div className={`${segment.tone} h-full rounded-full`} style={{ width: segment.width }} />
            </div>
          </div>
        ))}
      </div>
    )}

    {kpi.id === 'engorda' && (
      <div className="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
        <span className="font-label-sm text-primary font-semibold">Projeção de Abate</span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">Restam 35 dias para meta de 20@</span>
        <svg className="w-24 h-8 text-secondary overflow-visible" viewBox="0 0 100 30" fill="none" aria-hidden="true">
          <path d="M0 25 Q 25 22, 50 14 T 100 4" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
          <circle cx="100" cy="4" r="3.5" fill="currentColor" />
        </svg>
      </div>
    )}
  </article>
);

export const OverviewKpis = ({ onCauses }: OverviewKpisProps) => (
  <section className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
    {overviewKpis.map((kpi) => <KpiCard key={kpi.id} kpi={kpi} onCauses={onCauses} />)}
  </section>
);

export default OverviewKpis;
