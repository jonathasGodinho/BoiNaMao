import { TIPOS_ANIMAL, type AnimalCadastrado } from '../data/animais';
import type { VendaItem } from '../data/financeiro';
import type { CriaRecord, LeiteRecord, SaudeRecord, WeighingRecord } from '../data/mockData';
import { diasEntre, somarMeses, textoIdade } from './datas';
import { dataBr, formatar, hojeIso, plural } from './numeros';
import { normalizarBrinco } from './pesagem';

// Regras que ligam as telas: o brinco é o mesmo animal em todo o sistema.

export interface Saida {
  readonly motivo: 'baixa' | 'venda';
  readonly data: string;
}

export type Saidas = ReadonlyMap<string, Saida>;

export const ehBaixa = (item: SaudeRecord): boolean => item.filters.includes('baixas');

/** Animais que deixaram o rebanho. Baixas vêm da Saúde; vendas, de Dinheiro. */
export const listarSaidas = (saude: readonly SaudeRecord[], vendas: readonly VendaItem[]): Saidas => {
  const saidas = new Map<string, Saida>();
  vendas.forEach((venda) => (venda.animais ?? [venda.animal]).forEach((brinco) => {
    saidas.set(normalizarBrinco(brinco), { motivo: 'venda', data: venda.date });
  }));
  saude.filter(ehBaixa).forEach((item) => saidas.set(normalizarBrinco(item.tag), { motivo: 'baixa', data: item.eventDate }));
  return saidas;
};

export const textoSaida = (saida: Saida): string => `${saida.motivo === 'baixa' ? 'baixa' : 'venda'} em ${dataBr(saida.data)}`;

/** Atendimentos abertos, por brinco. Quem já saiu do rebanho não conta. */
export const listarAtendimentos = (saude: readonly SaudeRecord[], saidas: Saidas): ReadonlyMap<string, SaudeRecord> => new Map(
  saude
    .filter((item) => item.filters.includes('enfermaria') && !saidas.has(normalizarBrinco(item.tag)))
    .map((item) => [normalizarBrinco(item.tag), item]),
);

/** Onde o animal está hoje: em tratamento, vale o local do atendimento. */
const localAtual = (pasto: string, atendimento: SaudeRecord | undefined): string =>
  atendimento && !['', '-', '—', 'No próprio pasto'].includes(atendimento.location.trim()) ? atendimento.location : pasto;

const MESES_DESMAMA = 9;
const MESES_AVISO = 8;
const DIAS_PESAGEM_VALIDA = 60;

export type SituacaoCria = 'mamando' | 'fila' | 'desmamada' | 'baixa' | 'vendida';
/** Cada cria da fila está em uma etapa só, para as partes somarem o total. */
export type EtapaDesmama = 'atencao' | 'pesagem' | 'pronta' | 'aguardando';
export type Tom = 'success' | 'warning' | 'error' | 'neutral';

export interface CriaVista extends CriaRecord {
  readonly situacao: SituacaoCria;
  readonly etapa: EtapaDesmama | null;
  /** Onde está hoje. `destination` é o pasto dele, para onde vai ou volta. */
  readonly local: string;
  readonly idade: string;
  readonly noveMeses: string;
  readonly gmd: number | null;
  readonly status: string;
  readonly tom: Tom;
}

const STATUS_ETAPA: Readonly<Record<EtapaDesmama, readonly [string, Tom]>> = {
  pronta: ['Pronta para apartar', 'success'],
  pesagem: ['Precisa pesar', 'warning'],
  aguardando: ['Perto dos 9 meses', 'neutral'],
  atencao: ['Em tratamento', 'error'],
};

