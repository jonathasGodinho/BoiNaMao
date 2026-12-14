import { diasAtras, diasEntre, somarDias, somarMeses } from '../utils/datas';
import { dataBr, hojeIso, formatar } from '../utils/numeros';
import type { CriaRecord, LeiteRecord, OrdenhaDiaria, SaudeProtocol, SaudeRecord, SituacaoVaca, WeighingRecord } from './mockData';

// Registros que vêm com o sistema para mostrar como ele funciona. As datas contam a partir do primeiro uso,
// e cada brinco é o mesmo animal em todas as telas. O campo `exemplo` permite apagar só estes.

interface CriaExemplo {
  readonly tag: string;
  readonly sex: 'M' | 'F';
  readonly mae: readonly [string, string];
  readonly nascidaHa: number;
  readonly pesoNascer: number;
  readonly pesagem?: readonly [peso: number, dias: number];
  readonly destino: string;
  readonly desmamadaHa?: number;
  readonly nota?: string;
}

const cria = ({ tag, sex, mae, nascidaHa, pesoNascer, pesagem, destino, desmamadaHa, nota }: CriaExemplo): CriaRecord => ({
  id: `ex-cria-${tag}`,
  exemplo: true,
  motherTag: mae[0],
  motherBreed: mae[1],
  calfTag: `#${tag}`,
  sex,
  birth: diasAtras(nascidaHa),
  birthType: 'normal',
  birthWeight: pesoNascer,
  weight: pesagem ? pesagem[0] : pesoNascer,
  weightDate: diasAtras(pesagem ? pesagem[1] : nascidaHa),
  baseWeight: pesagem ? pesoNascer : null,
  baseDate: pesagem ? diasAtras(nascidaHa) : null,
  destination: destino,
  ...(nota ? { note: nota } : {}),
  ...(desmamadaHa === undefined ? {} : { weanedAt: diasAtras(desmamadaHa) }),
});

export const criaRecords: readonly CriaRecord[] = [
  cria({ tag: '4092', sex: 'F', mae: ['#0519', 'Angus x Nelore'], nascidaHa: 5, pesoNascer: 34, destino: 'Pasto 04 - Maternidade' }),
  cria({ tag: '4105', sex: 'M', mae: ['#1355', 'Jersey'], nascidaHa: 12, pesoNascer: 31, destino: 'Pasto 04 - Maternidade' }),
  cria({ tag: '3980', sex: 'M', mae: ['#0233', 'Nelore Comercial'], nascidaHa: 96, pesoNascer: 35, pesagem: [112, 10], destino: 'Piquete 02 - Cria e Reposição' }),
  cria({ tag: '3771', sex: 'M', mae: ['#0301', 'Angus x Nelore F1'], nascidaHa: 294, pesoNascer: 37, pesagem: [231, 9], destino: 'Piquete 07 - Recria Machos' }),
  cria({ tag: '3812', sex: 'M', mae: ['#0342', 'Nelore Seleção'], nascidaHa: 285, pesoNascer: 36, pesagem: [220, 9], destino: 'Piquete 07 - Recria Machos', nota: 'Potencial reprodutor' }),
  cria({ tag: '3840', sex: 'F', mae: ['#0288', 'Nelore Comercial'], nascidaHa: 279, pesoNascer: 33, pesagem: [202, 9], destino: 'Reposição de Matrizes' }),
  cria({ tag: '3820', sex: 'F', mae: ['#0312', 'Cruzamento Industrial'], nascidaHa: 282, pesoNascer: 32, pesagem: [164, 9], destino: 'Reposição de Matrizes' }),
  cria({ tag: '3888', sex: 'M', mae: ['#0399', 'Nelore Mocho PO'], nascidaHa: 277, pesoNascer: 35, pesagem: [128, 120], destino: 'Piquete 07 - Recria Machos' }),
  cria({ tag: '3902', sex: 'F', mae: ['#0210', 'Nelore PO'], nascidaHa: 257, pesoNascer: 33, pesagem: [188, 9], destino: 'Reposição de Matrizes' }),
  cria({ tag: '3931', sex: 'M', mae: ['#0250', 'Nelore Comercial'], nascidaHa: 252, pesoNascer: 34, pesagem: [181, 9], destino: 'Piquete 07 - Recria Machos' }),
  cria({ tag: '3790', sex: 'F', mae: ['#0519', 'Angus x Nelore'], nascidaHa: 318, pesoNascer: 32, pesagem: [204, 25], destino: 'Reposição de Matrizes', desmamadaHa: 25 }),
  cria({ tag: '2904', sex: 'M', mae: ['#0742', 'Cruzamento Industrial'], nascidaHa: 148, pesoNascer: 35, pesagem: [118, 40], destino: 'Pasto 04 - Maternidade' }),
];

