import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { AnimalCadastrado } from '../../data/animais';
import { useApagarAnimal } from '../../hooks/useApagarAnimal';
import { useAppToast } from '../../hooks/useAppToast';
import { useManejoCria } from '../../hooks/useManejoCria';
import { useRegistroOffline } from '../../hooks/useOfflineSync';
import { usePedirPeso } from '../../hooks/usePedirPeso';
import { usePermissoes, type Exige } from '../../hooks/usePermissoes';
import { usePersistentState } from '../../hooks/usePersistentState';
import { CHAVES } from '../../utils/armazenamento';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { lerFicha } from '../../utils/fichaAnimal';
import { listarGado, listarSaidos, textoPeso } from '../../utils/gado';
import { dataBr, formatar, hojeIso, moeda } from '../../utils/numeros';
import { normalizarBrinco } from '../../utils/pesagem';
import { DetailDrawer, type DetailSection } from '../ui/DetailDrawer';
import { Icon } from '../ui/Icon';

interface AcaoFicha {
  readonly label: string;
  readonly icon: string;
  readonly onClick: () => void;
  /** Sem isto, a ação é de lançar. */
  readonly exige?: Exige;
  /** Ação que some com dados: fica em vermelho. */
  readonly perigo?: boolean;
}

const BOTAO = 'flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-center font-label-md text-label-md';

export interface FichaAnimalDrawerProps {
  readonly dados: DadosFazenda;
  /** Brinco do animal; null com a ficha fechada. */
  readonly brinco: string | null;
  readonly onClose: () => void;
}

