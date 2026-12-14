import { Icon } from './Icon';

export interface Kpi {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly icon: string;
  readonly details: readonly { readonly label: string; readonly value: string }[];
  readonly badge?: string;
  readonly badgeTone?: 'success' | 'warning';
}

const COLUNAS: Readonly<Record<number, string>> = { 2: '', 3: 'xl:grid-cols-3', 6: 'xl:grid-cols-3', 4: 'xl:grid-cols-4', 5: 'xl:grid-cols-5' };

export const KpiCards = ({ kpis }: { readonly kpis: readonly Kpi[] }) => (
  <section className={`grid grid-cols-2 gap-space-sm sm:gap-space-md ${kpis.length === 2 ? '' : 'lg:grid-cols-3'} ${COLUNAS[kpis.length] ?? 'xl:grid-cols-4'}`}>
    {kpis.map((kpi) => (
      <article key={kpi.id} data-kpi={kpi.id} data-value={kpi.value} className="card-surface min-w-0 p-3 sm:p-space-md max-lg:last:odd:col-span-2 lg:max-xl:last:odd:col-span-1 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant leading-snug">{kpi.label}</span>
          <Icon name={kpi.icon} size={20} className="hidden shrink-0 text-secondary sm:inline" />
        </div>
        <div className="flex flex-wrap items-baseline gap-x-1">
          <span className="whitespace-nowrap font-metric-lg text-[1.25rem] leading-7 sm:text-metric-lg font-bold tabular-nums text-primary">{kpi.value}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">{kpi.unit}</span>
        </div>
        {kpi.badge && (
          <span className={`w-fit px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
            kpi.badgeTone === 'success' ? 'bg-secondary-fixed text-on-secondary-fixed-variant' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
          }`}>
            {kpi.badge}
          </span>
        )}
        {kpi.details.map((detail) => (
          <div key={detail.label} className="flex flex-wrap justify-between gap-x-2 font-body-sm text-body-sm text-on-surface-variant">
            <span>{detail.label}</span>
            <span className="font-semibold text-on-surface">{detail.value}</span>
          </div>
        ))}
      </article>
    ))}
  </section>
);

export default KpiCards;
