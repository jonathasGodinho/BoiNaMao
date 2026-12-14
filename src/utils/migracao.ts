import { CUSTO_GERAL, lotesIniciais, type AnimalCadastrado } from '../data/animais';
import { criaRecords, leiteRecords, ordenhasDiarias, saudeProtocols, saudeRecords, weighingRecords } from '../data/exemplos';
import { custosIniciais, vendasIniciais, type VendaItem } from '../data/financeiro';
import type { CriaRecord, FechamentoSimulacao, LeiteRecord, SaudeProtocol, SaudeRecord, SituacaoVaca, WeighingRecord } from '../data/mockData';
import { CHAVES, gravar, gravarJuntos, ler } from './armazenamento';
import { diasAtras, ehIso } from './datas';
import { hojeIso, numeroBr } from './numeros';
import { dataAtual, normalizarBrinco } from './pesagem';

// Converte, uma vez só, o que foi gravado pela versão em que cada tela tinha a sua própria lista.
// As listas antigas de cria e desmama não são apagadas, e o estado anterior fica guardado em COPIA.

const VERSAO = 'boinamao-versao-dados';
const COPIA = 'boinamao-copia-versao-1';
const ANTIGAS = {
  cria: 'boinamao-cria-registros',
  desmama: 'boinamao-desmama-registros',
  fechamento: 'boinamao-fechamento-lote',
} as const;

interface Antigo {
  readonly id: string;
  readonly filters?: readonly string[];
}

interface CriaAntiga extends Antigo {
  readonly motherTag: string;
  readonly motherBreed: string;
  readonly calfTag: string;
  readonly sex: 'M' | 'F';
  readonly birth: string;
  readonly birthNote: string;
  readonly weight: string;
  readonly weightNote: string;
  readonly destination: string;
  readonly statusNote?: string;
  readonly protocol?: readonly boolean[];
}

interface DesmamaAntiga extends Antigo {
  readonly tag: string;
  readonly motherTag: string;
  readonly breed: string;
  readonly sex: 'M' | 'F';
  readonly birth: string;
  readonly weight: string;
  readonly weightDate?: string;
  readonly baseWeight?: string;
  readonly baseDate?: string;
  readonly destination: string;
}

type VacaAntiga = Omit<LeiteRecord, 'situacao'> & Antigo & { readonly situacao?: SituacaoVaca; readonly days?: string };

/** Os registros lançados pela fazenda levam a hora no código ("novo-1733...", "v-1733..."); os exemplos, não. */
const daFazenda = (item: { readonly id: string }): boolean => /-\d{10,}$/.test(item.id);

// Nascimento com brinco e vaca cadastrada usavam o próprio brinco como código: ali só é exemplo o que está nestas listas.
const CRIAS_DE_EXEMPLO: ReadonlySet<string> = new Set(['4092', '3840', '3812', '2904', '4105', '3790']);
const VACAS_DE_EXEMPLO: ReadonlySet<string> = new Set(['0871', '1104', '1209', '0988', '1355', '1410', '1502', '0834']);
const criaDaFazenda = (item: CriaAntiga): boolean => !CRIAS_DE_EXEMPLO.has(item.id) || item.motherBreed === 'Rebanho geral';
const vacaDaFazenda = (item: VacaAntiga): boolean => !VACAS_DE_EXEMPLO.has(item.id) || item.checks !== undefined;

/** O brinco podia se repetir; o código não pode, nem entre dois aparelhos da mesma fazenda. */
const codigoNovo = (inicio: string): string => `${inicio}-${Math.random().toString(36).slice(2, 8)}-${Date.now()}`;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "21/Ago/2025", "12/05/2026" ou AAAA-MM-DD. */
const lerData = (texto: string | undefined): string | null => {
  if (ehIso(texto)) return texto;
  const partes = (texto ?? '').match(/(\d{1,2})\/([A-Za-z]{3}|\d{1,2})\/(\d{4})/);
  if (!partes) return null;
  const mes = /^\d+$/.test(partes[2]) ? Number(partes[2]) : MESES.indexOf(partes[2].toLowerCase()) + 1;
  return mes >= 1 && mes <= 12 ? `${partes[3]}-${String(mes).padStart(2, '0')}-${partes[1].padStart(2, '0')}` : null;
};

