import { criaColumns, type CriaRecord } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { Pagination } from '../ui/Pagination';
import { IconTabs } from '../ui/Tabs';

export interface CriaTableProps {
  readonly activeTab: string;
  readonly onTab: (id: string) => void;
  readonly records: readonly CriaRecord[];
  readonly onAction: (record: CriaRecord, kind: string) => void;
  readonly page?: number;
  readonly totalPages?: number;
  readonly totalCount?: number;
  readonly tabCounts?: Readonly<Record<'todos' | 'desmama' | 'baixas', number>>;
  readonly onPage?: (page: number) => void;
}

const STATUS_TONES: Readonly<Record<string, string>> = {
  success: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container text-on-surface-variant',
};

const rowBackground = (record: CriaRecord) => {
  if (record.highlight === 'death') return 'bg-error-container/10 hover:bg-error-container/20';
  if (record.highlight === 'weaning') return 'bg-tertiary-fixed/10 hover:bg-tertiary-fixed/20';
  return 'hover:bg-surface-container-low/60';
};

export const CriaTable = ({ activeTab, onTab, records, onAction, page = 1, totalPages = 1, totalCount, tabCounts, onPage }: CriaTableProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
    <div className="px-space-md pt-space-md">
      <IconTabs tabs={[
        { id: 'todos', label: 'Todos os Registros de Parição', badge: String(tabCounts?.todos ?? totalCount ?? records.length), icon: 'list_alt' },
        { id: 'desmama', label: 'Próximos a Desmamar (9 Meses)', badge: String(tabCounts?.desmama ?? 18), icon: 'alarm_on' },
        { id: 'baixas', label: 'Histórico de Baixas & Laudos', badge: String(tabCounts?.baixas ?? 14), icon: 'medical_services' },
      ]} active={activeTab} onChange={onTab} />
    </div>

    <div className="overflow-x-auto mt-space-sm">
      <table className="w-full text-left border-collapse min-w-[1240px]" id="livestockTable">
        <thead>
          <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
            {criaColumns.map((column) => (
              <th key={column} className="py-3 px-space-md whitespace-nowrap">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-none font-body-md text-body-md text-on-surface">
          {records.map((record) => (
            <tr key={record.id} className={`transition-colors ${rowBackground(record)}`}>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col">
                  <span className="font-code-tabular font-bold text-primary">{record.motherTag}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.motherBreed}</span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-1.5">
                  <span className={`font-code-tabular font-bold whitespace-nowrap ${record.highlight === 'death' ? 'text-error line-through' : 'text-primary'}`}>{record.calfTag}</span>
                  <span title={record.calfFlag ?? ''}>
                    <Icon name={record.highlight === 'death' ? 'cancel' : (record.calfFlag ?? '').includes('Desmama') ? 'task_alt' : (record.calfFlag ?? '').includes('Garrote') ? 'stars' : 'alarm_on'} size={16} className="text-secondary" />
                  </span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className={`inline-flex w-6 h-6 rounded items-center justify-center font-label-sm font-bold ${record.sex === 'F' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-secondary-fixed text-on-secondary-fixed-variant'}`} title={record.sex === 'F' ? 'Fêmea' : 'Macho'}>
                  {record.sex}
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col whitespace-nowrap">
                  <span className={record.highlight === 'death' ? 'text-error' : ''}>{record.birth}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{record.birthNote}</span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col whitespace-nowrap">
                  <span className="font-code-tabular font-bold text-primary">{record.weight}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{record.weightNote}</span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col whitespace-nowrap">
                  <span className={record.highlight === 'death' ? 'text-error line-through' : 'font-semibold'}>{record.weaning}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{record.weaningNote}</span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex flex-col whitespace-nowrap">
                  <span>{record.destination}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{record.destinationNote}</span>
                </span>
              </td>
              <td className="py-3.5 px-space-md">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold whitespace-nowrap ${STATUS_TONES[record.statusTone]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${record.statusTone === 'warning' ? 'animate-pulse bg-tertiary-container' : 'bg-current'}`} />
                  {record.status}
                </span>
                {record.statusNote && <span className="block font-body-sm text-body-sm text-on-surface-variant mt-1 whitespace-nowrap">{record.statusNote}</span>}
              </td>
              <td className="py-3.5 px-space-md">
                <span className="flex items-center gap-1.5">
                  {record.actions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      title={action.label}
                      onClick={() => onAction(record, action.kind)}
                      className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg font-label-sm text-label-sm transition-colors ${
                        action.kind === 'schedule'
                          ? 'bg-surface-container-low text-primary hover:bg-surface-container'
                          : 'bg-surface-container-low text-secondary hover:bg-surface-container'
                      }`}
                    >
                      <Icon name={action.icon} size={16} />
                      {action.kind === 'schedule' && <span className="hidden 2xl:inline">{action.label}</span>}
                    </button>
                  ))}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {records.length === 0 && (
        <div className="py-space-xl text-center font-body-md text-body-md text-on-surface-variant">
          Nenhum registro encontrado para os filtros selecionados.
        </div>
      )}
    </div>

    <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-md">
      <span className="font-body-sm text-body-sm text-on-surface-variant">
        Exibindo <strong className="text-primary">{records.length}</strong> de <strong className="text-primary">{totalCount ?? 482}</strong> registros na safra atual
      </span>
      {onPage && <Pagination page={page} totalPages={totalPages} onPage={onPage} />}
    </div>
  </section>
);

export default CriaTable;
