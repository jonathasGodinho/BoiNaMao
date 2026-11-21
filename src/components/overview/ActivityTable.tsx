import { useMemo, useState } from 'react';
import {
  activityColumns, activityRecords, activityTabs,
  type ActivityRecord,
} from '../../data/mockData';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { Tabs } from '../ui/Tabs';

export interface ActivityTableProps {
  readonly records: readonly ActivityRecord[];
  readonly onExport: () => void;
  readonly onShare: () => void;
  readonly onSelect: (record: ActivityRecord) => void;
}

const ID_TONES: Readonly<Record<string, string>> = {
  '4092': 'bg-surface-container-high text-primary',
  '3812': 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  'L-14': 'bg-surface-container-high text-primary',
  '2904': 'bg-error-container text-on-error-container',
  '3840': 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

const POR_PAGINA = 5;

export const ActivityTable = ({ records, onExport, onShare, onSelect }: ActivityTableProps) => {
  const [activeTab, setActiveTab] = useState(0);
  const [page, setPage] = useState(1);

  const filtrados = useMemo(() => records.filter((record) => {
    if (activeTab === 1) return record.category.includes('Bezerro') && !record.category.includes('9 meses');
    if (activeTab === 2) return record.metric.includes('kg/dia') || record.note.includes('GMD') || record.category.includes('Confinamento');
    if (activeTab === 3) return record.category.includes('9 meses');
    return true;
  }), [activeTab, records]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const paginaAtual = Math.min(page, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);

  return (
    <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
      <div className="p-space-md lg:p-space-lg flex flex-col md:flex-row md:items-center justify-between gap-space-md">
        <div>
          <h2 className="font-headline-md text-headline-md text-primary">Atividades Operacionais & Fila de Manejo</h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Lançamentos registrados via aplicativo no curral e sincronizados no servidor.
          </p>
        </div>
        <Tabs tabs={activityTabs.map((tab) => typeof tab === 'string' ? { label: tab } : tab)} active={activeTab} onChange={(value) => { setActiveTab(value); setPage(1); }} />
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[880px]">
          <thead>
            <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
              {activityColumns.map((column) => (
                <th key={column} className="py-3 px-space-md whitespace-nowrap">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody className="text-on-surface font-body-md text-body-md">
            {visiveis.length === 0 && (
              <tr>
                <td colSpan={activityColumns.length} className="py-10 text-center font-body-md text-body-md text-on-surface-variant">
                  Nenhuma atividade neste filtro.
                </td>
              </tr>
            )}
            {visiveis.map((record) => (
              <tr
                key={record.id}
                onClick={() => onSelect(record)}
                className={`cursor-pointer transition-colors ${record.highlighted ? 'bg-tertiary-fixed/15 hover:bg-tertiary-fixed/25' : 'hover:bg-surface-container-low/60'}`}
              >
                <td className="py-3.5 px-space-md">
                  <span className="flex items-center gap-space-sm">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-code-tabular font-bold text-label-sm shrink-0 ${ID_TONES[record.id] ?? 'bg-surface-container-high text-primary'}`}>
                      {record.code}
                    </span>
                    <span className="flex flex-col">
                      <span className="font-label-md text-label-md font-semibold whitespace-nowrap">{record.title}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.subtitle}</span>
                    </span>
                  </span>
                </td>
                <td className="py-3.5 px-space-md">
                  <span className="flex flex-col whitespace-nowrap">
                    <span>{record.category}</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{record.breed}</span>
                  </span>
                </td>
                <td className="py-3.5 px-space-md">
                  <span className="inline-flex items-center gap-1 font-body-sm text-body-sm whitespace-nowrap">
                    <span className={`w-2 h-2 rounded-full ${record.locationDot}`} />
                    {record.location}
                  </span>
                </td>
                <td className="py-3.5 px-space-md whitespace-nowrap">{record.date}</td>
                <td className="py-3.5 px-space-md text-right">
                  <span className="font-code-tabular font-bold text-primary whitespace-nowrap">{record.metric}</span>
                  <span className="block font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">{record.note}</span>
                </td>
                <td className="py-3.5 px-space-md text-center">
                  <Badge tone={record.status.tone} icon={record.status.icon} className="whitespace-nowrap">
                    {record.status.label}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-sm font-body-sm text-body-sm text-on-surface-variant">
        <span>Mostrando {visiveis.length} de {filtrados.length} atividades{records.length !== activityRecords.length ? ` (${records.length} no filtro de localização)` : ''}</span>
        <div className="flex items-center gap-space-sm">
          <button type="button" onClick={onExport} className="inline-flex items-center gap-1 font-label-md text-label-md text-primary hover:underline">
            <Icon name="picture_as_pdf" size={16} />
            Exportar PDF
          </button>
          <button type="button" onClick={onShare} className="inline-flex items-center gap-1 font-label-md text-label-md text-primary hover:underline">
            <Icon name="share" size={16} />
            Compartilhar
          </button>
          <span>•</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={paginaAtual <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
              aria-label="Página anterior"
            >
              <Icon name="chevron_left" size={18} />
            </button>
            {Array.from({ length: totalPaginas }, (_, index) => index + 1).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                className={`px-2.5 py-1 rounded font-code-tabular text-label-sm ${paginaAtual === item ? 'bg-surface-container-lowest text-primary font-bold shadow-sm' : 'text-on-surface-variant hover:bg-surface-container'}`}
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              disabled={paginaAtual >= totalPaginas}
              onClick={() => setPage((current) => Math.min(totalPaginas, current + 1))}
              className="w-8 h-8 rounded flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
              aria-label="Próxima página"
            >
              <Icon name="chevron_right" size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ActivityTable;