const converterCria = (item: CriaAntiga): CriaRecord => {
  const birth = lerData(item.birth) ?? hojeIso();
  const peso = numeroBr(item.weight);
  const pesadaEm = item.weightNote.startsWith('Pesado em') ? lerData(item.weightNote) : null;
  // O site antigo trocava o peso do nascimento pelo novo, sem anotar o dia.
  const repesada = item.weightNote === 'Pesagem registrada agora';
  return {
    id: daFazenda(item) ? item.id : codigoNovo('novo'),
    ...(criaDaFazenda(item) ? {} : { exemplo: true }),
    motherTag: item.motherTag,
    motherBreed: item.motherBreed,
    calfTag: item.calfTag,
    sex: item.sex,
    birth,
    ...(criaDaFazenda(item) ? { birthType: item.birthNote } : {}),
    birthWeight: pesadaEm || repesada ? null : peso,
    weight: peso,
    weightDate: repesada ? null : pesadaEm ?? birth,
    baseWeight: null,
    baseDate: null,
    destination: item.destination,
    ...(item.statusNote ? { note: item.statusNote } : {}),
    ...(item.protocol ? { protocol: item.protocol } : {}),
    ...(item.filters?.includes('desmamado') ? { weanedAt: pesadaEm ?? birth } : {}),
  };
};

const converterDesmama = (item: DesmamaAntiga): CriaRecord => ({
  id: `desmama-${item.id}`,
  exemplo: true,
  motherTag: item.motherTag,
  motherBreed: item.breed,
  calfTag: item.tag,
  sex: item.sex,
  birth: lerData(item.birth) ?? hojeIso(),
  birthWeight: null,
  weight: numeroBr(item.weight),
  weightDate: item.weightDate ?? null,
  baseWeight: numeroBr(item.baseWeight),
  baseDate: item.baseDate ?? null,
  destination: item.destination,
});

/** Troca os exemplos antigos pelos novos, sem repetir brinco de animal da fazenda. */
const comExemplosNovos = <T extends { readonly id: string }>(
  mantidos: readonly T[], tinhaExemplos: boolean, novos: readonly T[], brinco: (item: T) => string,
): readonly T[] => {
  if (!tinhaExemplos) return mantidos;
  const usados = new Set(mantidos.map((item) => normalizarBrinco(brinco(item))));
  return [...mantidos, ...novos.filter((item) => !usados.has(normalizarBrinco(brinco(item))))];
};

const migrarCrias = (): readonly CriaRecord[] => {
  const antigas = ler<readonly CriaAntiga[] | null>(ANTIGAS.cria, null);
  const alertas = ler<readonly DesmamaAntiga[] | null>(ANTIGAS.desmama, null) ?? [];
  const alterada = (item: CriaAntiga): boolean => criaDaFazenda(item) || item.weightNote.startsWith('Pesado em');
  const mantidas = (antigas ?? []).filter(alterada).map(converterCria);
  const brincos = new Set(mantidas.map((item) => normalizarBrinco(item.calfTag)));
  const pesadasNaDesmama = alertas
    .filter((item) => item.weightDate && !brincos.has(normalizarBrinco(item.tag)))
    .map(converterDesmama);
  const tinhaExemplos = antigas === null || antigas.some((item) => !criaDaFazenda(item)) || alertas.length > 0;
  return comExemplosNovos([...mantidas, ...pesadasNaDesmama], tinhaExemplos, criaRecords, (item) => item.calfTag);
};

/** Baixas lançadas na tela de Cria passam para a lista única, na Saúde. */
const baixasDaCria = (saude: readonly SaudeRecord[]): readonly SaudeRecord[] => {
  const registradas = new Set(saude.filter((item) => item.filters.includes('baixas')).map((item) => normalizarBrinco(item.tag)));
  return (ler<readonly CriaAntiga[] | null>(ANTIGAS.cria, null) ?? [])
    .filter((item) => criaDaFazenda(item) && item.filters?.some((filtro) => filtro === 'baixa' || filtro === 'baixas') && !registradas.has(normalizarBrinco(item.calfTag)))
    .map((item) => ({
      id: daFazenda(item) ? item.id.replace('novo-', 'baixa-') : codigoNovo('baixa'),
      tag: item.calfTag,
      category: 'Cria',
      breed: item.motherBreed,
      event: 'Baixa / óbito',
      eventDate: lerData(item.birth) ?? hojeIso(),
      diagnosis: 'Causa não informada',
      cause: 'Causa não informada',
      location: item.destination,
      vet: 'Não informado',
      status: 'Baixa confirmada',
      statusTone: 'error',
      severity: 'critical',
      note: item.statusNote ?? '',
      filters: ['todos', 'baixas'],
    }));
};

