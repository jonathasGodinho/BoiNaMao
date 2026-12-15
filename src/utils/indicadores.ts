import type { Kpi } from '../components/ui/KpiCards';
import type { OrdenhaDiaria, SaudeRecord, WeighingRecord } from '../data/mockData';
import type { DadosFazenda } from './dadosFazenda';
import { contarRebanho } from './gado';
import { dataBr, formatar, hojeIso, litros, media, moeda, numeroBr, plural } from './numeros';
import { mesDe, ordenhasPorMes } from './ordenhaMensal';
import { ARROBA_ABATE, KG_POR_ARROBA, dataAtual, ganhoDiario, normalizarBrinco } from './pesagem';
import { resultadoPorMes } from './resultados';
import { brincoDaMae, ehBaixa, textoPesoCria, type CriaVista, type EtapaDesmama, type Tom } from './rebanho';

// Toda conta que aparece em mais de uma tela sai daqui, para o número ser sempre o mesmo.

const percentual = (parte: number, total: number): number | null => total > 0 ? (parte / total) * 100 : null;
const comSufixo = (texto: string, sufixo: string): string => texto === '—' ? texto : `${texto}${sufixo}`;
const sexos = (itens: readonly { readonly sex: 'M' | 'F' }[]): string =>
  `${itens.filter((item) => item.sex === 'M').length} / ${itens.filter((item) => item.sex === 'F').length}`;

const META_MORTALIDADE_CRIA = 3.5;

export const resumoCrias = (crias: readonly CriaVista[]) => {
  const em = (situacao: CriaVista['situacao']): readonly CriaVista[] => crias.filter((item) => item.situacao === situacao);
  const fila = em('fila');
  // Morte depois da desmama não entra na mortalidade das crias.
  const baixas = em('baixa').filter((item) => !item.weanedAt);
  const mortalidade = percentual(baixas.length, crias.length);
  return {
    comMae: [...em('mamando'), ...fila],
    fila,
    etapa: (etapa: EtapaDesmama): number => fila.filter((item) => item.etapa === etapa).length,
    desmamadas: crias.filter((item) => item.weanedAt),
    baixas,
    mortalidade,
    dentroDaMeta: mortalidade !== null && mortalidade <= META_MORTALIDADE_CRIA,
  };
};

export const indicadoresCria = (crias: readonly CriaVista[]): readonly Kpi[] => {
  const { comMae, fila, baixas, mortalidade, dentroDaMeta } = resumoCrias(crias);
  return [
    { id: 'matrizes', label: 'Mães com cria ao pé', value: String(new Set(comMae.map((item) => normalizarBrinco(item.motherTag)).filter(Boolean)).size), unit: 'matrizes', icon: 'female', details: [] },
    { id: 'crias', label: 'Crias com a mãe', value: String(comMae.length), unit: 'cab.', icon: 'pets', details: [{ label: 'Machos / fêmeas', value: sexos(comMae) }] },
    { id: 'desmama', label: 'Na fila da desmama', value: String(fila.length), unit: 'cab.', icon: 'alarm', details: [{ label: 'Machos / fêmeas', value: sexos(fila) }] },
    {
      id: 'mortalidade', label: 'Mortalidade das crias', value: comSufixo(formatar(mortalidade, 1), '%'), unit: 'meta até 3,5%', icon: 'health_and_safety',
      details: [{ label: 'Baixas', value: `${baixas.length} de ${crias.length}` }],
      ...(mortalidade === null ? {} : { badge: dentroDaMeta ? 'Dentro da meta' : 'Acima da meta', badgeTone: dentroDaMeta ? 'success' as const : 'warning' as const }),
    },
  ];
};

