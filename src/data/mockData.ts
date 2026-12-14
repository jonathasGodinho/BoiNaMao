export interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
  /** Sem isto, todos veem. */
  readonly exige?: 'verDinheiro';
  /** Telas reunidas neste item, mostradas em abas no alto da página. */
  readonly partes?: readonly { readonly path: string; readonly label: string }[];
}

export interface QuickAction {
  /** Sem isto, é um lançamento comum. */
  readonly exige?: 'vender';
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: string;
  readonly shortcut: string;
  readonly variant: 'primary' | 'neutral' | 'error' | 'tertiary';
}

/** Cria como foi lançada. Idade, fila de desmama, baixa e venda são calculadas em utils/rebanho.ts. */
export interface CriaRecord {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly motherTag: string;
  readonly motherBreed: string;
  readonly calfTag: string;
  readonly sex: 'M' | 'F';
  /** Todas as datas em AAAA-MM-DD e pesos em kg. */
  readonly birth: string;
  readonly birthType?: string;
  readonly birthWeight: number | null;
  readonly weight: number | null;
  readonly weightDate: string | null;
  readonly baseWeight: number | null;
  readonly baseDate: string | null;
  readonly destination: string;
  readonly note?: string;
  readonly protocol?: readonly boolean[];
  /** Dia em que foi apartada da mãe; vazio enquanto está mamando. */
  readonly weanedAt?: string;
}

export interface WeighingRecord {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly tag: string;
  readonly tagLabel: string;
  readonly breed: string;
  readonly phase: string;
  readonly phaseTone: 'success' | 'neutral' | 'warning';
  readonly previousWeight: string;
  /** Datas das pesagens em AAAA-MM-DD; registros de exemplo só têm a data no texto. */
  readonly previousDate?: string;
  readonly currentDate?: string;
  readonly previousArroba: string;
  readonly currentWeight: string;
  readonly currentArroba: string;
  readonly gain: string;
  readonly dailyGain: string;
  readonly dailyGainNote: string;
  readonly dailyGainTone: 'success' | 'neutral' | 'warning' | 'error';
  readonly bodyScore?: string;
  readonly checks?: readonly boolean[];
}

export interface GrupoAbateAnimal {
  readonly id: string;
  readonly tag: string;
  readonly breed: string;
  readonly weightKg: number;
  readonly arroba: number;
  readonly gmd: number;
  readonly score: string;
  readonly daysToSlaughter: number;
}

export interface FechamentoSimulacao {
  readonly lot: string;
  readonly frigorifico: string;
  readonly animals: number;
  readonly days: number;
  readonly price: number;
  readonly cost: number;
  readonly gmd: number;
  readonly currentWeightAvg: number;
  readonly projectedWeightAvg: number;
  readonly currentArrobaAvg: number;
  readonly projectedArrobaAvg: number;
  readonly totalArrobas: number;
  readonly revenue: number;
  readonly costTotal: number;
  readonly margin: number;
  readonly marginPercent: number;
  readonly slaughterDate: string;
  /** Brincos que saem do rebanho quando o lote é fechado. */
  readonly tags: readonly string[];
  /** Dia em que o fechamento foi confirmado (AAAA-MM-DD). */
  readonly closedAt?: string;
}

export const brand = {
  name: 'BoiNaMão',
  tagline: 'Gestão Pecuária Prática',
  farm: 'Fazenda Boa Vista',
  logoAlt: 'BoiNaMão Logo',
  profileAlt: 'Profile',
  logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBz-AyQeCfGsPzyPRu0zvwZTXYijKJLCnvz5aT7jPYX-ap8Sj8RkBf37RROo5bbxYpxxxJPPqpOG4WTzqvcUkRlXHsGbicNyM772KBimTLixFx9vpmCOo0zl0zYaexP8kmZiRlAkc2XALzLHY3LqR2qzGwD3fZeLl2fBrfcIZNghGBQ68O7t7aQ6yuFYF2TH16iu8_0HLcqp9E5uTOIBwOb83oeEmwry3dpvc8Y62KU',
} as const;

