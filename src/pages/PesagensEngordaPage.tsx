import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EngordaHeader } from '../components/engorda/EngordaHeader';
import { EngordaFilters } from '../components/engorda/EngordaFilters';
import { EngordaKpis } from '../components/engorda/EngordaKpis';
import { PhaseBanner } from '../components/engorda/PhaseBanner';
import { WeighingTable } from '../components/engorda/WeighingTable';
import { CurralDrawer, type CurralPayload } from '../components/engorda/CurralDrawer';
import { GrupoAnimaisDrawer } from '../components/engorda/GrupoAnimaisDrawer';
import { FechamentoLoteDrawer } from '../components/engorda/FechamentoLoteDrawer';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { Icon } from '../components/ui/Icon';
import { useAppToast } from '../hooks/useAppToast';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePagination } from '../hooks/usePagination';
import { usePersistentState } from '../hooks/usePersistentState';
import {
  engordaFilters,
  fechamentoLote,
  grupoAbate,
  toastMessages,
  weighingRecords,
  type FechamentoSimulacao,
  type GrupoAbateAnimal,
  type WeighingRecord,
} from '../data/mockData';
import { downloadCsv, printReportPdf, recordsToReport } from '../utils/reports';

export interface PesagensEngordaPageProps {
  readonly preview?: boolean;
}