export const verCria = (cria: CriaRecord, saidas: Saidas, atendimentos: ReadonlyMap<string, SaudeRecord>): CriaVista => {
  const hoje = hojeIso();
  const brinco = normalizarBrinco(cria.calfTag);
  const saida = saidas.get(brinco);
  const noveMeses = somarMeses(cria.birth, MESES_DESMAMA);
  const naFila = !saida && !cria.weanedAt && somarMeses(cria.birth, MESES_AVISO) <= hoje;
  const diasDaPesagem = diasEntre(cria.weightDate, hoje);
  const etapa: EtapaDesmama | null = !naFila ? null
    : atendimentos.has(brinco) ? 'atencao'
      : cria.weight === null || diasDaPesagem === null || diasDaPesagem > DIAS_PESAGEM_VALIDA ? 'pesagem'
        : noveMeses <= hoje ? 'pronta' : 'aguardando';
  const dias = diasEntre(cria.baseDate, cria.weightDate);
  const [status, tom]: readonly [string, Tom] = saida
    ? [`${saida.motivo === 'baixa' ? 'Baixa' : 'Vendida'} em ${dataBr(saida.data)}`, saida.motivo === 'baixa' ? 'error' : 'neutral']
    : cria.weanedAt ? [`Desmamada em ${dataBr(cria.weanedAt)}`, 'neutral']
      : etapa ? STATUS_ETAPA[etapa]
        : atendimentos.has(brinco) ? STATUS_ETAPA.atencao : ['Com a mãe', 'success'];
  return {
    ...cria,
    situacao: saida ? (saida.motivo === 'baixa' ? 'baixa' : 'vendida') : cria.weanedAt ? 'desmamada' : naFila ? 'fila' : 'mamando',
    etapa,
    local: localAtual(cria.destination, atendimentos.get(brinco)),
    idade: textoIdade(cria.birth, saida?.data ?? hoje),
    noveMeses,
    gmd: cria.weight !== null && cria.baseWeight !== null && dias !== null && dias > 0 ? (cria.weight - cria.baseWeight) / dias : null,
    status,
    tom,
  };
};

export const textoPesoCria = (cria: CriaRecord): string => cria.weight === null ? 'Sem peso' : `${formatar(cria.weight, 1)} kg`;

/** Registra um peso novo; pesar de novo no mesmo dia corrige e mantém a base do ganho. */
export const pesarCria = (cria: CriaRecord, peso: number): CriaRecord => {
  const hoje = hojeIso();
  const corrige = cria.weightDate === hoje;
  return {
    ...cria,
    weight: peso,
    weightDate: hoje,
    baseWeight: corrige ? cria.baseWeight : cria.weight,
    baseDate: corrige ? cria.baseDate : cria.weightDate,
  };
};

export interface VacaVista extends LeiteRecord {
  readonly diasLactacao: number | null;
  readonly local: string;
  readonly atencao: string | null;
  readonly status: string;
  readonly tom: Tom;
}

export const SITUACAO_VACA: Readonly<Record<LeiteRecord['situacao'], string>> = { lactacao: 'Em lactação', secas: 'Seca', parto: 'Perto do parto' };

export const verVaca = (vaca: LeiteRecord, atendimentos: ReadonlyMap<string, SaudeRecord>): VacaVista => {
  const atendimento = atendimentos.get(normalizarBrinco(vaca.tag));
  const atencao = atendimento?.diagnosis ?? null;
  return {
    ...vaca,
    local: localAtual(vaca.pasture, atendimento),
    diasLactacao: vaca.situacao === 'lactacao' ? diasEntre(vaca.lactacaoDesde, hojeIso()) : null,
    atencao,
    status: SITUACAO_VACA[vaca.situacao],
    tom: atencao ? (atendimento?.severity === 'critical' ? 'error' : 'warning') : vaca.situacao === 'lactacao' ? 'success' : 'neutral',
  };
};

export type OrigemAnimal = 'engorda' | 'vaca' | 'cria' | 'cadastro' | 'matriz' | 'saude' | 'saida';

export interface AnimalLocalizado {
  readonly origem: OrigemAnimal;
  readonly brinco: string;
  readonly categoria: string;
  readonly raca: string;
  readonly descricao: string;
  readonly saida?: Saida;
}

export interface FontesDoRebanho {
  readonly crias: readonly CriaRecord[];
  readonly todasPesagens: readonly WeighingRecord[];
  readonly todasVacas: readonly LeiteRecord[];
  readonly saude: readonly SaudeRecord[];
  readonly animais: readonly AnimalCadastrado[];
  readonly saidas: Saidas;
}