export const indicadoresDesmama = (crias: readonly CriaVista[]): readonly Kpi[] => {
  const { fila, desmamadas } = resumoCrias(crias);
  const peso = (itens: readonly CriaVista[]): number | null => media(itens.map((item) => item.weight));
  const geral = peso(fila);
  return [
    { id: 'fila', label: 'Crias na fila', value: String(fila.length), unit: 'cab.', icon: 'alarm_on', details: [{ label: 'Machos / fêmeas', value: sexos(fila) }] },
    {
      id: 'peso', label: 'Peso médio da fila', value: formatar(geral), unit: geral === null ? '' : `kg (${formatar(geral / KG_POR_ARROBA, 1)} @)`, icon: 'monitor_weight',
      details: [
        { label: 'Machos', value: comSufixo(formatar(peso(fila.filter((item) => item.sex === 'M'))), ' kg') },
        { label: 'Fêmeas', value: comSufixo(formatar(peso(fila.filter((item) => item.sex === 'F'))), ' kg') },
      ],
    },
    { id: 'desmamadas', label: 'Já desmamadas', value: String(desmamadas.length), unit: 'cab.', icon: 'task_alt', details: [{ label: 'Peso médio', value: comSufixo(formatar(peso(desmamadas)), ' kg') }] },
  ];
};

export const arrobas = (item: WeighingRecord): number => (numeroBr(item.currentWeight) ?? 0) / KG_POR_ARROBA;
export const ehRecria = (item: WeighingRecord): boolean => item.phase.includes('Recria');
export const ehTerminacao = (item: WeighingRecord): boolean => /Terminação|Abate/.test(item.phase);
export const prontoParaAbate = (item: WeighingRecord): boolean => arrobas(item) >= ARROBA_ABATE;

const GANHO_BOM = 1.5;
const GANHO_BAIXO = 1;

export const faixaDeGanho = (item: WeighingRecord): { readonly texto: string; readonly tom: Tom } => {
  const ganho = ganhoDiario(item);
  if (ganho === null) return { texto: 'Falta outra pesagem', tom: 'neutral' };
  if (ganho >= GANHO_BOM) return { texto: 'Ganho bom', tom: 'success' };
  return ganho < GANHO_BAIXO ? { texto: 'Ganho baixo', tom: 'error' } : { texto: 'Ganho normal', tom: 'neutral' };
};
export const ganhoBom = (item: WeighingRecord): boolean => faixaDeGanho(item).tom === 'success';
export const ganhoBaixo = (item: WeighingRecord): boolean => faixaDeGanho(item).tom === 'error';

export const resumoEngorda = (pesagens: readonly WeighingRecord[]) => ({
  ganhoMedio: media(pesagens.map(ganhoDiario)),
  baixos: pesagens.filter(ganhoBaixo).length,
  prontos: pesagens.filter(prontoParaAbate).length,
});

export const indicadoresEngorda = (pesagens: readonly WeighingRecord[]): readonly Kpi[] => {
  const peso = media(pesagens.map((item) => numeroBr(item.currentWeight)));
  const { ganhoMedio } = resumoEngorda(pesagens);
  const ultima = pesagens.map(dataAtual).filter((data): data is string => data !== null).sort().pop();
  return [
    { id: 'animais', label: 'Animais em engorda', value: String(pesagens.length), unit: 'cab.', icon: 'groups', details: [{ label: 'Última pesagem', value: ultima ? dataBr(ultima) : '—' }] },
    { id: 'peso-medio', label: 'Peso médio', value: comSufixo(formatar(peso === null ? null : peso / KG_POR_ARROBA, 1), ' @'), unit: peso === null ? '' : `(${formatar(peso, 1)} kg)`, icon: 'monitor_weight', details: [] },
    { id: 'gmd', label: 'Ganho médio por dia', value: formatar(ganhoMedio, 2), unit: 'kg/dia', icon: 'trending_up', details: [{ label: 'Com duas pesagens', value: String(pesagens.filter((item) => ganhoDiario(item) !== null).length) }] },
  ];
};

