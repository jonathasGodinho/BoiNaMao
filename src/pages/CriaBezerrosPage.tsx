import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimalDrawer } from '../components/animais/AnimalDrawer';
import { fichaCria, textoGanho } from '../components/cria/fichaCria';
import { RegistroDrawer, type RegistroPayload } from '../components/cria/RegistroDrawer';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { DetailDrawer } from '../components/ui/DetailDrawer';
import { FilterBar, FilterSelect } from '../components/ui/FilterBar';
import { KpiCards } from '../components/ui/KpiCards';
import { PageHeader } from '../components/ui/PageHeader';
import type { CriaRecord, LeiteRecord } from '../data/mockData';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useRecentes } from '../hooks/useRecentes';
import { marcarRecente } from '../utils/recentes';
import { useAppToast } from '../hooks/useAppToast';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useManejoCria } from '../hooks/useManejoCria';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import { usePermissoes } from '../hooks/usePermissoes';
import { CHAVES, gravar } from '../utils/armazenamento';
import { safraDe } from '../utils/datas';
import { indicadoresCria } from '../utils/indicadores';
import { dataBr, formatar, numeroBr } from '../utils/numeros';
import { normalizarBrinco } from '../utils/pesagem';
import { comBrinco, conferirBrincoNovo, conferirMae, localizarAnimal, textoPesoCria, type CriaVista } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const ABAS: readonly { readonly id: string; readonly label: string; readonly icon: string; readonly inclui: (cria: CriaVista) => boolean }[] = [
  { id: 'todos', label: 'Todas', icon: 'list_alt', inclui: () => true },
  { id: 'mae', label: 'Com a mãe', icon: 'pets', inclui: (cria) => cria.situacao === 'mamando' || cria.situacao === 'fila' },
  { id: 'desmamada', label: 'Desmamadas', icon: 'task_alt', inclui: (cria) => cria.situacao === 'desmamada' },
  { id: 'saidas', label: 'Baixas e vendas', icon: 'logout', inclui: (cria) => cria.situacao === 'baixa' || cria.situacao === 'vendida' },
];

const COLUNAS: readonly Coluna<CriaVista>[] = [
  { titulo: 'Cria', celula: (cria) => <Dupla forte cima={`${cria.calfTag} • ${cria.sex === 'F' ? 'Fêmea' : 'Macho'}`} baixo={`Mãe ${cria.motherTag} • ${cria.motherBreed}`} /> },
  { titulo: 'Nascimento', celula: (cria) => <Dupla cima={dataBr(cria.birth)} baixo={cria.idade} /> },
  { titulo: 'Peso', celula: (cria) => <Dupla cima={textoPesoCria(cria)} baixo={cria.gmd === null ? (cria.weightDate === cria.birth ? 'Peso ao nascer' : '') : textoGanho(cria.gmd)} /> },
  { titulo: 'Pasto', celula: (cria) => <Dupla cima={cria.local} baixo={cria.local === cria.destination ? '' : `Depois: ${cria.destination}`} /> },
  { titulo: 'Situação', celula: (cria) => <Badge tone={cria.tom}>{cria.status}</Badge> },
];