const numero = (valor: string): number => Number(valor.replace(',', '.')) || 0;
const decimal = (valor: number, casas = 1): string => valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const PesagensEngordaPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const [items, setItems] = usePersistentState<readonly WeighingRecord[]>('boinamao-engorda-pesagens', weighingRecords);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedWeight, setSelectedWeight] = useState<string | undefined>();
  const [selectedGmd, setSelectedGmd] = useState<string | undefined>();
  const [detalhe, setDetalhe] = useState<{ record: WeighingRecord; kind: 'history' | 'more' } | null>(null);
  const [grupoOpen, setGrupoOpen] = useState(false);
  const [fechamentoOpen, setFechamentoOpen] = useState(false);
  const [agendados, setAgendados] = usePersistentState<readonly string[]>('boinamao-engorda-agendados', []);
  const [fechamento, setFechamento] = usePersistentState<FechamentoSimulacao | null>('boinamao-fechamento-lote', null);
  const [query, setQuery] = useState('');
  const [phase, setPhase] = useState(0);
  const [round, setRound] = useState<string>(engordaFilters.roundOptions[0]);
  const [lot, setLot] = useState<string>(engordaFilters.lotOptions[0]);

  useEffect(() => {
    const acao = searchParams.get('acao');
    if (acao === 'pesagem') setDrawerOpen(true);
    if (acao === 'grupo') setGrupoOpen(true);
    if (acao === 'fechamento') setFechamentoOpen(true);
  }, [searchParams]);

  const records = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter((record) => {
      const matchesQuery = !term || [record.tag, record.tagLabel, record.breed, record.phase]
        .some((value) => value.toLowerCase().includes(term));
      const matchesPhase = phase === 0
        || (phase === 1 && record.dailyGainTone === 'success')
        || (phase === 2 && (record.dailyGainTone === 'error' || record.dailyGainTone === 'neutral'))
        || (phase === 3 && record.phaseTone === 'warning');
      const matchesRound = round === engordaFilters.roundOptions[0]
        || (round === engordaFilters.roundOptions[1] && record.dailyGainTone === 'success')
        || (round === engordaFilters.roundOptions[2] && record.dailyGainTone !== 'success');
      const matchesLot = lot === engordaFilters.lotOptions[0]
        || (lot === engordaFilters.lotOptions[1] && record.breed.toLowerCase().includes('nelore') && record.phase.includes('Recria'))
        || (lot === engordaFilters.lotOptions[2] && record.phase.includes('Pasto'));
      return matchesQuery && matchesPhase && matchesRound && matchesLot;
    });
  }, [items, query, phase, round, lot]);

  const totalPaginas = Math.max(1, Math.ceil(records.length / 5));
  const { page, goTo } = usePagination(totalPaginas);
  const paginaAtual = Math.min(page, totalPaginas);
  const registrosDaPagina = records.slice((paginaAtual - 1) * 5, paginaAtual * 5);

  const openDrawer = useCallback((tag = '', weight?: string, gmd?: string) => {
    setSelectedTag(tag);
    setSelectedWeight(weight);
    setSelectedGmd(gmd);
    setDrawerOpen(true);
  }, []);

  const exportarPdf = useCallback(() => {
    const report = recordsToReport(records);
    printReportPdf({
      title: 'Boletim de Desempenho — Pesagens & Engorda',
      eyebrow: 'ENGORDA • RODADA #08 • MAI/2026',
      subtitle: `${records.length} animais no filtro atual de ${items.length} registros`,
      lines: [round, lot, 'Balança Tru-Test XR5000', 'GMD calculado em 28 dias', `Filtro de fase: ${phase === 0 ? 'todas' : phase}`],
      columns: report.columns,
      rows: report.rows,
      filename: 'boletim-desempenho-engorda',
    });
    showToast(toastMessages.exportTitle, 'Boletim enviado para impressão/PDF.', 'picture_as_pdf');
  }, [items.length, lot, phase, records, round, showToast]);

  const exportarCsv = useCallback(() => {
    const report = recordsToReport(records);
    downloadCsv('pesagens-engorda.csv', report.columns, report.rows);
    showToast(toastMessages.exportTitle, `${records.length} pesagens exportadas em planilha CSV.`, 'file_download');
  }, [records, showToast]);

  const handleRowAction = useCallback((record: WeighingRecord, action: string) => {
    if (action === 'weigh') {
      openDrawer(record.tag, undefined, record.dailyGain);
      return;
    }
    if (action === 'health') {
      navigate(`/mortalidade-saude?acao=baixa&brinco=${encodeURIComponent(record.tag)}`);
      return;
    }
    if (action === 'history' || action === 'more') setDetalhe({ record, kind: action });
  }, [navigate, openDrawer, showToast]);

  const handleSavePesagem = useCallback((payload: CurralPayload) => {
    const entrada = numero(payload.weight);
    const anterior = items.find((item) => item.tag === payload.tag);
    const anteriorPeso = numero(anterior?.currentWeight ?? '0');
    const ganho = anterior ? entrada - anteriorPeso : 0;
    const ganhoDiario = ganho / 28;
    const atualizado: WeighingRecord = anterior ? {
      ...anterior,
      previousWeight: anterior.currentWeight,
      previousArroba: anterior.currentArroba,
      currentWeight: `${entrada.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`,
      currentArroba: payload.arroba,
      gain: `${ganho >= 0 ? '+' : ''}${ganho.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`,
      dailyGain: `${ganhoDiario.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} kg/dia`,
      dailyGainNote: `Fase ${payload.phase} • ESC ${payload.bodyScore}`,
      dailyGainTone: ganhoDiario >= 0.7 ? 'success' : ganhoDiario >= 0 ? 'neutral' : 'error',
      bodyScore: payload.bodyScore,
      checks: payload.checks,
    } : {
      id: `pesagem-${Date.now()}`,
      tag: payload.tag,
      tagLabel: payload.tag,
      breed: 'Rebanho geral',
      phase: payload.phase,
      phaseTone: 'neutral',
      previousWeight: '0 kg',
      previousArroba: '0,00 @',
      currentWeight: `${entrada.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`,
      currentArroba: payload.arroba,
      gain: `+${entrada.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`,
      dailyGain: '0,00 kg/dia',
      dailyGainNote: `Primeira pesagem • ESC ${payload.bodyScore}`,
      dailyGainTone: 'neutral',
      cost: 'R$ 0,00',
      bodyScore: payload.bodyScore,
      checks: payload.checks,
    };
    setItems((current) => anterior
      ? current.map((item) => item.id === anterior.id ? atualizado : item)
      : [atualizado, ...current]);
    setDrawerOpen(false);
    const pendente = registrar({
      modulo: 'Pesagens & Engorda',
      titulo: 'Pesagem no curral',
      detalhe: `${payload.tag} • ${payload.weight} kg • ${payload.arroba} @ • ${payload.phase}`,
      icone: 'scale',
      payload,
    });
    showToast(toastMessages.weighTitle, `${payload.tag}: ${payload.weight} kg / ${payload.arroba} @ salvos na fase ${payload.phase}.${pendente ? ' Pendente de sincronização.' : ''}`, 'done_all');
  }, [items, registrar, showToast]);

  const exportarGrupo = useCallback((animais: readonly GrupoAbateAnimal[]) => {
    const colunas = ['Brinco', 'Raça', 'Peso (kg)', 'Arroba', 'GMD (kg/dia)', 'ECC', 'Dias p/ abate', 'Situação'];
    const linhas = animais.map((animal) => [
      animal.tag,
      animal.breed,
      decimal(animal.weightKg),
      decimal(animal.arroba, 2),
      decimal(animal.gmd, 2),
      animal.score,
      String(animal.daysToSlaughter),
      agendados.includes(animal.tag) ? 'Agendado' : animal.daysToSlaughter === 0 ? 'Pronto p/ abate' : 'Em acabamento',
    ]);
    downloadCsv('animais-grupo-confinamento-b3.csv', colunas, linhas);
    showToast(toastMessages.exportTitle, `${animais.length} animais do grupo exportados em planilha CSV.`, 'file_download');
  }, [agendados, showToast]);

  const exportarSimulacao = useCallback((simulacao: FechamentoSimulacao) => {
    printReportPdf({
      title: 'Simulação de Fechamento de Lote — Confinamento B3',
      eyebrow: fechamentoLote.eyebrow,
      subtitle: `${simulacao.animals} animais • escala prevista em ${simulacao.slaughterDate} • ${simulacao.frigorifico}`,
      lines: [
        `Prazo: ${simulacao.days} dias`,
        `Preço/@: ${moeda(simulacao.price)}`,
        `Custo/@: ${moeda(simulacao.cost)}`,
        `GMD projetado: ${decimal(simulacao.gmd, 2)} kg/dia`,
        `Receita bruta: ${moeda(simulacao.revenue)}`,
        `Margem bruta: ${moeda(simulacao.margin)} (${decimal(simulacao.marginPercent)}%)`,
      ],
      columns: ['Indicador', 'Situação Atual', 'Projeção'],
      rows: [
        ['Animais', `${simulacao.animals} cab.`, `${simulacao.animals} cab.`],
        ['Peso médio (kg)', decimal(simulacao.currentWeightAvg), decimal(simulacao.projectedWeightAvg)],
        ['Arroba média (@)', decimal(simulacao.currentArrobaAvg, 2), decimal(simulacao.projectedArrobaAvg, 2)],
        ['Total de arrobas (@)', decimal(simulacao.currentArrobaAvg * simulacao.animals), decimal(simulacao.totalArrobas)],
      ],
      filename: 'simulacao-fechamento-lote',
    });
    showToast(toastMessages.exportTitle, 'Simulação de fechamento enviada para impressão/PDF.', 'picture_as_pdf');
  }, [showToast]);

  const alternarAgendamento = useCallback((animal: GrupoAbateAnimal) => {
    const jaAgendado = agendados.includes(animal.tag);
    setAgendados((current) => jaAgendado
      ? current.filter((tag) => tag !== animal.tag)
      : [...current, animal.tag]);
    showToast(
      jaAgendado ? 'Escala Cancelada' : 'Abate Agendado',
      `${animal.tag} ${jaAgendado ? 'removido da' : 'incluído na'} escala do frigorífico.`,
      'event_available',
    );
  }, [agendados, showToast]);

  const pesarAnimal = useCallback((animal: GrupoAbateAnimal) => {
    setGrupoOpen(false);
    openDrawer(animal.tag, decimal(animal.weightKg).replace(',', '.'), `${decimal(animal.gmd, 2)} kg/dia`);
  }, [openDrawer]);

  const confirmarFechamento = useCallback((simulacao: FechamentoSimulacao) => {
    setFechamento(simulacao);
    setAgendados([]);
    setFechamentoOpen(false);
    setGrupoOpen(false);
    const pendente = registrar({
      modulo: 'Pesagens & Engorda',
      titulo: 'Fechamento de Lote',
      detalhe: `${fechamentoLote.lot} • ${simulacao.animals} cab • ${decimal(simulacao.totalArrobas)} @ • ${moeda(simulacao.margin)} de margem • ${simulacao.frigorifico}`,
      icone: 'sell',
      payload: simulacao,
    });
    window.dispatchEvent(new CustomEvent<FechamentoSimulacao>('boinamao:lote-fechado', { detail: simulacao }));
    showToast(
      'Lote Fechado!',
      `${simulacao.animals} animais e ${decimal(simulacao.totalArrobas)} @ projetadas registrados para escala em ${simulacao.slaughterDate}.${pendente ? ' Pendente de sincronização.' : ''}`,
      'sell',
    );
  }, [registrar, showToast]);

  const detalheSections = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Animal',
      rows: [
        { label: 'Brinco', value: detalhe.record.tagLabel, icon: 'badge' },
        { label: 'Raça / Idade', value: detalhe.record.breed, icon: 'pets' },
        { label: 'Fase atual', value: detalhe.record.phase, icon: 'fence' },
      ],
    },
    {
      title: 'Evolução Ponderal (28 dias)',
      rows: [
        { label: 'Pesagem anterior', value: `${detalhe.record.previousWeight} • ${detalhe.record.previousArroba}`, icon: 'scale' },
        { label: 'Pesagem atual', value: `${detalhe.record.currentWeight} • ${detalhe.record.currentArroba}`, icon: 'monitor_weight' },
        { label: 'Ganho total', value: detalhe.record.gain, icon: 'trending_up' },
        { label: 'GMD', value: `${detalhe.record.dailyGain} • ${detalhe.record.dailyGainNote}`, icon: 'speed' },
      ],
    },
    {
      title: 'Economia',
      rows: [
        { label: 'Custo acumulado', value: detalhe.record.cost, icon: 'price_check' },
        { label: 'Preço/@ de referência', value: moeda(242), icon: 'payments' },
        { label: 'Rodada', value: round, icon: 'history_toggle_off' },
        { label: 'Lote', value: lot, icon: 'fence' },
        ...(detalhe.record.bodyScore ? [{ label: 'ECC', value: detalhe.record.bodyScore, icon: 'monitor_weight' }] : []),
        ...(detalhe.record.checks ? [{ label: 'Checklist', value: `${detalhe.record.checks.filter(Boolean).length}/${detalhe.record.checks.length} itens confirmados`, icon: 'fact_check' }] : []),
      ],
    },
  ] : [], [detalhe, lot, round]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <EngordaHeader
        onAction={(kind) => {
          if (kind === 'drawer') openDrawer();
          if (kind === 'export') exportarPdf();
          if (kind === 'cost') window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: 'custo' }));
        }}
      />
      <EngordaFilters
        query={query}
        onQuery={setQuery}
        phase={phase}
        onPhase={setPhase}
        round={round}
        onRound={(value) => {
          setRound(value);
          showToast('Rodada de Pesagem', `${value} selecionada para o boletim.`, 'history_toggle_off');
        }}
        lot={lot}
        onLot={(value) => {
          setLot(value);
          showToast('Lote / Piquete', `${value} selecionado para o manejo.`, 'fence');
        }}
        onFilters={() => showToast('Filtros', `Filtros aplicados: ${records.length} de ${items.length} animais em ${round}.`, 'tune')}
      />
      <EngordaKpis onSelect={(kpi) => showToast(kpi.label, `${kpi.value} ${kpi.unit} — ${kpi.details.map((d) => `${d.label} ${d.value}`).join(' · ')}`, kpi.icon)} />
      <PhaseBanner
        closed={Boolean(fechamento)}
        onViewGroup={() => setGrupoOpen(true)}
        onSimulate={() => setFechamentoOpen(true)}
      />
      <WeighingTable
        records={registrosDaPagina}
        onAction={handleRowAction}
        onExport={exportarCsv}
        activeTab={phase}
        onTab={setPhase}
        page={paginaAtual}
        totalPages={totalPaginas}
        totalCount={records.length}
        onPage={goTo}
      />
      <CurralDrawer
        open={drawerOpen}
        initialTag={selectedTag}
        initialWeight={selectedWeight}
        initialGmd={selectedGmd}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSavePesagem}
      />
      <GrupoAnimaisDrawer
        open={grupoOpen}
        animals={grupoAbate}
        agendados={agendados}
        closed={Boolean(fechamento)}
        onClose={() => setGrupoOpen(false)}
        onToggleAgendamento={alternarAgendamento}
        onWeigh={pesarAnimal}
        onExport={exportarGrupo}
        onSimulate={() => {
          setGrupoOpen(false);
          setFechamentoOpen(true);
        }}
      />
      <FechamentoLoteDrawer
        open={fechamentoOpen}
        animals={grupoAbate}
        fechamento={fechamento}
        onClose={() => setFechamentoOpen(false)}
        onExport={exportarSimulacao}
        onConfirm={confirmarFechamento}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe?.kind === 'history' ? `Histórico ${detalhe.record.tag}` : `Ações ${detalhe?.record.tag ?? ''}`}
        subtitle={detalhe?.record.breed}
        icon={detalhe?.kind === 'history' ? 'show_chart' : 'more_vert'}
        sections={detalheSections}
        footer={detalhe && (
          <div className="flex w-full gap-space-sm">
            <button
              type="button"
              onClick={() => { openDrawer(detalhe.record.tag); setDetalhe(null); }}
              className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md flex items-center justify-center gap-1.5"
            >
              <Icon name="scale" size={18} />
              Nova Pesagem
            </button>
            <button
              type="button"
              onClick={() => { navigate(`/mortalidade-saude?acao=baixa&brinco=${encodeURIComponent(detalhe.record.tag)}`); setDetalhe(null); }}
              className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-error font-label-md text-label-md flex items-center justify-center gap-1.5"
            >
              <Icon name="medical_services" size={18} />
              Avaliação
            </button>
          </div>
        )}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default PesagensEngordaPage;
