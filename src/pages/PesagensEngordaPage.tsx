import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CurralDrawer, type CurralPayload } from '../components/engorda/CurralDrawer';
import { GrupoAnimaisDrawer } from '../components/engorda/GrupoAnimaisDrawer';
import { PhaseBanner } from '../components/engorda/PhaseBanner';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { FilterBar, FilterSelect } from '../components/ui/FilterBar';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { VendaLoteDrawer } from '../components/vendas/VendaLoteDrawer';
import { weighingRecords } from '../data/exemplos';
import { curralDrawer, type GrupoAbateAnimal, type WeighingRecord } from '../data/mockData';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { useRecentes } from '../hooks/useRecentes';
import { useVendaLote } from '../hooks/useVendaLote';
import { usePermissoes } from '../hooks/usePermissoes';
import { CHAVES } from '../utils/armazenamento';
import { erroDePeso } from '../utils/limites';
import { diasEntre } from '../utils/datas';
import { ehRecria, ehTerminacao, faixaDeGanho, ganhoBaixo, ganhoBom, indicadoresEngorda, prontoParaAbate } from '../utils/indicadores';
import { dataBr, formatar, hojeIso, numeroBr, plural } from '../utils/numeros';
import { animaisEmAcabamento, calcularPesagem, dataAnterior, dataAtual, normalizarBrinco } from '../utils/pesagem';
import { avisoNumeroRepetido, comBrinco, conferirBrinco, localizarAnimal, textoForaDaLista } from '../utils/rebanho';
import { marcarRecente } from '../utils/recentes';
import { downloadCsv, printReportPdf } from '../utils/reports';

const ABAS: readonly { readonly id: string; readonly label: string; readonly icon: string; readonly inclui: (item: WeighingRecord) => boolean }[] = [
  { id: 'todos', label: 'Todos', icon: 'list_alt', inclui: () => true },
  { id: 'recria', label: 'Recria a pasto', icon: 'grass', inclui: ehRecria },
  { id: 'terminacao', label: 'Terminação', icon: 'fence', inclui: ehTerminacao },
  { id: 'prontos', label: 'Prontos para abate', icon: 'check_circle', inclui: prontoParaAbate },
  { id: 'baixo', label: 'Ganho baixo', icon: 'trending_down', inclui: ganhoBaixo },
  { id: 'bom', label: 'Ganho bom', icon: 'trending_up', inclui: ganhoBom },
];

const PERIODOS = [
  { value: '0', label: 'Todas as pesagens' },
  { value: '30', label: 'Pesados nos últimos 30 dias' },
  { value: '90', label: 'Pesados nos últimos 90 dias' },
];

const decimal = (valor: number, casas = 1): string => formatar(valor, casas);
const comSinal = (valor: number, casas: number): string => `${valor >= 0 ? '+' : ''}${formatar(valor, casas)}`;
const intervalo = (item: WeighingRecord): string => {
  const dias = diasEntre(dataAnterior(item), dataAtual(item));
  return dias ? `em ${plural(dias, 'dia', 'dias')}` : '';
};

const COLUNAS: readonly Coluna<WeighingRecord>[] = [
  { titulo: 'Animal', celula: (item) => <Dupla forte cima={item.tag} baixo={item.breed} /> },
  { titulo: 'Fase', celula: (item) => item.phase },
  { titulo: 'Pesagem anterior', celula: (item) => <Dupla cima={item.previousWeight} baixo={item.previousArroba} /> },
  { titulo: 'Última pesagem', celula: (item) => <Dupla cima={item.currentWeight} baixo={item.currentArroba} /> },
  { titulo: 'Ganho total', celula: (item) => <Dupla cima={item.gain} baixo={intervalo(item)} /> },
  {
    titulo: 'Ganho por dia',
    celula: (item) => {
      const faixa = faixaDeGanho(item);
      return <span className="flex flex-col items-start gap-1"><span>{item.dailyGain}</span><Badge tone={faixa.tom}>{faixa.texto}</Badge></span>;
    },
  },
];