const migrarSaude = (): readonly SaudeRecord[] => {
  const antigas = ler<readonly SaudeRecord[] | null>(CHAVES.saude, null);
  const mantidas = (antigas ?? [])
    .filter((item) => daFazenda(item) || item.note.startsWith('Atendimento registrado'))
    .map((item) => ({ ...item, ...(daFazenda(item) ? {} : { exemplo: true }), eventDate: lerData(item.eventDate) ?? hojeIso() }));
  const tinhaExemplos = antigas === null || antigas.some((item) => !daFazenda(item));
  return comExemplosNovos([...baixasDaCria(mantidas), ...mantidas], tinhaExemplos, saudeRecords, (item) => item.tag);
};

/** Estes brincos de exemplo da Engorda eram também de bezerros na Cria. */
const BRINCOS_TROCADOS: Readonly<Record<string, string>> = { '#4092': '#5101', '#3840': '#5102', '#2904': '#5103' };

const migrarPesagens = (): readonly WeighingRecord[] => {
  const antigas = ler<readonly WeighingRecord[] | null>(CHAVES.pesagens, null);
  const mantidas = (antigas ?? [])
    .filter((item) => daFazenda(item) || item.currentDate)
    .map((item): WeighingRecord => {
      // Pesagens antigas sem data tiveram o ganho dividido por 28 dias fixos: sem a data, não há como calcular.
      const medida = dataAtual(item) ? item : { ...item, dailyGain: '—' };
      if (daFazenda(item)) return medida;
      const tag = BRINCOS_TROCADOS[item.tag] ?? item.tag;
      return { ...medida, exemplo: true, tag, tagLabel: `Brinco ${tag}` };
    });
  return comExemplosNovos(mantidas, antigas === null || antigas.some((item) => !daFazenda(item)), weighingRecords, (item) => item.tag);
};

const migrarVacas = (): readonly LeiteRecord[] => {
  const antigas = ler<readonly VacaAntiga[] | null>(CHAVES.leite, null);
  const mantidas = (antigas ?? [])
    .filter((item) => vacaDaFazenda(item) || item.note.startsWith('Controle leiteiro') || /^\d{2}\/\d{2}\/\d{4}$/.test(item.lastTest ?? ''))
    .map((item): LeiteRecord => {
      const situacao: SituacaoVaca = item.situacao ?? (item.filters?.includes('lactacao') ? 'lactacao' : item.filters?.includes('parto') ? 'parto' : 'secas');
      return {
        id: daFazenda(item) ? item.id : codigoNovo('vaca'),
        ...(vacaDaFazenda(item) ? {} : { exemplo: true }),
        situacao,
        ...(situacao === 'lactacao' ? { lactacaoDesde: item.lactacaoDesde ?? diasAtras(numeroBr(item.days) ?? 0) } : {}),
        tag: item.tag,
        breed: item.breed,
        pasture: item.pasture,
        currentMilk: item.currentMilk,
        average305: item.average305,
        composition: item.composition,
        ccs: item.ccs,
        lastTest: item.lastTest,
        note: item.note,
        ...(item.checks ? { checks: item.checks } : {}),
      };
    });
  return comExemplosNovos(mantidas, antigas === null || antigas.some((item) => !vacaDaFazenda(item)), leiteRecords, (item) => item.tag);
};

const LITROS_ANTIGOS: readonly number[] = [
  2480, 2510, 2475, 2495, 2520, 2505, 2488, 2460, 2490, 2515, 2530, 2500, 2470, 2485, 2525,
  2498, 2465, 2508, 2518, 2478, 2492, 2522, 2502, 2472, 2482, 2512, 2495, 2468, 2500, 2528,
];

const migrarOrdenhas = () => {
  const antigas = ler<typeof ordenhasDiarias | null>(CHAVES.ordenhas, null);
  if (!antigas) return ordenhasDiarias;
  const exemplo = (item: (typeof ordenhasDiarias)[number]): boolean => {
    const posicao = Math.round((Date.parse(item.date) - Date.parse('2026-04-20')) / 86400000);
    return LITROS_ANTIGOS[posicao] === item.liters && item.notes === 'Ordenha registrada no curral leiteiro';
  };
  const mantidas = antigas.filter((item) => !exemplo(item));
  const datas = new Set(mantidas.map((item) => item.date));
  return [...mantidas, ...(mantidas.length < antigas.length ? ordenhasDiarias.filter((item) => !datas.has(item.date)) : [])]
    .sort((a, b) => a.date.localeCompare(b.date));
};

