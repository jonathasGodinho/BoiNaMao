import { useCallback, useMemo, useState, type FormEvent } from 'react';
import { DataTable, Dupla, type Coluna } from '../components/ui/DataTable';
import { Icon } from '../components/ui/Icon';
import { CustoRapidoDrawer, type CustoRapidoPayload } from '../components/layout/CustoRapidoDrawer';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { CorrigirVendaDrawer } from '../components/vendas/CorrigirVendaDrawer';
import { VendaLoteDrawer } from '../components/vendas/VendaLoteDrawer';
import { custosIniciais, textoDestino, textoQuantidade, vendasIniciais, type CustoItem, type VendaItem } from '../data/financeiro';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { usePermissoes } from '../hooks/usePermissoes';
import { useVendaLote } from '../hooks/useVendaLote';
import { CHAVES } from '../utils/armazenamento';
import { montarCusto } from '../utils/custos';
import { ARROBAS_MAXIMAS } from '../utils/limites';
import { indicadoresFinanceiros, resumoFinanceiro } from '../utils/indicadores';
import { dataBr, formatar, hojeIso, moeda, numeroBr } from '../utils/numeros';
import { normalizarBrinco } from '../utils/pesagem';
import { nomesDeLotes } from '../utils/resultados';
import { comBrinco, conferirBrinco, localizarAnimal } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const CAMPO = 'min-w-0 rounded-lg bg-surface-container-low px-3 py-2.5 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary';
const ROTULO = 'flex min-w-0 flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant';

const VENDAS: readonly Coluna<VendaItem>[] = [
  { titulo: 'Animal', celula: (venda) => <Dupla forte cima={venda.animal} baixo={venda.buyer} /> },
  { titulo: 'Data', celula: (venda) => dataBr(venda.date) },
  { titulo: 'Quantidade', celula: (venda) => <Dupla cima={textoQuantidade(venda)} baixo={`${moeda(venda.price)} por ${venda.porCabeca ? 'cabeça' : '@'}`} /> },
  { titulo: 'Total', celula: (venda) => <span className="font-semibold tabular-nums">{moeda(venda.total)}</span> },
];

const CUSTOS: readonly Coluna<CustoItem>[] = [
  { titulo: 'Custo', celula: (custo) => <Dupla forte cima={custo.description} baixo={custo.notes ? `${custo.category} • ${custo.notes}` : custo.category} /> },
  { titulo: 'Data', celula: (custo) => dataBr(custo.date) },
  { titulo: 'Lote ou animal', celula: textoDestino },
  { titulo: 'Valor', celula: (custo) => <span className="font-semibold tabular-nums">{moeda(custo.value)}</span> },
];

