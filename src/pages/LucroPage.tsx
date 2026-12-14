import { useMemo, useState } from 'react';
import { LoteDrawer, type AlvoLote } from '../components/lucro/LoteDrawer';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type Coluna } from '../components/ui/DataTable';
import { FilterSelect } from '../components/ui/FilterBar';
import { Icon } from '../components/ui/Icon';
import { PageHeader } from '../components/ui/PageHeader';
import { custosIniciais, textoDestino, textoQuantidade, type CustoItem } from '../data/financeiro';
import { lotesIniciais, type Lote } from '../data/animais';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { CHAVES } from '../utils/armazenamento';
import { dataBr, moeda, plural } from '../utils/numeros';
import { normalizarBrinco } from '../utils/pesagem';
import { chaveLote, resultadoPorAnimal, resultadoPorLote, resultadoPorMes, type MesResultado, type ResultadoAnimal, type ResultadoLote } from '../utils/resultados';
import { printReportPdf } from '../utils/reports';

const Dinheiro = ({ valor }: { readonly valor: number }) => <span className="tabular-nums">{moeda(valor)}</span>;

const Lucro = ({ valor, vendeu = true }: { readonly valor: number; readonly vendeu?: boolean }) => (
  <span className="flex flex-col items-start gap-1">
    <span className={`font-semibold tabular-nums ${valor < 0 && vendeu ? 'text-error' : ''}`}>{moeda(valor)}</span>
    <Badge tone={!vendeu ? 'neutral' : valor < 0 ? 'error' : 'success'}>{!vendeu ? 'Nada vendido ainda' : valor < 0 ? 'Prejuízo' : 'Lucro'}</Badge>
  </span>
);

const MESES: readonly Coluna<MesResultado>[] = [
  { titulo: 'Mês', celula: (item) => <span className="font-label-md text-label-md font-semibold text-primary">{item.nome}</span> },
  { titulo: 'Vendas', celula: (item) => <Dinheiro valor={item.totalVendas} /> },
  { titulo: 'Custos', celula: (item) => <Dinheiro valor={item.totalCustos} /> },
  { titulo: 'Lucro', celula: (item) => <Lucro valor={item.lucro} vendeu={item.totalVendas > 0} /> },
];

const LOTES: readonly Coluna<ResultadoLote>[] = [
  {
    titulo: 'Lote',
    celula: (item) => (
      <Dupla
        forte
        cima={item.nome}
        baixo={item.geral
          ? plural(item.vendidos, 'animal vendido', 'animais vendidos')
          : item.lote ? `${plural(item.lote.animais.length, 'animal', 'animais')}, ${plural(item.vendidos, 'vendido', 'vendidos')}` : 'Só custos: falta dizer quais são os animais'}
      />
    ),
  },
  { titulo: 'Vendas', celula: (item) => <Dinheiro valor={item.vendas} /> },
  { titulo: 'Custos', celula: (item) => <Dinheiro valor={item.custos} /> },
  { titulo: 'Lucro', celula: (item) => <Lucro valor={item.lucro} vendeu={item.vendas > 0} /> },
];

const ANIMAIS: readonly Coluna<ResultadoAnimal>[] = [
  { titulo: 'Animal', celula: (item) => <Dupla forte cima={item.brinco} baixo={item.lote ? `Lote ${item.lote}` : 'Sem lote'} /> },
  { titulo: 'Venda', celula: (item) => item.vendido ? <Dinheiro valor={item.venda} /> : 'Não vendido' },
  { titulo: 'Custos', celula: (item) => <Dinheiro valor={item.custos} /> },
  { titulo: 'Lucro', celula: (item) => <Lucro valor={item.lucro} vendeu={item.vendido} /> },
];

const TITULO = 'font-headline-sm text-headline-sm text-primary';