export const profile = {
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDUEYbovcTgb9dra7yfKQyd5EbbHA2_2XHmisB4ii94c0kFKIyu0Q7HZn624LANZEneCk66mMkPejTJL7u22bT_KkPdnnoCA9Da5RsmKLQBl3kBro6jhGnBjDrG7qoi0gsDAMy8wULJZ-UxCTAHXCWD0PAy3gdAJR7Sba_GyRCejTlE9i3DkxAVUHjG1DstELAQRaIbIBYeIswvZAki3Ijji-Oaa-HSoGzzJmmhLYGa',
  avatarAlt: 'Profile',
  name: 'Rodrigo Silveira',
  role: 'Gerente de Pecuária',
  newRecord: 'Novo registro',
  activeHerd: 'Rebanho Ativo',
} as const;

export const navigation: readonly NavItem[] = [
  { path: '/', label: 'Início', icon: 'grid_view' },
  { path: '/rebanho', label: 'Rebanho', icon: 'groups' },
  {
    path: '/cria-bezerros', label: 'Cria', icon: 'pets',
    partes: [{ path: '/cria-bezerros', label: 'Crias' }, { path: '/alertas-desmama', label: 'Desmama' }],
  },
  { path: '/vaca-leiteira', label: 'Leite', icon: 'local_drink' },
  { path: '/pesagens-engorda', label: 'Engorda', icon: 'scale' },
  { path: '/mortalidade-saude', label: 'Saúde', icon: 'vaccines' },
  {
    path: '/custos-vendas', label: 'Dinheiro', icon: 'payments', exige: 'verDinheiro',
    partes: [{ path: '/custos-vendas', label: 'Vendas e custos' }, { path: '/lucro', label: 'Lucro' }],
  },
];

/** O item do menu desta tela, também quando ela é uma das abas dele. */
export const itemDoMenu = (pathname: string): NavItem | undefined =>
  navigation.find((item) => item.path === pathname || item.partes?.some((parte) => parte.path === pathname));

export const quickActions: readonly QuickAction[] = [
  {
    id: 'parto',
    title: 'Registrar Parto',
    subtitle: 'Vaca, cria & peso nasc.',
    icon: 'child_care',
    shortcut: 'P',
    variant: 'primary',
  },
  {
    id: 'pesagem',
    title: 'Nova Pesagem',
    subtitle: 'Lote ou individual',
    icon: 'scale',
    shortcut: 'W',
    variant: 'neutral',
  },
  {
    id: 'animal',
    title: 'Cadastrar Animal',
    subtitle: 'Novilha, touro, matriz',
    icon: 'groups',
    shortcut: 'A',
    variant: 'tertiary',
  },
  {
    id: 'vaca',
    title: 'Cadastrar Vaca',
    subtitle: 'Vaca leiteira',
    icon: 'pets',
    shortcut: 'V',
    variant: 'tertiary',
  },
  {
    id: 'ordenha',
    title: 'Ordenha do Dia',
    subtitle: 'Total de litros por data',
    icon: 'local_drink',
    shortcut: 'L',
    variant: 'tertiary',
  },
  {
    id: 'vacina',
    title: 'Lançar Vacina',
    subtitle: 'Pendente ou já aplicada',
    icon: 'vaccines',
    shortcut: 'S',
    variant: 'tertiary',
  },
  {
    id: 'baixa',
    title: 'Baixa / Óbito',
    subtitle: 'Causa e laudo sanidade',
    icon: 'assignment_late',
    shortcut: 'B',
    variant: 'error',
  },
  {
    id: 'custo',
    exige: 'vender',
    title: 'Lançar Custo',
    subtitle: 'Insumos, vacinas & ração',
    icon: 'receipt_long',
    shortcut: 'C',
    variant: 'tertiary',
  },
];