export const CustosVendasPage = () => {
  const pode = usePermissoes();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const dados = useDadosFazenda();
  const vendaLote = useVendaLote();
  const [, setCustos] = usePersistentState<readonly CustoItem[]>(CHAVES.custos, custosIniciais);
  const [, setVendas] = usePersistentState<readonly VendaItem[]>(CHAVES.vendas, vendasIniciais);
  const [animal, setAnimal] = useState('');
  const [buyer, setBuyer] = useState('');
  const [arrobas, setArrobas] = useState('');
  const [price, setPrice] = useState('');
  const [date, setDate] = useState(hojeIso);
  const [vendaErrada, setVendaErrada] = useState<VendaItem | null>(null);
  const [custoErrado, setCustoErrado] = useState<CustoItem | null>(null);

  useAcaoUrl((parametros) => {
    if (parametros.get('acao') !== 'lote') return;
    setVendaErrada(null);
    setCustoErrado(null);
    vendaLote.abrir(parametros.getAll('brinco'));
  });

  const custos = useMemo(() => [...dados.custos].sort((a, b) => b.date.localeCompare(a.date)), [dados.custos]);
  const vendas = useMemo(() => [...dados.vendas].sort((a, b) => b.date.localeCompare(a.date)), [dados.vendas]);
  const lotes = useMemo(() => nomesDeLotes(dados), [dados]);
  const numeroArrobas = numeroBr(arrobas) ?? 0;
  const conferido = conferirBrinco(dados, animal);
  const erro = conferido.erro || (numeroArrobas > ARROBAS_MAXIMAS ? `${formatar(numeroArrobas, 1)} arrobas é demais para um animal. Confira se faltou a vírgula.` : '');
  const { ajuda } = conferido;
  const tratando = dados.atendimentos.get(normalizarBrinco(animal));
  const numeroPreco = numeroBr(price) ?? 0;
  const total = numeroArrobas * numeroPreco;
  const pronta = animal.trim() !== '' && !erro && numeroArrobas > 0 && numeroPreco > 0 && date !== '';

  const exportar = useCallback(() => {
    const resumo = resumoFinanceiro(dados);
    printReportPdf({
      title: 'Relatório de Vendas e Custos',
      subtitle: `${vendas.length} vendas e ${custos.length} custos`,
      lines: [`Vendas até hoje: ${moeda(resumo.vendas)}`, `Custos até hoje: ${moeda(resumo.custos)}`, `Vendas menos custos até hoje: ${moeda(resumo.saldo)}`],
      columns: ['Data', 'Tipo', 'Descrição', 'Comprador ou lote', 'Valor'],
      rows: [
        ...vendas.map((item) => ({ data: item.date, linha: [dataBr(item.date), 'Venda', `${item.animal} • ${textoQuantidade(item)}`, item.buyer, moeda(item.total)] })),
        ...custos.map((item) => ({ data: item.date, linha: [dataBr(item.date), 'Custo', `${item.category} • ${item.description}`, textoDestino(item), `- ${moeda(item.value)}`] })),
      ].sort((a, b) => b.data.localeCompare(a.data)).map((item) => item.linha),
    });
  }, [custos, dados, vendas]);

  const salvarVenda = (event: FormEvent) => {
    event.preventDefault();
    if (!pronta) return;
    const venda: VendaItem = {
      id: `v-${Date.now()}`,
      date,
      animal: localizarAnimal(dados, animal)?.brinco ?? comBrinco(animal),
      buyer: buyer.trim() || 'Comprador não informado',
      arrobas: numeroArrobas,
      price: numeroPreco,
      total,
    };
    setVendas((current) => [venda, ...current]);
    registrar({ modulo: 'Dinheiro', titulo: 'Venda registrada', detalhe: `${venda.animal} • ${venda.buyer} • ${moeda(venda.total)}`, icone: 'sell', payload: venda });
    showToast('Venda salva', `${venda.animal} • ${moeda(venda.total)}. O animal saiu das listas do rebanho.`, 'sell');
    setAnimal('');
    setArrobas('');
  };

  const corrigirVenda = (venda: VendaItem) => {
    setVendas((current) => current.map((item) => item.id === venda.id ? venda : item));
    setVendaErrada(null);
    registrar({ modulo: 'Dinheiro', titulo: 'Venda corrigida', detalhe: `${venda.animal} • ${moeda(venda.total)}`, icone: 'edit', payload: { antes: vendaErrada, depois: venda } });
    showToast('Venda corrigida', `${venda.animal} • ${moeda(venda.total)}. Salvo neste aparelho.`, 'edit');
  };

  const corrigirCusto = (payload: CustoRapidoPayload) => {
    if (!custoErrado) return;
    const custo: CustoItem = { id: custoErrado.id, ...(custoErrado.exemplo ? { exemplo: true } : {}), ...montarCusto(dados, lotes, payload) };
    setCustos((current) => current.map((item) => item.id === custo.id ? custo : item));
    setCustoErrado(null);
    registrar({ modulo: 'Dinheiro', titulo: 'Custo corrigido', detalhe: `${custo.description} • ${moeda(custo.value)}`, icone: 'edit', payload: { antes: custoErrado, depois: custo } });
    showToast('Custo corrigido', `${custo.description} • ${textoDestino(custo)} • ${moeda(custo.value)}. Salvo neste aparelho.`, 'edit');
  };

  const apagarVenda = (venda: VendaItem) => {
    const volta = (venda.animais?.length ?? 1) > 1 ? 'Os animais voltam' : 'O animal volta';
    if (!window.confirm(`Apagar a venda de ${venda.animal}, de ${moeda(venda.total)}? ${volta} para as listas do rebanho.`)) return;
    setVendas((current) => current.filter((item) => item.id !== venda.id));
    registrar({ modulo: 'Dinheiro', titulo: 'Venda apagada', detalhe: `${venda.animal} • ${moeda(venda.total)}`, icone: 'delete', payload: venda });
    showToast('Venda apagada', `${volta} para as listas do rebanho.`, 'undo');
  };

  const apagarCusto = (custo: CustoItem) => {
    if (!window.confirm(`Apagar o custo "${custo.description}", de ${moeda(custo.value)}?`)) return;
    setCustos((current) => current.filter((item) => item.id !== custo.id));
    registrar({ modulo: 'Dinheiro', titulo: 'Custo apagado', detalhe: `${custo.description} • ${moeda(custo.value)}`, icone: 'delete', payload: custo });
    showToast('Custo apagado', `${custo.description} • ${moeda(custo.value)}`, 'delete');
  };

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Vendas e custos"
        descricao="O que entrou e o que saiu. O animal vendido sai das outras telas."
        acoes={[
          { label: 'Vender lote', icon: 'sell', onClick: () => vendaLote.abrir() },
          { label: 'Lançar custo', icon: 'receipt_long', onClick: () => window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: 'custo' })) },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportar },
        ]}
      />
      <KpiCards kpis={indicadoresFinanceiros(dados)} />

      {pode('vender') && <form onSubmit={salvarVenda} className="card-surface p-space-md">
        <h2 className="font-headline-sm text-headline-sm text-primary">Registrar venda de um animal</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">Para vender vários de uma vez, ou por cabeça, use o botão "Vender lote", no alto da tela.</p>
        <div className="mt-space-md grid grid-cols-2 gap-space-sm lg:grid-cols-5">
          <label className={`${ROTULO} col-span-2 lg:col-span-1`}>
            Brinco do animal
            <input value={animal} onChange={(event) => setAnimal(event.target.value)} placeholder="Ex.: #5101" className={CAMPO} />
          </label>
          <label className={`${ROTULO} col-span-2 lg:col-span-1`}>
            Comprador
            <input value={buyer} onChange={(event) => setBuyer(event.target.value)} placeholder="Nome do comprador" className={CAMPO} />
          </label>
          <label className={ROTULO}>
            Arrobas
            <input value={arrobas} onChange={(event) => setArrobas(event.target.value)} inputMode="decimal" placeholder="Ex.: 18,5" className={CAMPO} />
          </label>
          <label className={ROTULO}>
            Preço por @ (R$)
            <input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" placeholder="Digite o preço" className={CAMPO} />
          </label>
          <label className={`${ROTULO} col-span-2 lg:col-span-1`}>
            Data
            <input type="date" max={hojeIso()} value={date} onChange={(event) => setDate(event.target.value)} className={CAMPO} />
          </label>
        </div>
        {tratando && (
          <p role="status" className="mt-space-md rounded-lg bg-tertiary-fixed p-space-sm font-body-md text-body-md text-on-tertiary-fixed">
            Atenção: este animal está em tratamento ({tratando.diagnosis}). Confira o prazo do remédio antes de vender.
          </p>
        )}
        <div className="mt-space-md flex flex-wrap items-center justify-between gap-space-sm">
          {erro
            ? <p role="alert" className="font-body-md text-body-md text-error">{erro}</p>
            : <p className="font-body-md text-body-md text-on-surface-variant">{ajuda}{total > 0 ? ` • Total: ${moeda(total)}` : ''}</p>}
          <button type="submit" disabled={!pronta} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 font-label-md text-label-md text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50">
            <Icon name="done_all" size={18} />
            Salvar venda
          </button>
        </div>
      </form>}

      <section className="flex flex-col gap-space-sm">
        <h2 className="font-headline-sm text-headline-sm text-primary">Vendas</h2>
        <DataTable itens={vendas} chave={(item) => item.id} colunas={VENDAS} acoes={(item) => [{ label: 'Corrigir', icon: 'edit', onClick: () => setVendaErrada(item) }, { label: 'Apagar', icon: 'delete', tom: 'perigo', exige: 'apagar', onClick: () => apagarVenda(item) }]} vazio="Nenhuma venda registrada." nome={['venda', 'vendas']} />
      </section>
      <section className="flex flex-col gap-space-sm">
        <h2 className="font-headline-sm text-headline-sm text-primary">Custos</h2>
        <DataTable itens={custos} chave={(item) => item.id} colunas={CUSTOS} acoes={(item) => [{ label: 'Corrigir', icon: 'edit', onClick: () => setCustoErrado(item) }, { label: 'Apagar', icon: 'delete', tom: 'perigo', exige: 'apagar', onClick: () => apagarCusto(item) }]} vazio="Nenhum custo lançado." nome={['custo', 'custos']} />
      </section>
      <VendaLoteDrawer venda={vendaLote} dados={dados} />
      <CorrigirVendaDrawer dados={dados} venda={vendaErrada} onClose={() => setVendaErrada(null)} onSave={corrigirVenda} />
      <CustoRapidoDrawer
        open={custoErrado !== null}
        original={custoErrado ?? undefined}
        lotes={lotes}
        ajudaBrinco={(brinco) => { const texto = conferirBrinco(dados, brinco); return texto.erro || texto.ajuda; }}
        onClose={() => setCustoErrado(null)}
        onSave={corrigirCusto}
      />
    </div>
  );
};

export default CustosVendasPage;
