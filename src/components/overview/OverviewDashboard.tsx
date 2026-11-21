import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  criaRecords,
  desmamaRecords,
  leiteRecords,
  ordenhasDiarias,
  saudeRecords,
  weighingRecords,
  type CriaRecord,
  type DesmamaAlert,
  type FechamentoSimulacao,
  type LeiteRecord,
  type OrdenhaDiaria,
  type SaudeRecord,
  type WeighingRecord,
} from '../../data/mockData';
import type { CustoRapidoPayload } from '../layout/CustoRapidoDrawer';
import { Icon } from '../ui/Icon';
import { PerformanceCharts, type AlertaDesempenho } from './PerformanceCharts';

interface PainelData {
  readonly cria: readonly CriaRecord[];
  readonly desmama: readonly DesmamaAlert[];
  readonly pesagens: readonly WeighingRecord[];
  readonly leite: readonly LeiteRecord[];
  readonly ordenhas: readonly OrdenhaDiaria[];
  readonly saude: readonly SaudeRecord[];
  readonly fechamento: FechamentoSimulacao | null;
  readonly ultimoCusto: CustoRapidoPayload | null;
}

const ler = <T,>(chave: string, fallback: T): T => {
  try {
    const bruto = window.localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : fallback;
  } catch {
    return fallback;
  }
};

const carregarPainel = (): PainelData => ({
  cria: ler('boinamao-cria-registros', criaRecords),
  desmama: ler('boinamao-desmama-registros', desmamaRecords),
  pesagens: ler('boinamao-engorda-pesagens', weighingRecords),
  leite: ler('boinamao-leite-rebanho', leiteRecords),
  ordenhas: ler('boinamao-leite-ordenhas', ordenhasDiarias),
  saude: ler('boinamao-saude-registros', saudeRecords),
  fechamento: ler<FechamentoSimulacao | null>('boinamao-fechamento-lote', null),
  ultimoCusto: ler<CustoRapidoPayload | null>('boinamao-ultimo-custo', null),
});

const inteiro = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const TONE_BG: Readonly<Record<string, string>> = {
  success: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  secondary: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  primary: 'bg-primary-fixed text-on-primary-fixed-variant',
  warning: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container text-on-surface-variant',
};

