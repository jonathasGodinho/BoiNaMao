import { lotesIniciais, type AnimalCadastrado, type Lote } from '../data/animais';
import {
  criaRecords, leiteRecords, ordenhasDiarias, saudeProtocols, saudeRecords, weighingRecords,
} from '../data/exemplos';
import { custosIniciais, vendasIniciais, type CustoItem, type VendaItem } from '../data/financeiro';
import {
  desmamaChecklist, type CriaRecord, type LeiteRecord, type OrdenhaDiaria, type SaudeProtocol, type SaudeRecord, type WeighingRecord,
} from '../data/mockData';
import { CHAVES, gravar, ler } from './armazenamento';
import { normalizarBrinco } from './pesagem';
import { listarAtendimentos, listarSaidas, verCria, verVaca, type CriaVista, type FontesDoRebanho, type VacaVista } from './rebanho';

export interface DadosFazenda extends FontesDoRebanho {
  readonly crias: readonly CriaVista[];
  /** Só animais que continuam na fazenda. */
  readonly pesagens: readonly WeighingRecord[];
  readonly vacas: readonly VacaVista[];
  readonly atendimentos: ReadonlyMap<string, SaudeRecord>;
  readonly ordenhas: readonly OrdenhaDiaria[];
  readonly protocolos: readonly SaudeProtocol[];
  readonly custos: readonly CustoItem[];
  readonly vendas: readonly VendaItem[];
  readonly lotes: readonly Lote[];
}

export const lerDadosFazenda = (): DadosFazenda => {
  const saude = ler<readonly SaudeRecord[]>(CHAVES.saude, saudeRecords);
  const vendas = ler<readonly VendaItem[]>(CHAVES.vendas, vendasIniciais);
  const todasPesagens = ler<readonly WeighingRecord[]>(CHAVES.pesagens, weighingRecords);
  const todasVacas = ler<readonly LeiteRecord[]>(CHAVES.leite, leiteRecords);
  const saidas = listarSaidas(saude, vendas);
  const atendimentos = listarAtendimentos(saude, saidas);
  const naFazenda = (item: { readonly tag: string }): boolean => !saidas.has(normalizarBrinco(item.tag));
  return {
    crias: ler<readonly CriaRecord[]>(CHAVES.crias, criaRecords).map((item) => verCria(item, saidas, atendimentos)),
    todasPesagens,
    pesagens: todasPesagens.filter(naFazenda),
    todasVacas,
    vacas: todasVacas.filter(naFazenda).map((item) => verVaca(item, atendimentos)),
    saude,
    saidas,
    atendimentos,
    vendas,
    ordenhas: ler(CHAVES.ordenhas, ordenhasDiarias),
    protocolos: ler(CHAVES.protocolos, saudeProtocols),
    custos: ler(CHAVES.custos, custosIniciais),
    animais: ler<readonly AnimalCadastrado[]>(CHAVES.animais, []),
    lotes: ler(CHAVES.lotes, lotesIniciais),
  };
};

const LISTAS = [
  [CHAVES.crias, criaRecords], [CHAVES.pesagens, weighingRecords], [CHAVES.leite, leiteRecords], [CHAVES.ordenhas, ordenhasDiarias],
  [CHAVES.saude, saudeRecords], [CHAVES.protocolos, saudeProtocols], [CHAVES.custos, custosIniciais], [CHAVES.vendas, vendasIniciais], [CHAVES.lotes, lotesIniciais],
] as const;

type ComExemplo = readonly { readonly exemplo?: boolean }[];

export const contarExemplos = (): number => LISTAS
  .reduce((total, [chave, padrao]) => total + ler<ComExemplo>(chave, padrao).filter((item) => item.exemplo).length, 0);

/** Apaga só os exemplos; o que a fazenda lançou continua. */
export const apagarExemplos = (): boolean => [
  ...LISTAS.map(([chave, padrao]) => gravar(chave, ler<ComExemplo>(chave, padrao).filter((item) => !item.exemplo))),
  gravar(CHAVES.checklist, desmamaChecklist.map(() => false)),
].every(Boolean);
