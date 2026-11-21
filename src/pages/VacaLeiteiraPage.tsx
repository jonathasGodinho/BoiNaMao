import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LeiteHeader } from '../components/leite/LeiteHeader';
import { LeiteKpis } from '../components/leite/LeiteKpis';
import { LeiteBanner } from '../components/leite/LeiteBanner';
import { RelatorioOrdenha } from '../components/leite/RelatorioOrdenha';
import { LeiteIndicators } from '../components/leite/LeiteIndicators';
import { LeiteFilters } from '../components/leite/LeiteFilters';
import { LeiteTable } from '../components/leite/LeiteTable';
import { LeiteDrawer, type OrdenhaDiariaPayload } from '../components/leite/LeiteDrawer';
import { CadastroVacaDrawer, type CadastroVacaPayload } from '../components/leite/CadastroVacaDrawer';
import { LeiteControleDrawer, type ControleLeiteiroPayload } from '../components/leite/LeiteControleDrawer';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { useAppToast } from '../hooks/useAppToast';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePagination } from '../hooks/usePagination';
import { usePersistentState } from '../hooks/usePersistentState';
import {
  leiteDrawer,
  leiteRecords,
  leiteTabs,
  leiteToasts,
  ordenhasDiarias,
  type EngordaKpi,
  type LeiteRecord,
  type OrdenhaDiaria,
} from '../data/mockData';
import { printReportPdf, recordsToReport } from '../utils/reports';

export interface VacaLeiteiraPageProps {
  readonly preview?: boolean;
}

const montarLabel = (iso: string): string => {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
};