export const registroDrawer = {
  parto: { title: 'Registrar Parto no Curral', subtitle: 'Entrada zootécnica rápida offline', icon: 'add_circle' },
  motherLabel: 'Brinco da Mãe (Matriz) *',
  motherPlaceholder: 'Ex: #1209 ou digite para autocompletar',
  calfLabel: 'Brinco / Tatuagem da Cria *',
  calfPlaceholder: 'Ex.: #4106',
  sexLabel: 'Sexo da Cria *',
  sexOptions: [{ value: 'M', label: 'Macho' }, { value: 'F', label: 'Fêmea' }],
  birthTypeLabel: 'Tipo de Parto',
  birthTypeOptions: [
    { value: 'normal', label: 'Normal (Sem auxílio)' },
    { value: 'distocico', label: 'Distócico (Com auxílio)' },
    { value: 'cesariana', label: 'Cesariana Veterinária' },
  ],
  weightLabel: 'Peso Nasc. (kg)',
  dateLabel: 'Data do Parto',
  destinationLabel: 'Piquete Destino / Curral',
  destinationOptions: ['Pasto 04 - Maternidade', 'Piquete 02 - Cria e Reposição', 'Pasto de Retiro Norte'],
  protocolTitle: 'Protocolo de Nascimento Imediato',
  protocol: [
    'Cura de umbigo realizada (Iodo 10%)',
    'Ingestão de colostro verificada < 6h',
    'Vermifugação e vacina neonatal aplicadas',
  ],
  notesLabel: 'Observações Zootécnicas',
  notesPlaceholder: 'Informações de vigor, conformação, assistência...',
  cancel: 'Cancelar',
  save: 'Salvar Registro',
} as const;

export const grupoDrawer = {
  title: 'Animais do Grupo',
  searchPlaceholder: 'Buscar por brinco ou raça...',
  readyOnly: 'Somente prontos p/ abate',
  empty: 'Nenhum animal encontrado para esse filtro.',
  averageLabel: 'Peso médio',
  gmdLabel: 'GMD médio',
  readyLabel: 'Prontos p/ abate',
  schedule: 'Agendar abate',
  unschedule: 'Cancelar escala',
  scheduled: 'Agendado',
  ready: 'Pronto p/ abate',
  finishing: 'Em acabamento',
  weigh: 'Pesar novamente',
  export: 'Exportar lista',
  simulate: 'Vender lote',
  cancel: 'Fechar',
} as const;

export const curralDrawer = {
  title: 'Registrar no Tronco',
  subtitle: 'Digite o peso lido na balança',
  idLabel: 'Identificação / Brinco',
  weightLabel: 'Peso Atual',
  dateLabel: 'Data da Pesagem',
  weightUnit: 'KG',
  gmdLabel: 'Ganho médio por dia:',
  phaseLabel: 'Fase do animal',
  phaseOptions: ['Manter a fase atual', 'Recria a Pasto', 'Terminação / Confinamento'],
  bodyScoreLabel: 'Escore Corporal (ECC)',
  bodyScores: ['1 - Magro', '2 - Reg.', '3 - Bom', '4 - M. Bom', '5 - Gordo'],
  checks: ['Reforço mineral / antiparasitário aplicado'],
  cancel: 'Fechar',
  save: 'Salvar e próximo',
} as const;

export const desmamaChecklist: readonly { readonly label: string; readonly detail: string; readonly done: boolean }[] = [
  { label: 'Pesagem individual na balança', detail: 'Todas as crias pesadas', done: false },
  { label: 'Vermifugação e vacinação', detail: 'Todas as crias em dia', done: false },
  { label: 'Identificação conferida', detail: 'Brincos e registros validados', done: false },
  { label: 'Destino definido no prontuário', detail: 'Todas as crias com destino', done: false },
  { label: 'Suplementação de transição no cocho', detail: 'Creep-feeding antes de apartar', done: false },
];

