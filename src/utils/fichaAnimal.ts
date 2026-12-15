import { lotesIniciais, type AnimalCadastrado, type Lote, type TipoAnimal } from '../data/animais';
import { criaRecords, leiteRecords, saudeRecords, weighingRecords } from '../data/exemplos';
import { custosIniciais, vendasIniciais, type CustoItem, type VendaItem } from '../data/financeiro';
import type { CriaRecord, LeiteRecord, SaudeRecord, WeighingRecord } from '../data/mockData';
import { CHAVES, gravarJuntos, ler } from './armazenamento';
import type { DadosFazenda } from './dadosFazenda';
import { erroDePeso, erroDePesoAoNascer } from './limites';
import { somarMeses, textoIdade } from './datas';
import { hojeIso, numeroBr, plural } from './numeros';
import { normalizarBrinco } from './pesagem';
import { comBrinco, conferirMae, ehMacho, localizarAnimal, textoSaida } from './rebanho';

// Correção de cadastro: o brinco é o mesmo animal em todas as listas, então a troca vale para todas de uma vez.

export type OrigemFicha = 'cria' | 'vaca' | 'cadastro' | 'engorda' | 'matriz' | 'saude';

/** Só vêm preenchidos os campos que existem para aquele animal. */
export interface FichaAnimal {
  readonly origem: OrigemFicha;
  readonly brinco: string;
  readonly raca: string;
  readonly tipo?: TipoAnimal;
  readonly sexo?: 'M' | 'F';
  readonly mae?: string;
  readonly nascimento?: string;
  /** Animal cadastrado (em geral comprado): a fazenda informa a idade aproximada, não a data. */
  readonly idadeAnos?: string;
  readonly idadeMeses?: string;
  /** Só para mostrar na ficha: "aprox. 1 ano e 6 meses". */
  readonly idadeTexto?: string;
  readonly peso?: string;
  readonly local?: string;
  readonly nota?: string;
}

export const FICHA_NOVA: FichaAnimal = { origem: 'cadastro', brinco: '', raca: '', tipo: 'novilha', idadeAnos: '', idadeMeses: '', peso: '', local: '', nota: '' };

/** Meses completos entre o nascimento e hoje. */
const mesesDeIdade = (nascimento: string): number => {
  const hoje = hojeIso();
  let meses = 0;
  while (meses < 600 && somarMeses(nascimento, meses + 1) <= hoje) meses += 1;
  return meses;
};

/** Idade em anos e meses, como a pessoa digita. Vazio quando não se sabe. */
const idadeDe = (nascimento?: string): { readonly idadeAnos: string; readonly idadeMeses: string } => {
  if (!nascimento) return { idadeAnos: '', idadeMeses: '' };
  const meses = mesesDeIdade(nascimento);
  return { idadeAnos: String(Math.floor(meses / 12)), idadeMeses: String(meses % 12) };
};

const inteiro = (texto?: string): number | null => {
  const limpo = (texto ?? '').trim();
  return /^\d{1,2}$/.test(limpo) ? Number(limpo) : null;
};

const pesoTexto = (peso: number | null): string => peso === null ? '' : String(peso).replace('.', ',');

