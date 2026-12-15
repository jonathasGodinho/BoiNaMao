import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimalDrawer } from '../components/animais/AnimalDrawer';
import { CadastroVacaDrawer, type CadastroVacaPayload } from '../components/leite/CadastroVacaDrawer';
import { LeiteDrawer, type OrdenhaDiariaPayload } from '../components/leite/LeiteDrawer';
import { RelatorioOrdenha } from '../components/leite/RelatorioOrdenha';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { FilterBar } from '../components/ui/FilterBar';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { leiteRecords, ordenhasDiarias } from '../data/exemplos';
import type { LeiteRecord, OrdenhaDiaria, SituacaoVaca } from '../data/mockData';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useRecentes } from '../hooks/useRecentes';
import { marcarRecente } from '../utils/recentes';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { usePermissoes } from '../hooks/usePermissoes';
import { CHAVES } from '../utils/armazenamento';
import { avisoDeOrdenha } from '../utils/limites';
import { diasAtras } from '../utils/datas';
import { indicadoresLeite, ordenhasEmOrdem } from '../utils/indicadores';
import { dataBr, hojeIso, litros, numeroBr, plural } from '../utils/numeros';
import { mesDe, ordenhasPorMes, type MesOrdenha } from '../utils/ordenhaMensal';
import { comBrinco, conferirBrincoNovo, SITUACAO_VACA, textoForaDaLista, type VacaVista } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const ABAS: readonly { readonly id: string; readonly label: string; readonly icon: string; readonly inclui: (vaca: VacaVista) => boolean }[] = [
  { id: 'todos', label: 'Todas', icon: 'list_alt', inclui: () => true },
  { id: 'lactacao', label: 'Em lactação', icon: 'local_drink', inclui: (vaca) => vaca.situacao === 'lactacao' },
  { id: 'secas', label: 'Secas', icon: 'event_busy', inclui: (vaca) => vaca.situacao === 'secas' },
  { id: 'parto', label: 'Perto do parto', icon: 'child_care', inclui: (vaca) => vaca.situacao === 'parto' },
  { id: 'atencao', label: 'Precisam de atenção', icon: 'warning', inclui: (vaca) => vaca.atencao !== null },
];

const lactacao = (vaca: VacaVista): string => vaca.diasLactacao === null ? '—' : plural(vaca.diasLactacao, 'dia', 'dias');

const COLUNAS: readonly Coluna<VacaVista>[] = [
  { titulo: 'Vaca', celula: (vaca) => <Dupla forte cima={vaca.tag} baixo={vaca.breed} /> },
  { titulo: 'Pasto', celula: (vaca) => <Dupla cima={vaca.local} baixo={vaca.local === vaca.pasture ? '' : `Depois: ${vaca.pasture}`} /> },
  { titulo: 'Dias em lactação', celula: lactacao },
  {
    titulo: 'Situação',
    celula: (vaca) => <span className="flex flex-col items-start gap-1"><Badge tone={vaca.atencao ? 'neutral' : vaca.tom}>{vaca.status}</Badge>{vaca.atencao && <Badge tone={vaca.tom}>{vaca.atencao}</Badge>}</span>,
  },
];

/** Matriz ou novilha que já está no Rebanho pode virar vaca leiteira com o mesmo brinco. */
const VIRA_VACA = ['matriz', 'saude', 'cadastro'] as const;

const SITUACAO_CADASTRO: Readonly<Record<string, SituacaoVaca>> = { 'Em lactação': 'lactacao', Seca: 'secas', 'Pré-parto': 'parto' };