const pesagem = (
  tag: string, breed: string, phase: string, phaseTone: WeighingRecord['phaseTone'],
  anterior: number, atual: number, dias: number,
): WeighingRecord => {
  const currentDate = diasAtras(8);
  const previousDate = diasAtras(8 + dias);
  return {
    id: `ex-pesagem-${tag}`,
    exemplo: true,
    tag: `#${tag}`,
    tagLabel: `Brinco #${tag}`,
    breed,
    phase,
    phaseTone,
    previousWeight: `${formatar(anterior, 1)} kg`,
    previousDate,
    previousArroba: `${formatar(anterior / 30, 1)} @ • ${dataBr(previousDate)}`,
    currentWeight: `${formatar(atual, 1)} kg`,
    currentDate,
    currentArroba: `${formatar(atual / 30, 1)} @ • ${dataBr(currentDate)}`,
    gain: `+${formatar(atual - anterior, 1)} kg`,
    dailyGain: `+${formatar((atual - anterior) / dias, 3)} kg/dia`,
    dailyGainNote: '',
    dailyGainTone: 'neutral',
  };
};

export const weighingRecords: readonly WeighingRecord[] = [
  pesagem('5101', 'Nelore Mocho PO • Macho', 'Terminação / Confinamento', 'success', 492, 536.5, 28),
  pesagem('5102', 'Cruzamento Angus • Macho', 'Terminação / Confinamento', 'success', 510, 552, 30),
  pesagem('5103', 'F1 Angus x Nelore • Macho', 'Recria a Pasto', 'neutral', 392, 424, 28),
  pesagem('1188', 'Nelore • Macho', 'Terminação / Confinamento', 'success', 478, 498, 28),
  pesagem('5502', 'Brangus 3/8 • Macho castrado', 'Terminação / Confinamento', 'warning', 582, 624, 28),
  pesagem('4711', 'Nelore • Macho', 'Terminação / Confinamento', 'success', 465, 507, 26),
  pesagem('3190', 'Nelore Mocho • Macho', 'Recria a Pasto', 'neutral', 360, 388.5, 28),
  pesagem('4820', 'Nelore x Angus • Macho', 'Terminação / Confinamento', 'success', 480, 522, 28),
];

const vaca = (
  tag: string, breed: string, pasture: string, situacao: SituacaoVaca, dias: number | null,
  note: string,
): LeiteRecord => ({
  id: `ex-vaca-${tag}`,
  exemplo: true,
  tag: `#${tag}`,
  breed,
  pasture,
  situacao,
  ...(dias === null ? {} : { lactacaoDesde: diasAtras(dias) }),
  note,
});

export const leiteRecords: readonly LeiteRecord[] = [
  vaca('0871', 'Holandês PO', 'Pasto 04 - Maternidade', 'lactacao', 142, ''),
  vaca('1104', 'Jersey', 'Pasto 04 - Maternidade', 'lactacao', 88, ''),
  vaca('1209', 'Girolando F1', 'Pasto 12 - Leite', 'lactacao', 210, ''),
  vaca('1355', 'Jersey', 'Pasto 12 - Leite', 'lactacao', 12, 'Mãe da cria #4105'),
  vaca('1410', 'Holandês PO', 'Enfermaria / Retiro', 'lactacao', 176, ''),
  vaca('0834', 'Holandês PO', 'Pasto 12 - Leite', 'lactacao', 268, 'Secar no fim deste ciclo'),
  vaca('0988', 'Holandês PO', 'Pasto 04 - Maternidade', 'secas', null, ''),
  vaca('1502', 'Girolando F1', 'Pasto 04 - Maternidade', 'parto', null, ''),
];

const LITROS = [
  108, 110, 107, 109, 111, 110, 108, 106, 109, 111, 112, 110, 107, 108, 112,
  109, 106, 110, 111, 107, 109, 112, 110, 107, 108, 111, 109, 107, 110, 110.5,
];

// Cinco meses completos e o atual, para o fechamento por mês ter o que mostrar.
const INICIO_ORDENHAS = somarMeses(`${hojeIso().slice(0, 7)}-01`, -5);
const VARIACAO_DO_MES = [0, 0, 5, -3, -8, -12];

export const ordenhasDiarias: readonly OrdenhaDiaria[] = Array.from({ length: (diasEntre(INICIO_ORDENHAS, hojeIso()) ?? 0) + 1 }, (_, index) => {
  const date = somarDias(INICIO_ORDENHAS, index);
  const atras = diasEntre(date, hojeIso()) ?? 0;
  const mesesAtras = (Number(hojeIso().slice(0, 4)) - Number(date.slice(0, 4))) * 12 + Number(hojeIso().slice(5, 7)) - Number(date.slice(5, 7));
  const liters = LITROS[LITROS.length - 1 - (atras % LITROS.length)] + VARIACAO_DO_MES[mesesAtras];
  return { id: `ordenha-${date}`, exemplo: true, date, label: dataBr(date), liters, notes: '' };
});

const VET = 'Dr. Matheus (CRMV-MS)';
const VET_2 = 'Drª. Carla (CRMV-MS)';

const saude = (item: Omit<SaudeRecord, 'id' | 'exemplo' | 'tag'> & { readonly tag: string }): SaudeRecord => ({
  ...item, id: `ex-saude-${item.tag}`, exemplo: true, tag: `#${item.tag}`,
});