export const lerFicha = (dados: DadosFazenda, brinco: string): FichaAnimal | null => {
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === normalizarBrinco(brinco);
  const cria = dados.crias.find((item) => mesmo(item.calfTag));
  if (cria) {
    return {
      origem: 'cria', brinco: cria.calfTag, raca: cria.motherBreed, sexo: cria.sex, mae: cria.motherTag, nascimento: cria.birth,
      peso: pesoTexto(cria.weight), local: cria.destination, nota: cria.note ?? '',
    };
  }
  const vaca = dados.todasVacas.find((item) => mesmo(item.tag));
  if (vaca) return { origem: 'vaca', brinco: vaca.tag, raca: vaca.breed, local: vaca.pasture, nota: vaca.note };
  const animal = dados.animais.find((item) => mesmo(item.brinco));
  if (animal) {
    return {
      origem: 'cadastro', brinco: animal.brinco, raca: animal.raca, tipo: animal.tipo, ...idadeDe(animal.nascimento),
      ...(animal.nascimento ? { idadeTexto: `${animal.nascimentoAprox ? 'aprox. ' : ''}${textoIdade(animal.nascimento, hojeIso())}` } : {}),
      peso: pesoTexto(animal.peso), local: animal.local, nota: animal.nota,
    };
  }
  const pesagem = dados.todasPesagens.find((item) => mesmo(item.tag));
  if (pesagem) return { origem: 'engorda', brinco: pesagem.tag, raca: pesagem.breed };
  const filho = dados.crias.find((item) => mesmo(item.motherTag));
  if (filho) return { origem: 'matriz', brinco: filho.motherTag, raca: filho.motherBreed };
  const saude = dados.saude.find((item) => mesmo(item.tag));
  return saude ? { origem: 'saude', brinco: saude.tag, raca: saude.breed } : null;
};

/** Motivo para não salvar; vazio quando está tudo certo. */
export const conferirFicha = (dados: DadosFazenda, original: FichaAnimal, nova: FichaAnimal): string => {
  const chave = normalizarBrinco(nova.brinco);
  const antes = normalizarBrinco(original.brinco);
  if (!chave) return original.brinco ? 'Digite o brinco.' : '';
  if (/[,;]/.test(chave)) return 'Digite um brinco só, sem vírgula.';
  const filhos = antes ? dados.crias.filter((item) => normalizarBrinco(item.motherTag) === antes) : [];
  const virouMacho = (nova.sexo === 'M' && original.sexo !== 'M')
    || (nova.tipo !== original.tipo && ['touro', 'garrote', 'boi'].includes(nova.tipo ?? ''));
  if (filhos.length > 0 && virouMacho) return `Este animal é a mãe de ${filhos.map((item) => item.calfTag).join(', ')} e não pode ser macho.`;
  if (chave !== antes) {
    const outro = localizarAnimal(dados, nova.brinco);
    if (original.origem === 'matriz') {
      // O brinco certo da mãe pode ser de uma vaca já cadastrada; só não pode ser o da própria cria.
      if (filhos.some((item) => normalizarBrinco(item.calfTag) === chave)) return 'A mãe não pode ter o mesmo brinco da cria.';
      if (ehMacho(dados, nova.brinco)) return `${comBrinco(nova.brinco)} é macho e não pode ser a mãe.`;
      const conflito = filhos.map((item) => conferirMae(dados, nova.brinco, item.calfTag, item.birth).erro).find(Boolean);
      if (conflito) return conflito;
    } else if (outro && (outro.saida || original.brinco || (outro.origem !== 'matriz' && outro.origem !== 'saude'))) {
      return `O brinco ${outro.brinco} já é usado por outro animal (${outro.descricao}${outro.saida ? `, ${textoSaida(outro.saida)}` : ''}).`;
    }
  }
  if (nova.mae !== undefined) {
    // Cria que ficou sem mãe porque a mãe foi apagada: pode continuar sem, para outra correção não travar.
    if (!normalizarBrinco(nova.mae)) { if (normalizarBrinco(original.mae ?? '')) return 'Digite o brinco da mãe.'; }
    else if (normalizarBrinco(nova.mae) === chave) return 'A cria não pode ter o mesmo brinco da mãe.';
    // Só confere o que mudou, para um registro antigo não travar outra correção.
    else if (normalizarBrinco(nova.mae) !== normalizarBrinco(original.mae ?? '') || nova.nascimento !== original.nascimento) {
      const { erro } = conferirMae(dados, nova.mae, original.brinco, nova.nascimento ?? '');
      if (erro) return erro;
    }
  }
  if (nova.nascimento && nova.nascimento > hojeIso()) return 'O nascimento não pode ser depois de hoje.';
  if (nova.idadeAnos?.trim() && (inteiro(nova.idadeAnos) === null || (inteiro(nova.idadeAnos) ?? 0) > 30)) return 'Idade: os anos vão de 0 a 30.';
  if (nova.idadeMeses?.trim() && (inteiro(nova.idadeMeses) === null || (inteiro(nova.idadeMeses) ?? 0) > 11)) return 'Idade: os meses vão de 0 a 11. Ex.: 1 ano e 6 meses.';
  if (original.origem === 'cria' && !nova.nascimento) return 'Digite a data de nascimento.';
  if (nova.peso?.trim() && (numeroBr(nova.peso) ?? 0) <= 0) return 'Digite o peso em kg, por exemplo 185,5.';
  if (nova.peso?.trim() && nova.peso !== original.peso) {
    const peso = numeroBr(nova.peso) ?? 0;
    const cria = dados.crias.find((item) => normalizarBrinco(item.calfTag) === antes);
    const aoNascer = cria !== undefined && (cria.weightDate === null || cria.weightDate === cria.birth);
    return aoNascer ? erroDePesoAoNascer(peso) : erroDePeso(peso);
  }
  return '';
};