export const VacaLeiteiraPage = () => {
  const pode = usePermissoes();
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const dados = useDadosFazenda();
  const { recente } = useRecentes();
  const { vacas, todasVacas, ordenhas } = dados;
  const [, setVacas] = usePersistentState<readonly LeiteRecord[]>(CHAVES.leite, leiteRecords);
  const [, setOrdenhas] = usePersistentState<readonly OrdenhaDiaria[]>(CHAVES.ordenhas, ordenhasDiarias);
  const [aba, setAba] = useState('todos');
  const [query, setQuery] = useState('');
  const [cadastro, setCadastro] = useState(false);
  const [ordenha, setOrdenha] = useState<{ readonly registro?: OrdenhaDiaria; readonly data?: string } | null>(null);
  const [mesEscolhido, setMesEscolhido] = useState<string | null>(null);
  const [detalheId, setDetalheId] = useState<string | null>(null);
  const [corrigir, setCorrigir] = useState<string | null>(null);
  const detalhe = vacas.find((item) => item.id === detalheId);

  useAcaoUrl((parametros) => {
    const acao = parametros.get('acao');
    if (acao === 'ordenha') setOrdenha({});
    if (acao === 'cadastrar') setCadastro(true);
    if (parametros.get('aba')) setAba(parametros.get('aba') ?? 'todos');
    const mes = parametros.get('mes');
    if (mes) {
      setMesEscolhido(mes);
      window.setTimeout(() => document.getElementById('ordenha-por-mes')?.scrollIntoView());
    }
  });

  const filtradas = useMemo(() => {
    const termo = query.trim().toLowerCase();
    const inclui = ABAS.find((item) => item.id === aba)?.inclui ?? (() => true);
    return vacas.filter((vaca) => inclui(vaca)
      && (!termo || [vaca.tag, vaca.breed, vaca.local, vaca.pasture, vaca.status].some((texto) => texto.toLowerCase().includes(termo))));
  }, [aba, query, vacas]);

  const meses = useMemo(() => ordenhasPorMes(ordenhas), [ordenhas]);
  const mesAberto = meses.find((item) => item.mes === mesEscolhido) ?? meses[meses.length - 1];
  const fora = todasVacas.length - vacas.length;

  const salvarCadastro = useCallback((payload: CadastroVacaPayload) => {
    if (conferirBrincoNovo(dados, payload.tag, VIRA_VACA)) return;
    const situacao = SITUACAO_CADASTRO[payload.status] ?? 'secas';
    const emLactacao = situacao === 'lactacao';
    const dias = numeroBr(payload.days);
    const vaca: LeiteRecord = {
      id: `vaca-${Date.now()}`,
      tag: comBrinco(payload.tag),
      breed: payload.breed,
      pasture: payload.pasture,
      situacao,
      ...(emLactacao && dias !== null && dias >= 0 ? { lactacaoDesde: diasAtras(Math.round(dias)) } : {}),
      note: [`Nascida em ${dataBr(payload.birth)}`, payload.notes.trim()].filter(Boolean).join('. '),
    };
    setVacas((current) => [vaca, ...current]);
    marcarRecente(vaca.tag);
    setCadastro(false);
    setAba('todos');
    setQuery('');
    registrar({ modulo: 'Leite', titulo: 'Cadastro de vaca leiteira', detalhe: `${vaca.tag} • ${vaca.breed} • ${vaca.pasture}`, icone: 'pets', payload });
    showToast('Vaca cadastrada', `${vaca.tag} • ${vaca.breed}. Salvo neste aparelho.`, 'pets');
  }, [dados, registrar, setVacas, showToast]);

  const salvarOrdenha = useCallback((payload: OrdenhaDiariaPayload) => {
    const registro: OrdenhaDiaria = {
      id: `ordenha-${payload.date}`,
      date: payload.date,
      label: dataBr(payload.date),
      liters: payload.liters,
      notes: payload.notes.trim(),
    };
    const atualizadas = ordenhasEmOrdem([...ordenhas.filter((item) => item.date !== payload.date), registro]);
    const mes = ordenhasPorMes(atualizadas).find((item) => item.mes === mesDe(payload.date));
    setOrdenhas(atualizadas);
    setMesEscolhido(mesDe(payload.date));
    setOrdenha(null);
    registrar({ modulo: 'Leite', titulo: 'Ordenha do dia', detalhe: `${registro.label} • ${litros(registro.liters)} L`, icone: 'local_drink', payload });
    showToast(
      mes?.fechado ? `${mes.nome} fechado` : 'Ordenha salva',
      `${registro.label}: ${litros(registro.liters)} L. ${mes?.fechado ? 'Total do mês' : 'Total do mês até agora'}: ${litros(mes?.total ?? registro.liters)} L.`,
      'local_drink',
    );
  }, [ordenhas, registrar, setOrdenhas, showToast]);

  const mudarSituacao = useCallback((vaca: VacaVista, situacao: SituacaoVaca) => {
    if (situacao === vaca.situacao) return;
    setVacas((current) => current.map((item) => item.id === vaca.id
      ? { ...item, situacao, lactacaoDesde: situacao === 'lactacao' ? hojeIso() : undefined }
      : item));
    registrar({ modulo: 'Leite', titulo: 'Situação da vaca', detalhe: `${vaca.tag} • ${SITUACAO_VACA[situacao]}`, icone: 'pets', payload: { tag: vaca.tag, situacao, data: hojeIso() } });
    showToast('Situação alterada', `${vaca.tag}: ${SITUACAO_VACA[situacao]}. Salvo neste aparelho.`, 'pets');
  }, [registrar, setVacas, showToast]);

  const exportarOrdenha = useCallback((item: MesOrdenha) => {
    printReportPdf({
      title: `Ordenha de ${item.nome}`,
      subtitle: `${item.fechado ? 'Mês fechado' : 'Mês em andamento'} • ${item.fechado ? 'Total' : 'Total até agora'}: ${litros(item.total)} L`,
      lines: [`Média por dia: ${litros(item.media)} L`, `Dias lançados: ${item.diasLancados} de ${item.diasDoMes}`],
      columns: ['Data', 'Litros', 'Observação'],
      rows: item.dias.map((dia) => [dia.label, `${litros(dia.liters)} L`, dia.notes]),
    });
  }, []);

  const exportarVacas = useCallback(() => {
    printReportPdf({
      title: 'Relatório das Vacas Leiteiras',
      subtitle: `${filtradas.length} de ${vacas.length} vacas`,
      columns: ['Vaca', 'Raça', 'Pasto', 'Lactação', 'Situação'],
      rows: filtradas.map((vaca) => [vaca.tag, vaca.breed, vaca.local, lactacao(vaca), [vaca.status, vaca.atencao].filter(Boolean).join(' • ')]),
    });
  }, [filtradas, vacas.length]);

  const acoes = (vaca: VacaVista): readonly AcaoLinha[] => [
    { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalheId(vaca.id) },
    { label: 'Corrigir', icon: 'edit', onClick: () => setCorrigir(vaca.tag) },
  ];

  const secoes = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Vaca',
      rows: [
        { label: 'Raça', value: detalhe.breed, icon: 'pets' },
        { label: 'Pasto', value: detalhe.local, icon: 'grass' },
        ...(detalhe.local === detalhe.pasture ? [] : [{ label: 'Depois do tratamento', value: detalhe.pasture, icon: 'grass' }]),
        { label: 'Situação', value: detalhe.status, icon: 'verified' },
        ...(detalhe.diasLactacao === null ? [] : [{ label: 'Dias em lactação', value: lactacao(detalhe), icon: 'calendar_month' }]),
        ...(detalhe.atencao ? [{ label: 'Atenção', value: detalhe.atencao, icon: 'warning' }] : []),
        ...(detalhe.note ? [{ label: 'Observações', value: detalhe.note, icon: 'notes' }] : []),
      ],
    },
  ] : [], [detalhe]);

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Leite"
        descricao="Quanto leite foi tirado no dia e o total do mês."
        acoes={[
          { label: 'Ordenha do dia', icon: 'local_drink', onClick: () => setOrdenha({}) },
          { label: 'Cadastrar vaca', icon: 'pets', onClick: () => setCadastro(true) },
          { label: 'PDF das vacas', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportarVacas },
        ]}
      />
      <KpiCards kpis={indicadoresLeite(ordenhas)} />
      <RelatorioOrdenha
        meses={meses}
        mes={mesAberto}
        onMes={setMesEscolhido}
        onEditDay={(registro) => setOrdenha({ registro })}
        onLancarDia={(data) => setOrdenha({ data })}
        onExport={exportarOrdenha}
      />
      <h2 className="font-headline-sm text-headline-sm text-primary">Vacas</h2>
      <FilterBar
        tabs={ABAS.map((item) => ({ ...item, badge: String(vacas.filter(item.inclui).length) }))}
        active={aba}
        onChange={setAba}
        query={query}
        onQuery={setQuery}
        placeholder="Buscar brinco, raça ou pasto"
      />
      <DataTable
        itens={filtradas}
        chave={(vaca) => vaca.id}
        colunas={COLUNAS}
        acoes={acoes}
        vazio="Nenhuma vaca neste filtro."
        nome={['vaca', 'vacas']}
        rodape={fora > 0 ? textoForaDaLista(fora) : undefined}
        destaque={(vaca) => recente(vaca.tag)}
      />
      <LeiteDrawer open={ordenha !== null} registro={ordenha?.registro} data={ordenha?.data} ordenhas={ordenhas} avisar={(dia, total) => avisoDeOrdenha(ordenhas, vacas.filter((vaca) => vaca.situacao === 'lactacao').length, dia, total)} onClose={() => setOrdenha(null)} onSave={salvarOrdenha} />
      <CadastroVacaDrawer open={cadastro} conferir={(brinco) => conferirBrincoNovo(dados, brinco, VIRA_VACA)} onClose={() => setCadastro(false)} onSave={salvarCadastro} />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Vaca ${detalhe.tag}` : 'Vaca'}
        subtitle={detalhe?.breed}
        sections={secoes}
        footer={detalhe && pode() && (
          <div className="flex w-full flex-col gap-space-sm">
            <label className="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">
              Mudar situação
              <select
                value={detalhe.situacao}
                onChange={(event) => mudarSituacao(detalhe, event.target.value as SituacaoVaca)}
                className="min-h-11 rounded-lg bg-surface-container-lowest px-3 py-2.5 font-body-md text-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary"
              >
                {Object.entries(SITUACAO_VACA).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </label>
            <div className="flex gap-space-sm">
              <button type="button" onClick={() => navigate(`/mortalidade-saude?acao=atendimento&brinco=${encodeURIComponent(detalhe.tag)}`)} className="min-h-11 flex-1 rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container">
                Registrar atendimento
              </button>
              <button type="button" onClick={() => navigate(`/mortalidade-saude?acao=baixa&brinco=${encodeURIComponent(detalhe.tag)}`)} className="min-h-11 flex-1 rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-error hover:bg-surface-container">
                Registrar baixa
              </button>
            </div>
          </div>
        )}
        onClose={() => setDetalheId(null)}
      />
      <AnimalDrawer dados={dados} alvo={corrigir} onClose={() => setCorrigir(null)} />
    </div>
  );
};

export default VacaLeiteiraPage;
