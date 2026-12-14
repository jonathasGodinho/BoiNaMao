import { useCallback, useMemo, useState } from 'react';
import { SaudeDrawer, type SaudePayload, type TipoRegistroSaude } from '../components/saude/SaudeDrawer';
import { SaudeIndicators } from '../components/saude/SaudeIndicators';
import { SaudeProtocoloDrawer, type SaudeProtocoloPayload } from '../components/saude/SaudeProtocoloDrawer';
import { VacinaDrawer, type VacinaPayload } from '../components/saude/VacinaDrawer';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { FilterBar } from '../components/ui/FilterBar';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { saudeProtocols, saudeRecords } from '../data/exemplos';
import type { SaudeProtocol, SaudeRecord } from '../data/mockData';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { usePermissoes } from '../hooks/usePermissoes';
import { CHAVES } from '../utils/armazenamento';
import { causasDeBaixa, indicadoresSaude, resumoSaude, vacinaPendente } from '../utils/indicadores';
import { dataBr, hojeIso, plural } from '../utils/numeros';
import { concluirProtocolo } from '../utils/protocolos';
import { comBrinco, conferirBrinco, ehBaixa, localizarAnimal } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const ABAS = [
  { id: 'todos', label: 'Todos', icon: 'list_alt' },
  { id: 'tratamento', label: 'Em tratamento', icon: 'medical_services' },
  { id: 'vacinas', label: 'Vacinas pendentes', icon: 'vaccines' },
  { id: 'baixas', label: 'Baixas / óbitos', icon: 'assignment_late' },
] as const;

const GRAVIDADE: Readonly<Record<SaudeRecord['severity'], string>> = { critical: 'Crítico', high: 'Atenção', routine: 'Rotina' };

const textoData = (item: SaudeRecord): string => !vacinaPendente(item) ? dataBr(item.eventDate)
  : `${item.eventDate < hojeIso() ? 'Atrasada desde' : 'Aplicar em'} ${dataBr(item.eventDate)}`;

const COLUNAS: readonly Coluna<SaudeRecord>[] = [
  { titulo: 'Animal', celula: (item) => <Dupla forte cima={item.tag} baixo={item.breed && item.breed !== '-' ? `${item.category} • ${item.breed}` : item.category} /> },
  { titulo: 'Registro', celula: (item) => <Dupla cima={item.event} baixo={textoData(item)} /> },
  { titulo: 'Diagnóstico ou causa', celula: (item) => <Dupla cima={item.diagnosis} baixo={item.note} /> },
  { titulo: 'Local e responsável', celula: (item) => <Dupla cima={item.location} baixo={item.vet} /> },
  { titulo: 'Situação', celula: (item) => <Badge tone={item.statusTone}>{item.status}{!ehBaixa(item) && item.severity === 'critical' ? ' • crítico' : ''}</Badge> },
];