export const ordenhasEmOrdem = (ordenhas: readonly OrdenhaDiaria[]): readonly OrdenhaDiaria[] => [...ordenhas].sort((a, b) => a.date.localeCompare(b.date));

export const indicadoresLeite = (ordenhas: readonly OrdenhaDiaria[]): readonly Kpi[] => {
  const ultima = ordenhasEmOrdem(ordenhas).slice(-1)[0];
  const mes = ordenhasPorMes(ordenhas).slice(-1)[0];
  const faltam = mes ? mes.diasDoMes - mes.diasLancados : 0;
  return [
    { id: 'producao', label: 'Última ordenha', value: ultima ? litros(ultima.liters) : '—', unit: 'litros', icon: 'local_drink', details: [{ label: 'Data', value: ultima?.label ?? '—' }] },
    {
      id: 'mes', label: mes ? `Total de ${mes.nome.toLowerCase()}` : 'Total do mês', value: mes ? litros(mes.total) : '—', unit: 'litros', icon: 'calendar_month',
      details: mes ? [{ label: 'Dias lançados', value: `${mes.diasLancados} de ${mes.diasDoMes}` }, { label: 'Para fechar o mês', value: mes.fechado ? 'Fechado' : `faltam ${plural(faltam, 'dia', 'dias')}`.replace('faltam 1 ', 'falta 1 ') }] : [],
    },
  ];
};

export const vacinaPendente = (item: SaudeRecord): boolean => item.status.toLowerCase().includes('pendente');

export const resumoSaude = (dados: Pick<DadosFazenda, 'saude' | 'atendimentos' | 'saidas'>) => {
  const tratamento = [...dados.atendimentos.values()];
  return {
    tratamento,
    criticos: tratamento.filter((item) => item.severity === 'critical').length,
    baixas: dados.saude.filter(ehBaixa),
    vacinas: dados.saude.filter((item) => vacinaPendente(item) && !dados.saidas.has(normalizarBrinco(item.tag))),
  };
};

export const indicadoresSaude = (dados: DadosFazenda): readonly Kpi[] => {
  const { tratamento, criticos, baixas, vacinas } = resumoSaude(dados);
  const crias = new Set(dados.crias.map((item) => normalizarBrinco(item.calfTag)));
  return [
    { id: 'tratamento', label: 'Em tratamento', value: String(tratamento.length), unit: 'cab.', icon: 'medical_services', details: [{ label: 'Casos críticos', value: String(criticos) }] },
    { id: 'vacinas', label: 'Vacinas pendentes', value: String(vacinas.length), unit: 'cab.', icon: 'vaccines', details: [{ label: 'Atrasadas', value: String(vacinas.filter((item) => item.eventDate < hojeIso()).length) }] },
    { id: 'baixas', label: 'Baixas / óbitos', value: String(baixas.length), unit: 'cab.', icon: 'assignment_late', details: [{ label: 'Destas, crias', value: String(baixas.filter((item) => crias.has(normalizarBrinco(item.tag))).length) }] },
  ];
};

export const causasDeBaixa = (saude: readonly SaudeRecord[]) => {
  const baixas = saude.filter(ehBaixa);
  const totais = new Map<string, number>();
  baixas.forEach((item) => totais.set(item.diagnosis, (totais.get(item.diagnosis) ?? 0) + 1));
  return [...totais.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, total]) => ({ label, count: plural(total, 'baixa', 'baixas'), share: (total / baixas.length) * 100 }));
};

export const resumoFinanceiro = (dados: Pick<DadosFazenda, 'custos' | 'vendas'>) => {
  const custos = dados.custos.reduce((soma, item) => soma + item.value, 0);
  const vendas = dados.vendas.reduce((soma, item) => soma + item.total, 0);
  return { custos, vendas, saldo: vendas - custos, margem: vendas > 0 ? ((vendas - custos) / vendas) * 100 : null };
};

