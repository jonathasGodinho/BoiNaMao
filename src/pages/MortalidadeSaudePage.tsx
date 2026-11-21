import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SaudeHeader } from '../components/saude/SaudeHeader';
import { SaudeKpis } from '../components/saude/SaudeKpis';
import { SaudeBanner } from '../components/saude/SaudeBanner';
import { SaudeIndicators } from '../components/saude/SaudeIndicators';
import { SaudeFilters } from '../components/saude/SaudeFilters';
import { SaudeTable } from '../components/saude/SaudeTable';
import { SaudeDrawer, type SaudeBaixaPayload } from '../components/saude/SaudeDrawer';
import { SaudeProtocoloDrawer, type SaudeProtocoloPayload } from '../components/saude/SaudeProtocoloDrawer';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { useAppToast } from '../hooks/useAppToast';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePagination } from '../hooks/usePagination';
import { usePersistentState } from '../hooks/usePersistentState';
import { saudeProtocols, saudeRecords, saudeTabs, saudeToasts, type EngordaKpi, type SaudeProtocol, type SaudeRecord } from '../data/mockData';
import { printReportPdf, recordsToReport } from '../utils/reports';

export interface MortalidadeSaudePageProps {
  readonly preview?: boolean;
}

export const MortalidadeSaudePage = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const [items, setItems] = usePersistentState<readonly SaudeRecord[]>('boinamao-saude-registros', saudeRecords);
  const [protocolos, setProtocolos] = usePersistentState<readonly SaudeProtocol[]>('boinamao-saude-protocolos', saudeProtocols);
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('todos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [protocoloDrawerOpen, setProtocoloDrawerOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [laudo, setLaudo] = useState<SaudeRecord | null>(null);

  useEffect(() => {
    if (searchParams.get('acao') === 'baixa') {
      setSelectedTag(searchParams.get('brinco') ?? '');
      setDrawerOpen(true);
    }
  }, [searchParams]);

  const records = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((record) => {
      const matchesQuery = !term || [record.tag, record.category, record.diagnosis, record.vet, record.location]
        .some((value) => value.toLowerCase().includes(term));
      return matchesQuery && (activeTab === 'todos' || record.filters.includes(activeTab));
    });
  }, [items, query, activeTab]);

  const contagens = useMemo(() => {
    const additions = Object.fromEntries(saudeTabs.map((tab) => [
      tab.id,
      items.filter((item) => item.filters.includes(tab.id)).length
        - saudeRecords.filter((item) => item.filters.includes(tab.id)).length,
    ])) as Record<string, number>;
    return {
      tabs: saudeTabs.map((tab) => ({
        ...tab,
        badge: String(Number(tab.badge) + (additions[tab.id] ?? 0)),
      })),
      kpis: {
        'baixas-mes': String(3 + (additions.baixas ?? 0)),
        enfermaria: String(7 + (additions.enfermaria ?? 0)),
      } as Record<string, string>,
    };
  }, [items]);

  const totalPaginas = Math.max(1, Math.ceil(records.length / 5));
  const { page, goTo } = usePagination(totalPaginas);
  const paginaAtual = Math.min(page, totalPaginas);
  const registrosDaPagina = records.slice((paginaAtual - 1) * 5, paginaAtual * 5);

  const openDrawer = useCallback((tag = '') => {
    setSelectedTag(tag);
    setDrawerOpen(true);
  }, []);

  const showToastTuple = useCallback((tuple: readonly [string, string, string]) => {
    showToast(tuple[0], tuple[1], tuple[2]);
  }, [showToast]);

  const exportarRelatorio = useCallback(() => {
    const report = recordsToReport(records);
    printReportPdf({
      title: 'Relatório de Mortalidade & Saúde',
      eyebrow: 'SANIDADE • SAFRA 2025/2026 • MAI/2026',
      subtitle: `${records.length} atendimentos/baixas no filtro atual de ${items.length} registros`,
      lines: ['Inventário sanitário atualizado', 'Laudos e protocolos vinculados ao prontuário'],
      columns: report.columns,
      rows: report.rows,
      filename: 'relatorio-mortalidade-saude',
    });
    showToastTuple(saudeToasts.export);
  }, [items.length, records, showToastTuple]);

  const handleSaveBaixa = useCallback((payload: SaudeBaixaPayload) => {
    const critico = payload.severity.toLowerCase().startsWith('cr');
    const alto = payload.severity.toLowerCase().startsWith('al') || payload.severity.toLowerCase().startsWith('el');
    const novoRegistro: SaudeRecord = {
      id: `baixa-${Date.now()}`,
      tag: payload.tag || 'Sem identificação',
      category: 'Rebanho geral',
      breed: '-',
      event: 'Baixa / óbito registrado',
      eventDate: payload.date,
      diagnosis: payload.cause,
      cause: payload.cause,
      location: payload.destination,
      vet: payload.vet,
      status: 'Baixa confirmada',
      statusTone: 'error',
      severity: critico ? 'critical' : alto ? 'high' : 'routine',
      note: payload.notes || `Checklist: ${payload.checks.filter(Boolean).length}/${payload.checks.length} itens confirmados`,
      checks: payload.checks,
      filters: ['todos', 'baixas', payload.cause],
    };
    setItems((current) => [novoRegistro, ...current]);
    setDrawerOpen(false);
    const pendente = registrar({
      modulo: 'Mortalidade & Saúde',
      titulo: 'Baixa / óbito no curral',
      detalhe: `${novoRegistro.tag} • ${novoRegistro.diagnosis} • Resp.: ${payload.vet}`,
      icone: 'report',
      payload,
    });
    showToast(
      saudeToasts.baixa[0],
      `${novoRegistro.tag} • ${novoRegistro.diagnosis} • ${novoRegistro.location} • Resp.: ${payload.vet}. Inventário e prontuário atualizados.${pendente ? ' Pendente de sincronização.' : ''}`,
      saudeToasts.baixa[2],
    );
  }, [registrar, showToast]);

  const handleSaveProtocolo = useCallback((payload: SaudeProtocoloPayload) => {
    const novo: SaudeProtocol = {
      title: payload.title,
      detail: payload.detail,
      next: payload.next,
      icon: payload.icon,
      tone: payload.tone,
      notes: payload.notes,
    };
    setProtocolos((current) => [novo, ...current]);
    setProtocoloDrawerOpen(false);
    const pendente = registrar({
      modulo: 'Mortalidade & Saúde',
      titulo: 'Novo protocolo sanitário',
      detalhe: `${novo.title} • ${novo.detail} • ${novo.next}`,
      icone: novo.icon,
      payload,
    });
    showToast(
      saudeToasts.protocol[0],
      `${novo.title} adicionado aos protocolos ativos e ao calendário sanitário da safra.${pendente ? ' Pendente de sincronização.' : ''}`,
      saudeToasts.protocol[2],
    );
  }, [registrar, showToast]);

  const handleTableAction = useCallback((record: SaudeRecord, kind: string) => {
    if (kind === 'baixa') {
      openDrawer(record.tag);
      return;
    }
    if (kind === 'treat') {
      setItems((current) => current.map((item) => item.id === record.id
        ? { ...item, status: 'Em tratamento', statusTone: 'warning', note: `Atendimento registrado em ${new Date().toLocaleDateString('pt-BR')}` }
        : item));
      showToast(saudeToasts.treat[0], `Atendimento de ${record.diagnosis} registrado para ${record.tag}.`, saudeToasts.treat[2]);
      return;
    }
    setLaudo(record);
  }, [openDrawer, showToast]);

  const laudoSections = useMemo<readonly DetailSection[]>(() => laudo ? [
    {
      title: 'Atendimento',
      rows: [
        { label: 'Animal', value: `${laudo.tag} • ${laudo.category}`, icon: 'badge' },
        { label: 'Evento', value: `${laudo.event} • ${laudo.eventDate}`, icon: 'event' },
        { label: 'Raça', value: laudo.breed, icon: 'pets' },
        { label: 'Local', value: laudo.location, icon: 'place' },
      ],
    },
    {
      title: 'Diagnóstico',
      rows: [
        { label: 'Diagnóstico', value: laudo.diagnosis, icon: 'medical_services' },
        { label: 'Responsável', value: laudo.vet, icon: 'person' },
        { label: 'Severidade', value: laudo.severity === 'critical' ? 'Crítico' : laudo.severity === 'high' ? 'Atenção' : 'Rotina', icon: 'priority_high' },
        { label: 'Evolução', value: laudo.status, icon: 'verified' },
        { label: 'Observações', value: laudo.note, icon: 'notes' },
        ...(laudo.checks ? [{ label: 'Checklist', value: `${laudo.checks.filter(Boolean).length}/${laudo.checks.length} itens confirmados`, icon: 'fact_check' }] : []),
      ],
    },
  ] : [], [laudo]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <SaudeHeader
        onAction={(kind) => {
          if (kind === 'baixa') openDrawer();
          if (kind === 'protocolo') setProtocoloDrawerOpen(true);
          if (kind === 'export') exportarRelatorio();
        }}
      />
      <SaudeKpis
        valueOverrides={contagens.kpis}
        onSelect={(kpi: EngordaKpi) => showToast(kpi.label, `${contagens.kpis[kpi.id] ?? kpi.value} ${kpi.unit} - ${kpi.details.map((detail) => `${detail.label}: ${detail.value}`).join(' • ')}`, kpi.icon)}
      />
      <SaudeBanner
        onViewPending={() => setActiveTab('vacinas')}
        onLaunchDose={() => setProtocoloDrawerOpen(true)}
      />
      <SaudeIndicators
        protocols={protocolos}
        onSelectCause={(label) => showToast(saudeToasts.laudo[0], `Causa selecionada: ${label}. ${saudeToasts.laudo[1]}`, saudeToasts.laudo[2])}
        onSelectProtocol={(title) => showToast('Protocolo Sanitário', `Protocolo ${title}: acompanhamento no calendário sanitário da safra.`, 'vaccines')}
      />
      <SaudeFilters query={query} onQuery={setQuery} activeTab={activeTab} onTab={setActiveTab} visibleCount={records.length} tabs={contagens.tabs} />
      <SaudeTable
        records={registrosDaPagina}
        page={paginaAtual}
        totalPages={totalPaginas}
        totalCount={records.length}
        onAction={handleTableAction}
        onPage={goTo}
      />
      <SaudeDrawer
        open={drawerOpen}
        recordTag={selectedTag}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveBaixa}
      />
      <SaudeProtocoloDrawer
        open={protocoloDrawerOpen}
        onClose={() => setProtocoloDrawerOpen(false)}
        onSave={handleSaveProtocolo}
      />
      <DetailDrawer
        open={Boolean(laudo)}
        title={laudo ? `Laudo ${laudo.tag}` : 'Laudo Veterinário'}
        subtitle={laudo?.diagnosis}
        icon="description"
        sections={laudoSections}
        onClose={() => setLaudo(null)}
      />
    </div>
  );
};

export default MortalidadeSaudePage;