export const PesagensEngordaPage = () => {
  const pode = usePermissoes();
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const dados = useDadosFazenda();
  const { pesagens, todasPesagens } = dados;
  const [, setPesagens] = usePersistentState<readonly WeighingRecord[]>(CHAVES.pesagens, weighingRecords);
  const [agendados, setAgendados] = usePersistentState<readonly string[]>(CHAVES.abatesAgendados, []);
  const [pesar, setPesar] = useState<string | null>(null);
  const [detalheId, setDetalheId] = useState<string | null>(null);
  const [grupoAberto, setGrupoAberto] = useState(false);
  const vendaLote = useVendaLote();
  const [aba, setAba] = useState('todos');
  const [query, setQuery] = useState('');
  const [periodo, setPeriodo] = useState('0');
  const { recente, ultimo } = useRecentes('pesagem');
  // Pesou agora: volta para "Todos", sem busca, para o animal pesado aparecer no topo.
  useEffect(() => {
    if (!ultimo) return;
    setAba('todos');
    setQuery('');
  }, [ultimo]);
  const detalhe = pesagens.find((item) => item.id === detalheId);
  const grupo = useMemo(() => animaisEmAcabamento(pesagens), [pesagens]);
  const venderGrupo = () => { setGrupoAberto(false); vendaLote.abrir(grupo.map((animal) => animal.tag)); };

  useAcaoUrl((parametros) => {
    const acao = parametros.get('acao');
    if (acao) { setDetalheId(null); setGrupoAberto(false); vendaLote.fechar(); }
    if (acao === 'pesagem') setPesar(parametros.get('brinco') ?? '');
    if (acao === 'grupo') setGrupoAberto(true);
    if (acao === 'fechamento') venderGrupo();
    if (parametros.get('aba')) setAba(parametros.get('aba') ?? 'todos');
  });

  const filtrados = useMemo(() => {
    const termo = query.trim().toLowerCase();
    const inclui = ABAS.find((item) => item.id === aba)?.inclui ?? (() => true);
    const limite = Number(periodo);
    return pesagens.filter((item) => inclui(item)
      && (!limite || (diasEntre(dataAtual(item), hojeIso()) ?? Infinity) <= limite)
      && (!termo || [item.tag, item.breed, item.phase].some((texto) => texto.toLowerCase().includes(termo))));
  }, [aba, periodo, pesagens, query]);

  const fora = todasPesagens.length - pesagens.length;

  const tabela = useCallback((): { readonly columns: readonly string[]; readonly rows: readonly (readonly string[])[] } => ({
    columns: ['Brinco', 'Raça', 'Fase', 'Pesagem anterior', 'Última pesagem', 'Ganho total', 'Ganho por dia'],
    rows: filtrados.map((item) => [
      item.tag, item.breed, item.phase, `${item.previousWeight} (${item.previousArroba})`, `${item.currentWeight} (${item.currentArroba})`, item.gain, item.dailyGain,
    ]),
  }), [filtrados]);

  const exportarPdf = useCallback(() => {
    printReportPdf({ title: 'Relatório da Engorda', subtitle: `${filtrados.length} de ${pesagens.length} animais`, ...tabela() });
  }, [filtrados.length, pesagens.length, tabela]);

  const exportarCsv = useCallback(() => {
    const { columns, rows } = tabela();
    downloadCsv('pesagens-engorda.csv', columns, rows);
    showToast('Planilha gerada', `${plural(rows.length, 'animal', 'animais')} na planilha.`, 'file_download');
  }, [showToast, tabela]);

  const salvarPesagem = useCallback((payload: CurralPayload) => {
    const peso = numeroBr(payload.weight);
    if (peso === null || peso <= 0 || erroDePeso(peso) || conferirBrinco(dados, payload.tag).erro) return;
    const anterior = todasPesagens.find((item) => normalizarBrinco(item.tag) === normalizarBrinco(payload.tag));
    const { pesoBase, ganho, gmd, correcao, dataInvalida } = calcularPesagem(anterior, peso, payload.date);
    if (dataInvalida) return;
    const conhecido = localizarAnimal(dados, payload.tag);
    const brinco = conhecido?.brinco ?? comBrinco(payload.tag);
    const manterFase = payload.phase === curralDrawer.phaseOptions[0];
    const phase = manterFase ? anterior?.phase ?? 'Recria a Pasto' : payload.phase;
    const medicao = {
      phase,
      phaseTone: 'neutral',
      currentWeight: `${formatar(peso, 1)} kg`,
      currentArroba: `${payload.arroba} @ • ${dataBr(payload.date)}`,
      currentDate: payload.date,
      gain: ganho === null ? '—' : `${comSinal(ganho, 1)} kg`,
      dailyGain: gmd === null ? '—' : `${comSinal(gmd, 3)} kg/dia`,
      dailyGainNote: pesoBase === null ? 'Primeira pesagem' : '',
      dailyGainTone: 'neutral',
      bodyScore: payload.bodyScore || (correcao ? anterior?.bodyScore : undefined),
      checks: payload.checks,
    } as const;
    const atualizado: WeighingRecord = anterior ? {
      ...anterior,
      ...(correcao ? {} : {
        previousWeight: anterior.currentWeight,
        previousArroba: anterior.currentArroba,
        previousDate: dataAtual(anterior) ?? undefined,
      }),
      ...medicao,
    } : {
      id: `pesagem-${Date.now()}`,
      tag: brinco,
      tagLabel: `Brinco ${brinco}`,
      breed: conhecido?.raca || 'Raça não informada',
      previousWeight: '—',
      previousArroba: 'Sem pesagem anterior',
      ...medicao,
    };
    setPesagens((current) => anterior
      ? current.map((item) => item.id === anterior.id ? atualizado : item)
      : [atualizado, ...current]);
    registrar({
      modulo: 'Engorda',
      titulo: correcao ? 'Correção de pesagem' : 'Pesagem no curral',
      detalhe: `${brinco} • ${atualizado.currentWeight} • ${dataBr(payload.date)} • ${phase}`,
      icone: 'scale',
      payload: { ...payload, tag: brinco, phase },
    });
    marcarRecente(brinco, 'pesagem');
    showToast(
      correcao ? 'Pesagem corrigida' : 'Pesagem salva',
      `${brinco}: ${atualizado.currentWeight}.${gmd === null ? '' : ` Ganho de ${atualizado.dailyGain}.`} Salvo neste aparelho.`,
      'done_all',
    );
  }, [dados, registrar, setPesagens, showToast, todasPesagens]);

  const exportarGrupo = useCallback((animais: readonly GrupoAbateAnimal[]) => {
    downloadCsv('animais-em-acabamento.csv', ['Brinco', 'Raça', 'Peso (kg)', 'Arroba', 'Ganho (kg/dia)', 'ECC', 'Dias para abate', 'Situação'], animais.map((animal) => [
      animal.tag, animal.breed, decimal(animal.weightKg), decimal(animal.arroba, 2), decimal(animal.gmd, 2), animal.score,
      animal.daysToSlaughter < 0 ? 'Sem previsão' : String(animal.daysToSlaughter),
      agendados.includes(animal.tag) ? 'Agendado' : animal.daysToSlaughter === 0 ? 'Pronto para abate' : 'Em acabamento',
    ]));
    showToast('Planilha gerada', `${plural(animais.length, 'animal', 'animais')} na planilha.`, 'file_download');
  }, [agendados, showToast]);

  const alternarAgendamento = useCallback((animal: GrupoAbateAnimal) => {
    const jaAgendado = agendados.includes(animal.tag);
    setAgendados((current) => jaAgendado ? current.filter((tag) => tag !== animal.tag) : [...current, animal.tag]);
    showToast(jaAgendado ? 'Escala cancelada' : 'Abate agendado', `${animal.tag} ${jaAgendado ? 'saiu da' : 'entrou na'} escala do frigorífico.`, 'event_available');
  }, [agendados, setAgendados, showToast]);

  const irParaSaude = (acao: 'atendimento' | 'baixa', tag: string) => navigate(`/mortalidade-saude?acao=${acao}&brinco=${encodeURIComponent(tag)}`);

  const acoes = (item: WeighingRecord): readonly AcaoLinha[] => [
    { label: 'Pesar', icon: 'scale', tom: 'principal', onClick: () => setPesar(item.tag) },
    { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalheId(item.id) },
  ];

  const secoes = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Animal',
      rows: [
        { label: 'Raça', value: detalhe.breed, icon: 'pets' },
        { label: 'Fase', value: detalhe.phase, icon: 'fence' },
        ...(dados.atendimentos.has(normalizarBrinco(detalhe.tag)) ? [{ label: 'Em tratamento', value: dados.atendimentos.get(normalizarBrinco(detalhe.tag))?.diagnosis ?? '', icon: 'medical_services' }] : []),
        ...(detalhe.bodyScore ? [{ label: 'Escore corporal', value: detalhe.bodyScore, icon: 'monitor_weight' }] : []),
        ...(detalhe.checks ? [{ label: curralDrawer.checks[0], value: detalhe.checks[0] ? 'Sim' : 'Não', icon: 'vaccines' }] : []),
      ],
    },
    {
      title: 'Peso',
      rows: [
        { label: 'Pesagem anterior', value: `${detalhe.previousWeight} • ${detalhe.previousArroba}`, icon: 'scale' },
        { label: 'Última pesagem', value: `${detalhe.currentWeight} • ${detalhe.currentArroba}`, icon: 'monitor_weight' },
        { label: 'Ganho total', value: `${detalhe.gain} ${intervalo(detalhe)}`, icon: 'trending_up' },
        { label: 'Ganho por dia', value: detalhe.dailyGain, icon: 'speed' },
      ],
    },
  ] : [], [dados.atendimentos, detalhe]);

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Engorda"
        descricao="Peso e ganho por dia dos animais em recria e engorda."
        acoes={[
          { label: 'Nova pesagem', icon: 'scale', onClick: () => setPesar('') },
          { label: 'Vender lote', icon: 'sell', exige: 'vender', onClick: () => vendaLote.abrir() },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportarPdf },
          { label: 'Planilha', icon: 'file_download', exige: 'consulta', onClick: exportarCsv },
        ]}
      />
      <KpiCards kpis={indicadoresEngorda(pesagens)} />
      <PhaseBanner total={grupo.length} onViewGroup={() => setGrupoAberto(true)} onSimulate={pode('vender') ? venderGrupo : undefined} />
      <FilterBar
        tabs={ABAS.map((item) => ({ ...item, badge: String(pesagens.filter(item.inclui).length) }))}
        active={aba}
        onChange={setAba}
        query={query}
        onQuery={setQuery}
        placeholder="Buscar brinco, raça ou fase"
      >
        <FilterSelect label="Período da pesagem" value={periodo} onChange={setPeriodo} options={PERIODOS} />
      </FilterBar>
      <DataTable
        itens={filtrados}
        chave={(item) => item.id}
        colunas={COLUNAS}
        acoes={acoes}
        vazio="Nenhum animal neste filtro."
        nome={['animal', 'animais']}
        rodape={fora > 0 ? textoForaDaLista(fora) : undefined}
        destaque={(item) => recente(item.tag)}
        selo="Acabou de pesar"
      />

      <CurralDrawer
        open={pesar !== null}
        initialTag={pesar ?? ''}
        records={todasPesagens}
        conferir={(brinco) => {
          const conferida = conferirBrinco(dados, brinco);
          const aviso = conferida.erro ? '' : avisoNumeroRepetido(dados, brinco, 'engorda');
          return aviso ? { ...conferida, aviso } : conferida;
        }}
        onClose={() => setPesar(null)}
        onSave={salvarPesagem}
      />
      <GrupoAnimaisDrawer
        open={grupoAberto}
        animals={grupo}
        agendados={agendados}
        onClose={() => setGrupoAberto(false)}
        onToggleAgendamento={alternarAgendamento}
        onWeigh={(animal) => { setGrupoAberto(false); setPesar(animal.tag); }}
        onExport={exportarGrupo}
        onSimulate={pode('vender') ? venderGrupo : undefined}
        podeLancar={pode()}
      />
      <VendaLoteDrawer venda={vendaLote} dados={dados} />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Animal ${detalhe.tag}` : 'Animal'}
        subtitle={detalhe?.breed}
        sections={secoes}
        footer={detalhe && pode() && (
          <div className="flex w-full gap-space-sm">
            <button type="button" onClick={() => irParaSaude('atendimento', detalhe.tag)} className="min-h-11 flex-1 rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container">
              Registrar atendimento
            </button>
            <button type="button" onClick={() => irParaSaude('baixa', detalhe.tag)} className="min-h-11 flex-1 rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-error hover:bg-surface-container">
              Registrar baixa
            </button>
          </div>
        )}
        onClose={() => setDetalheId(null)}
      />
    </div>
  );
};

export default PesagensEngordaPage;
