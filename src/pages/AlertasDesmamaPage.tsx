import { useCallback, useMemo, useState } from 'react';
import { fichaCria, textoGanho } from '../components/cria/fichaCria';
import { DesmamaDrawer, type DesmamaAgendamentoPayload } from '../components/desmama/DesmamaDrawer';
import { DesmamaPlano } from '../components/desmama/DesmamaPlano';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { DetailDrawer } from '../components/ui/DetailDrawer';
import { FilterBar } from '../components/ui/FilterBar';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import { desmamaChecklist } from '../data/mockData';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useManejoCria } from '../hooks/useManejoCria';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePersistentState } from '../hooks/usePersistentState';
import { CHAVES } from '../utils/armazenamento';
import { indicadoresDesmama, resumoCrias } from '../utils/indicadores';
import { dataBr, hojeIso } from '../utils/numeros';
import { normalizarBrinco } from '../utils/pesagem';
import { brincoDaMae, textoMae, textoPesoCria, type CriaVista } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const TODAS = 'Todas as crias';

const ABAS: readonly { readonly id: string; readonly label: string; readonly icon: string; readonly inclui: (cria: CriaVista) => boolean }[] = [
  { id: 'fila', label: 'Na fila', icon: 'list_alt', inclui: (cria) => cria.situacao === 'fila' },
  { id: 'pronta', label: 'Prontas para apartar', icon: 'check_circle', inclui: (cria) => cria.etapa === 'pronta' },
  { id: 'pesagem', label: 'Precisam pesar', icon: 'scale', inclui: (cria) => cria.etapa === 'pesagem' },
  { id: 'aguardando', label: 'Perto dos 9 meses', icon: 'schedule', inclui: (cria) => cria.etapa === 'aguardando' },
  { id: 'atencao', label: 'Em tratamento', icon: 'medical_services', inclui: (cria) => cria.etapa === 'atencao' },
  { id: 'desmamada', label: 'Desmamadas', icon: 'task_alt', inclui: (cria) => cria.situacao === 'desmamada' },
];

const COLUNAS: readonly Coluna<CriaVista>[] = [
  { titulo: 'Cria', celula: (cria) => <Dupla forte cima={`${cria.calfTag} • ${cria.sex === 'F' ? 'Fêmea' : 'Macho'}`} baixo={`Mãe ${textoMae(cria)}`} /> },
  { titulo: 'Idade', celula: (cria) => <Dupla cima={cria.idade} baixo={`${cria.noveMeses > hojeIso() ? 'Faz' : 'Fez'} 9 meses em ${dataBr(cria.noveMeses)}`} /> },
  { titulo: 'Último peso', celula: (cria) => <Dupla cima={textoPesoCria(cria)} baixo={`${cria.weightDate ? dataBr(cria.weightDate) : 'Sem data'} • ${textoGanho(cria.gmd)}`} /> },
  { titulo: 'Destino', celula: (cria) => <Dupla cima={cria.destination} baixo={cria.local === cria.destination ? '' : `Hoje: ${cria.local}`} /> },
  { titulo: 'Situação', celula: (cria) => <Badge tone={cria.tom}>{cria.status}</Badge> },
];