const listas = () => ({
  crias: ler<readonly CriaRecord[]>(CHAVES.crias, criaRecords),
  pesagens: ler<readonly WeighingRecord[]>(CHAVES.pesagens, weighingRecords),
  vacas: ler<readonly LeiteRecord[]>(CHAVES.leite, leiteRecords),
  saude: ler<readonly SaudeRecord[]>(CHAVES.saude, saudeRecords),
  vendas: ler<readonly VendaItem[]>(CHAVES.vendas, vendasIniciais),
  custos: ler<readonly CustoItem[]>(CHAVES.custos, custosIniciais),
  animais: ler<readonly AnimalCadastrado[]>(CHAVES.animais, []),
  lotes: ler<readonly Lote[]>(CHAVES.lotes, lotesIniciais),
  agendados: ler<readonly string[]>(CHAVES.abatesAgendados, []),
  agendamentos: ler<readonly { readonly tag: string }[]>(CHAVES.agendamentos, []),
});

type Listas = ReturnType<typeof listas>;

const gravarListas = (novas: Listas): boolean => gravarJuntos([
  [CHAVES.crias, novas.crias], [CHAVES.pesagens, novas.pesagens], [CHAVES.leite, novas.vacas], [CHAVES.saude, novas.saude],
  [CHAVES.vendas, novas.vendas], [CHAVES.custos, novas.custos], [CHAVES.animais, novas.animais], [CHAVES.lotes, novas.lotes],
  [CHAVES.abatesAgendados, novas.agendados], [CHAVES.agendamentos, novas.agendamentos],
]);

const trocarBrinco = (atual: Listas, de: string, para: string): Listas => {
  const chave = normalizarBrinco(de);
  const troca = (tag: string): string => normalizarBrinco(tag) === chave ? para : tag;
  const trocaTodos = (tags: readonly string[]): readonly string[] => [...new Map(tags.map(troca).map((tag) => [normalizarBrinco(tag), tag])).values()];
  return {
    crias: atual.crias.map((item) => ({ ...item, calfTag: troca(item.calfTag), motherTag: troca(item.motherTag) })),
    pesagens: atual.pesagens.map((item) => normalizarBrinco(item.tag) === chave ? { ...item, tag: para, tagLabel: `Brinco ${para}` } : item),
    vacas: atual.vacas.map((item) => ({ ...item, tag: troca(item.tag) })),
    saude: atual.saude.map((item) => ({ ...item, tag: troca(item.tag) })),
    vendas: atual.vendas.map((item) => {
      if (!item.animais) return { ...item, animal: troca(item.animal) };
      const animais = item.animais.map(troca);
      return { ...item, animais, animal: item.animal.startsWith('Lote: ') ? `Lote: ${animais.join(', ')}` : item.animal };
    }),
    custos: atual.custos.map((item) => item.animal ? { ...item, animal: troca(item.animal) } : item),
    animais: atual.animais.map((item) => ({ ...item, brinco: troca(item.brinco) })),
    lotes: atual.lotes.map((item) => ({ ...item, animais: trocaTodos(item.animais) })),
    agendados: trocaTodos(atual.agendados),
    agendamentos: atual.agendamentos.map((item) => ({ ...item, tag: troca(item.tag) })),
  };
};