/** Procura o brinco em todas as telas, inclusive entre os que já saíram. */
export const localizarAnimal = (dados: FontesDoRebanho, brinco: string): AnimalLocalizado | null => {
  const chave = normalizarBrinco(brinco);
  if (!chave) return null;
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === chave;
  const saida = dados.saidas.get(chave);
  const achado = (origem: OrigemAnimal, tag: string, categoria: string, raca: string, descricao: string): AnimalLocalizado => ({
    origem, brinco: tag, categoria, raca, descricao, ...(saida ? { saida } : {}),
  });
  const pesagem = dados.todasPesagens.find((item) => mesmo(item.tag));
  if (pesagem) return achado('engorda', pesagem.tag, 'Engorda', pesagem.breed, `Engorda • ${pesagem.currentWeight}`);
  const vaca = dados.todasVacas.find((item) => mesmo(item.tag));
  if (vaca) return achado('vaca', vaca.tag, 'Vaca leiteira', vaca.breed, `Vaca leiteira • ${vaca.breed}`);
  const cria = dados.crias.find((item) => mesmo(item.calfTag));
  if (cria) return achado('cria', cria.calfTag, 'Cria', `Mãe ${cria.motherTag} • ${cria.motherBreed}`, `Cria • ${cria.sex === 'F' ? 'fêmea' : 'macho'} • ${textoPesoCria(cria)}`);
  const animal = dados.animais.find((item) => mesmo(item.brinco));
  if (animal) return achado('cadastro', animal.brinco, TIPOS_ANIMAL[animal.tipo], animal.raca, [TIPOS_ANIMAL[animal.tipo], animal.raca].filter(Boolean).join(' • '));
  const filho = dados.crias.find((item) => mesmo(item.motherTag));
  if (filho) return achado('matriz', filho.motherTag, 'Matriz', filho.motherBreed, `Matriz • ${filho.motherBreed} • mãe de ${filho.calfTag}`);
  const saude = dados.saude.find((item) => mesmo(item.tag));
  if (saude) return achado('saude', saude.tag, saude.category, saude.breed, saude.category);
  return saida ? achado('saida', `#${chave}`, 'Rebanho', '—', 'Animal vendido') : null;
};

/** Texto de ajuda e bloqueio para os campos de brinco. */
export const conferirBrinco = (dados: FontesDoRebanho, brinco: string): { readonly ajuda: string; readonly erro: string } => {
  if (!normalizarBrinco(brinco)) return { ajuda: 'Digite o número do brinco', erro: '' };
  const animal = localizarAnimal(dados, brinco);
  if (!animal) return { ajuda: 'Este brinco não está em nenhuma lista do sistema', erro: '' };
  return animal.saida
    ? { ajuda: '', erro: `Este animal já saiu do rebanho: ${textoSaida(animal.saida)}.` }
    : { ajuda: animal.descricao, erro: '' };
};

/**
 * Para cadastros: o brinco não pode ser de outro animal, nem de um que já saiu.
 * `aceita` libera quem só aparece de passagem, como a matriz que agora vai ser cadastrada como vaca leiteira.
 */
export const conferirBrincoNovo = (dados: FontesDoRebanho, brinco: string, aceita: readonly OrigemAnimal[] = []): string => {
  const animal = localizarAnimal(dados, brinco);
  if (!animal || (!animal.saida && aceita.includes(animal.origem))) return '';
  return `O brinco ${animal.brinco} já é usado por outro animal (${animal.descricao}${animal.saida ? `, ${textoSaida(animal.saida)}` : ''}).`;
};

const TIPOS_MACHOS: readonly string[] = ['touro', 'garrote', 'boi'];

export const ehMacho = (dados: FontesDoRebanho, brinco: string): boolean => {
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === normalizarBrinco(brinco);
  return dados.crias.some((item) => mesmo(item.calfTag) && item.sex === 'M')
    || dados.animais.some((item) => mesmo(item.brinco) && TIPOS_MACHOS.includes(item.tipo))
    || dados.todasPesagens.some((item) => mesmo(item.tag) && /macho/i.test(item.breed))
    || dados.saude.some((item) => mesmo(item.tag) && item.category === 'Touro');
};

const DIAS_ENTRE_PARTOS = 270;
const MESES_PRIMEIRA_CRIA = 15;

/** Confere se este animal pode ser a mãe de uma cria nascida nesse dia. */
/**
 * O número já é de outro tipo de animal. Pode ser o mesmo animal (vaca de descarte indo para a engorda,
 * novilha da recria que pariu) ou dois animais diferentes com o mesmo brinco. Por isso pede confirmação e não bloqueia.
 */