export const AlertasDesmamaPage = () => {
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const { crias } = useDadosFazenda();
  const { pesar, desmamar, desfazerDesmama } = useManejoCria();
  const [checklist, setChecklist] = usePersistentState<readonly boolean[]>(CHAVES.checklist, desmamaChecklist.map((item) => item.done));
  const [agendamentos, setAgendamentos] = usePersistentState<readonly DesmamaAgendamentoPayload[]>(CHAVES.agendamentos, []);
  const [aba, setAba] = useState('fila');
  const [query, setQuery] = useState('');
  const [agendar, setAgendar] = useState<string | null>(null);
  const [detalheId, setDetalheId] = useState<string | null>(null);
  const detalhe = crias.find((item) => item.id === detalheId);

  useAcaoUrl((parametros) => {
    const brinco = parametros.get('brinco');
    if (parametros.get('acao') === 'agendar') setAgendar(brinco ?? '');
    else if (brinco) setQuery(brinco);
    if (parametros.get('aba')) setAba(parametros.get('aba') ?? 'fila');
  });

  const filtradas = useMemo(() => {
    const termo = query.trim().toLowerCase();
    const inclui = ABAS.find((item) => item.id === aba)?.inclui ?? (() => true);
    return crias
      .filter((cria) => inclui(cria)
        && (!termo || [cria.calfTag, cria.motherTag, cria.motherBreed, cria.destination].some((texto) => texto.toLowerCase().includes(termo))))
      .sort((a, b) => a.birth.localeCompare(b.birth));
  }, [aba, crias, query]);

  // Agendamento de cria que já desmamou, morreu ou foi vendida não precisa mais aparecer.
  const pendentes = useMemo(() => {
    const naFila = new Set(resumoCrias(crias).fila.map((cria) => normalizarBrinco(cria.calfTag)));
    return agendamentos.filter((item) => item.tag === TODAS || naFila.has(normalizarBrinco(item.tag)));
  }, [agendamentos, crias]);

  const exportar = useCallback(() => {
    printReportPdf({
      title: 'Relatório de Desmama',
      subtitle: `${filtradas.length} crias no filtro atual`,
      lines: pendentes.map((item) => `${item.tag}: ${dataBr(item.date)} ${item.time} • ${item.curral}`),
      columns: ['Cria', 'Sexo', 'Mãe', 'Idade', 'Peso', 'Ganho', 'Destino', 'Situação'],
      rows: filtradas.map((cria) => [
        cria.calfTag, cria.sex, brincoDaMae(cria), cria.idade, textoPesoCria(cria), textoGanho(cria.gmd), cria.destination, cria.status,
      ]),
    });
  }, [filtradas, pendentes]);

  const salvarAgendamento = useCallback((payload: DesmamaAgendamentoPayload) => {
    setAgendamentos((current) => [...current, payload]);
    setAgendar(null);
    registrar({
      modulo: 'Desmama',
      titulo: 'Apartação agendada',
      detalhe: `${payload.tag} • ${dataBr(payload.date)} às ${payload.time}`,
      icone: 'event',
      payload,
    });
    showToast('Apartação agendada', `${payload.tag} • ${dataBr(payload.date)} às ${payload.time}. Salvo neste aparelho.`, 'event');
  }, [registrar, setAgendamentos, showToast]);

  const acoes = (cria: CriaVista): readonly AcaoLinha[] => cria.situacao === 'desmamada'
    ? [
      { label: 'Desfazer', icon: 'undo', onClick: () => desfazerDesmama(cria) },
      { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalheId(cria.id) },
    ]
    : [
      { label: 'Desmamar', icon: 'task_alt', tom: 'principal', onClick: () => desmamar(cria) },
      { label: 'Pesar', icon: 'scale', onClick: () => pesar(cria) },
      { label: 'Agendar', icon: 'event', onClick: () => setAgendar(cria.calfTag) },
      { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalheId(cria.id) },
    ];

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Desmama"
        descricao="As crias entram aqui sozinhas aos 8 meses e saem quando você marca como desmamadas."
        acoes={[
          { label: 'Agendar apartação', icon: 'event', onClick: () => setAgendar('') },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportar },
        ]}
      />
      <KpiCards kpis={indicadoresDesmama(crias)} />
      <FilterBar
        tabs={ABAS.map((item) => ({ ...item, badge: String(crias.filter(item.inclui).length) }))}
        active={aba}
        onChange={setAba}
        query={query}
        onQuery={setQuery}
        placeholder="Buscar brinco da cria, da mãe, raça ou destino"
      />
      <DataTable itens={filtradas} chave={(cria) => cria.id} colunas={COLUNAS} acoes={acoes} vazio="Nenhuma cria neste filtro." nome={['cria', 'crias']} />
      <DesmamaPlano
        done={checklist}
        agendamentos={pendentes}
        onToggleCheck={(index) => setChecklist((current) => current.map((value, i) => i === index ? !value : value))}
        onRemove={(agendamento) => setAgendamentos((current) => current.filter((item) => item !== agendamento))}
      />

      <DesmamaDrawer open={agendar !== null} recordTag={agendar ?? ''} onClose={() => setAgendar(null)} onSave={salvarAgendamento} />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Cria ${detalhe.calfTag}` : 'Cria'}
        subtitle={detalhe?.status}
        sections={detalhe ? fichaCria(detalhe) : []}
        onClose={() => setDetalheId(null)}
      />
    </div>
  );
};

export default AlertasDesmamaPage;
