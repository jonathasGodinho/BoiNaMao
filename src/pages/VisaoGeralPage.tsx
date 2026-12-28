import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PerformanceCharts } from '../components/overview/PerformanceCharts';
import { QuickActions } from '../components/overview/QuickActions';
import { BotaoWhatsApp } from '../components/ui/BotaoWhatsApp';
import { PagarMensalidade } from '../components/ui/PagarMensalidade';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type Coluna } from '../components/ui/DataTable';
import { FilterBar } from '../components/ui/FilterBar';
import { Icon } from '../components/ui/Icon';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { useAppSettings } from '../hooks/useAppSettings';
import { useAppToast } from '../hooks/useAppToast';
import { useAuth } from '../hooks/useAuth';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { usePermissoes } from '../hooks/usePermissoes';
import { useSemConferir } from '../hooks/useSemConferir';
import { contarExemplos } from '../utils/dadosFazenda';
import { atividadesRecentes, indicadoresInicio, prioridadesDeHoje, type Atividade } from '../utils/indicadores';
import { LIMITE_SEM_INTERNET, sincronizar } from '../utils/nuvem';
import { dataBr, plural } from '../utils/numeros';
import { printReportPdf, shareReportText } from '../utils/reports';

const ABAS = [
  { id: 'todos', label: 'Tudo', icon: 'list_alt' },
  { id: 'parto', label: 'Partos', icon: 'child_care' },
  { id: 'pesagem', label: 'Pesagens', icon: 'scale' },
  { id: 'saude', label: 'Saúde', icon: 'vaccines' },
  { id: 'venda', label: 'Vendas', icon: 'sell' },
] as const;

const COLUNAS: readonly Coluna<Atividade>[] = [
  { titulo: 'Registro', celula: (item) => <Dupla forte cima={item.titulo} baixo={item.brinco} /> },
  { titulo: 'Data', celula: (item) => dataBr(item.data) },
  { titulo: 'Valor', celula: (item) => item.valor },
  { titulo: 'Detalhe', celula: (item) => item.detalhe || '—' },
];