const corrigirCria = (item: CriaRecord, ficha: FichaAnimal): CriaRecord => {
  const nascimento = ficha.nascimento || item.birth;
  const peso = numeroBr(ficha.peso ?? '');
  const aoNascer = item.weightDate === null || item.weightDate === item.birth;
  const mudouData = (data: string | null): string | null => data === item.birth ? nascimento : data;
  return {
    ...item,
    motherTag: normalizarBrinco(ficha.mae ?? item.motherTag) ? comBrinco(ficha.mae ?? item.motherTag) : '',
    motherBreed: ficha.raca.trim() || 'Raça não informada',
    sex: ficha.sexo ?? item.sex,
    birth: nascimento,
    weight: peso,
    weightDate: peso === null ? null : mudouData(item.weightDate) ?? hojeIso(),
    baseDate: mudouData(item.baseDate),
    ...(aoNascer ? { birthWeight: peso } : {}),
    destination: ficha.local?.trim() || item.destination,
    note: ficha.nota?.trim() || undefined,
  };
};

/** A idade digitada vira um nascimento aproximado. Sem mudar a idade, fica o que já estava. */
const nascimentoDoCadastro = (ficha: FichaAnimal, atual?: AnimalCadastrado): Pick<AnimalCadastrado, 'nascimento' | 'nascimentoAprox'> => {
  const antes = idadeDe(atual?.nascimento);
  const anos = ficha.idadeAnos?.trim() ?? '';
  const meses = ficha.idadeMeses?.trim() ?? '';
  const igual = (Number(anos || 0) * 12 + Number(meses || 0)) === (Number(antes.idadeAnos || 0) * 12 + Number(antes.idadeMeses || 0))
    && Boolean(anos || meses) === Boolean(atual?.nascimento);
  if (atual && igual) return { ...(atual.nascimento ? { nascimento: atual.nascimento } : {}), ...(atual.nascimentoAprox ? { nascimentoAprox: true } : {}) };
  if (!anos && !meses) return {};
  return { nascimento: somarMeses(hojeIso(), -((inteiro(anos) ?? 0) * 12 + (inteiro(meses) ?? 0))), nascimentoAprox: true };
};

const paraCadastro = (ficha: FichaAnimal, atual?: AnimalCadastrado): AnimalCadastrado => {
  const peso = numeroBr(ficha.peso ?? '');
  return {
    id: atual?.id ?? `animal-${Date.now()}`,
    ...(atual?.exemplo ? { exemplo: true } : {}),
    brinco: comBrinco(ficha.brinco),
    tipo: ficha.tipo ?? 'outro',
    raca: ficha.raca.trim(),
    ...nascimentoDoCadastro(ficha, atual),
    peso,
    ...(peso === null ? {} : { pesoData: peso === atual?.peso ? atual.pesoData ?? hojeIso() : hojeIso() }),
    local: ficha.local?.trim() ?? '',
    nota: ficha.nota?.trim() ?? '',
  };
};

