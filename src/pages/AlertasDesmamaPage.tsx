import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DesmamaHeader } from '../components/desmama/DesmamaHeader';
import { DesmamaKpis } from '../components/desmama/DesmamaKpis';
import { DesmamaBanner } from '../components/desmama/DesmamaBanner';
import { DesmamaFilters } from '../components/desmama/DesmamaFilters';
import { DesmamaPlano } from '../components/desmama/DesmamaPlano';
import { DesmamaTable } from '../components/desmama/DesmamaTable';
import { DesmamaDrawer, type DesmamaAgendamentoPayload } from '../components/desmama/DesmamaDrawer';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { useAppToast } from '../hooks/useAppToast';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePagination } from '../hooks/usePagination';
import { usePersistentState } from '../hooks/usePersistentState';
import { desmamaChecklist, desmamaRecords, desmamaTabs, desmamaToasts, type DesmamaAlert, type EngordaKpi } from '../data/mockData';
import { printReportPdf, recordsToReport } from '../utils/reports';

export interface AlertasDesmamaPageProps {
  readonly preview?: boolean;
}

export const AlertasDesmamaPage = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('todos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [checklist, setChecklist] = usePersistentState<readonly boolean[]>('boinamao-desmama-checklist', desmamaChecklist.map((item) => item.done));
  const [agendamentos, setAgendamentos] = usePersistentState<readonly DesmamaAgendamentoPayload[]>('boinamao-desmama-agendamentos', []);
  const [itens, setItens] = usePersistentState<readonly DesmamaAlert[]>('boinamao-desmama-registros', desmamaRecords);
  const [detalhe, setDetalhe] = useState<DesmamaAlert | null>(null);

  useEffect(() => {
    if (searchParams.get('acao') === 'agendar') {
      setSelectedTag(searchParams.get('brinco') ?? '');
      setDrawerOpen(true);
    }
  }, [searchParams]);

  const records = useMemo(() => {
    const term = query.trim().toLowerCase();
    return itens.filter((record) => {
      const matchesQuery = !term || [record.tag, record.motherTag, record.breed, record.destination, record.pasture]
        .some((value) => value.toLowerCase().includes(term));
      return matchesQuery && (activeTab === 'todos' || record.filters.includes(activeTab));
    });
  }, [itens, query, activeTab]);

  const contagens = useMemo(() => {
    const tabCounts = Object.fromEntries(desmamaTabs.map((tab) => [
      tab.id,
      itens.filter((item) => item.filters.includes(tab.id)).length,
    ])) as Record<string, number>;
    const additions = Object.fromEntries(desmamaTabs.map((tab) => [
      tab.id,
      tabCounts[tab.id] - desmamaRecords.filter((item) => item.filters.includes(tab.id)).length,
    ])) as Record<string, number>;
    const pendencias = desmamaChecklist.length - checklist.filter(Boolean).length;
    return {
      tabs: desmamaTabs.map((tab) => ({
        ...tab,
        badge: tab.id === 'atencao' ? String(pendencias)
          : String(Number(tab.badge) + (additions[tab.id] ?? 0)),
      })),
      kpis: {
        janela: String(18 + (itens.length - desmamaRecords.length)),
        prontos: String(12 + (additions.pronto ?? 0)),
        pendencias: String(pendencias),
      } as Record<string, string>,
    };
  }, [checklist, itens]);

  const totalPaginas = Math.max(1, Math.ceil(records.length / 5));
  const { page, goTo } = usePagination(totalPaginas);
  const paginaAtual = Math.min(page, totalPaginas);
  const registrosDaPagina = records.slice((paginaAtual - 1) * 5, paginaAtual * 5);

  const openSchedule = useCallback((tag = '') => {
    setSelectedTag(tag);
    setDrawerOpen(true);
  }, []);

  const registrarPesagem = useCallback((record: DesmamaAlert) => {
    const peso = window.prompt(`Nova pesagem de ${record.tag} (kg):`, '180');
    if (!peso || !Number.isFinite(Number(peso))) return;
    setItens((current) => current.map((item) => item.id === record.id
      ? { ...item, weight: `${peso} kg`, gmd: '0,95 kg/dia', score: '3,8' }
      : item));
    showToast(desmamaToasts.weigh[0], `${desmamaToasts.weigh[1]} Cria ${record.tag}: ${peso} kg.`, desmamaToasts.weigh[2]);
  }, [setItens, showToast]);

  const showToastTuple = useCallback((tuple: readonly [string, string, string]) => {
    showToast(tuple[0], tuple[1], tuple[2]);
  }, [showToast]);

  const exportarRelatorio = useCallback(() => {
    const report = recordsToReport(records);
    printReportPdf({
      title: 'Relatório de Alertas de Desmama',
      eyebrow: 'DESMAMA • JANELA MAI/JUN 2026',
      subtitle: `${records.length} crias no filtro atual • ${agendamentos.length} apartamentos agendados nesta sessão`,
      lines: [
        `${checklist.filter(Boolean).length}/${checklist.length} itens do checklist concluídos`,
        ...agendamentos.map((item) => `${item.tag}: ${item.date} ${item.time} • ${item.curral} • ${item.destination}`),
      ],
      columns: report.columns,
      rows: report.rows,
      filename: 'relatorio-desmama',
    });
    showToastTuple(desmamaToasts.export);
  }, [agendamentos, checklist, records, showToastTuple]);

  const handleSaveAgendamento = useCallback((payload: DesmamaAgendamentoPayload) => {
    setAgendamentos((current) => [...current, payload]);
    setDrawerOpen(false);
    const pendente = registrar({
      modulo: 'Alertas de Desmama',
      titulo: 'Apartação agendada no curral',
      detalhe: `${payload.tag} • ${payload.date} às ${payload.time} • ${payload.curral}`,
      icone: 'event',
      payload,
    });
    showToast(
      desmamaToasts.schedule[0],
      `${payload.tag} • ${payload.date} às ${payload.time} • ${payload.curral} → ${payload.destination}.${pendente ? ' Pendente de sincronização.' : ''}`,
      desmamaToasts.schedule[2],
    );
  }, [registrar, showToast]);

  const detalheSections = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Cria',
      rows: [
        { label: 'Brinco', value: detalhe.tag, icon: 'badge' },
        { label: 'Matriz', value: `${detalhe.motherTag} • ${detalhe.breed}`, icon: 'pets' },
        { label: 'Nascimento', value: `${detalhe.birth} • ${detalhe.age}`, icon: 'calendar_month' },
      ],
    },
    {
      title: 'Pesagem e Manejo',
      rows: [
        { label: 'Peso / GMD', value: `${detalhe.weight} • ${detalhe.gmd}`, icon: 'scale' },
        { label: 'ECC', value: detalhe.score, icon: 'monitor_weight' },
        { label: 'Pastagem', value: detalhe.pasture, icon: 'grass' },
        { label: 'Destino', value: `${detalhe.destination} • ${detalhe.note}`, icon: 'fence' },
      ],
    },
    {
      title: 'Prioridade',
      rows: [
        { label: 'Status', value: detalhe.status, icon: 'verified' },
        { label: 'Nível', value: detalhe.priority === 'critical' ? 'Crítica' : detalhe.priority === 'high' ? 'Alta' : 'Rotina', icon: 'priority_high' },
      ],
    },
  ] : [], [detalhe]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <DesmamaHeader
        onAction={(kind) => {
          if (kind === 'schedule') openSchedule();
          if (kind === 'weigh' && records[0]) registrarPesagem(records[0]);
          if (kind === 'export') exportarRelatorio();
        }}
      />
      <DesmamaKpis
        valueOverrides={contagens.kpis}
        onSelect={(kpi: EngordaKpi) => showToast(kpi.label, `${contagens.kpis[kpi.id] ?? kpi.value} ${kpi.unit} — ${kpi.details.map((detail) => `${detail.label}: ${detail.value}`).join(' · ')}`, kpi.icon)}
      />
      <DesmamaBanner
        onViewList={() => setActiveTab('todos')}
        onOpenCurral={() => openSchedule()}
      />
      <DesmamaPlano
        done={checklist}
        agendamentos={agendamentos}
        onToggleCheck={(index, label) => {
          setChecklist((current) => current.map((value, i) => i === index ? !value : value));
          showToast(desmamaToasts.done[0], `Item "${label}" atualizado no plano de manejo.`, desmamaToasts.done[2]);
        }}
      />
      <DesmamaFilters query={query} onQuery={setQuery} activeTab={activeTab} onTab={setActiveTab} visibleCount={records.length} tabs={contagens.tabs} />
      <DesmamaTable
        records={registrosDaPagina}
        page={paginaAtual}
        totalPages={totalPaginas}
        totalCount={records.length}
        onAction={(record: DesmamaAlert, kind) => {
          if (kind === 'schedule') openSchedule(record.tag);
          if (kind === 'weigh') registrarPesagem(record);
          if (kind === 'detail') setDetalhe(record);
        }}
        onPage={goTo}
      />
      <DesmamaDrawer
        open={drawerOpen}
        recordTag={selectedTag}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveAgendamento}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Ficha ${detalhe.tag}` : 'Ficha da Cria'}
        subtitle={detalhe?.motherTag}
        icon="badge"
        sections={detalheSections}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default AlertasDesmamaPage;
