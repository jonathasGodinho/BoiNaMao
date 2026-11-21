import { saudeColumns, type SaudeRecord } from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { Pagination } from '../ui/Pagination';

export interface SaudeTableProps {
  readonly records: readonly SaudeRecord[];
  readonly onAction: (record: SaudeRecord, kind: string) => void;
  readonly onPage: (page: number) => void;
  readonly page?: number;
  readonly totalPages?: number;
  readonly totalCount?: number;
}

const SEVERITY_TONES: Readonly<Record<string, string>> = {
  critical: 'bg-error-container text-on-error-container',
  high: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  routine: 'bg-surface-container text-on-surface-variant',
};

const SEVERITY_LABELS: Readonly<Record<string, string>> = {
  critical: 'Crítico',
  high: 'Atenção',
  routine: 'Rotina',
};

export const SaudeTable = ({ records, onAction, onPage, page = 1, totalPages = 1, totalCount }: SaudeTableProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[1400px]">
        <thead>
          <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            {saudeColumns.map((column) => <th key={column} className="py-3 px-space-md whitespace-nowrap">{column}</th>)}
          </tr>
        </thead>
        <tbody className="font-body-md text-body-md text-on-surface">
          {records.map((record) => (
            <tr
              key={record.id}
              className={`border-b border-surface-variant/40 transition-colors hover:bg-surface-container-low/60 ${
                record.severity === 'critical' ? 'bg-error-container/10' : ''
              }`}
            >
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-space-sm">
                  <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-code-tabular font-bold text-label-sm shrink-0 ${
                    record.severity === 'critical' ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-primary'
                  }`}>
                    {record.tag.replace('#', '')}
                  </span>
                  <span className="flex flex-col">
                    <span className={`font-label-md text-label-md font-semibold whitespace-nowrap ${record.severity === 'critical' ? 'text-error' : 'text-primary'}`}>Brinco {record.tag}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.category}</span>
                  </span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="font-body-md text-body-md whitespace-nowrap">{record.event}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.breed}</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap font-code-tabular text-label-md">{record.eventDate}</td>
              <td className="py-3.5 px-space-md">
                <span className="font-label-md text-label-md text-primary">{record.diagnosis}</span>
                <span className="block font-body-sm text-body-sm text-on-surface-variant max-w-[220px]">{record.note}</span>
              </td>
              <td className="py-3.5 px-space-md whitespace-nowrap">{record.location}</td>
              <td className="py-3.5 px-space-md whitespace-nowrap font-body-sm text-body-sm text-on-surface-variant">{record.vet}</td>
              <td className="py-3.5 px-space-md">
                <span className={`inline-flex px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold whitespace-nowrap ${SEVERITY_TONES[record.severity]}`}>
                  {SEVERITY_LABELS[record.severity]}
                </span>
              </td>
              <td className="py-3.5 px-space-md"><Badge tone={record.statusTone}>{record.status}</Badge></td>
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    title="Ver laudo"
                    onClick={() => onAction(record, 'laudo')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-surface-container"
                  >
                    <Icon name="description" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Registrar tratamento"
                    onClick={() => onAction(record, 'treat')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:bg-surface-container"
                  >
                    <Icon name="medical_services" size={18} />
                  </button>
                  <button
                    type="button"
                    title="Registrar baixa"
                    onClick={() => onAction(record, 'baixa')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-error hover:bg-surface-container"
                  >
                    <Icon name="report" size={18} />
                  </button>
                </span>
              </td>
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={saudeColumns.length} className="py-10 text-center font-body-md text-body-md text-on-surface-variant">
                Nenhum atendimento encontrado com os filtros atuais.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
    <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md px-space-md py-3.5 bg-surface-container-low/40">
      <span className="font-body-sm text-body-sm text-on-surface-variant">
        Mostrando {records.length} de {totalCount ?? records.length} atendimentos no filtro atual
      </span>
      <Pagination page={page} totalPages={totalPages} onPage={onPage} />
    </div>
  </section>
);

export default SaudeTable;