const LOTE_ANTIGO = 'v-lote-antigo';

const migrarVendas = (): readonly VendaItem[] => {
  const antigas = ler<readonly VendaItem[] | null>(CHAVES.vendas, null);
  const fechamento = ler<FechamentoSimulacao | null>(ANTIGAS.fechamento, null);
  const mantidas = (antigas ?? []).filter((item) => daFazenda(item) && !item.id.startsWith(LOTE_ANTIGO));
  const lote: readonly VendaItem[] = fechamento && typeof fechamento.totalArrobas === 'number' ? [{
    id: codigoNovo(LOTE_ANTIGO),
    date: fechamento.closedAt ?? hojeIso(),
    animal: `Lote fechado (${fechamento.animals} cab.)`,
    buyer: fechamento.frigorifico,
    arrobas: fechamento.totalArrobas,
    price: fechamento.price,
    total: fechamento.revenue,
  }] : [];
  return [...lote, ...mantidas, ...(antigas === null || antigas.length > mantidas.length ? vendasIniciais : [])];
};

const PROTOCOLOS_ANTIGOS: readonly string[] = ['Febre Aftosa — Reforço', 'Vermifugação da Cria', 'Controle de Carrapatos', 'Protocolo Neonatal'];

const converterVersao1 = (): void => {
  if (ler<number>(VERSAO, 1) >= 2) return;
  const chaves = [...new Set([...Object.values(CHAVES), ...Object.values(ANTIGAS)])];
  const anterior = Object.fromEntries(chaves.flatMap((chave) => {
    const valor = ler<unknown>(chave, null);
    return valor === null ? [] : [[chave, valor]];
  }));
  if (Object.keys(anterior).length === 0) {
    gravar(VERSAO, 2);
    return;
  }
  const protocolos = ler<typeof saudeProtocols | null>(CHAVES.protocolos, null);
  const protocolosMantidos = (protocolos ?? []).filter((item) => !PROTOCOLOS_ANTIGOS.includes(item.title));
  const custos = ler<typeof custosIniciais | null>(CHAVES.custos, null);
  const custosMantidos = (custos ?? []).filter(daFazenda);

  const gravou = [
    gravar(CHAVES.crias, migrarCrias()),
    gravar(CHAVES.saude, migrarSaude()),
    gravar(CHAVES.pesagens, migrarPesagens()),
    gravar(CHAVES.leite, migrarVacas()),
    gravar(CHAVES.ordenhas, migrarOrdenhas()),
    gravar(CHAVES.vendas, migrarVendas()),
    gravar(CHAVES.custos, [...custosMantidos, ...(custos === null || custos.length > custosMantidos.length ? custosIniciais : [])]),
    gravar(CHAVES.protocolos, [...protocolosMantidos, ...(protocolos === null || protocolos.length > protocolosMantidos.length ? saudeProtocols : [])]),
    gravar(CHAVES.abatesAgendados, ler<readonly string[]>(CHAVES.abatesAgendados, []).map((tag) => BRINCOS_TROCADOS[tag] ?? tag)),
    gravar(COPIA, anterior),
  ];
  // A cópia é a última: se faltar espaço só para ela, os dados já convertidos valem do mesmo jeito.
  if (gravou.slice(0, -1).every(Boolean)) gravar(VERSAO, 2);
};

/** Quem já usava os exemplos só tinha 30 dias de ordenha: completa os meses anteriores, para o fechamento por mês. */
const completarOrdenhas = (): void => {
  if (ler<number>(VERSAO, 1) !== 2) return;
  const atuais = ler<typeof ordenhasDiarias>(CHAVES.ordenhas, []);
  const primeiro = atuais.filter((item) => item.exemplo).map((item) => item.date).sort()[0];
  const datas = new Set(atuais.map((item) => item.date));
  const novas = primeiro ? ordenhasDiarias.filter((item) => item.date < primeiro && !datas.has(item.date)) : [];
  if (novas.length === 0 || gravar(CHAVES.ordenhas, [...novas, ...atuais].sort((a, b) => a.date.localeCompare(b.date)))) gravar(VERSAO, 3);
};

/** Lotes: quem já apagou os exemplos começa sem nenhum. */
const prepararLotes = (): void => {
  if (ler<number>(VERSAO, 1) !== 4) return;
  const custos = ler<typeof custosIniciais>(CHAVES.custos, custosIniciais);
  const gravou = [
    gravar(CHAVES.lotes, ler(CHAVES.lotes, custos.some((item) => item.exemplo) ? lotesIniciais : [])),
    gravar(CHAVES.custos, custos.map((item) => item.exemplo && item.lot === 'Fazenda Sede' ? { ...item, lot: CUSTO_GERAL } : item)),
  ];
  if (gravou.every(Boolean)) gravar(VERSAO, 5);
};

