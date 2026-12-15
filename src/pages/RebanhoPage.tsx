import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimalDrawer } from '../components/animais/AnimalDrawer';
import { FichaAnimalDrawer } from '../components/animais/FichaAnimalDrawer';
import { Badge } from '../components/ui/Badge';
import { DataTable, Dupla, type AcaoLinha, type Coluna } from '../components/ui/DataTable';
import { FilterBar } from '../components/ui/FilterBar';
import { PageHeader } from '../components/ui/PageHeader';
import { useAcaoUrl } from '../hooks/useAcaoUrl';
import { useApagarAnimal } from '../hooks/useApagarAnimal';
import { useDadosFazenda } from '../hooks/useDadosFazenda';
import { useRecentes } from '../hooks/useRecentes';
import { GRUPOS_GADO, listarGado, textoPeso, type AnimalDoGado, type GrupoGado } from '../utils/gado';
import { formatar, plural } from '../utils/numeros';
import { KG_POR_ARROBA } from '../utils/pesagem';
import { textoForaDaLista } from '../utils/rebanho';
import { printReportPdf } from '../utils/reports';

const ICONES: Readonly<Record<GrupoGado, string>> = {
  engorda: 'scale', novilhas: 'trending_up', vacas: 'local_drink', matrizes: 'female', touros: 'male', bezerros: 'child_care', outros: 'pets', sairam: 'logout',
};

export const RebanhoPage = () => {
  const navigate = useNavigate();
  const dados = useDadosFazenda();
  const [aba, setAba] = useState('todos');
  const [query, setQuery] = useState('');
  const [detalhe, setDetalhe] = useState<string | null>(null);
  const [corrigir, setCorrigir] = useState<string | null>(null);
  const gado = useMemo(() => listarGado(dados), [dados]);
  const { recente, ultimo } = useRecentes();
  const apagar = useApagarAnimal();
  // Cadastrou agora: volta para "Todos", sem busca, para o animal novo aparecer.
  useEffect(() => {
    if (!ultimo) return;
    setAba('todos');
    setQuery('');
  }, [ultimo]);

  useAcaoUrl((parametros) => {
    if (parametros.get('acao')) setDetalhe(null);
    if (parametros.get('acao') === 'cadastrar') setCorrigir('');
    if (parametros.get('acao') === 'corrigir') setCorrigir(parametros.get('brinco'));
  });

  const abas = useMemo(() => [
    { id: 'todos', label: 'Todos', icon: 'list_alt', badge: String(gado.length) },
    ...(Object.keys(GRUPOS_GADO) as GrupoGado[]).flatMap((id) => {
      const total = gado.filter((item) => item.grupo === id).length;
      return total ? [{ id, label: GRUPOS_GADO[id], icon: ICONES[id], badge: String(total) }] : [];
    }),
  ], [gado]);
  // O último animal do grupo pode sair e a aba sumir junto.
  const abaAberta = abas.some((item) => item.id === aba) ? aba : 'todos';

  const filtrados = useMemo(() => {
    const termo = query.trim().toLowerCase();
    return gado.filter((item) => (abaAberta === 'todos' || item.grupo === abaAberta)
      && (!termo || `${item.brinco} ${item.descricao} ${item.local}`.toLowerCase().includes(termo)));
  }, [abaAberta, gado, query]);

  const colunas: readonly Coluna<AnimalDoGado>[] = [
    { titulo: 'Animal', celula: (item) => <Dupla forte cima={item.brinco} baixo={item.descricao} /> },
    { titulo: 'Pasto ou fase', celula: (item) => item.local || '—' },
    { titulo: 'Peso', celula: (item) => item.peso === null ? 'Sem peso' : <Dupla cima={textoPeso(item.peso)} baixo={`${formatar(item.peso / KG_POR_ARROBA, 1)} @`} /> },
    {
      titulo: 'Saúde',
      celula: (item) => {
        const atendimento = dados.atendimentos.get(item.chave);
        return atendimento ? <Badge tone={atendimento.severity === 'critical' ? 'error' : 'warning'}>{atendimento.diagnosis}</Badge> : '—';
      },
    },
  ];

  const acoes = (item: AnimalDoGado): readonly AcaoLinha[] => [
    { label: 'Ficha', icon: 'badge', exige: 'consulta', onClick: () => setDetalhe(item.chave) },
    { label: 'Corrigir', icon: 'edit', onClick: () => setCorrigir(item.brinco) },
    { label: 'Apagar', icon: 'delete', tom: 'perigo', exige: 'apagar', onClick: () => apagar(dados, item.brinco) },
  ];

  const exportar = () => printReportPdf({
    title: 'Relatório do Rebanho',
    subtitle: `${filtrados.length} de ${plural(gado.length, 'animal', 'animais')}`,
    lines: abas.slice(1).map((item) => `${item.label}: ${item.badge}`),
    columns: ['Brinco', 'Animal', 'Pasto ou fase', 'Peso'],
    rows: filtrados.map((item) => [item.brinco, item.descricao, item.local || '—', item.peso === null ? '—' : textoPeso(item.peso)]),
  });

  const fora = dados.saidas.size;

  return (
    <div className="flex w-full flex-col gap-space-md">
      <PageHeader
        titulo="Rebanho"
        descricao="Todo o gado da fazenda em uma lista só. Aqui você cadastra, corrige ou apaga qualquer animal."
        acoes={[
          { label: 'Cadastrar animal', icon: 'add_circle', onClick: () => setCorrigir('') },
          { label: 'Lançar vacina', icon: 'vaccines', onClick: () => navigate('/mortalidade-saude?acao=vacina') },
          { label: 'Exportar PDF', icon: 'picture_as_pdf', exige: 'consulta', onClick: exportar },
        ]}
      />
      <FilterBar tabs={abas} active={abaAberta} onChange={setAba} query={query} onQuery={setQuery} placeholder="Buscar brinco, raça, tipo ou pasto" />
      <DataTable
        key={abaAberta}
        itens={filtrados}
        chave={(item) => item.chave}
        colunas={colunas}
        acoes={acoes}
        vazio="Nenhum animal neste filtro."
        nome={['animal', 'animais']}
        rodape={fora > 0 ? textoForaDaLista(fora) : undefined}
        destaque={(item) => recente(item.brinco)}
      />
      <FichaAnimalDrawer dados={dados} brinco={detalhe} onClose={() => setDetalhe(null)} />
      <AnimalDrawer dados={dados} alvo={corrigir} onClose={() => setCorrigir(null)} />
    </div>
  );
};

export default RebanhoPage;
