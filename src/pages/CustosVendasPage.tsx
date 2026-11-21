import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/ui/Icon';
import { type CustoRapidoPayload } from '../components/layout/CustoRapidoDrawer';
import { type FechamentoSimulacao } from '../data/mockData';
import { printReportPdf, recordsToReport } from '../utils/reports';

export interface CustosVendasPageProps {
  readonly preview?: boolean;
}

interface CustoItem {
  readonly id: string;
  readonly date: string;
  readonly category: string;
  readonly lot: string;
  readonly description: string;
  readonly value: number;
  readonly recurring: boolean;
}

interface VendaItem {
  readonly id: string;
  readonly date: string;
  readonly animal: string;
  readonly buyer: string;
  readonly arrobas: number;
  readonly price: number;
  readonly total: number;
}

const custosIniciais: readonly CustoItem[] = [
  { id: 'c1', date: '2026-05-18', category: 'Nutrição', lot: 'Confinamento B3', description: 'Ração 18% proteína', value: 12480, recurring: true },
  { id: 'c2', date: '2026-05-17', category: 'Sanidade', lot: 'Pasto 04', description: 'Vacinação antiaftosa', value: 2360, recurring: false },
  { id: 'c3', date: '2026-05-15', category: 'Mão de obra', lot: 'Fazenda Sede', description: 'Diária curral leiteiro', value: 980, recurring: true },
];

const vendasIniciais: readonly VendaItem[] = [
  { id: 'v1', date: '2026-05-16', animal: '#3188', buyer: 'Frigorífico Vale Verde', arrobas: 18.5, price: 315, total: 5827.5 },
  { id: 'v2', date: '2026-05-12', animal: '#3176', buyer: 'Frigorífico Vale Verde', arrobas: 17.2, price: 315, total: 5418 },
  { id: 'v3', date: '2026-05-08', animal: '#3140', buyer: 'Atacado Regional', arrobas: 20.1, price: 322, total: 6472.2 },
];

const moeda = (valor: number): string => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBr = (iso: string): string => {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
};
const numero = (valor: string): number => Number(valor.replace(/[^\d,-]/g, '').replace(',', '.')) || 0;

const vendaDoFechamento = (simulacao: FechamentoSimulacao): VendaItem => ({
  id: 'v-lote-fechado',
  date: '2026-05-19',
  animal: `Lote #14 (${simulacao.animals} cab.)`,
  buyer: simulacao.frigorifico,
  arrobas: simulacao.totalArrobas,
  price: simulacao.price,
  total: simulacao.revenue,
});

const carregarVendas = (): readonly VendaItem[] => {
  try {
    const bruto = window.localStorage.getItem('boinamao-fechamento-lote');
    if (!bruto) return vendasIniciais;
    const simulacao = JSON.parse(bruto) as FechamentoSimulacao;
    if (!simulacao || typeof simulacao.totalArrobas !== 'number') return vendasIniciais;
    return [vendaDoFechamento(simulacao), ...vendasIniciais];
  } catch {
    return vendasIniciais;
  }
};