export const CriaBezerrosPage = () => {
  const pode = usePermissoes();
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const dados = useDadosFazenda();
  const { recente } = useRecentes();
  const { setCrias, pesar, desfazerDesmama } = useManejoCria();
  const { crias } = dados;
  const [formulario, setFormulario] = useState(false);
  const [aba, setAba] = useState('todos');
  const [query, setQuery] = useState('');
  const [safra, setSafra] = useState('todas');
  const [sexo, setSexo] = useState('todos');
  const [detalheId, setDetalheId] = useState<string | null>(null);
  const [corrigir, setCorrigir] = useState<string | null>(null);
  const detalhe = crias.find((item) => item.id === detalheId);

  useAcaoUrl((parametros) => {
    if (parametros.get('acao') === 'parto') setFormulario(true);
  });

  const safras = useMemo(() => [...new Set(crias.map((item) => safraDe(item.birth)))].sort().reverse(), [crias]);

  const filtradas = useMemo(() => {
    const termo = query.trim().toLowerCase();
    const inclui = ABAS.find((item) => item.id === aba)?.inclui ?? (() => true);
    return crias.filter((cria) => inclui(cria)
      && (safra === 'todas' || safraDe(cria.birth) === safra)
      && (sexo === 'todos' || cria.sex === sexo)
      && (!termo || [cria.calfTag, cria.motherTag, cria.motherBreed, cria.local, cria.destination].some((texto) => texto.toLowerCase().includes(termo))));
  }, [aba, crias, query, safra, sexo]);

  const exportar = useCallback(() => {
    printReportPdf({
      title: 'Relatório das Crias',
      subtitle: `${filtradas.length} de ${crias.length} crias`,
      columns: ['Cria', 'Sexo', 'Mãe', 'Nascimento', 'Idade', 'Peso', 'Pasto', 'Situação'],
      rows: filtradas.map((cria) => [
        cria.calfTag, cria.sex, `${cria.motherTag} ${cria.motherBreed}`, dataBr(cria.birth), cria.idade, textoPesoCria(cria), cria.local, cria.status,
      ]),
    });
  }, [crias.length, filtradas]);

  const salvarParto = useCallback((payload: RegistroPayload) => {
    if (conferirMae(dados, payload.mother, payload.calf, payload.date).erro) return;
    const peso = numeroBr(payload.weight);
    const mae = dados.todasVacas.find((item) => normalizarBrinco(item.tag) === normalizarBrinco(payload.mother));
    const maeConhecida = localizarAnimal(dados, payload.mother);
    const registro: CriaRecord = {
      id: `novo-${Date.now()}`,
      motherTag: comBrinco(payload.mother),
      motherBreed: mae?.breed ?? (maeConhecida && maeConhecida.origem !== 'cria' && maeConhecida.origem !== 'saida' && maeConhecida.raca || 'Raça não informada'),
      calfTag: comBrinco(payload.calf),
      sex: payload.sex === 'F' ? 'F' : 'M',
      birth: payload.date,
      birthType: payload.birthType,
      birthWeight: peso,
      weight: peso,
      weightDate: payload.date,
      baseWeight: null,
      baseDate: null,
      destination: payload.destination,
      protocol: payload.protocol,
      ...(payload.notes.trim() ? { note: payload.notes.trim() } : {}),
    };
    setCrias((current) => [registro, ...current]);
    marcarRecente(registro.calfTag);
    // Vaca leiteira que pariu volta para a lactação, contando a partir do parto.
    const abreLactacao = mae !== undefined && mae.situacao !== 'lactacao';
    if (abreLactacao) {
      gravar(CHAVES.leite, dados.todasVacas.map((item): LeiteRecord => item.id === mae.id
        ? { ...item, situacao: 'lactacao', lactacaoDesde: payload.date }
        : item));
    }
    setFormulario(false);
    setAba('todos');
    setQuery('');
    setSafra('todas');
    setSexo('todos');
    registrar({
      modulo: 'Cria',
      titulo: 'Parto registrado',
      detalhe: `${registro.calfTag} • mãe ${registro.motherTag} • ${formatar(peso, 1)} kg`,
      icone: 'child_care',
      payload,
    });
    showToast('Parto salvo', `${registro.calfTag}, mãe ${registro.motherTag}. ${abreLactacao ? 'A vaca passou para "Em lactação". ' : ''}Salvo neste aparelho.`, 'child_care');
  }, [dados, registrar, setCrias, showToast]);

  const acoes = (cria: CriaVista): readonly AcaoLinha[] => [
    ...(cria.situacao === 'mamando' || cria.situacao === 'fila' ? [{ label: 'Pesar', icon: 'scale', onClick: () => pesar(cria) }] : []),
    ...(cria.situacao === 'fila' ? [{ label: 'Ver na desmama', icon: 'alarm', exige: 'consulta' as const, onClick: () => navigate(`/alertas-desmama?brinco=${encodeURIComponent(cria.calfTag)}`) }] : []),
    { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalheId(cria.id) },
    { label: 'Corrigir', icon: 'edit', onClick: () => setCorrigir(cria.calfTag) },
  ];

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Crias"
        descricao="Partos e crias, do nascimento até a desmama."
        acoes={[
          { label: 'Registrar parto', icon: 'add_circle', onClick: () => setFormulario(true) },
          { label: 'Registrar baixa', icon: 'report', onClick: () => navigate('/mortalidade-saude?acao=baixa') },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportar },
        ]}
      />
      <KpiCards kpis={indicadoresCria(crias)} />
      <FilterBar
        tabs={ABAS.map((item) => ({ ...item, badge: String(crias.filter(item.inclui).length) }))}
        active={aba}
        onChange={setAba}
        query={query}
        onQuery={setQuery}
        placeholder="Buscar brinco da cria, da mãe, raça ou pasto"
      >
        <FilterSelect
          label="Safra"
          value={safra}
          onChange={setSafra}
          options={[{ value: 'todas', label: 'Todas as safras' }, ...safras.map((item) => ({ value: item, label: `Safra ${item}` }))]}
        />
        <FilterSelect
          label="Sexo"
          value={sexo}
          onChange={setSexo}
          options={[{ value: 'todos', label: 'Machos e fêmeas' }, { value: 'M', label: 'Só machos' }, { value: 'F', label: 'Só fêmeas' }]}
        />
      </FilterBar>
      <DataTable itens={filtradas} chave={(cria) => cria.id} colunas={COLUNAS} acoes={acoes} vazio="Nenhuma cria neste filtro." nome={['cria', 'crias']} destaque={(cria) => recente(cria.calfTag)} />

      <RegistroDrawer
        open={formulario}
        conferirCria={(brinco) => conferirBrincoNovo(dados, brinco)}
        conferirMae={(mae, cria, nascimento) => conferirMae(dados, mae, cria, nascimento)}
        onClose={() => setFormulario(false)}
        onSave={salvarParto}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Cria ${detalhe.calfTag}` : 'Cria'}
        subtitle={detalhe?.status}
        sections={detalhe ? fichaCria(detalhe) : []}
        footer={detalhe?.situacao === 'desmamada' && pode() ? (
          <button
            type="button"
            onClick={() => { desfazerDesmama(detalhe); setDetalheId(null); }}
            className="min-h-11 w-full rounded-lg bg-surface-container-lowest py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container"
          >
            Desfazer desmama
          </button>
        ) : undefined}
        onClose={() => setDetalheId(null)}
      />
      <AnimalDrawer dados={dados} alvo={corrigir} onClose={() => setCorrigir(null)} />
    </div>
  );
};

export default CriaBezerrosPage;
