import { leiteColumns, type LeiteRecord } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { Pagination } from '../ui/Pagination';

export interface LeiteTableProps {
  readonly records: readonly LeiteRecord[];
  readonly onAction: (record: LeiteRecord, kind: string) => void;
  readonly onPage: (page: number) => void;
  readonly totalCount?: number;
  readonly page?: number;
  readonly totalPages?: number;
}

const PRIORITY_TONES: Readonly<Record<string, string>> = {
  critical: 'bg-error-container text-on-error-container',
  high: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  routine: 'bg-surface-container text-on-surface-variant',
};

const PRIORITY_LABELS: Readonly<Record<string, string>> = {
  critical: 'Crítica',
  high: 'Alta',
  routine: 'Rotina',
};

const ccsTone = (ccs: string): 'success' | 'warning' | 'error' | 'neutral' => {
  if (ccs === '—') return 'neutral';
  const value = Number.parseInt(ccs, 10);
  if (value > 500) return 'error';
  if (value > 300) return 'warning';
  return 'success';
};

export const LeiteTable = ({ records, onAction, onPage, totalCount, page = 1, totalPages = 1 }: LeiteTableProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[1500px]">
        <thead>
          <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            {leiteColumns.map((column) => <th key={column} className="py-3 px-space-md whitespace-nowrap">{column}</th>)}
          </tr>
        </thead>
        <tbody className="font-body-md text-body-md text-on-surface">
          {records.map((record) => (
            <tr
              key={record.id}
              className={`border-b border-surface-variant/40 transition-colors hover:bg-surface-container-low/60 ${
                record.priority === 'critical' ? 'bg-error-container/10' : ''
              }`}
            >
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-space-sm">
                  <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-code-tabular font-bold text-label-sm shrink-0 ${
                    record.priority === 'critical' ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-primary'
                  }`}>
                    {record.tag.replace('#', '')}
                  </span>
                  <span className="flex flex-col">
                    <span className={`font-label-md text-label-md font-semibold whitespace-nowrap ${record.priority === 'critical' ? 'text-error' : 'text-primary'}`}>Vaca {record.tag}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.breed}</span>
                  </span>
                </span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap">{record.pasture}</td>
              <td className="py-3.5 px-space-md">
                <span className="font-code-tabular font-semibold whitespace-nowrap">{record.days}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant">em lactação</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap">
                <span className={`font-code-tabular font-bold ${record.currentMilk === 'Aguardando parto' ? 'text-tertiary-container' : 'text-primary'}`}>{record.currentMilk}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant">{record.note}</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap font-code-tabular font-semibold">{record.average305}</td>
              <td className="py-3.5 px-space-md whitespace-nowrap font-code-tabular">{record.composition}</td>
              <td className="py-3.5 px-space-md"><Badge tone={ccsTone(record.ccs)}>{record.ccs === '—' ? '—' : (record.ccs.includes('mil') ? record.ccs : `${record.ccs} mil`)}</Badge></td>
              <td className="py-3.5 px-space-md whitespace-nowrap font-code-tabular text-body-sm">{record.lastTest}</td>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col gap-1">
                  <Badge tone={record.statusTone}>{record.status}</Badge>
                  <span className={`inline-flex w-fit px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${PRIORITY_TONES[record.priority]}`}>
                    {PRIORITY_LABELS[record.priority]}
                  </span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Registrar controle leiteiro"
                    onClick={() => onAction(record, 'controle')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container"
                  >
                    <Icon name="science" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Ver ficha completa"
                    onClick={() => onAction(record, 'detail')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
                  >
                    <Icon name="badge" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Controle sanitário"
                    onClick={() => onAction(record, 'health')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:bg-surface-container"
                  >
                    <Icon name="health_and_safety" size={18} />
                  </button>
                </span>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={leiteColumns.length} className="py-10 text-center font-body-md text-body-md text-on-surface-variant">
                Nenhuma vaca encontrada com os filtros atuais.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md px-space-md py-3.5 bg-surface-container-low/40">
      <span className="font-body-sm text-body-sm text-on-surface-variant">
        Mostrando {records.length} de {totalCount ?? 120} vacas do rebanho leiteiro
      </span>
      <Pagination page={page} totalPages={totalPages} onPage={onPage} />
    </div>
  </section>
);

export default LeiteTable;