/** A ficha do animal e tudo o que dá para fazer com ele. É a mesma na busca do alto e na tela Rebanho. */
export const FichaAnimalDrawer = ({ dados, brinco, onClose }: FichaAnimalDrawerProps) => {
  const navigate = useNavigate();
  const pode = usePermissoes();
  const veDinheiro = pode('verDinheiro');
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const apagarDeVez = useApagarAnimal();
  const pedirPeso = usePedirPeso();
  const { pesar: pesarCria } = useManejoCria();
  const [, setAnimais] = usePersistentState<readonly AnimalCadastrado[]>(CHAVES.animais, []);
  const chave = brinco === null ? '' : normalizarBrinco(brinco);
  const animal = useMemo(
    () => chave ? [...listarGado(dados), ...listarSaidos(dados)].find((item) => item.chave === chave) : undefined,
    [chave, dados],
  );
  const saida = dados.saidas.get(chave);

  const secoes = useMemo<readonly DetailSection[]>(() => {
    if (!animal) return [];
    const ficha = lerFicha(dados, animal.brinco);
    const mesmo = (tag: string): boolean => normalizarBrinco(tag) === animal.chave;
    const saude = dados.saude.filter((item) => mesmo(item.tag)).sort((a, b) => b.eventDate.localeCompare(a.eventDate));
    const filhos = dados.crias.filter((item) => mesmo(item.motherTag));
    const lote = dados.lotes.find((item) => item.animais.some(mesmo));
    const venda = dados.vendas.find((item) => (item.animais ?? [item.animal]).some(mesmo));
    const valor = venda?.animais ? venda.valores?.[venda.animais.findIndex(mesmo)] : venda?.total;
    // Boi da engorda com cria: quase sempre é uma vaca com o mesmo número no brinco.
    const repetido = filhos.length > 0 && dados.todasPesagens.some((item) => mesmo(item.tag));
    return [
      ...(repetido ? [{
        title: 'Atenção: número repetido?',
        rows: [{
          label: 'Confira',
          value: `Também está como mãe de ${filhos.map((item) => item.calfTag).join(', ')}. Se é outra vaca com o mesmo número, corrija a mãe na cria (ex.: V${animal.chave.toUpperCase()}).`,
          icon: 'warning',
        }],
      }] : []),
      ...(venda ? [{
        title: 'Venda',
        rows: [
          { label: 'Data', value: dataBr(venda.date), icon: 'calendar_month' },
          ...(veDinheiro ? [{ label: 'Comprador', value: venda.buyer, icon: 'groups' }] : []),
          ...(valor === undefined || !veDinheiro ? [] : [{ label: 'Valor', value: moeda(valor), icon: 'payments' }]),
        ],
      }] : []),
      {
        title: 'Animal',
        rows: [
          { label: saida ? 'Situação' : 'Tipo', value: animal.descricao.split(' • ')[0], icon: 'pets' },
          ...(ficha?.raca ? [{ label: ficha.origem === 'cria' ? 'Raça da mãe' : 'Raça', value: ficha.raca, icon: 'pets' }] : []),
          ...(ficha?.mae ? [{ label: 'Mãe', value: ficha.mae, icon: 'female' }] : []),
          ...(ficha?.nascimento ? [{ label: 'Nascimento', value: dataBr(ficha.nascimento), icon: 'calendar_month' }] : []),
          ...(ficha?.idadeTexto ? [{ label: 'Idade', value: ficha.idadeTexto, icon: 'calendar_month' }] : []),
          ...(saida ? [] : [{ label: 'Peso', value: animal.peso === null ? 'Sem peso' : textoPeso(animal.peso), icon: 'monitor_weight' }]),
          ...(animal.local ? [{ label: 'Pasto ou fase', value: animal.local, icon: 'fence' }] : []),
          ...(lote ? [{ label: 'Lote', value: lote.nome, icon: 'groups' }] : []),
          ...(filhos.length ? [{ label: 'Crias', value: filhos.map((item) => item.calfTag).join(', '), icon: 'child_care' }] : []),
          ...(ficha?.nota ? [{ label: 'Observações', value: ficha.nota, icon: 'notes' }] : []),
        ],
      },
      ...(saude.length ? [{
        title: 'Saúde',
        rows: saude.map((item) => ({ label: `${dataBr(item.eventDate)} • ${item.event}`, value: `${item.diagnosis} • ${item.status}`, icon: 'medical_services' })),
      }] : []),
    ];
  }, [animal, dados, saida, veDinheiro]);

  const ir = (rota: string) => { onClose(); navigate(rota); };
  const com = (rota: string): string => `${rota}&brinco=${encodeURIComponent(animal?.brinco ?? '')}`;

  const pesarCadastro = (item: AnimalCadastrado) => {
    const peso = pedirPeso(`Peso do animal ${item.brinco}`, { peso: item.peso, data: item.pesoData ?? null });
    if (peso === null) return;
    setAnimais((current) => current.map((atual) => atual.id === item.id ? { ...atual, peso, pesoData: hojeIso() } : atual));
    registrar({ modulo: 'Rebanho', titulo: 'Pesagem', detalhe: `${item.brinco} • ${formatar(peso, 1)} kg`, icone: 'scale', payload: { tag: item.brinco, peso, data: hojeIso() } });
    showToast('Pesagem salva', `${item.brinco}: ${formatar(peso, 1)} kg. Salvo neste aparelho.`, 'scale');
  };

  /** Pesa sem mudar o animal de lugar. Vaca leiteira e matriz sem cadastro não têm peso guardado. */
  const pesar = (): (() => void) | null => {
    if (animal?.grupo === 'engorda') return () => ir(com('/pesagens-engorda?acao=pesagem'));
    if (dados.vacas.some((item) => normalizarBrinco(item.tag) === chave)) return null;
    const cria = dados.crias.find((item) => normalizarBrinco(item.calfTag) === chave);
    if (cria) return () => pesarCria(cria);
    const cadastro = dados.animais.find((item) => normalizarBrinco(item.brinco) === chave);
    return cadastro ? () => pesarCadastro(cadastro) : null;
  };

  const aoPesar = saida ? null : pesar();
  const todas: readonly AcaoFicha[] = saida
    ? [saida.motivo === 'venda'
      ? { label: 'Ver as vendas', icon: 'sell', exige: 'verDinheiro', onClick: () => ir('/custos-vendas') }
      : { label: 'Ver as baixas', icon: 'report', exige: 'consulta', onClick: () => ir('/mortalidade-saude?aba=baixas') }]
    : [
      ...(aoPesar ? [{ label: 'Pesar', icon: 'scale', onClick: aoPesar }] : []),
      { label: 'Vacinar', icon: 'vaccines', onClick: () => ir(com('/mortalidade-saude?acao=vacina')) },
      { label: 'Vender', icon: 'sell', exige: 'vender', onClick: () => ir(com('/custos-vendas?acao=lote')) },
      { label: 'Atendimento', icon: 'medical_services', onClick: () => ir(com('/mortalidade-saude?acao=atendimento')) },
      { label: 'Dar baixa', icon: 'report', onClick: () => ir(com('/mortalidade-saude?acao=baixa')) },
      { label: 'Corrigir', icon: 'edit', onClick: () => ir(com('/rebanho?acao=corrigir')) },
    ];
  const apagar: AcaoFicha = { label: 'Apagar', icon: 'delete', exige: 'apagar', perigo: true, onClick: () => { if (animal && apagarDeVez(dados, animal.brinco)) onClose(); } };
  const acoes = [...todas, apagar].filter((acao) => pode(acao.exige));

  return (
    <DetailDrawer
      open={Boolean(animal)}
      title={animal ? `Animal ${animal.brinco}` : 'Animal'}
      subtitle={animal?.descricao}
      sections={secoes}
      footer={acoes.length > 0 && (
        <div className={`grid w-full gap-space-sm ${acoes.length > 1 ? 'grid-cols-2' : ''}`}>
          {acoes.map((acao, index) => (
            <button
              key={acao.label}
              type="button"
              onClick={acao.onClick}
              className={`${BOTAO} ${acao.perigo ? 'bg-surface-container-lowest text-error hover:bg-surface-container' : index === 0 ? 'bg-primary text-on-primary hover:bg-primary/90' : 'bg-surface-container-lowest text-primary hover:bg-surface-container'} ${acoes.length % 2 === 1 && index === 0 ? 'col-span-full' : ''}`}
            >
              <Icon name={acao.icon} size={20} />
              {acao.label}
            </button>
          ))}
        </div>
      )}
      onClose={onClose}
    />
  );
};

export default FichaAnimalDrawer;