export const VisaoGeralPage = () => {
  const pode = usePermissoes();
  const { settings } = useAppSettings();
  const { conta } = useAuth();
  const vencida = conta?.vencida;
  const semConferir = useSemConferir();
  const { showToast } = useAppToast();
  const dados = useDadosFazenda();
  const [aba, setAba] = useState('todos');
  const [query, setQuery] = useState('');
  const exemplos = useMemo(() => dados && contarExemplos(), [dados]);
  const prioridades = useMemo(() => prioridadesDeHoje(dados), [dados]);

  const atividades = useMemo(() => {
    const termo = query.trim().toLowerCase();
    return atividadesRecentes(dados, pode('verDinheiro')).filter((item) => (aba === 'todos' || item.tipo === aba)
      && (!termo || [item.brinco, item.titulo, item.valor, item.detalhe].some((texto) => texto.toLowerCase().includes(termo))));
  }, [aba, dados, pode, query]);

  const relatorio = useMemo(() => ({
    title: 'Últimos registros da fazenda',
    subtitle: `${atividades.length} registros`,
    columns: ['Data', 'Registro', 'Animal', 'Valor', 'Detalhe'],
    rows: atividades.map((item) => [dataBr(item.data), item.titulo, item.brinco, item.valor, item.detalhe]),
  }), [atividades]);

  const compartilhar = useCallback(async () => {
    const enviado = await shareReportText(relatorio);
    showToast(enviado ? 'Pronto para enviar' : 'Não foi possível compartilhar', enviado ? 'A lista foi compartilhada ou copiada.' : 'Use o botão PDF.', enviado ? 'share' : 'error');
  }, [relatorio, showToast]);

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader titulo={settings.farmName} descricao="Resumo da fazenda hoje." />
      {vencida && vencida.dias > 0 && pode('verDinheiro') && (
        <div role="status" className="flex flex-col gap-space-sm rounded-lg bg-error-container p-space-md text-on-error-container sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body-md text-body-md">
            Sua mensalidade venceu em {dataBr(vencida.venceu)}. Você tem {plural(vencida.dias, 'dia', 'dias')} para regularizar. Após esse prazo, seu acesso será bloqueado. Fale com o suporte da JG Sistemas pelo WhatsApp (62) 98219-9003.
          </p>
          <BotaoWhatsApp mensagem="Olá! Quero regularizar a mensalidade do Boi na Mão." />
        </div>
      )}
      {vencida && vencida.dias > 0 && pode('verDinheiro') && conta && (
        // Só aparece para a fazenda que paga pelo Asaas; nas outras, fica só o aviso de cima.
        <div className="mx-auto w-full max-w-sm">
          <PagarMensalidade
            fazenda={conta.fazenda}
            titulo="Pague agora pelo Pix"
            ocultarSemPix
            onPago={() => {
              showToast('Pagamento recebido', 'Obrigado! A mensalidade está em dia.', 'check_circle');
              // Busca a situação nova: o aviso de mensalidade vencida some.
              void sincronizar(conta).catch(() => undefined);
            }}
          />
        </div>
      )}
      {semConferir >= LIMITE_SEM_INTERNET - 3 && (
        <p role="status" className="rounded-lg bg-tertiary-fixed px-space-md py-2.5 font-body-md text-body-md text-on-tertiary-fixed">
          Faz {semConferir} dias que este aparelho não se conecta à internet. Conecte em até {plural(Math.max(1, LIMITE_SEM_INTERNET - semConferir), 'dia', 'dias')} para continuar usando.
        </p>
      )}
      {exemplos > 0 && (
        <p className="rounded-lg bg-tertiary-fixed px-space-md py-2.5 font-body-md text-body-md text-on-tertiary-fixed">
          Há {exemplos} registros de exemplo nas contas. Para usar só os seus dados, apague os exemplos em <Link to="/configuracoes" className="font-semibold underline">Configurações</Link>.
        </p>
      )}
      {pode() && <QuickActions onAction={(id) => window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: id }))} />}
      <KpiCards kpis={indicadoresInicio(dados).filter((item) => item.id !== 'saldo' || pode('verDinheiro'))} />

      <section className="card-surface p-space-md">
        <h2 className="font-headline-sm text-headline-sm text-primary">Prioridades de hoje</h2>
        {prioridades.length === 0 && <p className="mt-1 font-body-md text-body-md text-on-surface-variant">Nada pendente.</p>}
        <div className="mt-space-sm grid gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
          {prioridades.map((item) => (
            <Link key={item.para} to={item.para} data-prioridade={item.para} data-total={item.total} className="flex min-h-11 items-center gap-space-sm rounded-lg bg-surface-container-low p-space-sm hover:bg-surface-container">
              <Badge tone={item.tom}>{item.total}</Badge>
              <span className="min-w-0 flex-1 font-label-md text-label-md text-on-surface">{item.texto}</span>
              <Icon name="arrow_forward" size={18} className="shrink-0 text-on-surface-variant" />
            </Link>
          ))}
        </div>
      </section>

      <PerformanceCharts ordenhas={dados.ordenhas} pesagens={dados.pesagens} />

      <section className="flex flex-col gap-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <h2 className="font-headline-sm text-headline-sm text-primary">Últimos registros</h2>
          <div className="flex gap-space-sm">
            {[
              { label: 'PDF', icon: 'picture_as_pdf', onClick: () => printReportPdf(relatorio) },
              { label: 'Compartilhar', icon: 'share', onClick: compartilhar },
            ].map((acao) => (
              <button key={acao.label} type="button" onClick={acao.onClick} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3.5 font-label-md text-label-md text-primary shadow-sm hover:bg-surface-container">
                <Icon name={acao.icon} size={18} />
                {acao.label}
              </button>
            ))}
          </div>
        </div>
        <FilterBar tabs={ABAS} active={aba} onChange={setAba} query={query} onQuery={setQuery} placeholder="Buscar brinco ou registro" />
        <DataTable itens={atividades} chave={(item) => item.id} colunas={COLUNAS} vazio="Nenhum registro neste filtro." nome={['registro', 'registros']} />
      </section>
    </div>
  );
};

export default VisaoGeralPage;