export const saudeRecords: readonly SaudeRecord[] = [
  saude({
    tag: '1188', category: 'Engorda', breed: 'Nelore', event: 'Atendimento', eventDate: diasAtras(3), diagnosis: 'Timpanismo',
    cause: 'Excesso de fermentação no cocho', location: 'Confinamento B3', vet: VET, status: 'Em tratamento', statusTone: 'warning',
    severity: 'critical', note: 'Antiespumante aplicado, com boa resposta', filters: ['todos', 'enfermaria'],
  }),
  saude({
    tag: '1410', category: 'Vaca leiteira', breed: 'Holandês PO', event: 'Atendimento', eventDate: diasAtras(4), diagnosis: 'Mastite clínica',
    cause: 'Inflamação do úbere', location: 'Enfermaria / Retiro', vet: VET_2, status: 'Em tratamento', statusTone: 'warning',
    severity: 'critical', note: 'Leite descartado durante o antibiótico', filters: ['todos', 'enfermaria'],
  }),
  saude({
    tag: '0871', category: 'Vaca leiteira', breed: 'Holandês PO', event: 'Atendimento', eventDate: diasAtras(6), diagnosis: 'Mastite subclínica',
    cause: 'Inflamação do úbere', location: 'Pasto 04 - Maternidade', vet: VET_2, status: 'Em tratamento', statusTone: 'warning',
    severity: 'high', note: 'Antibiótico tópico', filters: ['todos', 'enfermaria'],
  }),
  saude({
    tag: '3820', category: 'Cria', breed: 'Cruzamento Industrial', event: 'Atendimento', eventDate: diasAtras(8), diagnosis: 'Escore corporal baixo',
    cause: 'Ganho de peso abaixo do esperado', location: 'Enfermaria / Retiro', vet: VET_2, status: 'Em tratamento', statusTone: 'warning',
    severity: 'high', note: 'Suplementação iniciada antes da desmama', filters: ['todos', 'enfermaria'],
  }),
  saude({
    tag: '1209', category: 'Vaca leiteira', breed: 'Girolando F1', event: 'Vacina', eventDate: diasAtras(2), diagnosis: 'Brucelose — reforço',
    cause: 'Dose de reforço ainda não aplicada', location: 'Pasto 12 - Leite', vet: VET_2, status: 'Vacina pendente', statusTone: 'neutral',
    severity: 'high', note: 'Aplicar no próximo manejo', filters: ['todos', 'vacinas'],
  }),
  saude({
    tag: '2904', category: 'Cria', breed: 'Cruzamento Industrial', event: 'Baixa / óbito', eventDate: diasAtras(26), diagnosis: 'Pneumonia Neonatal',
    cause: 'Infecção respiratória aguda', location: 'Enfermaria / Retiro', vet: VET, status: 'Baixa confirmada', statusTone: 'error',
    severity: 'critical', note: 'Lote isolado', filters: ['todos', 'baixas'],
  }),
  saude({
    tag: '0533', category: 'Matriz', breed: 'Nelore PO', event: 'Baixa / óbito', eventDate: diasAtras(41), diagnosis: 'Acidente / Traumatismo',
    cause: 'Queda em barranco', location: 'Descarte sanitário', vet: VET, status: 'Baixa confirmada', statusTone: 'error',
    severity: 'critical', note: '', filters: ['todos', 'baixas'],
  }),
  saude({
    tag: '0642', category: 'Touro', breed: 'Nelore PO', event: 'Atendimento', eventDate: diasAtras(34), diagnosis: 'Claudicação leve',
    cause: 'Trauma em membro posterior', location: 'Piquete 07 - Recria Machos', vet: VET, status: 'Alta concedida', statusTone: 'success',
    severity: 'routine', note: `Alta em ${dataBr(diasAtras(32))}`, filters: ['todos', 'altas'],
  }),
];

export const saudeProtocols: readonly SaudeProtocol[] = [
  // A mesma vacina que está pendente para a vaca #1209, com a mesma data.
  { id: 'ex-protocolo-brucelose', exemplo: true, title: 'Brucelose — Reforço', detail: 'Vaca #1209, do Pasto 12', date: diasAtras(2), icon: 'vaccines' },
  { id: 'ex-protocolo-vermifugo', exemplo: true, title: 'Vermifugação da Cria', detail: 'Todas as crias', date: diasAtras(-44), repeat: 60, doneAt: diasAtras(16), icon: 'bug_report' },
  { id: 'ex-protocolo-carrapato', exemplo: true, title: 'Controle de Carrapatos', detail: 'Banho no gado do Piquete 07', date: diasAtras(-9), repeat: 15, doneAt: diasAtras(6), icon: 'coronavirus' },
  { id: 'ex-protocolo-nascidos', exemplo: true, title: 'Cuidados com Recém-nascidos', detail: 'Colostro e cura de umbigo', next: 'Em todo nascimento', icon: 'child_care' },
];
