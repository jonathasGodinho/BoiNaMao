import { useMemo, useState } from 'react';
import { fechamentoLote, type FechamentoSimulacao, type GrupoAbateAnimal } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface FechamentoLoteDrawerProps {
  readonly open: boolean;
  readonly animals: readonly GrupoAbateAnimal[];
  readonly fechamento: FechamentoSimulacao | null;
  readonly onClose: () => void;
  readonly onExport: (simulacao: FechamentoSimulacao) => void;
  readonly onConfirm: (simulacao: FechamentoSimulacao) => void;
}

const numero = (valor: string): number => Number(valor.replace(',', '.')) || 0;
const decimal = (valor: number, casas = 1): string => valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBr = (iso: string, dias: number): string => {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia + dias);
  return `${String(data.getDate()).padStart(2, '0')}/${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;
};

export const FechamentoLoteDrawer = ({
  open,
  animals,
  fechamento,
  onClose,
  onExport,
  onConfirm,
}: FechamentoLoteDrawerProps) => {
  const [dias, setDias] = useState<string>(fechamento ? String(fechamento.days) : fechamentoLote.daysValue);
  const [preco, setPreco] = useState<string>(fechamento ? decimal(fechamento.price, 2).replace(',', '.') : fechamentoLote.priceValue);
  const [custo, setCusto] = useState<string>(fechamento ? decimal(fechamento.cost, 2).replace(',', '.') : fechamentoLote.costValue);
  const [gmd, setGmd] = useState<string>(fechamento ? decimal(fechamento.gmd, 2).replace(',', '.') : fechamentoLote.gmdValue);
  const [frigorifico, setFrigorifico] = useState<string>(fechamento?.frigorifico ?? fechamentoLote.frigorificos[0]);

  const simulacao = useMemo<FechamentoSimulacao>(() => {
    const prazo = Math.max(0, numero(dias));
    const precoArroba = numero(preco);
    const custoArroba = numero(custo);
    const ganhoDiario = numero(gmd);
    const pesoAtual = animals.reduce((total, animal) => total + animal.weightKg, 0) / Math.max(animals.length, 1);
    const pesoProjetado = pesoAtual + ganhoDiario * prazo;
    const arrobaAtual = pesoAtual / 30;
    const arrobaProjetada = pesoProjetado / 30;
    const totalArrobas = arrobaProjetada * animals.length;
    const receita = totalArrobas * precoArroba;
    const custoTotal = totalArrobas * custoArroba;
    const margem = receita - custoTotal;
    return {
      lot: fechamentoLote.lot,
      frigorifico,
      animals: animals.length,
      days: prazo,
      price: precoArroba,
      cost: custoArroba,
      gmd: ganhoDiario,
      currentWeightAvg: pesoAtual,
      projectedWeightAvg: pesoProjetado,
      currentArrobaAvg: arrobaAtual,
      projectedArrobaAvg: arrobaProjetada,
      totalArrobas,
      revenue: receita,
      costTotal: custoTotal,
      margin: margem,
      marginPercent: receita > 0 ? (margem / receita) * 100 : 0,
      slaughterDate: dataBr(fechamentoLote.baselineDate, prazo),
    };
  }, [animals, custo, dias, frigorifico, gmd, preco]);

  const ativa = fechamento ?? simulacao;
  const margemPositiva = ativa.margin >= 0;

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-2xl bg-surface-container-lowest shadow-2xl z-[60] flex flex-col transform transition-transform duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
      aria-hidden={!open}
      aria-label={fechamentoLote.title}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-start justify-between gap-space-sm">
        <div className="flex items-start gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center shrink-0">
            <Icon name="sell" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-fixed-dim font-semibold">{fechamentoLote.eyebrow}</span>
            <span className="font-headline-sm text-headline-sm font-bold">{fechamentoLote.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{fechamentoLote.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-md flex flex-col gap-space-md">
        {fechamento && (
          <div className="p-space-sm rounded-xl bg-secondary-fixed/60 flex items-start gap-space-sm">
            <Icon name="check_circle" size={20} className="text-secondary" />
            <div>
              <span className="block font-label-md text-label-md font-bold text-on-secondary-fixed-variant">Fechamento registrado no prontuário do lote</span>
              <span className="block font-body-sm text-body-sm text-on-secondary-fixed-variant">
                {fechamento.animals} animais • {decimal(fechamento.totalArrobas)} @ • escala em {fechamento.slaughterDate} • {fechamento.frigorifico}
              </span>
            </div>
          </div>
        )}

        <section>
          <div className="flex items-center gap-space-sm mb-space-sm">
            <Icon name="tune" size={18} className="text-primary" />
            <h3 className="font-headline-sm text-headline-sm text-primary">Premissas da simulação</h3>
          </div>
          <div className="grid grid-cols-2 gap-space-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{fechamentoLote.daysLabel}</span>
              <input value={dias} onChange={(event) => setDias(event.target.value)} inputMode="numeric" disabled={Boolean(fechamento)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{fechamentoLote.priceLabel}</span>
              <input value={preco} onChange={(event) => setPreco(event.target.value)} inputMode="decimal" disabled={Boolean(fechamento)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{fechamentoLote.costLabel}</span>
              <input value={custo} onChange={(event) => setCusto(event.target.value)} inputMode="decimal" disabled={Boolean(fechamento)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{fechamentoLote.gmdLabel}</span>
              <input value={gmd} onChange={(event) => setGmd(event.target.value)} inputMode="decimal" disabled={Boolean(fechamento)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold outline-none focus:ring-2 focus:ring-primary disabled:opacity-60" />
            </label>
            <label className="flex flex-col gap-1 col-span-2">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Frigorífico / comprador</span>
              <select value={frigorifico} onChange={(event) => setFrigorifico(event.target.value)} disabled={Boolean(fechamento)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer disabled:opacity-60">
                {fechamentoLote.frigorificos.map((opcao) => <option key={opcao}>{opcao}</option>)}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-surface-variant overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] gap-2 px-space-md py-2.5 bg-surface-container-low font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
            <span>Projeção do lote</span>
            <span className="w-24 text-right">Hoje</span>
            <span className="w-24 text-right">{ativa.days} dias</span>
          </div>
          {[
            ['Animais', `${ativa.animals} cab.`, `${ativa.animals} cab.`],
            ['Peso médio', `${decimal(ativa.currentWeightAvg)} kg`, `${decimal(ativa.projectedWeightAvg)} kg`],
            ['Arroba média', `${decimal(ativa.currentArrobaAvg, 2)} @`, `${decimal(ativa.projectedArrobaAvg, 2)} @`],
            ['Arrobas no lote', `${decimal((ativa.currentArrobaAvg) * ativa.animals)} @`, `${decimal(ativa.totalArrobas)} @`],
          ].map(([label, atual, projetado]) => (
            <div key={label} className="grid grid-cols-[1fr_auto_auto] gap-2 px-space-md py-2.5 border-t border-surface-variant/60 font-body-sm text-body-sm">
              <span className="text-on-surface-variant">{label}</span>
              <span className="w-24 text-right font-code-tabular text-on-surface">{atual}</span>
              <span className="w-24 text-right font-code-tabular font-bold text-primary">{projetado}</span>
            </div>
          ))}
          <div className="grid grid-cols-[1fr_auto] gap-2 px-space-md py-2.5 border-t border-surface-variant/60 bg-secondary-fixed/30 font-body-sm text-body-sm">
            <span className="text-on-secondary-fixed-variant">Escala prevista • {ativa.frigorifico}</span>
            <span className="font-code-tabular font-bold text-primary">{ativa.slaughterDate}</span>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-space-sm">
          <div className="p-space-sm rounded-xl bg-surface-container-low">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Receita bruta</span>
            <span className="block font-metric-xl text-headline-sm font-bold text-primary tabular-nums">{moeda(ativa.revenue)}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{decimal(ativa.totalArrobas)} @ × {moeda(ativa.price)}</span>
          </div>
          <div className="p-space-sm rounded-xl bg-surface-container-low">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Custo de produção</span>
            <span className="block font-metric-xl text-headline-sm font-bold text-primary tabular-nums">{moeda(ativa.costTotal)}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{decimal(ativa.totalArrobas)} @ × {moeda(ativa.cost)}</span>
          </div>
          <div className={`p-space-sm rounded-xl col-span-2 ${margemPositiva ? 'bg-secondary-fixed/50' : 'bg-error-container/50'}`}>
            <div className="flex items-baseline justify-between gap-space-sm">
              <span className="font-label-sm text-label-sm text-on-secondary-fixed-variant uppercase tracking-wider">Margem bruta projetada</span>
              <span className={`font-metric-xl text-headline-sm font-bold tabular-nums ${margemPositiva ? 'text-secondary' : 'text-error'}`}>
                {moeda(ativa.margin)} <span className="font-label-md text-label-md">({decimal(ativa.marginPercent)}%)</span>
              </span>
            </div>
            <ProgressBar value={Math.min(100, Math.max(0, ativa.marginPercent))} className="mt-2" />
          </div>
        </section>
      </div>

      <div className="p-space-md bg-surface-container-low flex flex-col sm:flex-row gap-space-sm">
        <button
          type="button"
          onClick={() => onExport(ativa)}
          className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container flex items-center justify-center gap-1.5"
        >
          <Icon name="picture_as_pdf" size={18} />
          {fechamentoLote.export}
        </button>
        <button
          type="button"
          disabled={Boolean(fechamento)}
          onClick={() => onConfirm(ativa)}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name={fechamento ? 'check_circle' : 'done_all'} size={18} />
          {fechamento ? fechamentoLote.confirmed : fechamentoLote.confirm}
        </button>
      </div>
    </aside>
  );
};

export default FechamentoLoteDrawer;