const limparNotaDeGordura = (): void => {
  if (ler<number>(VERSAO, 1) !== 3) return;
  const vacas = ler<readonly LeiteRecord[] | null>(CHAVES.leite, null);
  if (!vacas || gravar(CHAVES.leite, vacas.map((item) => item.exemplo && item.note === 'Melhor teor de gordura do rebanho' ? { ...item, note: '' } : item))) gravar(VERSAO, 4);
};

const TRACO = / — /g;
const comHifen = (texto: string | undefined): string => (texto ?? '').replace(TRACO, ' - ');

/** Protocolo antigo tinha a data dentro do texto e a situação escolhida à mão: agora a situação sai da data. */
const converterProtocolos = (saude: readonly SaudeRecord[]): readonly SaudeProtocol[] | null => {
  type Antigo = Omit<SaudeProtocol, 'id'> & { readonly id?: string; readonly tone?: string };
  const antigos = ler<readonly Antigo[] | null>(CHAVES.protocolos, null);
  if (!antigos) return null;
  const vacina = saude.find((item) => item.exemplo && item.tag === '#1209' && item.event === 'Vacina');
  return antigos.map(({ tone: _situacaoAntiga, ...item }): SaudeProtocol => {
    if (item.id) return { ...item, id: item.id };
    const novo = item.exemplo ? saudeProtocols.find((outro) => outro.title === item.title) : undefined;
    if (novo?.icon === 'vaccines' && vacina) {
      return vacina.status === 'Vacina pendente' ? { ...novo, date: vacina.eventDate } : { ...novo, date: undefined, doneAt: vacina.eventDate };
    }
    if (novo) return novo;
    const data = item.next?.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    return { ...item, id: codigoNovo('protocolo'), ...(data ? { date: `${data[3]}-${data[2]}-${data[1]}`, next: undefined } : {}) };
  });
};

/** Versão 6: um nome só para cada pasto, o parto de exemplo impossível e os protocolos com data. */
const acertarIncoerencias = (): void => {
  if (ler<number>(VERSAO, 1) !== 5) return;
  const crias = ler<readonly CriaRecord[] | null>(CHAVES.crias, null);
  const vacas = ler<readonly LeiteRecord[] | null>(CHAVES.leite, null);
  const saude = ler<readonly SaudeRecord[] | null>(CHAVES.saude, null);
  const animais = ler<readonly AnimalCadastrado[] | null>(CHAVES.animais, null);
  const agendamentos = ler<readonly { readonly curral?: string; readonly destination?: string }[] | null>(CHAVES.agendamentos, null);
  const protocolos = converterProtocolos(saude ?? []);
  const dois = crias?.some((item) => item.exemplo && item.calfTag === '#3902' && item.motherTag === '#0210');
  gravarJuntos([
    ...(crias ? [[CHAVES.crias, crias.map((item) => ({
      ...item,
      destination: comHifen(item.destination),
      ...(dois && item.exemplo && item.calfTag === '#4092' && item.motherTag === '#0210' ? { motherTag: '#0519', motherBreed: 'Angus x Nelore' } : {}),
    }))] as const] : []),
    ...(vacas ? [[CHAVES.leite, vacas.map((item) => ({ ...item, pasture: comHifen(item.pasture) }))] as const] : []),
    ...(saude ? [[CHAVES.saude, saude.map((item) => ({
      ...item, location: item.exemplo && item.location === 'Piquete 07 — Recria' ? 'Piquete 07 - Recria Machos' : item.location.length > 1 ? comHifen(item.location) : item.location,
    }))] as const] : []),
    ...(animais ? [[CHAVES.animais, animais.map((item) => ({ ...item, local: comHifen(item.local) }))] as const] : []),
    ...(agendamentos ? [[CHAVES.agendamentos, agendamentos.map((item) => ({ ...item, curral: comHifen(item.curral), destination: comHifen(item.destination) }))] as const] : []),
    ...(protocolos ? [[CHAVES.protocolos, protocolos] as const] : []),
    [VERSAO, 6],
  ]);
};

export const prepararDados = (): void => {
  converterVersao1();
  completarOrdenhas();
  limparNotaDeGordura();
  prepararLotes();
  acertarIncoerencias();
};
