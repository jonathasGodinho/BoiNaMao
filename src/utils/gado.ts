import { TIPOS_ANIMAL } from '../data/animais';
import type { DadosFazenda } from './dadosFazenda';
import { somarMeses, textoIdade } from './datas';
import { formatar, hojeIso, numeroBr } from './numeros';
import { ganhoDiario, normalizarBrinco } from './pesagem';
import { SITUACAO_VACA, brincoDaMae, comBrinco, ehBaixa, textoSaida, type CriaVista } from './rebanho';

// A lista única de todo o gado: é dela que saem o total do rebanho, a venda de lote, a vacina e os lotes.

export type GrupoGado = 'engorda' | 'novilhas' | 'vacas' | 'matrizes' | 'touros' | 'bezerros' | 'outros' | 'sairam';

export const GRUPOS_GADO: Readonly<Record<GrupoGado, string>> = {
  engorda: 'Engorda',
  novilhas: 'Novilhas e garrotes',
  vacas: 'Vacas leiteiras',
  matrizes: 'Matrizes',
  touros: 'Touros',
  bezerros: 'Bezerros',
  outros: 'Outros',
  sairam: 'Já saíram',
};

const ORDEM = Object.keys(GRUPOS_GADO) as readonly GrupoGado[];

export interface AnimalDoGado {
  /** Brinco sem # e em minúsculas: é o mesmo animal em qualquer tela. */
  readonly chave: string;
  readonly brinco: string;
  readonly grupo: GrupoGado;
  readonly descricao: string;
  readonly local: string;
  /** Vazio quando o animal nunca foi pesado no sistema. */
  readonly peso: number | null;
  readonly ganho: number | null;
}

type SemChave = Omit<AnimalDoGado, 'chave'>;

const MESES_NOVILHA = 12;
const juntar = (...partes: readonly (string | undefined)[]): string => partes.filter((parte) => parte && parte !== '-' && parte !== '—').join(' • ');

const daCria = (cria: CriaVista, maes: ReadonlySet<string>): SemChave => {
  const crescida = somarMeses(cria.birth, MESES_NOVILHA) <= hojeIso();
  const pariu = cria.sex === 'F' && maes.has(normalizarBrinco(cria.calfTag));
  const nome = pariu ? 'Matriz' : cria.sex === 'F' ? (crescida ? 'Novilha' : 'Bezerra') : (crescida ? 'Garrote' : 'Bezerro');
  return {
    brinco: cria.calfTag,
    grupo: pariu ? 'matrizes' : crescida ? 'novilhas' : 'bezerros',
    descricao: `${nome} • ${cria.idade} • mãe ${brincoDaMae(cria)}`,
    local: cria.local,
    peso: cria.weight,
    ganho: cria.gmd,
  };
};

/** Todo o gado que continua na fazenda, uma vez cada brinco. Quem está na engorda usa o peso da engorda. */
export const listarGado = (dados: DadosFazenda): readonly AnimalDoGado[] => {
  const maes = new Set(dados.crias.map((item) => normalizarBrinco(item.motherTag)));
  const todos: readonly SemChave[] = [
    ...dados.pesagens.map((item): SemChave => ({
      brinco: item.tag, grupo: 'engorda', descricao: `Engorda • ${item.breed}`, local: item.phase, peso: numeroBr(item.currentWeight), ganho: ganhoDiario(item),
    })),
    ...dados.vacas.map((item): SemChave => ({
      brinco: item.tag, grupo: 'vacas', descricao: `Vaca leiteira • ${item.breed} • ${SITUACAO_VACA[item.situacao]}`, local: item.local, peso: null, ganho: null,
    })),
    ...dados.crias.map((item) => daCria(item, maes)),
    ...dados.animais.map((item): SemChave => {
      const pariu = item.tipo === 'novilha' && maes.has(normalizarBrinco(item.brinco));
      const tipo = pariu ? 'matriz' : item.tipo;
      return {
        brinco: item.brinco,
        grupo: tipo === 'matriz' ? 'matrizes' : tipo === 'touro' ? 'touros' : tipo === 'novilha' || tipo === 'garrote' ? 'novilhas' : 'outros',
        descricao: juntar(TIPOS_ANIMAL[tipo], item.raca, item.nascimento ? `${item.nascimentoAprox ? 'aprox. ' : ''}${textoIdade(item.nascimento, hojeIso())}` : ''),
        local: item.local,
        peso: item.peso,
        ganho: null,
      };
    }),
    ...dados.crias.map((item): SemChave => ({
      brinco: item.motherTag, grupo: 'matrizes', descricao: `Matriz • ${item.motherBreed}`, local: '', peso: null, ganho: null,
    })),
    ...dados.saude.map((item): SemChave => ({
      brinco: comBrinco(item.tag),
      grupo: item.category === 'Touro' ? 'touros' : item.category === 'Matriz' ? 'matrizes' : 'outros',
      descricao: juntar(item.category, item.breed),
      local: item.location,
      peso: null,
      ganho: null,
    })),
  ];
  const porBrinco = new Map<string, AnimalDoGado>();
  todos.forEach((animal) => {
    const chave = normalizarBrinco(animal.brinco);
    if (chave && !dados.saidas.has(chave) && !porBrinco.has(chave)) {
      // Em tratamento, o lugar é o do atendimento.
      const tratando = dados.atendimentos.get(chave)?.location;
      porBrinco.set(chave, { ...animal, chave, local: tratando && tratando !== 'No próprio pasto' && tratando !== '—' ? tratando : animal.local, peso: animal.peso !== null && animal.peso > 0 ? animal.peso : null });
    }
  });
  return [...porBrinco.values()].sort((a, b) => ORDEM.indexOf(a.grupo) - ORDEM.indexOf(b.grupo)
    || (b.peso ?? 0) - (a.peso ?? 0)
    || a.brinco.localeCompare(b.brinco, 'pt-BR', { numeric: true }));
};

/** Cabeças que continuam na fazenda, contando matrizes e touros. */
export const contarRebanho = (dados: DadosFazenda): number => listarGado(dados).length;

/** Vendidos e mortos, para montar um lote com animais que já saíram. */
export const listarSaidos = (dados: DadosFazenda): readonly AnimalDoGado[] => {
  const brincos = [...dados.vendas.flatMap((item) => item.animais ?? [item.animal]), ...dados.saude.filter(ehBaixa).map((item) => item.tag)];
  return [...new Map(brincos.map((brinco) => [normalizarBrinco(brinco), brinco])).entries()].flatMap(([chave, brinco]) => {
    const saida = dados.saidas.get(chave);
    // Vendas antigas guardavam "Lote fechado (3 cab.)" no lugar do brinco.
    if (!saida || /\s/.test(chave)) return [];
    const texto = textoSaida(saida);
    return [{ chave, brinco: comBrinco(brinco), grupo: 'sairam' as const, descricao: texto[0].toUpperCase() + texto.slice(1), local: '', peso: null, ganho: null }];
  });
};

/** Animal que o cliente quer usar, mas nunca foi lançado no sistema. */
export const animalAvulso = (brinco: string): AnimalDoGado => ({
  chave: normalizarBrinco(brinco), brinco: comBrinco(brinco), grupo: 'outros', descricao: 'Ainda não estava no sistema', local: '', peso: null, ganho: null,
});

export const textoPeso = (peso: number): string => `${formatar(peso, 1)} kg`;