/** O mesmo resultado que a tela Lucro mostra para o mês atual. */
const resultadoDoMes = (dados: DadosFazenda) => {
  const mes = resultadoPorMes(dados).find((item) => item.mes === mesDe(hojeIso()));
  const lucro = mes?.lucro ?? 0;
  return { nome: (mes?.nome ?? '').toLowerCase(), titulo: lucro < 0 ? 'Prejuízo' : 'Lucro', lucro, vendas: mes?.totalVendas ?? 0, custos: mes?.totalCustos ?? 0 };
};

export const indicadoresFinanceiros = (dados: DadosFazenda): readonly Kpi[] => {
  const { custos, vendas, saldo, margem } = resumoFinanceiro(dados);
  const mes = resultadoDoMes(dados);
  return [
    { id: 'vendas', label: 'Vendas até hoje', value: moeda(vendas), unit: '', icon: 'payments', details: [{ label: 'Lançamentos', value: String(dados.vendas.length) }, { label: 'Arrobas vendidas', value: `${formatar(dados.vendas.reduce((soma, item) => soma + item.arrobas, 0), 1)} @` }] },
    { id: 'custos', label: 'Custos até hoje', value: moeda(custos), unit: '', icon: 'receipt_long', details: [{ label: 'Lançamentos', value: String(dados.custos.length) }] },
    { id: 'saldo', label: 'Vendas menos custos até hoje', value: moeda(saldo), unit: '', icon: 'trending_up', details: [{ label: `${mes.titulo} só de ${mes.nome}`, value: moeda(Math.abs(mes.lucro)) }, { label: 'Sobre as vendas', value: comSufixo(formatar(margem, 1), '%') }] },
  ];
};

/** A última ordenha com o total do mês embaixo, para caber em um cartão só. */
const leiteDoDia = (dados: DadosFazenda): Kpi => {
  const [dia, mes] = indicadoresLeite(dados.ordenhas);
  return { ...dia, details: [...dia.details, { label: mes.label, value: comSufixo(mes.value, ' L') }] };
};

/** Os números principais de cada tela, com as mesmas contas. */
export const indicadoresInicio = (dados: DadosFazenda): readonly Kpi[] => {
  const { comMae, fila } = resumoCrias(dados.crias);
  const mes = resultadoDoMes(dados);
  return [
    { id: 'rebanho', label: 'Rebanho', value: String(contarRebanho(dados)), unit: 'cab.', icon: 'groups', details: [{ label: 'Em tratamento', value: String(resumoSaude(dados).tratamento.length) }] },
    { id: 'crias', label: 'Crias com a mãe', value: String(comMae.length), unit: 'cab.', icon: 'pets', details: [{ label: 'Na fila da desmama', value: String(fila.length) }] },
    { id: 'animais', label: 'Animais em engorda', value: String(dados.pesagens.length), unit: 'cab.', icon: 'scale', details: [{ label: 'Ganho médio', value: comSufixo(formatar(resumoEngorda(dados.pesagens).ganhoMedio, 2), ' kg/dia') }] },
    { id: 'vacas', label: 'Vacas leiteiras', value: String(dados.vacas.length), unit: 'cab.', icon: 'local_drink', details: [{ label: 'Em lactação', value: String(dados.vacas.filter((item) => item.situacao === 'lactacao').length) }] },
    leiteDoDia(dados),
    { id: 'saldo', label: `${mes.titulo} de ${mes.nome}`, value: moeda(Math.abs(mes.lucro)), unit: '', icon: 'trending_up', details: [{ label: 'Vendas do mês', value: moeda(mes.vendas) }, { label: 'Custos do mês', value: moeda(mes.custos) }] },
  ];
};

export interface Prioridade {
  readonly texto: string;
  readonly total: number;
  readonly tom: Tom;
  readonly para: string;
}