export const MortalidadeSaudePage = () => {
  const pode = usePermissoes();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const dados = useDadosFazenda();
  const { saude, protocolos } = dados;
  const [, setSaude] = usePersistentState<readonly SaudeRecord[]>(CHAVES.saude, saudeRecords);
  const [, setProtocolos] = usePersistentState<readonly SaudeProtocol[]>(CHAVES.protocolos, saudeProtocols);
  const [aba, setAba] = useState<string>('todos');
  const [query, setQuery] = useState('');
  const [formulario, setFormulario] = useState<{ readonly tipo: TipoRegistroSaude; readonly tag: string } | null>(null);
  const [vacina, setVacina] = useState<string | null>(null);
  const [protocolo, setProtocolo] = useState<SaudeProtocol | 'novo' | null>(null);
  const [detalhe, setDetalhe] = useState<SaudeRecord | null>(null);

  useAcaoUrl((parametros) => {
    const acao = parametros.get('acao');
    // O atalho pode chegar com outro formulário aberto: fica só o pedido agora.
    if (acao) { setFormulario(null); setVacina(null); setProtocolo(null); setDetalhe(null); }
    if (acao === 'baixa' || acao === 'atendimento') setFormulario({ tipo: acao, tag: parametros.get('brinco') ?? '' });
    if (acao === 'vacina') setVacina(parametros.get('brinco') ?? '');
    if (parametros.get('aba')) setAba(parametros.get('aba') ?? 'todos');
  });

  const listas = useMemo<Readonly<Record<string, readonly SaudeRecord[]>>>(() => {
    const { tratamento, vacinas, baixas } = resumoSaude(dados);
    return { todos: saude, tratamento, vacinas, baixas };
  }, [dados, saude]);

  const filtrados = useMemo(() => {
    const termo = query.trim().toLowerCase();
    return [...(listas[aba] ?? saude)]
      .filter((item) => !termo || [item.tag, item.category, item.diagnosis, item.vet, item.location].some((texto) => texto.toLowerCase().includes(termo)))
      .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  }, [aba, listas, query, saude]);

  const exportar = useCallback(() => {
    printReportPdf({
      title: 'Relatório de Saúde & Mortalidade',
      subtitle: `${filtrados.length} de ${saude.length} registros`,
      columns: ['Data', 'Animal', 'Registro', 'Diagnóstico ou causa', 'Local', 'Responsável', 'Situação'],
      rows: filtrados.map((item) => [dataBr(item.eventDate), `${item.tag} ${item.category}`, item.event, item.diagnosis, item.location, item.vet, item.status]),
    });
  }, [filtrados, saude.length]);

  const salvar = useCallback((payload: SaudePayload) => {
    const baixa = payload.tipo === 'baixa';
    const animal = localizarAnimal(dados, payload.tag);
    const novo: SaudeRecord = {
      id: `${baixa ? 'baixa' : 'atendimento'}-${Date.now()}`,
      tag: animal?.brinco ?? comBrinco(payload.tag),
      category: animal?.categoria ?? 'Fora das listas',
      breed: animal?.raca ?? '',
      event: baixa ? 'Baixa / óbito' : 'Atendimento',
      eventDate: payload.date,
      diagnosis: payload.cause,
      cause: payload.cause,
      location: payload.destination,
      vet: payload.vet,
      status: baixa ? 'Baixa confirmada' : 'Em tratamento',
      statusTone: baixa ? 'error' : 'warning',
      severity: baixa || payload.severity === 'Crítico' ? 'critical' : payload.severity === 'Atenção' ? 'high' : 'routine',
      note: payload.notes.trim(),
      ...(baixa ? { checks: payload.checks } : {}),
      filters: ['todos', baixa ? 'baixas' : 'enfermaria'],
    };
    setSaude((current) => [novo, ...current]);
    setFormulario(null);
    setAba('todos');
    setQuery('');
    registrar({
      modulo: 'Saúde',
      titulo: baixa ? 'Baixa / óbito registrado' : 'Atendimento registrado',
      detalhe: `${novo.tag} • ${novo.diagnosis} • ${payload.vet}`,
      icone: baixa ? 'report' : 'medical_services',
      payload,
    });
    showToast(
      baixa ? 'Baixa registrada' : 'Atendimento registrado',
      `${novo.tag} • ${novo.diagnosis}. ${baixa ? 'O animal saiu das listas do rebanho. ' : ''}Salvo neste aparelho.`,
      baixa ? 'report' : 'medical_services',
    );
  }, [dados, registrar, setSaude, showToast]);

  const concluir = useCallback((item: SaudeRecord) => {
    const vacina = vacinaPendente(item);
    const status = vacina ? 'Vacina aplicada' : 'Alta concedida';
    setSaude((current) => current.map((registro) => registro.id === item.id
      ? { ...registro, status, statusTone: 'success', ...(vacina ? { eventDate: hojeIso() } : {}), filters: ['todos', 'altas'], note: `${status} em ${dataBr(hojeIso())}` }
      : registro));
    registrar({ modulo: 'Saúde', titulo: status, detalhe: `${item.tag} • ${item.diagnosis}`, icone: 'check_circle', payload: { tag: item.tag, data: hojeIso() } });
    showToast(status, `${item.tag} • ${item.diagnosis}. Salvo neste aparelho.`, 'check_circle');
  }, [registrar, setSaude, showToast]);

  const desfazerBaixa = useCallback((item: SaudeRecord) => {
    if (!window.confirm(`Desfazer a baixa do animal ${item.tag}? Ele volta para as listas do rebanho.`)) return;
    setSaude((current) => current.filter((registro) => registro.id !== item.id));
    registrar({ modulo: 'Saúde', titulo: 'Baixa desfeita', detalhe: item.tag, icone: 'undo', payload: { tag: item.tag } });
    showToast('Baixa desfeita', `${item.tag} voltou para as listas do rebanho.`, 'undo');
  }, [registrar, setSaude, showToast]);

  const salvarVacina = useCallback((payload: VacinaPayload) => {
    const agora = Date.now();
    const novos = payload.animais.map((animal, posicao): SaudeRecord => {
      const conhecido = localizarAnimal(dados, animal.brinco);
      return {
        id: `vacina-${posicao}-${agora}`,
        tag: animal.brinco,
        category: conhecido?.categoria ?? 'Fora das listas',
        breed: conhecido?.raca ?? '',
        event: 'Vacina',
        eventDate: payload.data,
        diagnosis: payload.vacina,
        cause: payload.vacina,
        location: animal.local || '—',
        vet: payload.responsavel,
        status: payload.aplicada ? 'Vacina aplicada' : 'Vacina pendente',
        statusTone: payload.aplicada ? 'success' : 'warning',
        severity: 'routine',
        note: payload.nota,
        filters: ['todos', payload.aplicada ? 'altas' : 'vacinas'],
      };
    });
    const quantos = plural(novos.length, 'animal', 'animais');
    setSaude((current) => [...novos, ...current]);
    setVacina(null);
    setAba(payload.aplicada ? 'todos' : 'vacinas');
    setQuery('');
    registrar({ modulo: 'Saúde', titulo: payload.aplicada ? 'Vacina aplicada' : 'Vacina pendente', detalhe: `${payload.vacina} • ${quantos} • ${dataBr(payload.data)}`, icone: 'vaccines', payload: novos });
    showToast(payload.aplicada ? 'Vacina registrada' : 'Vacina marcada', `${payload.vacina} para ${quantos}, ${payload.aplicada ? 'aplicada em' : 'para aplicar em'} ${dataBr(payload.data)}.`, 'vaccines');
  }, [dados, registrar, setSaude, showToast]);

  const apagarRegistro = (item: SaudeRecord) => {
    if (!window.confirm(`Apagar este registro de ${item.tag} (${item.diagnosis})? Use só se foi lançado errado.`)) return;
    setSaude((current) => current.filter((registro) => registro.id !== item.id));
    setDetalhe(null);
    registrar({ modulo: 'Saúde', titulo: 'Registro apagado', detalhe: `${item.tag} • ${item.diagnosis}`, icone: 'delete', payload: item });
    showToast('Registro apagado', `${item.tag} • ${item.diagnosis}.`, 'delete');
  };

  const salvarProtocolo = useCallback((payload: SaudeProtocoloPayload) => {
    const antigo = protocolo === 'novo' ? null : protocolo;
    const novo: SaudeProtocol = { ...(antigo ?? { id: `protocolo-${Date.now()}` }), ...payload };
    setProtocolos((current) => antigo ? current.map((item) => item.id === antigo.id ? novo : item) : [novo, ...current]);
    setProtocolo(null);
    registrar({ modulo: 'Saúde', titulo: antigo ? 'Protocolo corrigido' : 'Novo protocolo sanitário', detalhe: novo.title, icone: novo.icon, payload: novo });
    showToast(antigo ? 'Protocolo corrigido' : 'Protocolo criado', `${novo.title}. Salvo neste aparelho.`, novo.icon);
  }, [protocolo, registrar, setProtocolos, showToast]);

  const protocoloFeito = (item: SaudeProtocol) => {
    const feito = concluirProtocolo(item);
    setProtocolos((current) => current.map((outro) => outro.id === item.id ? feito : outro));
    registrar({ modulo: 'Saúde', titulo: 'Protocolo feito', detalhe: item.title, icone: 'check_circle', payload: feito });
    showToast('Marcado como feito', `${item.title}. ${feito.date ? `Próxima data: ${dataBr(feito.date)}.` : 'Não tem próxima data.'}`, 'check_circle');
  };

  const apagarProtocolo = (item: SaudeProtocol) => {
    if (!window.confirm(`Apagar o protocolo "${item.title}"?`)) return;
    setProtocolos((current) => current.filter((outro) => outro.id !== item.id));
    registrar({ modulo: 'Saúde', titulo: 'Protocolo apagado', detalhe: item.title, icone: 'delete', payload: item });
    showToast('Protocolo apagado', item.title, 'delete');
  };

  const acoes = (item: SaudeRecord): readonly AcaoLinha[] => [
    ...(listas.tratamento.includes(item) ? [
      { label: 'Dar alta', icon: 'check_circle', tom: 'principal' as const, onClick: () => concluir(item) },
      { label: 'Baixa', icon: 'report', tom: 'perigo' as const, onClick: () => setFormulario({ tipo: 'baixa', tag: item.tag }) },
    ] : []),
    ...(listas.vacinas.includes(item) ? [{ label: 'Vacina aplicada', icon: 'vaccines', tom: 'principal' as const, onClick: () => concluir(item) }] : []),
    ...(ehBaixa(item) ? [{ label: 'Desfazer', icon: 'undo', exige: 'apagar' as const, onClick: () => desfazerBaixa(item) }] : []),
    { label: 'Ficha', icon: 'description', exige: 'consulta', onClick: () => setDetalhe(item) },
  ];

  const secoes = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Animal',
      rows: [
        { label: 'Brinco', value: detalhe.tag, icon: 'badge' },
        { label: 'Categoria', value: detalhe.category, icon: 'pets' },
        ...(detalhe.breed && detalhe.breed !== '-' ? [{ label: 'Raça', value: detalhe.breed, icon: 'pets' }] : []),
        { label: 'Local', value: detalhe.location, icon: 'place' },
      ],
    },
    {
      title: detalhe.event,
      rows: [
        { label: 'Data', value: dataBr(detalhe.eventDate), icon: 'event' },
        { label: 'Diagnóstico', value: detalhe.diagnosis, icon: 'medical_services' },
        ...(detalhe.cause !== detalhe.diagnosis ? [{ label: 'Causa', value: detalhe.cause, icon: 'info' }] : []),
        { label: 'Gravidade', value: GRAVIDADE[detalhe.severity], icon: 'priority_high' },
        { label: 'Responsável', value: detalhe.vet, icon: 'person' },
        { label: 'Situação', value: detalhe.status, icon: 'verified' },
        ...(detalhe.note ? [{ label: 'Observações', value: detalhe.note, icon: 'notes' }] : []),
        ...(detalhe.checks ? [{ label: 'Conferência', value: `${detalhe.checks.filter(Boolean).length} de ${detalhe.checks.length} itens`, icon: 'fact_check' }] : []),
      ],
    },
  ] : [], [detalhe]);

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Saúde"
        descricao="Tratamentos, vacinas e baixas de todo o rebanho. A baixa lançada aqui tira o animal das outras telas."
        acoes={[
          { label: 'Registrar atendimento', icon: 'medical_services', onClick: () => setFormulario({ tipo: 'atendimento', tag: '' }) },
          { label: 'Lançar vacina', icon: 'vaccines', onClick: () => setVacina('') },
          { label: 'Registrar baixa', icon: 'report', onClick: () => setFormulario({ tipo: 'baixa', tag: '' }) },
          { label: 'Novo protocolo', icon: 'fact_check', onClick: () => setProtocolo('novo') },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportar },
        ]}
      />
      <KpiCards kpis={indicadoresSaude(dados)} />
      <FilterBar
        tabs={ABAS.map((item) => ({ ...item, badge: String(listas[item.id].length) }))}
        active={aba}
        onChange={setAba}
        query={query}
        onQuery={setQuery}
        placeholder="Buscar brinco, diagnóstico, local ou responsável"
      />
      <DataTable itens={filtrados} chave={(item) => item.id} colunas={COLUNAS} acoes={acoes} vazio="Nenhum registro neste filtro." nome={['registro', 'registros']} />
      <SaudeIndicators protocols={protocolos} causes={causasDeBaixa(saude)} onDone={protocoloFeito} onEdit={setProtocolo} onDelete={apagarProtocolo} />

      <SaudeDrawer
        open={formulario !== null}
        tipo={formulario?.tipo ?? 'atendimento'}
        recordTag={formulario?.tag}
        conferir={(brinco) => conferirBrinco(dados, brinco)}
        onClose={() => setFormulario(null)}
        onSave={salvar}
      />
      <VacinaDrawer dados={dados} alvo={vacina} onClose={() => setVacina(null)} onSave={salvarVacina} />
      <SaudeProtocoloDrawer alvo={protocolo} onClose={() => setProtocolo(null)} onSave={salvarProtocolo} />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Animal ${detalhe.tag}` : 'Animal'}
        subtitle={detalhe?.diagnosis}
        icon="description"
        sections={secoes}
        footer={detalhe && !ehBaixa(detalhe) && pode('apagar') ? (
          <button type="button" onClick={() => apagarRegistro(detalhe)} className="min-h-11 w-full rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-error hover:bg-surface-container">
            Apagar registro lançado errado
          </button>
        ) : undefined}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default MortalidadeSaudePage;