export const VacaLeiteiraPage = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const [cows, setCows] = usePersistentState<readonly LeiteRecord[]>('boinamao-leite-rebanho', leiteRecords);
  const [registrosOrdenha, setRegistrosOrdenha] = usePersistentState<readonly OrdenhaDiaria[]>('boinamao-leite-ordenhas', ordenhasDiarias);
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('todos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cadastroOpen, setCadastroOpen] = useState(false);
  const [controleOpen, setControleOpen] = useState(false);
  const [controleTag, setControleTag] = useState<string | undefined>();
  const [ordenhaEdicao, setOrdenhaEdicao] = useState<OrdenhaDiaria | null>(null);
  const [detalhe, setDetalhe] = useState<{ record: LeiteRecord; saude: boolean } | null>(null);

  useEffect(() => {
    const acao = searchParams.get('acao');
    if (acao === 'ordenha') {
      const dataParam = searchParams.get('data');
      const registro = dataParam ? ordenhasDiarias.find((item) => item.date === dataParam) : undefined;
      setOrdenhaEdicao(registro ?? null);
      setDrawerOpen(true);
    }
    if (acao === 'cadastrar' || acao === 'vaca') {
      setCadastroOpen(true);
    }
  }, [searchParams]);

  const records = useMemo(() => {
    const term = query.trim().toLowerCase();
    return cows.filter((record) => {
      const matchesQuery = !term || [record.tag, record.breed, record.pasture, record.status]
        .some((value) => value.toLowerCase().includes(term));
      return matchesQuery && (activeTab === 'todos' || record.filters.includes(activeTab));
    });
  }, [cows, query, activeTab]);

  const totalPaginas = Math.max(1, Math.ceil(records.length / 5));
  const { page, goTo } = usePagination(totalPaginas);
  const paginaAtual = Math.min(page, totalPaginas);
  const registrosDaPagina = records.slice((paginaAtual - 1) * 5, paginaAtual * 5);

  const herdTotal = 120 + cows.length - leiteRecords.length;
  const tabs = useMemo(() => leiteTabs.map((tab) => tab.id === 'todos' ? { ...tab, badge: String(herdTotal) } : tab), [herdTotal]);
  const producaoDoDia = useMemo(() => {
    const ordenado = [...registrosOrdenha].sort((a, b) => a.date.localeCompare(b.date));
    return ordenado[ordenado.length - 1]?.liters ?? 2480;
  }, [registrosOrdenha]);

  const showToastTuple = useCallback((tuple: readonly [string, string, string]) => {
    showToast(tuple[0], tuple[1], tuple[2]);
  }, [showToast]);

  const openOrdenha = useCallback((registro?: OrdenhaDiaria) => {
    setOrdenhaEdicao(registro ?? null);
    setDrawerOpen(true);
  }, []);

  const handleSaveCadastro = useCallback((payload: CadastroVacaPayload) => {
    const emLactacao = payload.status === 'Em lactação';
    const preParto = payload.status === 'Pré-parto';
    const tag = payload.tag.startsWith('#') ? payload.tag : `#${payload.tag}`;
    const record: LeiteRecord = {
      id: tag.replace('#', ''),
      tag,
      breed: payload.breed,
      pasture: payload.pasture,
      days: emLactacao ? `${payload.days || '0'} dias` : '0 dias',
      currentMilk: emLactacao ? `${payload.milk || '0'} L/dia` : 'Aguardando parto',
      average305: '—',
      composition: 'A medir',
      ccs: '—',
      lastTest: '19/Mai/2026',
      status: emLactacao ? 'Em lactação • Novo cadastro' : preParto ? 'Pré-parto • Colostro' : 'Seca • Aguardando parto',
      statusTone: emLactacao ? 'success' : preParto ? 'warning' : 'neutral',
      priority: 'routine',
      note: payload.notes || `Nascida em ${payload.birth} • vinculada ao prontuário sanitário`,
      checks: payload.checks,
      filters: emLactacao ? ['todos', 'lactacao'] : preParto ? ['todos', 'parto'] : ['todos', 'secas'],
    };
    setCows((current) => [record, ...current]);
    setCadastroOpen(false);
    setActiveTab('todos');
    setQuery('');
    const pendente = registrar({
      modulo: 'Vaca Leiteira',
      titulo: 'Cadastro de vaca leiteira',
      detalhe: `${tag} • ${payload.breed} • ${payload.pasture}`,
      icone: 'pets',
      payload,
    });
    showToast(leiteToasts.cadastro[0], `${leiteToasts.cadastro[1]} ${tag} • ${payload.breed}.${pendente ? ' Pendente de sincronização.' : ''}`, leiteToasts.cadastro[2]);
  }, [registrar, showToast]);

  const exportarOrdenha = useCallback(() => {
    const total = registrosOrdenha.reduce((soma, registro) => soma + registro.liters, 0);
    printReportPdf({
      title: 'Relatório Diário de Ordenha',
      eyebrow: 'VACA LEITEIRA • ÚLTIMOS 30 DIAS',
      subtitle: `${registrosOrdenha.length} dias registrados • ${total.toLocaleString('pt-BR')} L no período`,
      lines: [`Média diária: ${(total / Math.max(registrosOrdenha.length, 1)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} L`, `Rebanho: ${herdTotal} vacas`],
      columns: ['Data', 'Litros', 'Observações'],
      rows: registrosOrdenha.map((registro) => [registro.label, `${registro.liters.toLocaleString('pt-BR')} L`, registro.notes]),
      filename: 'relatorio-ordenha-30-dias',
    });
    showToastTuple(leiteToasts.relatorio);
  }, [herdTotal, registrosOrdenha, showToastTuple]);

  const exportarRebanho = useCallback(() => {
    const report = recordsToReport(records);
    printReportPdf({
      title: 'Relatório do Rebanho Leiteiro',
      eyebrow: 'VACA LEITEIRA • CONTROLE DE PRODUÇÃO',
      subtitle: `${records.length} vacas no filtro atual de ${herdTotal} animais`,
      lines: [`Produção do último dia: ${producaoDoDia.toLocaleString('pt-BR')} L`, `${registrosOrdenha.length} dias de ordenha no período`],
      columns: report.columns,
      rows: report.rows,
      filename: 'relatorio-rebanho-leiteiro',
    });
    showToastTuple(leiteToasts.export);
  }, [herdTotal, producaoDoDia, records, registrosOrdenha.length, showToastTuple]);

  const handleSaveOrdenha = useCallback((payload: OrdenhaDiariaPayload) => {
    const data = payload.date || leiteDrawer.dateValue;
    const registro: OrdenhaDiaria = {
      id: `ordenha-${data}`,
      date: data,
      label: montarLabel(data),
      liters: Math.max(0, payload.liters),
      notes: payload.notes || 'Ordenha registrada no curral leiteiro',
      checks: payload.checks,
    };
    setRegistrosOrdenha((current) => {
      const atualizados = current.some((item) => item.date === data)
        ? current.map((item) => item.date === data ? registro : item)
        : [...current, registro];
      return [...atualizados].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
    });
    setDrawerOpen(false);
    setOrdenhaEdicao(null);
    const pendente = registrar({
      modulo: 'Vaca Leiteira',
      titulo: 'Ordenha do dia',
      detalhe: `${registro.label} • ${registro.liters.toLocaleString('pt-BR')} L`,
      icone: 'local_drink',
      payload,
    });
    showToast(leiteToasts.ordenha[0], `${leiteToasts.ordenha[1]} ${registro.label}: ${registro.liters.toLocaleString('pt-BR')} L.${pendente ? ' Pendente de sincronização.' : ''}`, leiteToasts.ordenha[2]);
  }, [registrar, showToast]);

  const openControle = useCallback((tag?: string) => {
    setControleTag(tag);
    setControleOpen(true);
  }, []);

  const handleSaveControle = useCallback((payload: ControleLeiteiroPayload) => {
    const data = payload.date || '2026-05-19';
    const [ano, mes, dia] = data.split('-');
    const label = dia && mes && ano ? `${dia}/${mes}/${ano}` : data;
    const gordura = payload.fat.trim() ? `${payload.fat.trim()}%` : '-';
    const proteina = payload.protein.trim() ? `${payload.protein.trim()}%` : '-';
    const composicao = payload.fat.trim() || payload.protein.trim() ? `${gordura} / ${proteina}` : 'A medir';
    const ccsValor = payload.ccs.trim();
    setCows((current) => current.map((cow) => cow.tag !== payload.tag ? cow : {
      ...cow,
      currentMilk: payload.milk.trim() ? `${payload.milk.trim()} L/dia` : cow.currentMilk,
      composition: composicao,
      ccs: ccsValor ? (ccsValor.includes('mil') ? ccsValor : `${ccsValor} mil`) : cow.ccs,
      lastTest: label,
      note: payload.notes.trim() || `Controle leiteiro registrado em ${label}`,
    }));
    setControleOpen(false);
    setControleTag(undefined);
    const pendente = registrar({
      modulo: 'Vaca Leiteira',
      titulo: 'Controle leiteiro (prova de produção)',
      detalhe: `${payload.tag} • ${payload.milk} L/dia • ${label}`,
      icone: 'science',
      payload,
    });
    showToast(
      leiteToasts.controle[0],
      `Prova de produção de ${payload.tag} registrada em ${label} (${payload.milk} L/dia). Calendário da safra atualizado.${pendente ? ' Pendente de sincronização.' : ''}`,
      leiteToasts.controle[2],
    );
  }, [registrar, showToast]);

  const detalheSections = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Vaca',
      rows: [
        { label: 'Brinco', value: detalhe.record.tag, icon: 'badge' },
        { label: 'Raça', value: detalhe.record.breed, icon: 'pets' },
        { label: 'Pastagem', value: detalhe.record.pasture, icon: 'grass' },
        { label: 'Lactação', value: detalhe.record.days, icon: 'calendar_month' },
      ],
    },
    {
      title: 'Produção',
      rows: [
        { label: 'Leite atual', value: detalhe.record.currentMilk, icon: 'local_drink' },
        { label: 'Média 305 dias', value: detalhe.record.average305, icon: 'show_chart' },
        { label: 'Composição', value: detalhe.record.composition, icon: 'science' },
        { label: 'Último teste', value: detalhe.record.lastTest, icon: 'event' },
      ],
    },
    {
      title: detalhe.saude ? 'Sanidade' : 'Situação',
      rows: [
        { label: 'Status', value: detalhe.record.status, icon: 'verified' },
        { label: 'CCS', value: detalhe.record.ccs === '—' ? '—' : `${detalhe.record.ccs} mil/mL`, icon: 'health_and_safety' },
        { label: 'Observações', value: detalhe.record.note, icon: 'notes' },
        ...(detalhe.record.checks ? [{ label: 'Checklist', value: `${detalhe.record.checks.filter(Boolean).length}/${detalhe.record.checks.length} itens confirmados`, icon: 'fact_check' }] : []),
      ],
    },
  ] : [], [detalhe]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <LeiteHeader
        onAction={(kind) => {
          if (kind === 'cadastrar') setCadastroOpen(true);
          if (kind === 'ordenha') openOrdenha();
          if (kind === 'controle') openControle();
          if (kind === 'export') exportarRebanho();
        }}
      />
      <LeiteKpis
        herdCount={herdTotal}
        dailyLitros={producaoDoDia}
        onSelect={(kpi: EngordaKpi) => showToast(
          kpi.label,
          `${kpi.id === 'rebanho' ? herdTotal : kpi.id === 'producao' ? producaoDoDia : kpi.value} ${kpi.unit} — ${kpi.details.map((detail) => `${detail.label}: ${detail.value}`).join(' · ')}`,
          kpi.icon,
        )}
      />
      <LeiteBanner
        onViewPending={() => {
          setActiveTab('lactacao');
          showToastTuple(leiteToasts.pending);
        }}
        onLaunchCollective={() => openOrdenha()}
      />
      <RelatorioOrdenha
        records={registrosOrdenha}
        onEditDay={(registro) => openOrdenha(registro)}
        onExport={exportarOrdenha}
      />
      <LeiteIndicators
        onSelectBreed={(breed) => showToast(leiteToasts.controle[0], `Raça ${breed} selecionada na produção leiteira.`, leiteToasts.controle[2])}
        onSelectProtocol={(title) => showToast(leiteToasts.controle[0], `Protocolo ${title}: prontuários sanitários atualizados.`, leiteToasts.controle[2])}
      />
      <LeiteFilters query={query} onQuery={setQuery} activeTab={activeTab} onTab={setActiveTab} visibleCount={records.length} tabs={tabs} />
      <LeiteTable
        records={registrosDaPagina}
        page={paginaAtual}
        totalPages={totalPaginas}
        totalCount={records.length}
        onAction={(record: LeiteRecord, kind) => {
          if (kind === 'controle') openControle(record.tag);
          if (kind === 'detail') setDetalhe({ record, saude: false });
          if (kind === 'health') setDetalhe({ record, saude: true });
        }}
        onPage={goTo}
      />
      <LeiteDrawer
        open={drawerOpen}
        initialDate={ordenhaEdicao?.date}
        initialLitros={ordenhaEdicao?.liters}
        initialNotes={ordenhaEdicao?.notes}
        onClose={() => {
          setDrawerOpen(false);
          setOrdenhaEdicao(null);
        }}
        onSave={handleSaveOrdenha}
      />
      <LeiteControleDrawer
        open={controleOpen}
        cows={cows}
        initialTag={controleTag}
        onClose={() => {
          setControleOpen(false);
          setControleTag(undefined);
        }}
        onSave={handleSaveControle}
      />
      <CadastroVacaDrawer
        open={cadastroOpen}
        onClose={() => setCadastroOpen(false)}
        onSave={handleSaveCadastro}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `${detalhe.saude ? 'Sanidade' : 'Ficha'} ${detalhe.record.tag}` : 'Ficha da Vaca'}
        subtitle={detalhe?.record.breed}
        icon={detalhe?.saude ? 'health_and_safety' : 'badge'}
        sections={detalheSections}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default VacaLeiteiraPage;