export const desmamaSchedule = {
  title: 'Agendar Apartação no Curral',
  subtitle: 'Todas as crias da fila',
  dateLabel: 'Data da Apartação *',
  timeLabel: 'Horário',
  timeValue: '07:30',
  curralLabel: 'Curral / Instalação',
  curralOptions: ['Curral 02 - Maternidade', 'Curral 04 - Tronco Principal', 'Curral 06 - Recria'],
  destinationLabel: 'Destino das Crias',
  destinationOptions: ['Piquete 07 - Recria Machos', 'Reposição de Matrizes', 'Confinamento B3'],
  notesLabel: 'Observações para a Equipe',
  notesPlaceholder: 'Ex.: separar #3820 para reavaliação de ECC...',
  cancel: 'Cancelar',
  save: 'Confirmar Agendamento',
} as const;

export interface SaudeRecord {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly tag: string;
  readonly category: string;
  readonly breed: string;
  readonly event: string;
  readonly eventDate: string;
  readonly diagnosis: string;
  readonly cause: string;
  readonly location: string;
  readonly vet: string;
  readonly status: string;
  readonly statusTone: 'success' | 'warning' | 'error' | 'neutral';
  readonly severity: 'critical' | 'high' | 'routine';
  readonly note: string;
  readonly checks?: readonly boolean[];
  readonly filters: readonly string[];
}

export interface SaudeProtocol {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly title: string;
  /** Para quais animais. */
  readonly detail: string;
  readonly icon: string;
  /** Próxima data, em AAAA-MM-DD. A situação é calculada dela. */
  readonly date?: string;
  /** De quantos em quantos dias repete. */
  readonly repeat?: number;
  /** Última vez que foi feito. */
  readonly doneAt?: string;
  /** Quando fazer, escrito, para o que não tem data certa. */
  readonly next?: string;
  readonly notes?: string;
}

export const saudeDrawer = {
  title: 'Registrar Baixa / Óbito',
  subtitle: 'Entrada sanitária no prontuário do animal',
  idLabel: 'Brinco / Identificação do Animal *',
  idPlaceholder: 'Ex.: #2904',
  dateLabel: 'Data do Evento *',
  causeLabel: 'Causa da morte *',
  causeOptions: [
    'Pneumonia Neonatal',
    'Diarreia Neonatal',
    'Timpanismo / Meteorismo',
    'Mastite / Úbere',
    'Acidente / Traumatismo',
  ],
  otherCause: 'Outra (escrever)',
  severityLabel: 'Classificação',
  severityOptions: ['Rotina', 'Atenção', 'Crítico'],
  vetLabel: 'Veterinário Responsável',
  vetOptions: ['Dr. Matheus (CRMV-MS)', 'Drª. Carla (CRMV-MS)', 'Equipe de Campo'],
  destinationLabel: 'Destino do animal',
  destinationOptions: ['Descarte sanitário', 'Necrópsia realizada', 'Enterrado na fazenda'],
  treatmentPlaces: ['Enfermaria / Retiro', 'No próprio pasto', 'Confinamento'],
  checklistTitle: 'Protocolo de Baixa Sanitária',
  checks: [
    'Laudo veterinário anexado',
    'Isolamento do lote realizado',
  ],
  notesLabel: 'Observações do Laudo',
  notesPlaceholder: 'Descreva achados clínicos, necrópsia e providências...',
  cancel: 'Cancelar',
  save: 'Salvar baixa',
} as const;

export const saudeProtocoloDrawer = {
  types: [
    { label: 'Vacinação', icon: 'vaccines' },
    { label: 'Vermifugação', icon: 'bug_report' },
    { label: 'Controle de Parasitas', icon: 'coronavirus' },
    { label: 'Protocolo Neonatal', icon: 'child_care' },
    { label: 'Exame / Diagnóstico', icon: 'science' },
    { label: 'Manejo Sanitário', icon: 'health_and_safety' },
  ],
} as const;

