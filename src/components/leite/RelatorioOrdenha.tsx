import { relatorioOrdenha, type OrdenhaDiaria } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface RelatorioOrdenhaProps {
  readonly records: readonly OrdenhaDiaria[];
  readonly onEditDay: (record: OrdenhaDiaria) => void;
  readonly onExport: () => void;
}

const formatar = (valor: number): string => valor.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const formatarMedia = (valor: number): string => valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export const RelatorioOrdenha = ({ records, onEditDay, onExport }: RelatorioOrdenhaProps) => {
  const dias = [...records].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const total = dias.reduce((soma, registro) => soma + registro.liters, 0);
  const media = dias.length > 0 ? total / dias.length : 0;
  const maximo = Math.max(...dias.map((registro) => registro.liters), 1);
  const faltam = Math.max(30 - dias.length, 0);

  return (
    <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
      <div className="p-space-md flex flex-col xl:flex-row xl:items-end justify-between gap-space-md border-b border-surface-variant">
        <div>
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">{relatorioOrdenha.eyebrow}</span>
          <h2 className="font-headline-md text-headline-md text-primary font-bold mt-0.5">{relatorioOrdenha.title}</h2>
          <div className="flex items-center gap-1.5 mt-1 font-body-sm text-body-sm text-on-surface-variant">
            <Icon name="calendar_month" size={16} />
            <span>{relatorioOrdenha.periodLabel}:</span>
            <span className="font-code-tabular font-semibold text-on-surface">{relatorioOrdenha.period}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-surface-container-low text-primary hover:bg-surface-container font-label-md text-label-md self-start"
        >
          <Icon name="file_download" size={18} />
          {relatorioOrdenha.export}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md p-space-md">
        <div className="p-space-md rounded-xl bg-surface-container-low/60">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">{relatorioOrdenha.daysLabel}</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{dias.length}</span>
            <span className="font-label-md text-label-md text-on-surface-variant">/ 30</span>
          </div>
          <span className={`inline-flex mt-2 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
            faltam === 0 ? 'bg-secondary-fixed text-on-secondary-fixed-variant' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
          }`}>
            {faltam === 0 ? relatorioOrdenha.complete : `${faltam} ${relatorioOrdenha.missing}`}
          </span>
        </div>
        <div className="p-space-md rounded-xl bg-secondary-fixed/40">
          <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider font-semibold">{relatorioOrdenha.totalLabel}</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{formatar(total)}</span>
            <span className="font-label-md text-label-md text-on-surface-variant">L</span>
          </div>
        </div>
        <div className="p-space-md rounded-xl bg-surface-container-low/60">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">{relatorioOrdenha.averageLabel}</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{formatarMedia(media)}</span>
            <span className="font-label-md text-label-md text-on-surface-variant">L/dia</span>
          </div>
        </div>
        <div className="p-space-md rounded-xl bg-surface-container-low/60">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">{relatorioOrdenha.goalLabel}</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums">{relatorioOrdenha.goalValue}</span>
          </div>
          <ProgressBar value={Math.min(100, Math.round((total / 74400) * 100))} className="mt-2" />
        </div>
      </div>

      <div className="px-space-md pb-space-md">
        <div className="flex items-center gap-space-sm mb-space-sm">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-primary">{relatorioOrdenha.tableTitle}</h3>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{relatorioOrdenha.tableSubtitle}</span>
          </div>
        </div>
        <div className="rounded-xl border border-surface-variant overflow-hidden">
          <div className="grid grid-cols-[110px_1fr_120px] sm:grid-cols-[130px_1fr_180px_44px] bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            <span className="px-space-md py-2.5">{relatorioOrdenha.dateColumn}</span>
            <span className="px-space-md py-2.5">{relatorioOrdenha.litersColumn}</span>
            <span className="px-space-md py-2.5 hidden sm:block">{relatorioOrdenha.notesColumn}</span>
            <span className="px-space-md py-2.5 hidden sm:block" />
          </div>
          {dias.map((registro) => (
            <button
              key={registro.id}
              type="button"
              onClick={() => onEditDay(registro)}
              className="w-full grid grid-cols-[110px_1fr_120px] sm:grid-cols-[130px_1fr_180px_44px] items-center border-t border-surface-variant/50 hover:bg-surface-container-low/60 text-left"
            >
              <span className="px-space-md py-2 font-code-tabular font-semibold text-on-surface">{registro.label}</span>
              <span className="px-space-md py-2 flex items-center gap-space-sm">
                <span className="font-code-tabular font-bold text-primary w-16 text-right">{formatar(registro.liters)} L</span>
                <span className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(6, Math.round((registro.liters / maximo) * 100))}%` }} />
                </span>
              </span>
              <span className="px-space-md py-2 font-body-sm text-body-sm text-on-surface-variant truncate hidden sm:block">
                {registro.notes}
                {registro.checks && <span className="block font-label-sm text-label-sm text-secondary">{registro.checks.filter(Boolean).length}/{registro.checks.length} checks confirmados</span>}
              </span>
              <span className="px-space-md py-2 text-secondary hidden sm:flex justify-end">
                <Icon name="edit" size={16} />
              </span>
            </button>
          ))}
          <div className="grid grid-cols-[110px_1fr_120px] sm:grid-cols-[130px_1fr_180px_44px] items-center bg-primary text-on-primary border-t border-primary">
            <span className="px-space-md py-3 font-label-sm text-label-sm font-bold uppercase tracking-wider">{relatorioOrdenha.totalRow}</span>
            <span className="px-space-md py-3 font-code-tabular text-headline-sm font-bold">{formatar(total)} L</span>
            <span className="px-space-md py-3 font-body-sm text-body-sm text-primary-fixed-dim hidden sm:block">{dias.length} registros</span>
            <span className="px-space-md py-3 hidden sm:block" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default RelatorioOrdenha;