export const OverviewDashboard = () => {
  const [dados, setDados] = useState<PainelData>(carregarPainel);

  const recarregar = useCallback(() => setDados(carregarPainel()), []);

  useEffect(() => {
    const sincronizar = () => setDados(carregarPainel());
    const eventos = ['storage', 'boinamao:dados-atualizados', 'boinamao:lote-fechado', 'boinamao:custo-registrado'];
    eventos.forEach((evento) => window.addEventListener(evento, sincronizar));
    return () => eventos.forEach((evento) => window.removeEventListener(evento, sincronizar));
  }, []);

  const resumo = useMemo(() => {
    const criaAtivos = dados.cria.filter((item) => item.statusTone !== 'error').length;
    const criaAlertas = dados.cria.filter((item) => item.statusTone === 'warning' || item.statusTone === 'error').length;
    const saudeCriticos = dados.saude.filter((item) => item.severity === 'critical').length;
    const saudeAtendimento = dados.saude.filter((item) => item.statusTone === 'warning' || item.statusTone === 'error').length;
    const desmamaProntos = dados.desmama.filter((item) => item.priority === 'critical' || item.priority === 'high').length;
    const leiteAtencao = dados.leite.filter((item) => item.priority !== 'routine').length;
    const engordaAtencao = dados.pesagens.filter((item) => item.attention || item.dailyGainTone === 'error' || item.dailyGainTone === 'warning').length;
    const alertasCriticos = saudeCriticos + desmamaProntos + leiteAtencao + criaAlertas;

    const ordenhas = [...dados.ordenhas].sort((a, b) => b.date.localeCompare(a.date));
    const ultimaOrdenha = ordenhas[0]?.liters ?? 0;
    const janela = ordenhas.slice(0, 7);
    const mediaOrdenha = janela.length
      ? Math.round(janela.reduce((soma, item) => soma + item.liters, 0) / janela.length)
      : 0;

    const fechamento = dados.fechamento;

    return {
      criaAtivos, criaAlertas, saudeCriticos, saudeAtendimento, desmamaProntos,
      leiteAtencao, engordaAtencao, alertasCriticos, ultimaOrdenha, mediaOrdenha,
      margem: fechamento?.marginPercent ?? null,
      receita: fechamento?.revenue ?? 0,
      arrobas: fechamento?.totalArrobas ?? 0,
      temFechamento: Boolean(fechamento),
      totalRegistros: dados.cria.length + dados.pesagens.length + dados.leite.length + dados.saude.length + dados.desmama.length,
    };
  }, [dados]);

  const kpis = useMemo(() => [
    { label: 'BEZERROS EM CRIA', value: inteiro.format(dados.cria.length), icon: 'pets', tone: 'success', note: `${resumo.criaAtivos} ativos • ${resumo.criaAlertas} alertas` },
    { label: 'ANIMAIS EM ENGORDA', value: inteiro.format(dados.pesagens.length), icon: 'scale', tone: 'neutral', note: 'com pesagem registrada' },
    { label: 'VACAS LEITEIRAS', value: inteiro.format(dados.leite.length), icon: 'local_drink', tone: 'secondary', note: `${resumo.leiteAtencao} em atenção` },
    { label: 'ÚLTIMA ORDENHA', value: `${inteiro.format(resumo.ultimaOrdenha)} L`, icon: 'water_drop', tone: 'primary', note: `média 7 dias: ${inteiro.format(resumo.mediaOrdenha)} L` },
    { label: 'ALERTAS CRÍTICOS', value: inteiro.format(resumo.alertasCriticos), icon: 'warning', tone: 'error', note: 'saúde, desmama, leite e cria' },
    {
      label: 'MARGEM DO LOTE',
      value: resumo.temFechamento ? `${decimal.format(resumo.margem ?? 0)}%` : '—',
      icon: 'trending_up',
      tone: resumo.temFechamento ? 'success' : 'neutral',
      note: resumo.temFechamento ? `${moeda(resumo.receita)} em receita` : 'sem fechamento salvo',
    },
  ], [dados.cria.length, dados.pesagens.length, dados.leite.length, resumo]);

  const alertasDesempenho = useMemo<readonly AlertaDesempenho[]>(() => [
    { label: 'Sanidade', value: resumo.saudeCriticos, tone: 'error' },
    { label: 'Desmama', value: resumo.desmamaProntos, tone: 'warning' },
    { label: 'Vaca leiteira', value: resumo.leiteAtencao, tone: 'warning' },
    { label: 'Engorda', value: resumo.engordaAtencao, tone: 'neutral' },
    { label: 'Cria', value: resumo.criaAlertas, tone: 'error' },
  ], [resumo]);

  const prioridades = useMemo(() => [
    { key: 'saude', icon: 'monitor_heart', tone: 'error', title: 'Sanidade', value: `${resumo.saudeCriticos} críticos`, detail: `${resumo.saudeAtendimento} em atendimento`, to: '/mortalidade-saude' },
    { key: 'desmama', icon: 'event', tone: 'warning', title: 'Desmama', value: `${resumo.desmamaProntos} prontos`, detail: 'no ponto de apartação', to: '/alertas-desmama' },
    { key: 'leite', icon: 'water_drop', tone: 'warning', title: 'Vaca leiteira', value: `${resumo.leiteAtencao} em atenção`, detail: `${dados.leite.length} vacas no rebanho`, to: '/vaca-leiteira' },
    { key: 'engorda', icon: 'scale', tone: 'neutral', title: 'Engorda', value: `${resumo.engordaAtencao} atenção`, detail: `${dados.pesagens.length} pesagens registradas`, to: '/pesagens-engorda' },
    { key: 'financeiro', icon: 'trending_up', tone: resumo.temFechamento ? 'success' : 'neutral', title: 'Financeiro', value: resumo.temFechamento ? `${decimal.format(resumo.margem ?? 0)}%` : 'Sem fechamento', detail: resumo.temFechamento ? `${decimal.format(resumo.arrobas)} @ comercializadas` : 'gere um fechamento de lote', to: '/custos-vendas' },
  ], [dados.leite.length, dados.pesagens.length, resumo]);

  return (
    <section data-testid="dashboard-real" className="flex flex-col gap-space-md">
      <div className="card-surface p-space-md sm:p-space-lg flex flex-col gap-space-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-space-sm min-w-0">
          <span className="w-10 h-10 shrink-0 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <Icon name="dashboard" size={22} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline-sm text-headline-sm sm:font-headline-md sm:text-headline-md text-primary font-bold">Painel da Fazenda</h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                DADOS REAIS
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
              Números lidos dos registros do sistema • {inteiro.format(resumo.totalRegistros)} registros no painel
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={recarregar}
          className="min-h-11 inline-flex items-center justify-center gap-1.5 px-space-md rounded-lg bg-surface-container-low text-primary hover:bg-surface-container font-label-md text-label-md shrink-0"
        >
          <Icon name="refresh" size={18} />
          Atualizar
        </button>
      </div>

      <PerformanceCharts
        ordenhas={dados.ordenhas}
        pesagens={dados.pesagens}
        alertas={alertasDesempenho}
        fechamento={dados.fechamento}
      />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-space-sm sm:gap-space-md">
        {kpis.map((kpi) => (
          <article
            key={kpi.label}
            data-kpi={kpi.label}
            data-value={kpi.value}
            className="min-w-0 card-surface p-space-md flex flex-col gap-1"
          >
            <div className="flex items-start justify-between gap-1">
              <span className="min-w-0 font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold leading-tight">
                {kpi.label}
              </span>
              <span className={`w-8 h-8 shrink-0 rounded-lg flex items-center justify-center ${TONE_BG[kpi.tone] ?? TONE_BG.neutral}`}>
                <Icon name={kpi.icon} size={18} />
              </span>
            </div>
            <p className="font-metric-lg text-metric-lg text-primary font-bold tabular-nums leading-tight truncate">{kpi.value}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">{kpi.note}</p>
          </article>
        ))}
      </div>

      <div className="card-surface p-space-md sm:p-space-lg">
        <div className="mb-space-md">
          <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Prioridades de hoje</h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Atalhos para os módulos com pendências reais</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-space-sm sm:gap-space-md">
          {prioridades.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className="min-h-11 flex items-center gap-space-sm p-space-sm rounded-lg bg-surface-container-low/60 hover:bg-surface-container transition-colors"
            >
              <span className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${TONE_BG[item.tone] ?? TONE_BG.neutral}`}>
                <Icon name={item.icon} size={20} />
              </span>
              <span className="flex flex-col min-w-0 flex-1">
                <span className="font-label-md text-label-md text-primary font-semibold truncate">{item.title}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant truncate">{item.detail}</span>
              </span>
              <span className="font-label-md text-label-md font-bold text-secondary whitespace-nowrap">{item.value}</span>
              <Icon name="arrow_forward" size={18} className="hidden sm:inline text-on-surface-variant shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OverviewDashboard;