/** Só o que tem pendência; cada item abre a tela já filtrada. */
export const prioridadesDeHoje = (dados: DadosFazenda): readonly Prioridade[] => {
  const { tratamento, criticos, vacinas } = resumoSaude(dados);
  const { etapa } = resumoCrias(dados.crias);
  const { baixos, prontos } = resumoEngorda(dados.pesagens);
  const itens: readonly Prioridade[] = [
    { texto: `Em tratamento${criticos ? ` (${plural(criticos, 'caso crítico', 'casos críticos')})` : ''}`, total: tratamento.length, tom: criticos ? 'error' : 'warning', para: '/mortalidade-saude?aba=tratamento' },
    { texto: 'Vacinas pendentes', total: vacinas.length, tom: 'warning', para: '/mortalidade-saude?aba=vacinas' },
    { texto: 'Crias prontas para apartar', total: etapa('pronta'), tom: 'warning', para: '/alertas-desmama?aba=pronta' },
    { texto: 'Crias que precisam pesar', total: etapa('pesagem'), tom: 'warning', para: '/alertas-desmama?aba=pesagem' },
    { texto: 'Vacas leiteiras que precisam de atenção', total: dados.vacas.filter((item) => item.atencao).length, tom: 'warning', para: '/vaca-leiteira?aba=atencao' },
    { texto: 'Engorda com ganho baixo', total: baixos, tom: 'error', para: '/pesagens-engorda?aba=baixo' },
    { texto: 'Prontos para abate', total: prontos, tom: 'success', para: '/pesagens-engorda?aba=prontos' },
  ];
  return itens.filter((item) => item.total > 0);
};

export interface Atividade {
  readonly id: string;
  readonly tipo: 'parto' | 'pesagem' | 'saude' | 'venda';
  readonly data: string;
  readonly brinco: string;
  readonly titulo: string;
  readonly valor: string;
  readonly detalhe: string;
}

/** O que aconteceu na fazenda, do mais novo para o mais antigo. Vacina pendente ainda não aconteceu. */
export const atividadesRecentes = (dados: DadosFazenda, comDinheiro = true): readonly Atividade[] => [
  ...dados.crias.map((item): Atividade => ({
    id: `parto-${item.id}`, tipo: 'parto', data: item.birth, brinco: item.calfTag, titulo: 'Parto',
    valor: item.birthWeight === null ? '—' : `${formatar(item.birthWeight, 1)} kg`, detalhe: `${item.sex === 'F' ? 'Fêmea' : 'Macho'} • mãe ${brincoDaMae(item)}`,
  })),
  ...dados.crias.flatMap((item): readonly Atividade[] => item.weightDate && item.weightDate !== item.birth
    ? [{ id: `pesagem-${item.id}`, tipo: 'pesagem', data: item.weightDate, brinco: item.calfTag, titulo: 'Pesagem da cria', valor: textoPesoCria(item), detalhe: item.gmd === null ? '' : `Ganho de ${formatar(item.gmd, 2)} kg/dia` }]
    : []),
  ...dados.todasPesagens.flatMap((item): readonly Atividade[] => {
    const data = dataAtual(item);
    return data ? [{ id: `pesagem-${item.id}`, tipo: 'pesagem', data, brinco: item.tag, titulo: 'Pesagem da engorda', valor: item.currentWeight, detalhe: ganhoDiario(item) === null ? item.phase : `Ganho de ${item.dailyGain}` }] : [];
  }),
  ...dados.saude.filter((item) => !vacinaPendente(item)).map((item): Atividade => ({
    id: `saude-${item.id}`, tipo: 'saude', data: item.eventDate, brinco: item.tag, titulo: item.event, valor: item.diagnosis, detalhe: item.status,
  })),
  ...dados.vendas.map((item): Atividade => ({
    id: `venda-${item.id}`, tipo: 'venda', data: item.date, brinco: item.animal, titulo: 'Venda', valor: comDinheiro ? moeda(item.total) : '—', detalhe: comDinheiro ? item.buyer : '',
  })),
].sort((a, b) => b.data.localeCompare(a.data));