export const salvarFicha = (original: FichaAnimal, nova: FichaAnimal): boolean => {
  const atual = listas();
  if (!original.brinco) return gravarListas({ ...atual, animais: [paraCadastro(nova), ...atual.animais] });
  const brinco = comBrinco(nova.brinco);
  const ficha = { ...nova, brinco };
  const base = brinco === original.brinco ? atual : trocarBrinco(atual, original.brinco, brinco);
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === normalizarBrinco(brinco);
  const raca = ficha.raca.trim();
  const mae = original.origem === 'matriz' ? brinco : ficha.mae ?? '';
  return gravarListas({
    ...base,
    crias: base.crias.map((item) => {
      if (original.origem === 'cria' && mesmo(item.calfTag)) return corrigirCria(item, ficha);
      return mae && raca && normalizarBrinco(item.motherTag) === normalizarBrinco(mae) ? { ...item, motherBreed: raca } : item;
    }),
    vacas: original.origem === 'vaca'
      ? base.vacas.map((item) => mesmo(item.tag) ? { ...item, breed: raca || item.breed, pasture: ficha.local?.trim() || item.pasture, note: ficha.nota?.trim() ?? '' } : item)
      : base.vacas,
    animais: original.origem === 'cadastro' ? base.animais.map((item) => mesmo(item.brinco) ? paraCadastro(ficha, item) : item) : base.animais,
    pesagens: original.origem === 'engorda' && raca ? base.pesagens.map((item) => mesmo(item.tag) ? { ...item, breed: raca } : item) : base.pesagens,
    saude: original.origem !== 'cria' && raca ? base.saude.map((item) => mesmo(item.tag) ? { ...item, breed: raca } : item) : base.saude,
  });
};

/** Motivo para não apagar; vazio quando pode. */
/** O que some ao apagar o animal, em palavras simples, para a pessoa confirmar sabendo. */
export const oQueSomeAoApagar = (dados: DadosFazenda, brinco: string): string => {
  const mesmo = (tag: string): boolean => normalizarBrinco(tag) === normalizarBrinco(brinco);
  const telas = [
    dados.saidas.has(normalizarBrinco(brinco)) ? 'ficha do animal' : 'Rebanho',
    dados.crias.some((item) => mesmo(item.calfTag)) ? 'Cria' : '',
    dados.todasVacas.some((item) => mesmo(item.tag)) ? 'Leite' : '',
    dados.todasPesagens.some((item) => mesmo(item.tag)) ? 'Engorda (com as pesagens)' : '',
  ].filter(Boolean);
  const saude = dados.saude.filter((item) => mesmo(item.tag)).length;
  const lotes = dados.lotes.filter((item) => item.animais.some(mesmo)).length;
  const filhos = dados.crias.filter((item) => mesmo(item.motherTag)).length;
  const vendas = dados.vendas.filter((item) => (item.animais ?? [item.animal]).some(mesmo)).length;
  const custos = dados.custos.filter((item) => mesmo(item.animal ?? '')).length;
  return [
    `Some de: ${telas.join(', ')}.`,
    saude ? `Saúde: ${plural(saude, 'registro apagado', 'registros apagados')} (atendimento, vacina ou baixa).` : '',
    lotes ? `Sai de ${plural(lotes, 'lote', 'lotes')}.` : '',
    filhos ? `${plural(filhos, 'cria fica', 'crias ficam')} com a mãe "não informada". As crias não são apagadas.` : '',
    vendas ? 'A venda continua em Dinheiro, porque o dinheiro entrou.' : '',
    custos ? 'Os custos dele continuam em Dinheiro, porque o gasto aconteceu.' : '',
  ].filter(Boolean).join('\n');
};

/** Tira o animal de todas as listas, até a baixa. Custos e vendas ficam, porque o dinheiro foi gasto ou recebido. As crias dele ficam sem mãe. */
export const apagarAnimal = (brinco: string): boolean => {
  const atual = listas();
  const outro = (tag: string): boolean => normalizarBrinco(tag) !== normalizarBrinco(brinco);
  return gravarListas({
    ...atual,
    crias: atual.crias.filter((item) => outro(item.calfTag)).map((item) => outro(item.motherTag) ? item : { ...item, motherTag: '' }),
    pesagens: atual.pesagens.filter((item) => outro(item.tag)),
    vacas: atual.vacas.filter((item) => outro(item.tag)),
    saude: atual.saude.filter((item) => outro(item.tag)),
    animais: atual.animais.filter((item) => outro(item.brinco)),
    lotes: atual.lotes.map((item) => ({ ...item, animais: item.animais.filter(outro) })),
    agendados: atual.agendados.filter(outro),
    agendamentos: atual.agendamentos.filter((item) => outro(item.tag)),
  });
};
