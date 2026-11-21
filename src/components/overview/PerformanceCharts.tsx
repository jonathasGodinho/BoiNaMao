import { useMemo } from 'react';
import { type FechamentoSimulacao, type OrdenhaDiaria, type WeighingRecord } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface AlertaDesempenho {
  readonly label: string;
  readonly value: number;
  readonly tone: string;
}

export interface PerformanceChartsProps {
  readonly ordenhas: readonly OrdenhaDiaria[];
  readonly pesagens: readonly WeighingRecord[];
  readonly alertas: readonly AlertaDesempenho[];
  readonly fechamento: FechamentoSimulacao | null;
}

const inteiro = new Intl.NumberFormat('pt-BR');
const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const COR_TONE: Readonly<Record<string, string>> = {
  success: 'bg-secondary',
  secondary: 'bg-secondary',
  primary: 'bg-primary/70',
  neutral: 'bg-primary/70',
  warning: 'bg-tertiary',
  error: 'bg-error',
};

const extrairNumero = (texto: string): number => {
  const encontrado = texto.replace(/\./g, '').replace(',', '.').match(/-?\d+(?:\.\d+)?/);
  return encontrado ? Number(encontrado[0]) : 0;
};

const cabecalho = (titulo: string, subtitulo: string, icone: string) => (
  <div className="mb-space-md flex items-start gap-space-sm">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary">
      <Icon name={icone} size={20} />
    </span>
    <div className="min-w-0">
      <h3 className="font-headline-sm text-headline-sm font-bold text-primary">{titulo}</h3>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitulo}</p>
    </div>
  </div>
);

