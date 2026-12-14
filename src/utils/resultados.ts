import { CUSTO_GERAL, type Lote } from '../data/animais';
import type { CustoItem, VendaItem } from '../data/financeiro';
import type { DadosFazenda } from './dadosFazenda';
import { hojeIso } from './numeros';
import { mesDe, nomeDoMes } from './ordenhaMensal';
import { normalizarBrinco } from './pesagem';

// Lucro = vendas de animais menos custos lançados. A soma das linhas de lote é sempre igual ao total da fazenda.

export interface MesResultado {
  readonly mes: string;
  readonly nome: string;
  readonly vendas: readonly VendaItem[];
  readonly custos: readonly CustoItem[];
  readonly totalVendas: number;
  readonly totalCustos: number;
  readonly lucro: number;
  readonly porCategoria: readonly { readonly categoria: string; readonly valor: number }[];
}

const somar = (valores: readonly number[]): number => valores.reduce((soma, valor) => soma + valor, 0);

/** Do mês mais novo para o mais antigo. O mês atual aparece mesmo sem lançamento. */
export const resultadoPorMes = (dados: Pick<DadosFazenda, 'vendas' | 'custos'>): readonly MesResultado[] => {
  const meses = new Set([mesDe(hojeIso()), ...dados.vendas.map((item) => mesDe(item.date)), ...dados.custos.map((item) => mesDe(item.date))]);
  return [...meses].sort().reverse().map((mes) => {
    const vendas = dados.vendas.filter((item) => mesDe(item.date) === mes);
    const custos = dados.custos.filter((item) => mesDe(item.date) === mes);
    const totalVendas = somar(vendas.map((item) => item.total));
    const totalCustos = somar(custos.map((item) => item.value));
    const categorias = [...new Set(custos.map((item) => item.category))];
    return {
      mes,
      nome: nomeDoMes(mes),
      vendas,
      custos,
      totalVendas,
      totalCustos,
      lucro: totalVendas - totalCustos,
      porCategoria: categorias
        .map((categoria) => ({ categoria, valor: somar(custos.filter((item) => item.category === categoria).map((item) => item.value)) }))
        .sort((a, b) => b.valor - a.valor),
    };
  });
};

/** Quanto cada animal rendeu na venda. Vendas antigas não guardavam o valor de cada um: divide igual. */
const valoresDaVenda = (venda: VendaItem): readonly (readonly [string, number])[] => {
  const animais = venda.animais ?? [venda.animal];
  return animais.map((brinco, posicao) => [normalizarBrinco(brinco), venda.valores?.[posicao] ?? venda.total / animais.length] as const);
};

export const chaveLote = (nome: string): string => nome.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
export const ehGeral = (nome: string): boolean => !nome.trim() || chaveLote(nome) === chaveLote(CUSTO_GERAL);

export interface ResultadoLote {
  readonly chave: string;
  readonly nome: string;
  readonly lote?: Lote;
  /** O que não é de nenhum lote: entra para a soma fechar com o total da fazenda. */
  readonly geral: boolean;
  readonly vendidos: number;
  readonly vendas: number;
  readonly custos: number;
  readonly lucro: number;
}

export const resultadoPorLote = (dados: Pick<DadosFazenda, 'vendas' | 'custos' | 'lotes'>): readonly ResultadoLote[] => {
  const doAnimal = new Map<string, string>();
  dados.lotes.forEach((lote) => lote.animais.forEach((brinco) => doAnimal.set(normalizarBrinco(brinco), chaveLote(lote.nome))));
  const linhas = new Map<string, { nome: string; lote?: Lote; vendidos: number; vendas: number; custos: number }>();
  const linha = (chave: string, nome: string, lote?: Lote) => {
    const atual = linhas.get(chave) ?? { nome, lote, vendidos: 0, vendas: 0, custos: 0 };
    linhas.set(chave, atual);
    return atual;
  };
  dados.lotes.forEach((lote) => linha(chaveLote(lote.nome), lote.nome, lote));
  dados.custos.forEach((custo) => {
    const chave = custo.animal ? doAnimal.get(normalizarBrinco(custo.animal)) ?? '' : ehGeral(custo.lot) ? '' : chaveLote(custo.lot);
    linha(chave, chave ? custo.lot : '').custos += custo.value;
  });
  dados.vendas.flatMap(valoresDaVenda).forEach(([brinco, valor]) => {
    const alvo = linha(doAnimal.get(brinco) ?? '', '');
    alvo.vendas += valor;
    alvo.vendidos += 1;
  });
  return [...linhas.entries()]
    .map(([chave, item]) => ({ ...item, chave: chave || 'geral', geral: !chave, nome: chave ? item.nome : 'Sem lote e fazenda toda', lucro: item.vendas - item.custos }))
    .sort((a, b) => Number(a.geral) - Number(b.geral) || a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }));
};

export interface ResultadoAnimal {
  readonly chave: string;
  readonly brinco: string;
  readonly lote: string;
  readonly vendido: boolean;
  readonly venda: number;
  readonly custos: number;
  readonly lucro: number;
}

/** O custo do lote é dividido igualmente entre os animais dele, inclusive os já vendidos. */
export const resultadoPorAnimal = (dados: Pick<DadosFazenda, 'vendas' | 'custos' | 'lotes'>): {
  readonly animais: readonly ResultadoAnimal[];
  /** Custos da fazenda toda ou de lotes sem animais, que não dá para dividir. */
  readonly semDivisao: number;
} => {
  const linhas = new Map<string, { brinco: string; lote: string; vendido: boolean; venda: number; custos: number }>();
  const linha = (brinco: string) => {
    const chave = normalizarBrinco(brinco);
    const atual = linhas.get(chave) ?? { brinco, lote: '', vendido: false, venda: 0, custos: 0 };
    linhas.set(chave, atual);
    return atual;
  };
  let semDivisao = 0;
  dados.vendas.forEach((venda) => {
    const brincos = venda.animais ?? [venda.animal];
    valoresDaVenda(venda).forEach(([, valor], posicao) => {
      const alvo = linha(brincos[posicao]);
      alvo.venda += valor;
      alvo.vendido = true;
    });
  });
  dados.custos.forEach((custo) => {
    if (custo.animal) {
      linha(custo.animal).custos += custo.value;
      return;
    }
    const lote = ehGeral(custo.lot) ? undefined : dados.lotes.find((item) => chaveLote(item.nome) === chaveLote(custo.lot));
    if (!lote?.animais.length) {
      semDivisao += custo.value;
      return;
    }
    lote.animais.forEach((brinco) => { linha(brinco).custos += custo.value / lote.animais.length; });
  });
  dados.lotes.forEach((lote) => lote.animais.forEach((brinco) => {
    const atual = linhas.get(normalizarBrinco(brinco));
    if (atual) atual.lote = lote.nome;
  }));
  return {
    animais: [...linhas.entries()]
      .map(([chave, item]) => ({ ...item, chave, lucro: item.venda - item.custos }))
      .sort((a, b) => Number(b.vendido) - Number(a.vendido) || b.lucro - a.lucro),
    semDivisao,
  };
};

/** Nomes para escolher ao lançar um custo: lotes montados e os já usados em custos. */
export const nomesDeLotes = (dados: Pick<DadosFazenda, 'custos' | 'lotes'>): readonly string[] => {
  const nomes = new Map<string, string>();
  [...dados.lotes.map((item) => item.nome), ...dados.custos.map((item) => item.lot)].forEach((nome) => {
    if (!ehGeral(nome) && !nomes.has(chaveLote(nome))) nomes.set(chaveLote(nome), nome);
  });
  return [...nomes.values()].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
};