export const CustosVendasPage = () => {
  const [custos, setCustos] = useState<readonly CustoItem[]>(custosIniciais);
  const [vendas, setVendas] = useState<readonly VendaItem[]>(carregarVendas);
  const [animal, setAnimal] = useState('');
  const [buyer, setBuyer] = useState('Frigorífico Vale Verde');
  const [arrobas, setArrobas] = useState('18,0');
  const [price, setPrice] = useState('315,00');
  const [date, setDate] = useState('2026-05-19');

  useEffect(() => {
    const listener = (event: Event) => {
      const payload = (event as CustomEvent<CustoRapidoPayload>).detail;
      if (!payload) return;
      setCustos((current) => [{
        id: `c-${Date.now()}`,
        date: payload.date,
        category: payload.category,
        lot: payload.lot,
        description: payload.description || 'Custo rápido',
        value: numero(payload.value),
        recurring: payload.recurring,
      }, ...current]);
    };
    window.addEventListener('boinamao:custo-registrado', listener);
    return () => window.removeEventListener('boinamao:custo-registrado', listener);
  }, []);

  useEffect(() => {
    const listener = (event: Event) => {
      const simulacao = (event as CustomEvent<FechamentoSimulacao>).detail;
      if (!simulacao) return;
      setVendas((current) => [vendaDoFechamento(simulacao), ...current.filter((venda) => venda.id !== 'v-lote-fechado')]);
    };
    window.addEventListener('boinamao:lote-fechado', listener);
    return () => window.removeEventListener('boinamao:lote-fechado', listener);
  }, []);

  const totalCustos = useMemo(() => custos.reduce((soma, item) => soma + item.value, 0), [custos]);
  const totalVendas = useMemo(() => vendas.reduce((soma, item) => soma + item.total, 0), [vendas]);
  const arrobasVendidas = useMemo(() => vendas.reduce((soma, item) => soma + item.arrobas, 0), [vendas]);
  const margem = totalVendas > 0 ? ((totalVendas - totalCustos) / totalVendas) * 100 : 0;

  const exportarRelatorio = useCallback(() => {
    const relatorioVendas = recordsToReport(vendas.map((item) => ({
      Data: dataBr(item.date),
      Animal: item.animal,
      Comprador: item.buyer,
      Arrobas: item.arrobas.toLocaleString('pt-BR', { minimumFractionDigits: 1 }),
      'Preço/@': moeda(item.price),
      Total: moeda(item.total),
    })));
    printReportPdf({
      title: 'Relatório de Custos & Vendas',
      eyebrow: 'GESTÃO FINANCEIRA • SAFRA 2025/2026',
      subtitle: `${vendas.length} vendas e ${custos.length} lançamentos de custo`,
      lines: [
        `Custos: ${moeda(totalCustos)}`,
        `Receita: ${moeda(totalVendas)}`,
        `Arrobas vendidas: ${arrobasVendidas.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} @`,
        `Margem estimada: ${margem.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`,
      ],
      columns: relatorioVendas.columns,
      rows: relatorioVendas.rows,
      filename: 'relatorio-custos-vendas',
    });
  }, [arrobasVendidas, custos.length, margem, totalCustos, totalVendas, vendas]);

  const registrarVenda = useCallback(() => {
    const arrobasNumero = numero(arrobas);
    const precoNumero = numero(price);
    if (!animal.trim() || arrobasNumero <= 0 || precoNumero <= 0) return;
    setVendas((current) => [{
      id: `v-${Date.now()}`,
      date,
      animal: animal.startsWith('#') ? animal : `#${animal}`,
      buyer,
      arrobas: arrobasNumero,
      price: precoNumero,
      total: arrobasNumero * precoNumero,
    }, ...current]);
    setAnimal('');
  }, [animal, arrobas, buyer, date, price]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col xl:flex-row xl:items-end justify-between gap-space-md">
        <div>
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">GESTÃO FINANCEIRA • SAFRA 2025/2026</span>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold mt-1">Custos & Vendas</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Lançamentos financeiros conectados ao manejo: custos de insumos, arrobas vendidas, compradores e margem estimada da safra.
          </p>
        </div>
        <div className="flex flex-wrap gap-space-sm">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: 'custo' }))}
            className="inline-flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md"
          >
            <Icon name="receipt_long" size={18} />
            Lançar custo
          </button>
          <button
            type="button"
            onClick={exportarRelatorio}
            className="inline-flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-surface-container-low text-primary hover:bg-surface-container font-label-md text-label-md"
          >
            <Icon name="picture_as_pdf" size={18} />
            Gerar PDF
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {[
          { label: 'CUSTOS LANÇADOS', value: moeda(totalCustos), icon: 'receipt_long', note: `${custos.length} lançamentos` },
          { label: 'RECEITA DE VENDAS', value: moeda(totalVendas), icon: 'payments', note: `${vendas.length} vendas` },
          { label: 'ARROBAS VENDIDAS', value: `${arrobasVendidas.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} @`, icon: 'sell', note: 'Peso total comercializado' },
          { label: 'MARGEM ESTIMADA', value: `${margem.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`, icon: 'trending_up', note: 'Receita menos custos' },
        ].map((card) => (
          <article key={card.label} className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold">{card.label}</span>
              <Icon name={card.icon} size={20} className="text-secondary" />
            </div>
            <p className="font-metric-xl text-metric-xl text-primary font-bold tabular-nums mt-2">{card.value}</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{card.note}</p>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-space-md">
        <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md xl:col-span-2">
          <div className="flex items-center justify-between gap-space-sm mb-space-md">
            <div className="flex items-center gap-space-sm">
              <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
                <Icon name="sell" size={20} />
              </span>
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary">Vendas registradas</h2>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Notas vinculadas ao lote e ao comprador</span>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-2.5 px-space-md">Data</th>
                  <th className="py-2.5 px-space-md">Animal</th>
                  <th className="py-2.5 px-space-md">Comprador</th>
                  <th className="py-2.5 px-space-md">Arrobas</th>
                  <th className="py-2.5 px-space-md">Total</th>
                </tr>
              </thead>
              <tbody className="font-body-md text-body-md text-on-surface">
                {vendas.map((item) => (
                  <tr key={item.id} className="border-b border-surface-variant/40 hover:bg-surface-container-low/60">
                    <td className="py-3 px-space-md whitespace-nowrap">{dataBr(item.date)}</td>
                    <td className="py-3 px-space-md font-code-tabular font-bold text-primary whitespace-nowrap">{item.animal}</td>
                    <td className="py-3 px-space-md whitespace-nowrap">{item.buyer}</td>
                    <td className="py-3 px-space-md font-code-tabular whitespace-nowrap">{item.arrobas.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} @</td>
                    <td className="py-3 px-space-md font-code-tabular font-bold text-secondary whitespace-nowrap">{moeda(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
          <div className="flex items-center gap-space-sm mb-space-md">
            <span className="w-9 h-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
              <Icon name="add_circle" size={20} />
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Registrar venda</h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Fechamento comercial rápido</span>
            </div>
          </div>
          <div className="flex flex-col gap-space-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Brinco do animal</span>
              <input value={animal} onChange={(event) => setAnimal(event.target.value)} placeholder="#3201" className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Comprador</span>
              <input value={buyer} onChange={(event) => setBuyer(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <div className="grid grid-cols-2 gap-space-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Arrobas</span>
                <input value={arrobas} onChange={(event) => setArrobas(event.target.value)} inputMode="decimal" className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Preço / @</span>
                <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Data</span>
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
            </label>
            <button
              type="button"
              onClick={registrarVenda}
              className="mt-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md"
            >
              <Icon name="done_all" size={18} />
              Salvar venda
            </button>
          </div>
        </article>
      </section>

      <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
        <div className="flex items-center gap-space-sm mb-space-md">
          <span className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
            <Icon name="receipt_long" size={20} />
          </span>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary">Últimos custos</h2>
            <span className="font-body-sm text-body-sm text-on-surface-variant">Lançamentos vindos do atalho global de custo rápido</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-space-sm">
          {custos.map((item) => (
            <article key={item.id} className="p-space-sm rounded-lg bg-surface-container-low/70">
              <div className="flex items-center justify-between gap-space-sm">
                <span className="font-label-md text-label-md text-primary font-semibold">{item.category}</span>
                <span className="font-code-tabular font-bold text-secondary">{moeda(item.value)}</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{item.description}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 flex items-center gap-1">
                <Icon name="calendar_month" size={14} />
                {dataBr(item.date)} • {item.lot}
                {item.recurring && ' • recorrente'}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CustosVendasPage;