export const novoRegistro = {
  title: 'Novo Registro',
  subtitle: 'Ações rápidas do manejo',
  footer: 'Atalhos: P • W • A • V • L • S • B • C',
  destinations: {
    parto: 'Cria',
    pesagem: 'Engorda',
    animal: 'Rebanho',
    vaca: 'Leite',
    vacina: 'Saúde',
    ordenha: 'Leite',
    baixa: 'Saúde',
    custo: 'Lançamento imediato',
  },
} as const;

export const custoRapidoDrawer = {
  title: 'Lançar Custo / Insumo',
  subtitle: 'Entra em Dinheiro',
  categoryLabel: 'Categoria do Custo *',
  categories: ['Nutrição', 'Sanidade', 'Pasto / Operação', 'Mão de obra', 'Compra de animais', 'Outros'],
  lotLabel: 'Este custo é de quem? *',
  descriptionLabel: 'Descrição *',
  descriptionPlaceholder: 'Ex.: Ração de transição pós-desmama',
  valueLabel: 'Valor (R$) *',
  dateLabel: 'Data do Lançamento',
  notesLabel: 'Observações',
  notesPlaceholder: 'Nota fiscal, fornecedor ou observação da equipe...',
  cancel: 'Cancelar',
  save: 'Salvar Lançamento',
} as const;

export type SituacaoVaca = 'lactacao' | 'secas' | 'parto';

export interface LeiteRecord {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly situacao: SituacaoVaca;
  /** Início da lactação atual (AAAA-MM-DD), para os dias avançarem sozinhos. */
  readonly lactacaoDesde?: string;
  readonly tag: string;
  readonly breed: string;
  readonly pasture: string;
  readonly note: string;
  /** Medições de leite por vaca feitas antes: ficam guardadas, mas não aparecem mais nas telas. */
  readonly currentMilk?: string;
  readonly average305?: string;
  readonly composition?: string;
  readonly ccs?: string;
  readonly lastTest?: string;
  readonly checks?: readonly boolean[];
}

export const leiteDrawer = {
  title: 'Registrar Ordenha do Dia',
  subtitle: 'Total de leite ordenhado no rebanho na data informada',
  dateLabel: 'Data da Ordenha *',
  litersLabel: 'Litros Tirados no Dia *',
  litersUnit: 'L',
  checksTitle: 'Conferência do Turno',
  checks: [
    'Ordenha da manhã conferida',
    'Ordenha da tarde conferida',
    'Volume total registrado na ficha do dia',
  ],
  notesLabel: 'Observações do Dia',
  notesPlaceholder: 'Ex.: chuva no pasto, atraso no turno da tarde...',
  cancel: 'Cancelar',
  save: 'Salvar Ordenha do Dia',
} as const;

export interface OrdenhaDiaria {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly date: string;
  readonly label: string;
  readonly liters: number;
  readonly notes: string;
  readonly checks?: readonly boolean[];
}

export const cadastroVacaDrawer = {
  title: 'Cadastrar Vaca Leiteira',
  subtitle: 'Nova matriz do rebanho leiteiro',
  tagLabel: 'Brinco / Identificação *',
  breedLabel: 'Raça *',
  breeds: ['Holandês PO', 'Jersey', 'Girolando F1'],
  birthLabel: 'Data de Nascimento *',
  pastureLabel: 'Lote / Pasto *',
  pastures: ['Pasto 04 - Maternidade', 'Pasto 12 - Leite', 'Enfermaria / Retiro'],
  statusLabel: 'Situação Reprodutiva *',
  statuses: ['Em lactação', 'Seca', 'Pré-parto'],
  daysLabel: 'Dias em Lactação',
  checksTitle: 'Vinculações do Cadastro',
  checks: [
    'Identificação conferida no sistema',
    'Prontuário sanitário vinculado ao módulo Saúde',
    'Lote definido no inventário de pasto',
  ],
  notesLabel: 'Observações',
  notesPlaceholder: 'Ex.: matriz procedente de reposição, registrada na prova leiteira...',
  cancel: 'Cancelar',
  save: 'Salvar Cadastro',
} as const;