export const PerformanceCharts = ({ ordenhas, pesagens, alertas, fechamento }: PerformanceChartsProps) => {
  const leite = useMemo(() => {
    const serie = [...ordenhas].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
    const valores = serie.map((item) => item.liters);
    const min = valores.length ? Math.min(...valores) : 0;
    const max = valores.length ? Math.max(...valores) : 1;
    const span = Math.max(1, max - min);
    const pontos = serie.map((item, index) => ({
      ...item,
      x: serie.length === 1 ? 150 : 10 + (index * 280) / (serie.length - 1),
      y: 76 - ((item.liters - min) / span) * 58,
    }));
    const media = valores.length ? valores.reduce((soma, valor) => soma + valor, 0) / valores.length : 0;
    const linha = pontos.map((ponto) => `${ponto.x.toFixed(1)},${ponto.y.toFixed(1)}`).join(' L ');
    const area = pontos.length
      ? `M ${pontos[0].x.toFixed(1)} 84 L ${linha} L ${pontos[pontos.length - 1].x.toFixed(1)} 84 Z`
      : '';
    const metaY = Math.max(12, Math.min(84, 76 - ((2500 - min) / span) * 58));
    return { serie, pontos, linha, area, media, min, max, metaY };
  }, [ordenhas]);

  const ganho = useMemo(() => {
    const animais = pesagens.map((item) => ({
      tag: item.tag,
      valor: extrairNumero(item.dailyGain),
      tone: item.dailyGainTone,
      nota: item.dailyGainNote,
    }));
    const maior = Math.max(1.6, ...animais.map((item) => item.valor));
    const media = animais.length ? animais.reduce((soma, item) => soma + item.valor, 0) / animais.length : 0;
    return { animais, maior, media };
  }, [pesagens]);

  const maiorAlerta = Math.max(1, ...alertas.map((item) => item.value));
  const margem = fechamento?.marginPercent ?? null;

  return (
    <section
      data-testid="performance-charts"
      aria-label="Graficos de desempenho"
      className="grid grid-cols-1 gap-space-md sm:grid-cols-2 xl:grid-cols-3"
    >
      <article data-chart="leite" className="card-surface p-space-lg xl:col-span-2">
        {cabecalho('Producao de leite', 'Ultimos 14 dias de ordenha • serie real do sistema', 'show_chart')}
        <div className="flex items-end justify-between gap-space-md">
          <div>
            <p className="font-metric-xl text-metric-xl font-bold tabular-nums text-primary">
              {inteiro.format(Math.round(leite.media))} <span className="font-label-md text-label-md">L/dia</span>
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">media do periodo</p>
          </div>
          <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-primary" /> ordenha</span>
            <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 border-t border-dashed border-tertiary" /> meta 2500 L</span>
          </div>
        </div>
        <svg viewBox="0 0 300 96" preserveAspectRatio="none" className="mt-space-sm h-28 w-full sm:h-32" role="img" aria-label="Grafico de producao de leite nos ultimos 14 dias">
          {[20, 48, 76].map((y) => (
            <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgb(var(--outline-variant) / 0.45)" strokeWidth="0.6" />
          ))}
          <line x1="0" x2="300" y1={leite.metaY} y2={leite.metaY} stroke="rgb(var(--tertiary))" strokeWidth="1" strokeDasharray="4 3" />
          {leite.area && <path d={leite.area} fill="rgb(var(--primary) / 0.14)" />}
          {leite.linha && <path d={`M ${leite.linha}`} fill="none" stroke="rgb(var(--primary))" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />}
          {leite.pontos.map((ponto) => (
            <circle key={ponto.id} cx={ponto.x} cy={ponto.y} r="2.2" fill="rgb(var(--surface-container-lowest))" stroke="rgb(var(--primary))" strokeWidth="1.6" />
          ))}
        </svg>
        <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant tabular-nums">
          <span>{leite.serie[0]?.label ?? '—'}</span>
          <span>min {inteiro.format(leite.min)} L • max {inteiro.format(leite.max)} L</span>
          <span>{leite.serie[leite.serie.length - 1]?.label ?? '—'}</span>
        </div>
      </article>

      <article data-chart="ganho" className="card-surface p-space-lg">
        {cabecalho('Ganho medio diario', 'Pesagens registradas em engorda', 'monitor_weight')}
        <p className="font-metric-xl text-metric-xl font-bold tabular-nums text-primary">
          {decimal.format(ganho.media)} <span className="font-label-md text-label-md">kg/dia</span>
        </p>
        <div className="mt-space-md flex h-28 items-end gap-1.5" aria-hidden="true">
          {ganho.animais.map((animal) => (
            <div
              key={animal.tag}
              title={`${animal.tag} • ${decimal.format(animal.valor)} kg/dia • ${animal.nota}`}
              className={`min-w-0 flex-1 rounded-t ${COR_TONE[animal.tone] ?? COR_TONE.neutral}`}
              style={{ height: `${Math.max(8, Math.min(100, (animal.valor / ganho.maior) * 100))}%` }}
            />
          ))}
        </div>
        <div className="mt-space-sm flex justify-between font-label-sm text-label-sm text-on-surface-variant">
          <span>{ganho.animais.length} animais pesados</span>
          <span>meta 1,5 kg/d</span>
        </div>
      </article>

      <article data-chart="alertas" className="card-surface p-space-lg">
        {cabecalho('Alertas por modulo', 'Pendencias reais do painel', 'error_outline')}
        <div className="space-y-space-sm">
          {alertas.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between font-label-sm text-label-sm">
                <span className="text-on-surface-variant">{item.label}</span>
                <span className="font-bold tabular-nums text-primary">{item.value}</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-surface-container">
                <div
                  className={`h-full rounded-full ${COR_TONE[item.tone] ?? COR_TONE.neutral}`}
                  style={{ width: `${Math.max(4, Math.min(100, (item.value / maiorAlerta) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </article>

      <article data-chart="financeiro" className="card-surface p-space-lg xl:col-span-2">
        {cabecalho('Desempenho financeiro', 'Fechamento de lote salvo no sistema', 'trending_up')}
        {fechamento ? (
          <div className="flex flex-col gap-space-md sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-metric-xl text-metric-xl font-bold tabular-nums text-secondary">{decimal.format(margem ?? 0)}%</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">margem do lote {fechamento.lot}</p>
            </div>
            <div className="grid flex-1 grid-cols-3 gap-space-sm sm:max-w-md">
              {[
                { label: 'Receita', valor: moeda(fechamento.revenue) },
                { label: 'Arrobas', valor: `${decimal.format(fechamento.totalArrobas)} @` },
                { label: 'Custo', valor: moeda(fechamento.costTotal) },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-surface-container-low p-space-sm">
                  <span className="block font-label-sm text-label-sm text-on-surface-variant">{item.label}</span>
                  <span className="block font-label-md text-label-md font-bold tabular-nums text-on-surface">{item.valor}</span>
                </div>
              ))}
            </div>
            <div className="w-full sm:max-w-xs">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                <div className="h-full rounded-full bg-secondary" style={{ width: `${Math.max(2, Math.min(100, margem ?? 0))}%` }} />
              </div>
              <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant">participacao da margem na receita</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-space-sm rounded-lg bg-surface-container-low p-space-md">
            <Icon name="info" size={20} className="shrink-0 text-secondary" />
            <p className="font-body-md text-body-md text-on-surface-variant">
              Nenhum fechamento de lote salvo. Gere um fechamento em Custos & Vendas para alimentar este grafico.
            </p>
          </div>
        )}
      </article>
    </section>
  );
};

export default PerformanceCharts;