export const LucroPage = () => {
  const dados = useDadosFazenda();
  const registrar = useRegistroOffline();
  const { showToast } = useAppToast();
  const [, setLotes] = usePersistentState<readonly Lote[]>(CHAVES.lotes, lotesIniciais);
  const [, setCustos] = usePersistentState<readonly CustoItem[]>(CHAVES.custos, custosIniciais);
  const [mesEscolhido, setMes] = useState<string | null>(null);
  const [alvo, setAlvo] = useState<AlvoLote | null>(null);
  const meses = useMemo(() => resultadoPorMes(dados), [dados]);
  const lotes = useMemo(() => resultadoPorLote(dados), [dados]);
  const { animais, semDivisao } = useMemo(() => resultadoPorAnimal(dados), [dados]);
  const mes = meses.find((item) => item.mes === mesEscolhido) ?? meses[0];
  const maiorCusto = mes.porCategoria[0]?.valor ?? 1;

  useAcaoUrl((parametros) => {
    if (parametros.get('acao') === 'lote') setAlvo({ nome: '' });
  });

  const exportarMes = (item: MesResultado) => printReportPdf({
    title: `Resultado de ${item.nome}`,
    subtitle: `${plural(item.vendas.length, 'venda', 'vendas')} e ${plural(item.custos.length, 'custo', 'custos')}`,
    lines: [
      `Vendas: ${moeda(item.totalVendas)}`,
      `Custos: ${moeda(item.totalCustos)}`,
      `${item.lucro < 0 ? 'Prejuízo' : 'Lucro'}: ${moeda(Math.abs(item.lucro))}`,
      ...item.porCategoria.map((linha) => `${linha.categoria}: ${moeda(linha.valor)}`),
    ],
    columns: ['Data', 'Tipo', 'Descrição', 'Comprador ou lote', 'Valor'],
    rows: [
      ...item.vendas.map((venda) => ({ data: venda.date, linha: [dataBr(venda.date), 'Venda', `${venda.animal} • ${textoQuantidade(venda)}`, venda.buyer, moeda(venda.total)] })),
      ...item.custos.map((custo) => ({ data: custo.date, linha: [dataBr(custo.date), 'Custo', `${custo.category} • ${custo.description}`, textoDestino(custo), `- ${moeda(custo.value)}`] })),
    ].sort((a, b) => a.data.localeCompare(b.data)).map((linha) => linha.linha),
  });

  const exportarLotes = () => printReportPdf({
    title: 'Lucro por lote',
    subtitle: 'Vendas de animais menos custos lançados',
    columns: ['Lote', 'Animais', 'Vendidos', 'Vendas', 'Custos', 'Lucro'],
    rows: lotes.map((item) => [item.nome, item.lote ? String(item.lote.animais.length) : '—', String(item.vendidos), moeda(item.vendas), moeda(item.custos), moeda(item.lucro)]),
  });

  const salvarLote = (nome: string, brincos: readonly string[]) => {
    const antigo = alvo?.lote;
    const escolhidos = new Set(brincos.map(normalizarBrinco));
    const lote: Lote = { id: antigo?.id ?? `lote-${Date.now()}`, nome, animais: brincos };
    setLotes((atual) => [
      // O animal fica em um lote só: entrar neste tira do outro.
      ...atual.filter((item) => item.id !== lote.id).map((item) => ({ ...item, animais: item.animais.filter((brinco) => !escolhidos.has(normalizarBrinco(brinco))) })),
      lote,
    ]);
    const nomeAntigo = alvo?.nome ?? '';
    if (nomeAntigo && nomeAntigo !== nome) {
      setCustos((atual) => atual.map((item) => chaveLote(item.lot) === chaveLote(nomeAntigo) ? { ...item, lot: nome } : item));
    }
    setAlvo(null);
    registrar({ modulo: 'Lucro', titulo: antigo ? 'Lote alterado' : 'Lote montado', detalhe: `${nome} • ${plural(brincos.length, 'animal', 'animais')}`, icone: 'groups', payload: lote });
    showToast('Lote salvo', `${nome}: ${plural(brincos.length, 'animal', 'animais')}. Salvo neste aparelho.`, 'groups');
  };

  const desfazerLote = () => {
    const lote = alvo?.lote;
    if (!lote || !window.confirm(`Desfazer o lote ${lote.nome}? Os animais, as vendas e os custos continuam no sistema.`)) return;
    setLotes((atual) => atual.filter((item) => item.id !== lote.id));
    setAlvo(null);
    registrar({ modulo: 'Lucro', titulo: 'Lote desfeito', detalhe: lote.nome, icone: 'delete', payload: lote });
    showToast('Lote desfeito', `${lote.nome}. Nada mais foi apagado.`, 'delete');
  };

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Lucro"
        descricao="Vendas de animais menos custos, por mês, por lote e por animal. O leite vendido não entra nesta conta."
        acoes={[
          { label: 'Montar lote', icon: 'groups', onClick: () => setAlvo({ nome: '' }) },
          { label: 'Lançar custo', icon: 'receipt_long', onClick: () => window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: 'custo' })) },
        ]}
      />

      <section data-testid="resultado-mes" className="card-surface flex flex-col gap-space-md p-space-md">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <h2 className={TITULO}>Resultado do mês</h2>
          <div className="flex flex-wrap gap-space-sm">
            <FilterSelect label="Mês do resultado" value={mes.mes} onChange={setMes} options={meses.map((item) => ({ value: item.mes, label: item.nome }))} />
            <button type="button" onClick={() => exportarMes(mes)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-surface-container-low px-3.5 py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container">
              <Icon name="picture_as_pdf" size={18} />
              PDF do mês
            </button>
          </div>
        </div>
        <dl className="grid grid-cols-1 gap-space-md sm:grid-cols-3">
          {[
            { label: 'Vendas', valor: mes.totalVendas, nota: plural(mes.vendas.length, 'venda', 'vendas') },
            { label: 'Custos', valor: mes.totalCustos, nota: plural(mes.custos.length, 'lançamento', 'lançamentos') },
            { label: mes.lucro < 0 ? 'Prejuízo' : 'Lucro', valor: Math.abs(mes.lucro), nota: 'Vendas menos custos', ruim: mes.lucro < 0 },
          ].map((item) => (
            <div key={item.label}>
              <dt className="font-body-sm text-body-sm text-on-surface-variant">{item.label}</dt>
              <dd className={`font-metric-lg text-metric-lg tabular-nums ${item.ruim ? 'text-error' : 'text-primary'}`}>{moeda(item.valor)}</dd>
              <dd className="font-body-sm text-body-sm text-on-surface-variant">{item.nota}</dd>
            </div>
          ))}
        </dl>
        {mes.porCategoria.length > 0 && (
          <div className="flex flex-col gap-space-sm">
            <h3 className="font-label-md text-label-md text-on-surface">Para onde foi o dinheiro</h3>
            <ul className="flex flex-col gap-space-sm">
              {mes.porCategoria.map((item) => (
                <li key={item.categoria} className="flex flex-col gap-1">
                  <span className="flex justify-between gap-space-sm font-body-md text-body-md text-on-surface">
                    <span>{item.categoria}</span>
                    <span className="font-semibold tabular-nums">{moeda(item.valor)}</span>
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-surface-container-high">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${(item.valor / maiorCusto) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-space-sm">
        <h2 className={TITULO}>Mês a mês</h2>
        <DataTable itens={meses} chave={(item) => item.mes} colunas={MESES} acoes={(item) => [{ label: 'PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: () => exportarMes(item) }]} vazio="Nenhum mês ainda." nome={['mês', 'meses']} />
      </section>

      <section data-testid="resultado-lote" className="flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-end justify-between gap-space-sm">
          <div className="min-w-0">
            <h2 className={TITULO}>Por lote</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">A soma das linhas é o total da fazenda.</p>
          </div>
          <button type="button" onClick={exportarLotes} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3.5 font-label-md text-label-md text-primary shadow-sm hover:bg-surface-container">
            <Icon name="picture_as_pdf" size={18} />
            PDF dos lotes
          </button>
        </div>
        <DataTable
          itens={lotes}
          chave={(item) => item.chave}
          colunas={LOTES}
          acoes={(item) => item.geral ? [] : [{ label: item.lote ? 'Ver animais' : 'Escolher animais', icon: 'groups', onClick: () => setAlvo({ nome: item.nome, lote: item.lote }) }]}
          vazio="Nenhum lote nem lançamento."
          nome={['linha', 'linhas']}
        />
      </section>

      <section data-testid="resultado-animal" className="flex flex-col gap-space-sm">
        <div>
          <h2 className={TITULO}>Por animal</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            O custo do lote é dividido igualmente entre os animais dele.{semDivisao > 0 ? ` Outros ${moeda(semDivisao)} são da fazenda toda ou de lote sem animais, e não entram aqui.` : ''}
          </p>
        </div>
        <DataTable itens={animais} chave={(item) => item.chave} colunas={ANIMAIS} vazio="Nenhum animal com venda ou custo." nome={['animal', 'animais']} />
      </section>

      <LoteDrawer dados={dados} alvo={alvo} onClose={() => setAlvo(null)} onSave={salvarLote} onDelete={desfazerLote} />
    </div>
  );
};

export default LucroPage;
