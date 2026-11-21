import { desmamaColumns, type DesmamaAlert } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { Pagination } from '../ui/Pagination';

export interface DesmamaTableProps {
  readonly records: readonly DesmamaAlert[];
  readonly onAction: (record: DesmamaAlert, kind: string) => void;
  readonly onPage: (page: number) => void;
  readonly page?: number;
  readonly totalPages?: number;
  readonly totalCount?: number;
}

const PRIORITY_TONES: Readonly<Record<string, string>> = {
  critical: 'bg-error-container text-on-error-container',
  high: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  medium: 'bg-surface-container text-on-surface-variant',
};

const PRIORITY_LABELS: Readonly<Record<string, string>> = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Rotina',
};

export const DesmamaTable = ({ records, onAction, onPage, page = 1, totalPages = 1, totalCount }: DesmamaTableProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[1360px]">
        <thead>
          <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            {desmamaColumns.map((column) => <th key={column} className="py-3 px-space-md whitespace-nowrap">{column}</th>)}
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
                    <span className={`font-label-md text-label-md font-semibold whitespace-nowrap ${record.priority === 'critical' ? 'text-error' : 'text-primary'}`}>Brinco {record.tag}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{record.sex === 'M' ? 'Macho' : 'Fêmea'} • {record.pasture}</span>
                  </span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="font-code-tabular font-semibold whitespace-nowrap">{record.motherTag}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.breed}</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap">
                <span className="font-code-tabular font-semibold">{record.birth}</span>
                <span className="block font-body-sm text-body-sm text-tertiary-container">{record.age}</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap">
                <span className={`font-code-tabular font-bold ${record.weight === 'Aferir na balança' ? 'text-tertiary-container' : 'text-primary'}`}>{record.weight}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant">GMD {record.gmd}</span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg font-code-tabular font-bold text-label-sm ${
                  record.score === '—' ? 'bg-surface-container text-on-surface-variant'
                    : Number.parseFloat(record.score.replace(',', '.')) < 3.2 ? 'bg-error-container text-on-error-container'
                      : 'bg-secondary-fixed text-on-secondary-fixed-variant'
                }`}>
                  {record.score}
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="font-body-md text-body-md whitespace-nowrap">{record.destination}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant">{record.note}</span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className={`inline-flex px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold whitespace-nowrap ${PRIORITY_TONES[record.priority]}`}>
                  {PRIORITY_LABELS[record.priority]}
                </span>
              </td>
              <td className="py-3.5 px-space-md"><Badge tone={record.statusTone}>{record.status}</Badge></td>
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Agendar apartação"
                    onClick={() => onAction(record, 'schedule')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container"
                  >
                    <Icon name="event" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Registrar pesagem"
                    onClick={() => onAction(record, 'weigh')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:bg-surface-container"
                  >
                    <Icon name="scale" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Ver ficha completa"
                    onClick={() => onAction(record, 'detail')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
                  >
                    <Icon name="badge" size={18} />
                  </button>
                </span>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={desmamaColumns.length} className="py-10 text-center font-body-md text-body-md text-on-surface-variant">
                Nenhuma cria encontrada com os filtros atuais.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md px-space-md py-3.5 bg-surface-container-low/40">
      <span className="font-body-sm text-body-sm text-on-surface-variant">
        Mostrando {records.length} de {totalCount ?? records.length} crias no filtro atual
      </span>
      <Pagination page={page} totalPages={totalPages} onPage={onPage} />
    </div>
  </section>
);

export default DesmamaTable;
