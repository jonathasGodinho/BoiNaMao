import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { weighingColumns, weighingTabs, type WeighingRecord } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { Pagination } from '../ui/Pagination';
import { Tabs } from '../ui/Tabs';

export interface WeighingTableProps {
  readonly records: readonly WeighingRecord[];
  readonly onAction: (record: WeighingRecord, kind: string) => void;
  readonly onExport: () => void;
  readonly activeTab: number;
  readonly onTab: (tab: number) => void;
  readonly page?: number;
  readonly totalPages?: number;
  readonly totalCount?: number;
  readonly onPage?: (page: number) => void;
}

const PHASE_TONES: Readonly<Record<string, string>> = {
  success: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  neutral: 'bg-surface-container-high text-on-surface-variant',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

const GAIN_TONES: Readonly<Record<string, string>> = {
  success: 'bg-secondary-container text-on-secondary-container',
  neutral: 'bg-surface-container text-on-surface-variant',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  error: 'bg-error-container text-on-error-container',
};

const COLUNAS: readonly { readonly label: string; readonly cell: (record: WeighingRecord, onAction: (record: WeighingRecord, kind: string) => void) => ReactNode }[] = [
  {
    label: weighingColumns[0],
    cell: (record) => (
      <span className="flex items-center gap-space-sm">
        <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-code-tabular font-bold text-label-sm shrink-0 ${record.attention ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-primary'}`}>
          {record.tag}
        </span>
        <span className="flex flex-col">
          <span className={`font-label-md text-label-md font-semibold whitespace-nowrap ${record.attention ? 'text-error' : 'text-primary'}`}>{record.tagLabel}</span>
          <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.breed}</span>
        </span>
      </span>
    ),
  },
  {
    label: weighingColumns[1],
    cell: (record) => (
      <span className={`inline-flex px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold whitespace-nowrap ${PHASE_TONES[record.phaseTone]}`}>
        {record.phase}
      </span>
    ),
  },
  {
    label: weighingColumns[2],
    cell: (record) => (
      <span className="whitespace-nowrap">
        <span className="font-code-tabular font-semibold">{record.previousWeight}</span>
        <span className="block font-body-sm text-body-sm text-on-surface-variant">{record.previousArroba}</span>
      </span>
    ),
  },
  {
    label: weighingColumns[3],
    cell: (record) => (
      <span className="whitespace-nowrap">
        <span className={`font-code-tabular font-bold ${record.attention ? 'text-error' : 'text-primary'}`}>{record.currentWeight}</span>
        <span className="block font-body-sm text-body-sm text-on-surface-variant">{record.currentArroba}</span>
      </span>
    ),
  },
  {
    label: weighingColumns[4],
    cell: (record) => (
      <span className="whitespace-nowrap">
        <span className={`font-code-tabular font-bold ${record.attention ? 'text-error' : 'text-secondary'}`}>{record.gain}</span>
        <span className="block font-body-sm text-body-sm text-on-surface-variant">em 28 dias</span>
      </span>
    ),
  },
  {
    label: weighingColumns[5],
    cell: (record) => (
      <span className="whitespace-nowrap">
        <span className={`font-code-tabular font-bold ${record.attention ? 'text-error' : 'text-primary'}`}>{record.dailyGain}</span>
        <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm ${GAIN_TONES[record.dailyGainTone]}`}>
          {record.dailyGainNote}
        </span>
      </span>
    ),
  },
  {
    label: weighingColumns[6],
    cell: (record) => <span className="font-code-tabular font-bold text-primary whitespace-nowrap">{record.cost}</span>,
  },
  {
    label: weighingColumns[7],
    cell: (record, onAction) => (
      <span className="flex items-center gap-1">
        <button
          type="button"
          title={record.attention ? 'Avaliação Sanitária' : 'Pesar Novamente'}
          onClick={() => onAction(record, record.attention ? 'health' : 'weigh')}
          className={`w-8 h-8 rounded-lg flex items-center justify-center hover:bg-surface-container ${record.attention ? 'text-error' : 'text-secondary'}`}
        >
          <Icon name={record.attention ? 'medical_services' : 'scale'} size={18} />
        </button>
        <button
          type="button"
          title="Histórico de Pesagens"
          onClick={() => onAction(record, 'history')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
        >
          <Icon name="show_chart" size={18} />
        </button>
        <button
          type="button"
          title="Mais ações"
          onClick={() => onAction(record, 'more')}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
        >
          <Icon name="more_vert" size={18} />
        </button>
      </span>
    ),
  },
];

export const WeighingTable = ({
  records,
  onAction,
  onExport,
  activeTab,
  onTab,
  page = 1,
  totalPages = 1,
  totalCount,
  onPage,
}: WeighingTableProps) => {
  const [colunasAbertas, setColunasAbertas] = useState(false);
  const [visiveis, setVisiveis] = useState<readonly boolean[]>(() => COLUNAS.map(() => true));
  const colunasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!colunasAbertas) return undefined;
    const handlePointer = (event: MouseEvent) => {
      if (colunasRef.current && !colunasRef.current.contains(event.target as Node)) setColunasAbertas(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setColunasAbertas(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [colunasAbertas]);

  const colunasVisiveis = useMemo(
    () => COLUNAS.map((coluna, index) => ({ ...coluna, index })).filter((_, index) => visiveis[index]),
    [visiveis],
  );

  return (
    <section className="bg-surface-container-lowest rounded-xl shadow-sm flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-space-md pt-space-md border-b-0 gap-space-md">
        <Tabs tabs={weighingTabs} active={activeTab} onChange={onTab} className="flex-1" />
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button type="button" onClick={onExport} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-low text-primary font-label-md text-label-md hover:bg-surface-container">
            <Icon name="file_download" size={18} />
            Exportar Dados
          </button>
          <div className="relative" ref={colunasRef}>
            <button
              type="button"
              onClick={() => setColunasAbertas((current) => !current)}
              className="w-9 h-9 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container flex items-center justify-center"
              aria-label="Colunas"
              aria-expanded={colunasAbertas}
            >
              <Icon name="view_column" size={20} />
            </button>
            {colunasAbertas && (
              <div className="absolute right-0 top-11 z-20 w-64 p-space-sm rounded-xl bg-surface-container-lowest shadow-xl border border-outline-variant/20 flex flex-col gap-1">
                {COLUNAS.map((coluna, index) => (
                  <label key={coluna.label} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-container-low font-body-sm text-body-sm text-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visiveis[index]}
                      onChange={() => setVisiveis((current) => current.map((value, i) => i === index ? !value : value))}
                      className="accent-primary"
                    />
                    {coluna.label}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto mt-space-sm">
        <table className="w-full text-left border-collapse min-w-[1180px]">
          <thead>
            <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
              {colunasVisiveis.map((coluna) => (
                <th key={coluna.label} className="py-3 px-space-md whitespace-nowrap">{coluna.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-none font-body-md text-body-md text-on-surface">
            {records.map((record) => (
              <tr
                key={record.id}
                className={`transition-colors hover:bg-surface-container-low/60 ${
                  record.attention ? 'bg-error-container/10 hover:bg-error-container/20'
                    : record.zebra ? 'bg-surface-container-low/20' : ''
                }`}
              >
                {colunasVisiveis.map((coluna) => (
                  <td key={coluna.label} className="py-3.5 px-space-md">{coluna.cell(record, onAction)}</td>
                ))}
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={colunasVisiveis.length} className="py-10 text-center font-body-md text-body-md text-on-surface-variant">
                  Nenhum animal encontrado com os filtros atuais.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-space-md px-space-md py-3.5 bg-surface-container-low/40">
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          Mostrando {records.length} de {totalCount ?? records.length} animais • Página {page} de {totalPages}
        </span>
        {onPage && <Pagination page={page} totalPages={totalPages} onPage={onPage} />}
      </div>
    </section>
  );
};

export default WeighingTable;