export const avisoNumeroRepetido = (dados: FontesDoRebanho, brinco: string, uso: 'mae' | 'engorda'): string => {
  const chave = normalizarBrinco(brinco);
  if (!chave) return '';
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === chave;
  const letra = (inicial: string): string => `${inicial}${chave.toUpperCase()}`;
  if (uso === 'mae') {
    const boi = dados.todasPesagens.find((item) => mesmo(item.tag));
    return boi ? `${boi.tag} é um animal da Engorda (${[boi.breed, boi.currentWeight].filter(Boolean).join(', ')}). Se a vaca é outro animal com o mesmo número no brinco, use uma letra para diferenciar, por exemplo ${letra('V')}` : '';
  }
  if (dados.todasPesagens.some((item) => mesmo(item.tag))) return '';
  const animal = localizarAnimal(dados, brinco);
  const ehVaca = animal !== null && (animal.origem === 'vaca' || animal.origem === 'matriz'
    || dados.crias.some((item) => mesmo(item.motherTag))
    || dados.animais.some((item) => mesmo(item.brinco) && item.tipo === 'matriz'));
  return ehVaca ? `${animal.brinco} já é ${animal.descricao}. Se o boi é outro animal com o mesmo número no brinco, use uma letra para diferenciar, por exemplo ${letra('E')}` : '';
};

export interface ConferenciaBrinco {
  readonly ajuda: string;
  readonly erro: string;
  /** Pede confirmação ao salvar, sem bloquear. */
  readonly aviso?: string;
}

export const conferirMae = (dados: FontesDoRebanho, mae: string, cria: string, nascimento: string): ConferenciaBrinco => {
  const conferida = conferirMaeSemAviso(dados, mae, cria, nascimento);
  const aviso = conferida.erro ? '' : avisoNumeroRepetido(dados, mae, 'mae');
  return aviso ? { ajuda: `Atenção: ${aviso}.`, erro: '', aviso } : conferida;
};

const conferirMaeSemAviso = (dados: FontesDoRebanho, mae: string, cria: string, nascimento: string): { readonly ajuda: string; readonly erro: string } => {
  const chave = normalizarBrinco(mae);
  if (!chave) return { ajuda: 'Digite o brinco da mãe', erro: '' };
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === chave;
  const negar = (erro: string) => ({ ajuda: '', erro });
  if (chave === normalizarBrinco(cria)) return negar('A cria não pode ter o mesmo brinco da mãe.');
  const animal = localizarAnimal(dados, mae);
  const brinco = animal?.brinco ?? comBrinco(mae);
  if (ehMacho(dados, mae)) return negar(`${brinco} é macho e não pode ser a mãe. Confira o brinco.`);
  if (!nascimento) return { ajuda: animal?.descricao ?? '', erro: '' };
  if (animal?.saida && animal.saida.data < nascimento) return negar(`${brinco} já tinha saído do rebanho neste dia: ${textoSaida(animal.saida)}.`);
  const nasceu = dados.crias.find((item) => mesmo(item.calfTag))?.birth ?? dados.animais.find((item) => mesmo(item.brinco) && !item.nascimentoAprox)?.nascimento;
  if (nasceu && somarMeses(nasceu, MESES_PRIMEIRA_CRIA) > nascimento) return negar(`${brinco} é nova demais para ser mãe: nasceu em ${dataBr(nasceu)}.`);
  const irmas = dados.crias
    .filter((item) => mesmo(item.motherTag) && normalizarBrinco(item.calfTag) !== normalizarBrinco(cria))
    .map((item) => ({ item, dias: Math.abs(diasEntre(item.birth, nascimento) ?? Infinity) }));
  // Até um dia de diferença são gêmeos.
  const perto = irmas.find(({ dias }) => dias > 1 && dias < DIAS_ENTRE_PARTOS);
  if (perto) return negar(`${brinco} já pariu ${perto.item.calfTag} em ${dataBr(perto.item.birth)}. Entre dois partos passam pelo menos 9 meses. Confira o brinco da mãe e a data.`);
  const gemea = irmas.find(({ dias }) => dias <= 1);
  if (gemea) return { ajuda: `Vai ficar como gêmea de ${gemea.item.calfTag}`, erro: '' };
  return { ajuda: animal ? animal.descricao : 'Este brinco ainda não está no sistema. Ela entra como matriz.', erro: '' };
};

export const comBrinco = (brinco: string): string => `#${brinco.trim().replace(/^#/, '')}`;

/** Brinco da mãe, ou "não informada" quando a mãe foi apagada. */
export const brincoDaMae = (cria: { readonly motherTag: string }): string => normalizarBrinco(cria.motherTag) ? cria.motherTag : 'não informada';

/** "#0519 • Nelore", ou "não informada". */
export const textoMae = (cria: { readonly motherTag: string; readonly motherBreed: string }): string => normalizarBrinco(cria.motherTag) ? `${cria.motherTag} • ${cria.motherBreed}` : 'não informada';

export const textoForaDaLista = (total: number): string => `${plural(total, 'animal saiu', 'animais saíram')} desta lista por baixa ou venda`;
