export interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
  readonly badge?: string;
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export interface QuickAction {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: string;
  readonly shortcut: string;
  readonly variant: 'primary' | 'neutral' | 'error' | 'tertiary';
  readonly message: string;
}

export interface StatusPill {
  readonly label: string;
  readonly icon: string;
  readonly tone: 'success' | 'warning' | 'neutral' | 'error';
}

export interface MetricRow {
  readonly label: string;
  readonly value: string;
  readonly meta: string;
  readonly status?: string;
}

export interface OverviewKpi {
  readonly id: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly icon: string;
  readonly iconTone: 'secondary' | 'primary';
  readonly rows?: readonly MetricRow[];
  readonly footer?: string;
  readonly footerLink?: string;
  readonly grid?: readonly { readonly label: string; readonly value: string; readonly meta: string; readonly accent?: boolean }[];
  readonly bigValue?: string;
  readonly bigMeta?: string;
  readonly segments?: readonly { readonly label: string; readonly width: string; readonly tone: string }[];
}

export interface ActivityRecord {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly subtitle: string;
  readonly category: string;
  readonly breed: string;
  readonly location: string;
  readonly locationDot: string;
  readonly date: string;
  readonly metric: string;
  readonly note: string;
  readonly status: StatusPill;
  readonly highlighted?: boolean;
}

export interface CriaKpi {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly context: string;
  readonly details: readonly string[];
  readonly icon: string;
  readonly badge?: string;
  readonly badgeTone?: 'success' | 'warning';
  readonly progress?: number;
}

export interface CriaRecord {
  readonly id: string;
  readonly motherTag: string;
  readonly motherBreed: string;
  readonly calfTag: string;
  readonly calfFlag?: string;
  readonly sex: 'M' | 'F';
  readonly birth: string;
  readonly birthNote: string;
  readonly weight: string;
  readonly weightNote: string;
  readonly weaning: string;
  readonly weaningNote: string;
  readonly destination: string;
  readonly destinationNote: string;
  readonly status: string;
  readonly statusNote?: string;
  readonly statusTone: 'success' | 'warning' | 'error' | 'neutral';
  readonly protocol?: readonly boolean[];
  readonly highlight?: 'weaning' | 'death';
  readonly actions: readonly { readonly label: string; readonly icon: string; readonly kind: string }[];
  readonly filters: readonly string[];
}

export interface WeighingRecord {
  readonly id: string;
  readonly tag: string;
  readonly tagLabel: string;
  readonly breed: string;
  readonly phase: string;
  readonly phaseTone: 'success' | 'neutral' | 'warning';
  readonly previousWeight: string;
  readonly previousArroba: string;
  readonly currentWeight: string;
  readonly currentArroba: string;
  readonly gain: string;
  readonly dailyGain: string;
  readonly dailyGainNote: string;
  readonly dailyGainTone: 'success' | 'neutral' | 'warning' | 'error';
  readonly cost: string;
  readonly bodyScore?: string;
  readonly checks?: readonly boolean[];
  readonly zebra?: boolean;
  readonly attention?: boolean;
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
}

export interface EngordaKpi {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly unit: string;
  readonly icon: string;
  readonly details: readonly { readonly label: string; readonly value: string }[];
  readonly badge?: string;
  readonly badgeTone?: 'success' | 'warning';
  readonly progress?: number;
  readonly sparkline?: boolean;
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
  harvest: 'Safra Atual / Maio 2026',
  syncTitle: 'Sincronizado Offline',
  syncTime: 'Atualizado há 4 min',
  newRecord: '+ Novo Registro',
  activeHerd: 'Rebanho Ativo',
  activeHerdValue: '1.420 cab.',
  network: 'Rede Conectada',
  offlineMode: 'Modo Curral Offline',
} as const;

export const navigation: readonly NavItem[] = [
  { path: '/', label: 'Visão Geral', icon: 'grid_view' },
  { path: '/cria-bezerros', label: 'Cria & Bezerros', icon: 'pets' },
  { path: '/vaca-leiteira', label: 'Vaca Leiteira', icon: 'local_drink' },
  { path: '/mortalidade-saude', label: 'Mortalidade & Saúde', icon: 'vaccines' },
  { path: '/alertas-desmama', label: 'Alertas de Desmama', icon: 'notifications_active', badge: '18' },
  { path: '/pesagens-engorda', label: 'Pesagens & Engorda', icon: 'scale' },
  { path: '/custos-vendas', label: 'Custos & Vendas', icon: 'trending_up' },
  { path: '/configuracoes', label: 'Configurações', icon: 'settings' },
];

export const locationOptions: readonly SelectOption[] = [
  { value: 'todos', label: 'Todos os Retiros & Piquetes' },
  { value: 'pasto04', label: 'Pasto 04 — Maternidade' },
  { value: 'pasto12', label: 'Pasto 12 — Confinamento B3' },
  { value: 'piquete02', label: 'Piquete 02 — Bezerros 9 Meses' },
  { value: 'piquete07', label: 'Piquete 07 — Recria Machos' },
];

export const quickActions: readonly QuickAction[] = [
  {
    id: 'parto',
    title: 'Registrar Parto',
    subtitle: 'Vaca, cria & peso nasc.',
    icon: 'child_care',
    shortcut: 'P',
    variant: 'primary',
    message: 'Abrindo modal rápido: Registrar Parto no Curral',
  },
  {
    id: 'pesagem',
    title: 'Nova Pesagem',
    subtitle: 'Lote ou individual',
    icon: 'scale',
    shortcut: 'W',
    variant: 'neutral',
    message: 'Abrindo balança: Nova Pesagem de Lote',
  },
  {
    id: 'vaca',
    title: 'Cadastrar Vaca',
    subtitle: 'Nova matriz leiteira',
    icon: 'pets',
    shortcut: 'V',
    variant: 'tertiary',
    message: 'Abrindo cadastro: Nova Vaca Leiteira no rebanho',
  },
  {
    id: 'ordenha',
    title: 'Ordenha do Dia',
    subtitle: 'Total de litros por data',
    icon: 'local_drink',
    shortcut: 'L',
    variant: 'tertiary',
    message: 'Abrindo registro: Ordenha do Dia no curral leiteiro',
  },
  {
    id: 'baixa',
    title: 'Baixa / Óbito',
    subtitle: 'Causa e laudo sanidade',
    icon: 'assignment_late',
    shortcut: 'B',
    variant: 'error',
    message: 'Abrindo formulário: Registro de Baixa / Óbito',
  },
  {
    id: 'custo',
    title: 'Lançar Custo',
    subtitle: 'Insumos, vacinas & ração',
    icon: 'receipt_long',
    shortcut: 'C',
    variant: 'tertiary',
    message: 'Abrindo lançamento: Custos e Insumos da Fazenda',
  },
];

export const overviewHeader = {
  season: 'Safra de Bezerros 25/26',
  herd: 'Lote Geral: 1.420 animais monitorados',
  title: 'Central de Manejo & Desmama',
  description: 'Visão instantânea de parição, evolução ponderal e apartação programada aos 9 meses.',
  filterLabel: 'Filtros',
} as const;

export const weaningAlert = {
  badge: 'Alerta de Manejo Zootécnico',
  window: 'Janela: Maio/2026',
  count: '18 Bezerros',
  headline: 'atingem 9 meses e entram em ponto ótimo de desmama',
  description:
    'Nascidos na janela de agosto de 2025. A separação preserva o escore corporal das matrizes antes da seca e acelera o ganho da recria.',
  groups: [
    { icon: 'male', count: '10 Machos', average: 'Média est.: 215 kg (7,2 @)', destination: 'Destino: Piquete 7' },
    { icon: 'female', count: '8 Fêmeas', average: 'Média est.: 198 kg (6,6 @)', destination: 'Destino: Reposição' },
  ],
  progressLabel: 'Progresso Desmama da Safra',
  progressValue: '64% Concluído',
  progress: 64,
  done: '224 desmamados',
  goal: 'Meta: 350 cab.',
  primaryAction: 'Ver Lista Completa (18)',
  secondaryAction: 'Agendar Apartação no Curral',
} as const;

export const overviewKpis: readonly OverviewKpi[] = [
  {
    id: 'sanidade',
    eyebrow: 'Sanidade & Mortalidade',
    title: 'Ciclo Atual 2025/26',
    icon: 'health_and_safety',
    iconTone: 'secondary',
    rows: [
      { label: 'Bezerros (0 a 12m)', value: '2,4%', meta: 'Meta < 3,5%', status: 'Dentro da meta' },
      { label: 'Matrizes / Vacas', value: '0,8%', meta: 'Meta < 1,5%', status: 'Excelente' },
    ],
    footer: '3 baixas registradas no mês',
    footerLink: 'Ver causas',
  },
  {
    id: 'engorda',
    eyebrow: 'Engorda & Confinamento',
    title: 'Lote Confinamento B3',
    icon: 'trending_up',
    iconTone: 'primary',
    grid: [
      { label: 'Peso Médio', value: '16,8 @', meta: '504 kg / cab.' },
      { label: 'GMD Atual', value: '+1,380', meta: 'kg/cab/dia', accent: true },
    ],
    footer: 'Projeção de Abate · Restam 35 dias para meta de 20@',
  },
  {
    id: 'financeiro',
    eyebrow: 'Financeiro Zootécnico',
    title: 'Custo por Arroba (@)',
    icon: 'payments',
    iconTone: 'secondary',
    bigValue: 'R$ 194,50',
    bigMeta: 'Margem: +R$ 47,50/@',
    footer: 'Referência Boi Gordo CEPEA: R$ 242,00 / @',
    segments: [
      { label: 'Nutrição (58%)', width: '58%', tone: 'bg-primary' },
      { label: 'Sanidade (18%)', width: '18%', tone: 'bg-secondary' },
      { label: 'Pasto/Operação (24%)', width: '24%', tone: 'bg-outline-variant' },
    ],
  },
];

export const activityTabs: readonly (string | { readonly label: string; readonly badge: string })[] = [
  'Todos os Lançamentos',
  'Partos & Nascimentos',
  'Pesagens Recentes',
  { label: 'Fila Desmama (9m)', badge: '18' },
];

export const activityColumns: readonly string[] = [
  'Identificação / Brinco',
  'Categoria & Raça',
  'Pasto / Local',
  'Data do Evento',
  'Métrica / Observação',
  'Status / Ação',
];

export const activityRecords: readonly ActivityRecord[] = [
  {
    id: '4092',
    code: '#4092',
    title: 'Brinco 4092',
    subtitle: 'Filha do Touro Backup',
    category: 'Bezerro Fêmea',
    breed: 'Nelore Puro',
    location: 'Pasto 04 - Maternidade',
    locationDot: 'bg-secondary',
    date: 'Hoje, 07:45',
    metric: '34 kg',
    note: 'Peso de Nascimento',
    status: { label: 'Brincado & Vacinado', icon: 'check', tone: 'success' },
  },
  {
    id: '3812',
    code: '#3812',
    title: 'Brinco 3812',
    subtitle: 'Mãe: Matriz Nelore #1209',
    category: 'Bezerro Macho (9 meses)',
    breed: 'Nasc.: 14/08/2025',
    location: 'Piquete 02 - Cria',
    locationDot: 'bg-tertiary-container',
    date: 'Janela: Maio/2026',
    metric: '220 kg (7,3 @)',
    note: 'GMD: +0,720 kg',
    status: { label: 'Aguardando Apartação', icon: 'schedule', tone: 'warning' },
    highlighted: true,
  },
  {
    id: 'L-14',
    code: 'L-14',
    title: 'Lote 14 (45 novilhos)',
    subtitle: 'Pesagem de rotina quinzenal',
    category: 'Novilhos Confinamento',
    breed: 'Angus x Nelore',
    location: 'Balança Tronco 01',
    locationDot: 'bg-secondary',
    date: 'Ontem, 16:20',
    metric: '+1,42 kg/dia',
    note: 'Média: 492 kg',
    status: { label: 'Processado', icon: 'done_all', tone: 'neutral' },
  },
  {
    id: '2904',
    code: '#2904',
    title: 'Brinco 2904',
    subtitle: 'Óbito confirmado',
    category: 'Bezerro Macho (4m)',
    breed: 'Cruzamento Industrial',
    location: 'Pasto 04 - Enfermaria',
    locationDot: 'bg-error',
    date: '18/Mai, 11:10',
    metric: 'Pneumonia Neonatal',
    note: 'Laudo Dr. Matheus',
    status: { label: 'Baixa Confirmada', icon: 'cancel', tone: 'error' },
  },
  {
    id: '3840',
    code: '#3840',
    title: 'Brinco 3840',
    subtitle: 'Mãe: Matriz Nelore #0988',
    category: 'Bezerro Fêmea (9 meses)',
    breed: 'Nasc.: 21/08/2025',
    location: 'Piquete 02 - Cria',
    locationDot: 'bg-tertiary-container',
    date: 'Janela: Maio/2026',
    metric: '202 kg (6,7 @)',
    note: 'GMD: +0,680 kg',
    status: { label: 'Aguardando Apartação', icon: 'schedule', tone: 'warning' },
    highlighted: true,
  },
];

export const activityFooter = {
  showing: 'Mostrando 5 de 142 registros recentes',
  export: 'Exportar Relatório PDF / WhatsApp',
  pages: ['1', '2', '3', '...', '15'],
} as const;

export const criaHeader = {
  eyebrow: 'Módulo Cria & Reprodução • Safra 2025/2026',
  title: 'Cria, Nascimentos e Baixas',
  description:
    'Acompanhamento zootécnico de matrizes, parição, previsão de desmama aos 9 meses e controle sanitário de baixas e óbitos no curral.',
  actions: [
    { label: '+ Registrar Novo Parto', icon: 'add_circle', kind: 'parto', variant: 'primary' },
    { label: 'Registrar Baixa / Óbito', icon: 'report', kind: 'baixa', variant: 'neutral' },
    { label: 'Exportar (PDF / Zap)', icon: 'share', kind: 'export', variant: 'neutral' },
  ],
} as const;

export const criaKpis: readonly CriaKpi[] = [
  {
    id: 'matrizes', label: 'Matrizes no Ciclo', value: '420', context: 'inseminadas',
    details: ['88,4% Prenhez', '371 confirm.'], icon: 'female', progress: 88.4,
  },
  {
    id: 'nascidos', label: 'Bezerros Nascidos', value: '362', context: '+14 nesta semana',
    details: ['186 M • 176 F', 'Média 34,2 kg'], icon: 'pets',
  },
  {
    id: 'desmama', label: 'Desmama aos 9 Meses', value: '18', context: 'neste mês',
    details: ['10 M / 8 F', 'Est.: 208 kg'], icon: 'alarm', badge: 'Janela Zootécnica Ativa', badgeTone: 'warning',
  },
  {
    id: 'mortalidade-cria', label: 'Mortalidade Cria (0-12m)', value: '2,4%', context: 'Meta < 3,5%',
    details: ['9 óbitos acum.'], icon: 'health_and_safety', badge: 'Dentro da Meta', badgeTone: 'success',
  },
  {
    id: 'mortalidade-matrizes', label: 'Mortalidade Matrizes', value: '0,8%', context: 'Meta < 1,5%',
    details: ['3 perdas no ciclo'], icon: 'check_circle', badge: 'Excelente', badgeTone: 'success',
  },
];

export const criaBanner = {
  badge: 'Alerta do Calendário Zootécnico',
  title: 'Lote #38 - Desmama de Outono programada para 28/Maio',
  description:
    '18 animais completam 9 meses neste ciclo. Recomenda-se apartação e suplementação de transição no cocho Creep-Feeding para evitar perda de arrobas.',
  actions: ['Ver 18 Crias do Lote', 'Abrir Curral Virtual'],
} as const;

export const criaFilters = {
  searchPlaceholder: 'Buscar por brinco da mãe, brinco da cria, raça ou lote...',
  harvestOptions: ['Safra 2025/2026 (Atual)', 'Safra 2024/2025', 'Safra 2023/2024'],
  pastureOptions: [
    { value: 'todos', label: 'Todos os Pastos' },
    { value: 'maternidade', label: 'Pasto 04 - Maternidade' },
    { value: 'cria', label: 'Piquete 02 - Cria' },
    { value: 'machos', label: 'Piquete 07 - Recria Machos' },
    { value: 'enfermaria', label: 'Enfermaria / Retiro' },
  ],
  statusLabel: 'Status:',
  statusChips: ['Todos (482)', 'Ativos no Pasto (468)', 'Baixas / Óbitos (14)', 'Desmamados (120)'],
  sexLabel: 'Sexo:',
  sexChips: ['Todos', 'Machos (248)', 'Fêmeas (234)'],
} as const;

export const criaTabs: readonly { readonly label: string; readonly badge: string; readonly icon: string; readonly id: string }[] = [
  { id: 'todos', label: 'Todos os Registros de Parição', badge: '482', icon: 'list_alt' },
  { id: 'desmama', label: 'Próximos a Desmamar (9 Meses)', badge: '18', icon: 'alarm_on' },
  { id: 'baixas', label: 'Histórico de Baixas & Laudos', badge: '14', icon: 'medical_services' },
];

export const criaColumns: readonly string[] = [
  'Brinco Matriz (Mãe) / Raça', 'Identificação Cria', 'Sexo', 'Nascimento',
  'Peso Nasc. / Atual', 'Previsão Desmama (9M)', 'Destino / Local', 'Status Zootécnico', 'Ações',
];

export const criaRecords: readonly CriaRecord[] = [
  {
    id: '4092', motherTag: '#1209', motherBreed: 'Nelore PO (Lote 14)', calfTag: '#4092',
    calfFlag: 'Brinco Eletrônico ativo', sex: 'F', birth: '18/Mai/2026', birthNote: 'Recém-nascido (0d)',
    weight: '34,0 kg', weightNote: 'Peso Único', weaning: 'Fev / 2027', weaningNote: 'Em 9 meses',
    destination: 'Pasto 04', destinationNote: 'Maternidade', status: 'Ativo • Vacinado & Curado',
    statusTone: 'success',
    actions: [
      { label: 'Ver Ficha Completa', icon: 'badge', kind: 'sheet' },
      { label: 'Pesar no Curral', icon: 'scale', kind: 'weigh' },
    ],
    filters: ['todos', 'ativo', 'femea', 'maternidade', 'nao'],
  },
  {
    id: '3840', motherTag: '#0988', motherBreed: 'Nelore Comercial', calfTag: '#3840',
    calfFlag: 'Ponto de Desmama Atingido', sex: 'F', birth: '21/Ago/2025', birthNote: '9 meses completos',
    weight: '202 kg (6,7 @)', weightNote: 'Nasc: 33 kg • GMD 0,62', weaning: 'Mai / 2026 (Atual)',
    weaningNote: 'Ponto Ótimo de Desmama', destination: 'Piquete 02', destinationNote: '→ Reposição Matrizes',
    status: 'Aguardando Apartação', statusTone: 'warning', highlight: 'weaning',
    actions: [
      { label: 'Agendar Curral', icon: 'event', kind: 'schedule' },
      { label: 'Ver Ficha Completa', icon: 'badge', kind: 'sheet' },
    ],
    filters: ['todos', 'ativo', 'femea', 'cria', 'sim', 'desmama'],
  },
  {
    id: '3812', motherTag: '#1104', motherBreed: 'Matriz Nelore Seleção', calfTag: '#3812',
    calfFlag: 'Potencial Reprodutor / Garrote', sex: 'M', birth: '14/Ago/2025', birthNote: '9 meses (274d)',
    weight: '220 kg (7,3 @)', weightNote: 'Nasc: 36 kg • GMD 0,67', weaning: 'Mai / 2026',
    weaningNote: 'Desmama Imediata', destination: 'Piquete 07', destinationNote: 'Recria Machos',
    status: 'Pronto p/ Desmama', statusTone: 'warning', highlight: 'weaning',
    actions: [
      { label: 'Agendar Curral', icon: 'event', kind: 'schedule' },
      { label: 'Ver Ficha Completa', icon: 'badge', kind: 'sheet' },
    ],
    filters: ['todos', 'ativo', 'macho', 'machos', 'sim', 'desmama'],
  },
  {
    id: '2904', motherTag: '#0742', motherBreed: 'Cruzamento Industrial', calfTag: '#2904',
    calfFlag: 'Registro de Óbito Sanitário', sex: 'M', birth: '18/Jan/2026', birthNote: 'Óbito aos 4 meses',
    weight: '138 kg', weightNote: 'Nasc: 35 kg', weaning: 'Out / 2026', weaningNote: 'Baixa sanitária',
    destination: 'Enfermaria', destinationNote: 'Retiro Maternidade', status: 'Pneumonia Neonatal',
    statusNote: 'Laudo: Dr. Matheus (CRMV-MS)', statusTone: 'error', highlight: 'death',
    actions: [{ label: 'Ver Laudo', icon: 'description', kind: 'laudo' }],
    filters: ['todos', 'baixa', 'macho', 'enfermaria', 'nao', 'baixas'],
  },
  {
    id: '4105', motherTag: '#1355', motherBreed: 'Anelorada F1', calfTag: '#4105',
    calfFlag: 'Brinco integrado', sex: 'M', birth: '12/Mai/2026', birthNote: '6 dias de vida',
    weight: '37,0 kg', weightNote: 'Vigor Excelente', weaning: 'Fev / 2027', weaningNote: 'Em 9 meses',
    destination: 'Pasto 04', destinationNote: 'Maternidade', status: 'Ativo • Colostro Ingerido',
    statusTone: 'success',
    actions: [
      { label: 'Ver Ficha Completa', icon: 'badge', kind: 'sheet' },
      { label: 'Pesar no Curral', icon: 'scale', kind: 'weigh' },
    ],
    filters: ['todos', 'ativo', 'macho', 'maternidade', 'nao'],
  },
  {
    id: '3790', motherTag: '#0519', motherBreed: 'Angus x Nelore', calfTag: '#3790',
    calfFlag: 'Desmama Concluída', sex: 'F', birth: '02/Ago/2025', birthNote: '9 meses',
    weight: '195 kg (6,5 @)', weightNote: 'Nasc: 32 kg', weaning: 'Concluído (08/Mai)', weaningNote: 'Desmamada',
    destination: 'Piquete 02', destinationNote: 'Recria Novilhas', status: 'Desmamado (Concluído)',
    statusTone: 'neutral',
    actions: [{ label: 'Ver Ficha Completa', icon: 'badge', kind: 'sheet' }],
    filters: ['todos', 'desmamado', 'femea', 'cria', 'nao'],
  },
];

export const criaFooter = {
  showing: 'Exibindo 6 de 482 registros na safra atual',
  pages: ['Anterior', '1', '2', '3', 'Próxima'],
} as const;

export const registroDrawer = {
  parto: { title: 'Registrar Parto no Curral', subtitle: 'Entrada zootécnica rápida offline', icon: 'add_circle' },
  baixa: { title: 'Registrar Baixa / Óbito', subtitle: 'Entrada zootécnica rápida offline', icon: 'report' },
  motherLabel: 'Brinco da Mãe (Matriz) *',
  motherPlaceholder: 'Ex: #1209 ou digite para autocompletar',
  calfLabel: 'Brinco / Tatuagem da Cria *',
  calfPlaceholder: 'Brinco: #4106',
  sexLabel: 'Sexo da Cria *',
  sexOptions: [{ value: 'M', label: 'Macho' }, { value: 'F', label: 'Fêmea' }],
  birthTypeLabel: 'Tipo de Parto',
  birthTypeOptions: [
    { value: 'normal', label: 'Normal (Sem auxílio)' },
    { value: 'distocico', label: 'Distócico (Com auxílio)' },
    { value: 'cesariana', label: 'Cesariana Veterinária' },
  ],
  weightLabel: 'Peso Nasc. (kg)',
  weightValue: '34.5',
  dateLabel: 'Data do Parto',
  dateValue: '2026-05-18',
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

export const engordaHeader = {
  eyebrow: 'MÓDULO DE MANEJO DE PESAGENS & NUTRIÇÃO • SAFRA 2025/2026',
  reference: 'REF: PES-ENG-26B',
  title: 'Recria, Engorda e Pesagens',
  description:
    'Acompanhamento ponderal contínuo de lotes, ganho médio diário (GMD), transição de fases (Recria → Terminação/Confinamento) e apuração de custo por arroba (@) produzida.',
  actions: [
    { label: '+ Lançar Nova Pesagem (Tronco)', icon: 'scale', kind: 'drawer' },
    { label: '+ Custo Nutricional', icon: 'restaurant', kind: 'cost' },
    { label: 'Exportar', icon: 'picture_as_pdf', kind: 'export' },
  ],
} as const;

export const engordaFilters = {
  roundLabel: 'Rodada de Pesagem',
  roundValue: 'Pesagem Atual: Rodada #08 (Mai/2026)',
  roundIcon: 'history_toggle_off',
  lotLabel: 'Lote / Piquete Selecionado',
  lotValue: 'Lote #14 - Angus x Nelore (Confinamento B3)',
  lotIcon: 'fence',
  roundOptions: ['Pesagem Atual: Rodada #08 (Mai/2026)', 'Rodada #07 (Abr/2026)', 'Rodada #06 (Mar/2026)'],
  lotOptions: ['Lote #14 - Angus x Nelore (Confinamento B3)', 'Lote #09 - Nelore Piquete 07', 'Lote #21 - Recria Pasto 04'],
  searchLabel: 'Localização Rápida de Animal',
  searchPlaceholder: 'Buscar brinco individual, raça ou piquete...',
  filterButton: 'Filtros',
  phases: [
    { label: 'Todos os Animais', count: '640 cab.', active: true },
    { label: 'Recria a Pasto', count: '380 cab.', active: false },
    { label: 'Terminação / Confinamento', count: '260 cab.', active: false },
    { label: 'Animais Prontos p/ Abate ≥ 20@', count: '48 cab.', active: false },
  ],
} as const;

export const engordaKpis: readonly EngordaKpi[] = [
  {
    id: 'animais', label: 'ANIMAIS NO LOTE / FASE', value: '640', unit: 'cab.', icon: 'groups',
    details: [{ label: 'Recria / Confinam.', value: '380 • 260' }, { label: 'Taxa Ocupação', value: '92% capacidade' }],
  },
  {
    id: 'peso-medio', label: 'PESO MÉDIO DO LOTE', value: '16,8 @', unit: '(504,0 kg)', icon: 'monitor_weight',
    details: [{ label: 'Entrada: 11,2 @', value: '(336 kg)' }, { label: 'Meta: 20,5 @', value: '' }], progress: 82,
  },
  {
    id: 'gmd', label: 'GANHO MÉDIO DIÁRIO (GMD)', value: '+1,420', unit: 'kg/dia', icon: 'trending_up',
    details: [{ label: 'Meta: 1,300 kg/dia', value: '+9,2%' }, { label: '', value: '28 dias (Rodada #07)' }],
    sparkline: true,
  },
  {
    id: 'custo-dia', label: 'CUSTO RAÇÃO & SANIDADE', value: 'R$ 14,20', unit: '/cab./dia', icon: 'agriculture',
    details: [{ label: 'Nutrição / Sanidade', value: 'R$ 11,80 / R$ 2,40' }, { label: 'Tempo no Cocho', value: '45 dias corridos' }],
  },
  {
    id: 'custo-arroba', label: 'CUSTO POR @ PRODUZIDA', value: 'R$ 188,40', unit: '/@', icon: 'price_check',
    details: [{ label: 'CEPEA: R$ 242,00', value: '+R$ 53,60/@ (22,1%)' }],
    badge: 'Alta Eficiência', badgeTone: 'success',
  },
];

export const phaseBanner = {
  badge: 'TRANSIÇÃO DE FASE IDENTIFICADA',
  title: 'Lote Confinamento B3 (48 animais)',
  description:
    '48 animais atingiram o peso de corte zootécnico (≥ 18,5 @ com GMD estabilizado) e estão aptos para transição final de acabamento de carcaça ou agendamento de escala de abate frigorífico em 21 dias.',
  actions: ['Ver Animais do Grupo', 'Simular Fechamento de Lote'],
  icon: 'notification_important',
} as const;

const grupoAbateBreeds: readonly string[] = [
  'Brangus 3/8 • Macho Castrado • 26m',
  'Nelore Mocho PO • Macho • 24m',
  'F1 Angus x Nelore • Macho • 25m',
  'Cruzamento Industrial • Macho • 23m',
];

export const grupoAbate: readonly GrupoAbateAnimal[] = Array.from({ length: 48 }, (_, index) => {
  const weightKg = index === 0 ? 624 : 558 + ((index * 11) % 68);
  const gmd = 1.32 + ((index * 7) % 29) / 100;
  return {
    id: `grupo-abate-${index + 1}`,
    tag: `#${5502 + index * 3}`,
    breed: grupoAbateBreeds[index % grupoAbateBreeds.length],
    weightKg,
    arroba: Math.round((weightKg / 30) * 10) / 10,
    gmd: Math.round(gmd * 100) / 100,
    score: ['4 - M. Bom', '3 - Bom', '5 - Gordo'][index % 3],
    daysToSlaughter: Math.max(0, Math.ceil((600 - weightKg) / gmd)),
  };
});

export const grupoDrawer = {
  eyebrow: 'TRANSIÇÃO DE FASE • LOTE CONFINAMENTO B3',
  title: 'Animais do Grupo',
  subtitle: '48 animais acima de 18,5 @ com GMD estabilizado',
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
  simulate: 'Simular fechamento',
  cancel: 'Fechar',
} as const;

export const fechamentoLote = {
  eyebrow: 'SIMULAÇÃO FINANCEIRA • RODADA #08 (MAI/2026)',
  title: 'Fechamento de Lote',
  subtitle: 'Lote #14 - Angus x Nelore (Confinamento B3)',
  lot: 'Lote Confinamento B3',
  frigorificos: ['Frigorífico Vale Verde', 'Frigorífico Boi Gordo S/A', 'Atacado Regional'],
  daysLabel: 'Prazo até a escala (dias)',
  daysValue: '21',
  priceLabel: 'Preço da @ (CEPEA)',
  priceValue: '242,00',
  costLabel: 'Custo por @ produzida',
  costValue: '188,40',
  gmdLabel: 'GMD médio projetado (kg/dia)',
  gmdValue: '1,42',
  baselineDate: '2026-05-19',
  targetArroba: 20,
  export: 'Exportar simulação',
  confirm: 'Confirmar fechamento',
  confirmed: 'Lote fechado',
  cancel: 'Cancelar',
} as const;

export const weighingTabs: readonly { readonly label: string; readonly badge?: string }[] = [
  { label: 'Todos os Animais Ativos (640)' },
  { label: 'Ganho Superior (>1,5 kg/d)', badge: '142' },
  { label: 'Ganho Abaixo da Meta (<1,0 kg/d)', badge: '18' },
  { label: 'Lotes Fechados' },
];

export const weighingColumns: readonly string[] = [
  'BRINCO / RAÇA', 'FASE ATUAL', 'PESAGEM ANTERIOR', 'PESAGEM ATUAL',
  'GANHO TOTAL', 'GMD DIÁRIO', 'CUSTO ACUM. (@)', 'AÇÕES RÁPIDAS',
];

export const weighingRecords: readonly WeighingRecord[] = [
  { id: '4092', tag: '#4092', tagLabel: 'Brinco #4092', breed: 'Nelore Mocho PO • Macho • 24m', phase: 'Terminação / Confinamento', phaseTone: 'success', previousWeight: '492,0 kg', previousArroba: '16,4 @ • 14/Abr', currentWeight: '536,5 kg', currentArroba: '17,9 @ • 12/Mai', gain: '+44,5 kg', dailyGain: '+1,589 kg/d', dailyGainNote: 'Superior', dailyGainTone: 'success', cost: 'R$ 182,10' },
  { id: '3840', tag: '#3840', tagLabel: 'Brinco #3840', breed: 'Cruz. Industrial Angus • Macho • 22m', phase: 'Terminação / Confinamento', phaseTone: 'success', previousWeight: '510,0 kg', previousArroba: '17,0 @ • 14/Abr', currentWeight: '552,0 kg', currentArroba: '18,4 @ • 12/Mai', gain: '+42,0 kg', dailyGain: '+1,500 kg/d', dailyGainNote: 'Dentro da Meta', dailyGainTone: 'success', cost: 'R$ 184,80', zebra: true },
  { id: '2904', tag: '#2904', tagLabel: 'Brinco #2904', breed: 'F1 Angus x Nelore • Macho • 20m', phase: 'Recria a Pasto (Pasto 07)', phaseTone: 'neutral', previousWeight: '392,0 kg', previousArroba: '13,1 @ • 14/Abr', currentWeight: '421,0 kg', currentArroba: '14,0 @ • 12/Mai', gain: '+29,0 kg', dailyGain: '+1,035 kg/d', dailyGainNote: 'Pasto + Supl.', dailyGainTone: 'neutral', cost: 'R$ 152,40' },
  { id: '1188', tag: '#1188', tagLabel: 'Brinco #1188', breed: 'Nelore • Macho • 23m', phase: 'Terminação / Confinamento', phaseTone: 'success', previousWeight: '478,0 kg', previousArroba: '15,9 @ • 14/Abr', currentWeight: '498,0 kg', currentArroba: '16,6 @ • 12/Mai', gain: '+20,0 kg', dailyGain: '+0,714 kg/d', dailyGainNote: 'Atenção Refugo', dailyGainTone: 'error', cost: 'R$ 238,90', attention: true },
  { id: '5502', tag: '#5502', tagLabel: 'Brinco #5502', breed: 'Brangus 3/8 • Macho Castrado • 26m', phase: 'Apto Abate ≥ 20@', phaseTone: 'warning', previousWeight: '582,0 kg', previousArroba: '19,4 @ • 14/Abr', currentWeight: '624,0 kg', currentArroba: '20,8 @ • 12/Mai', gain: '+42,0 kg', dailyGain: '+1,500 kg/d', dailyGainNote: 'Carcaça Acabada', dailyGainTone: 'warning', cost: 'R$ 179,30' },
  { id: '4711', tag: '#4711', tagLabel: 'Brinco #4711', breed: 'Nelore • Macho • 21m', phase: 'Terminação / Confinamento', phaseTone: 'success', previousWeight: '465,0 kg', previousArroba: '15,5 @ • 14/Abr', currentWeight: '507,0 kg', currentArroba: '16,9 @ • 12/Mai', gain: '+42,0 kg', dailyGain: '+1,500 kg/d', dailyGainNote: 'Dentro da Meta', dailyGainTone: 'success', cost: 'R$ 186,00', zebra: true },
  { id: '3190', tag: '#3190', tagLabel: 'Brinco #3190', breed: 'Nelore Mocho • Macho • 19m', phase: 'Recria a Pasto (Pasto 07)', phaseTone: 'neutral', previousWeight: '360,0 kg', previousArroba: '12,0 @ • 14/Abr', currentWeight: '388,5 kg', currentArroba: '12,9 @ • 12/Mai', gain: '+28,5 kg', dailyGain: '+1,017 kg/d', dailyGainNote: 'Pasto + Supl.', dailyGainTone: 'neutral', cost: 'R$ 154,70' },
  { id: '14-082', tag: '#14-082', tagLabel: 'Sub-Lote #14-082', breed: 'Nelore x Angus (Lote Padronizado)', phase: 'Terminação / Confinamento', phaseTone: 'success', previousWeight: '480,0 kg', previousArroba: '16,0 @ • 14/Abr', currentWeight: '522,0 kg', currentArroba: '17,4 @ • 12/Mai', gain: '+42,0 kg', dailyGain: '+1,500 kg/d', dailyGainNote: 'Dentro da Meta', dailyGainTone: 'success', cost: 'R$ 183,50', zebra: true },
];

export const weighingFooter = {
  showing: 'Mostrando 8 de 640 animais no lote selecionado',
  page: 'Página 1 de 80',
  pages: ['1', '2', '3', '...', '80'],
} as const;

export const curralDrawer = {
  title: 'Registrar no Tronco',
  subtitle: 'Modo Curral Rápido / Balança Digital',
  scale: 'Tru-Test XR5000 Sincronizada',
  bluetooth: 'Bluetooth Ativo',
  idLabel: 'Identificação / Brinco',
  idValue: '#4092',
  idHelper: 'Nelore Mocho PO • Confinamento B3',
  weightLabel: 'Peso Atual (Balança)',
  weightStable: 'Estável • 0.5s',
  weightValue: '512.5',
  weightUnit: 'KG',
  arroba: '17,08 @',
  gmdLabel: 'GMD Calculado (28d):',
  gmdValue: '+1,480 kg/dia (+41,5 kg)',
  phaseLabel: 'Fase de Destino / Ação',
  phaseOptions: [
    'Permanecer em Terminação / Confinamento B3',
    'Apto para Abate Frigorífico (≥ 20@)',
    'Retornar para Recria a Pasto',
    'Apartação / Enfermaria Sanitária',
  ],
  bodyScoreLabel: 'Escore Corporal (ECC)',
  bodyScores: ['1 - Magro', '2 - Reg.', '3 - Bom', '4 - M. Bom', '5 - Gordo'],
  defaultBodyScore: '4 - M. Bom',
  checks: ['Aplicar reforço mineral / antiparasitário', 'Lançar custo automático no prontuário do lote'],
  cancel: 'Cancelar',
  save: 'Salvar e Próximo',
} as const;

export const toastMessages = {
  savedTitle: 'Registro Concluído!',
  savedMessage: 'Dados gravados localmente no dispositivo (offline-first).',
  exportTitle: 'Relatório Gerado!',
  exportMessage: 'Planilha da Safra 2025/2026 pronta para envio via WhatsApp ou PDF.',
  scheduleTitle: 'Curral Agendado',
  scheduleSuffix: 'inserido na fila de pesagem e apartação.',
  sheetTitle: 'Ficha Zootécnica',
  sheetSuffix: 'Animal',
  weighTitle: 'Pesagem Atualizada!',
  weighPrompt: 'Digite o peso aferido na balança para o animal',
  weighDefault: '42.5',
  weighSuffix: 'registrado com',
  laudoTitle: 'Laudo Veterinário',
  laudoMessage: 'Visualizando necrópsia sanitária da cria',
} as const;

export interface DesmamaAlert {
  readonly id: string;
  readonly tag: string;
  readonly motherTag: string;
  readonly breed: string;
  readonly sex: 'M' | 'F';
  readonly birth: string;
  readonly age: string;
  readonly weight: string;
  readonly gmd: string;
  readonly score: string;
  readonly pasture: string;
  readonly destination: string;
  readonly priority: 'critical' | 'high' | 'medium';
  readonly status: string;
  readonly statusTone: 'success' | 'warning' | 'error' | 'neutral';
  readonly note: string;
  readonly filters: readonly string[];
}

export const desmamaHeader = {
  eyebrow: 'MÓDULO DE DESMAMA • SAFRA 2025/2026 • JANELA MAI/2026',
  reference: 'REF: DES-38/26',
  title: 'Alertas de Desmama',
  description:
    'Fila priorizada de crias que atingiram ou estão próximas dos 9 meses, com peso, escore corporal, destino definido e pendências de manejo antes da apartação.',
  actions: [
    { label: '+ Agendar Apartação', icon: 'event', kind: 'schedule', variant: 'primary' },
    { label: 'Registrar Pesagem', icon: 'scale', kind: 'weigh', variant: 'neutral' },
    { label: 'Exportar Lista', icon: 'file_download', kind: 'export', variant: 'neutral' },
  ],
} as const;

export const desmamaKpis: readonly EngordaKpi[] = [
  {
    id: 'janela', label: 'CRIAS NA JANELA', value: '18', unit: 'cab. • Lote #38', icon: 'alarm_on',
    details: [{ label: '10 machos / 8 fêmeas', value: 'Ago/2025' }, { label: 'Meta da safra', value: '350 cab.' }],
    badge: 'Janela zootécnica ativa', badgeTone: 'warning',
  },
  {
    id: 'peso', label: 'PESO MÉDIO ESTIMADO', value: '208', unit: 'kg / 6,9 @', icon: 'monitor_weight',
    details: [{ label: 'Machos', value: '215 kg' }, { label: 'Fêmeas', value: '198 kg' }], progress: 78,
  },
  {
    id: 'prontos', label: 'PONTOS ÓTIMOS ATINGIDOS', value: '12', unit: 'cab. aptas', icon: 'check_circle',
    details: [{ label: 'Idade ≥ 9 meses', value: '12 crias' }, { label: 'ECC 3,5 a 4,0', value: '10 crias' }],
    badge: 'Prontas para apartação', badgeTone: 'success', progress: 67,
  },
  {
    id: 'progresso', label: 'PROGRESSO DA SAFRA', value: '64%', unit: 'concluído', icon: 'donut_large',
    details: [{ label: '224 desmamadas', value: 'de 350' }, { label: 'Faltam', value: '126 cab.' }], progress: 64,
  },
  {
    id: 'pendencias', label: 'PENDÊNCIAS SANITÁRIAS', value: '2', unit: 'cab. em atenção', icon: 'health_and_safety',
    details: [{ label: 'ECC abaixo de 3,0', value: '1 cria' }, { label: 'Vacina pendente', value: '1 cria' }],
    badge: 'Revisar antes do curral', badgeTone: 'warning',
  },
];

export const desmamaBanner = {
  badge: 'APARTAÇÃO PROGRAMADA • CURRAL 02',
  title: 'Lote #38 — Desmama de Outono em 28/Maio/2026',
  description:
    'Crias nascidas entre 02 e 21 de agosto de 2025 completaram 9 meses. A apartação preserva o escore das matrizes antes da seca e acelera o ganho da recria com suplementação de transição no cocho.',
  groups: [
    { icon: 'male', label: '10 machos', meta: 'Média 215 kg (7,2 @) • Piquete 07' },
    { icon: 'female', label: '8 fêmeas', meta: 'Média 198 kg (6,6 @) • Reposição' },
  ],
  progressLabel: 'Progresso Desmama da Safra',
  progressValue: '64% Concluído • 224 de 350 cab.',
  progress: 64,
  actions: ['Ver Lista Completa (18)', 'Abrir Curral Virtual'],
} as const;

export const desmamaTabs: readonly { readonly id: string; readonly label: string; readonly badge: string; readonly icon: string }[] = [
  { id: 'todos', label: 'Todas as Crias', badge: '18', icon: 'list_alt' },
  { id: 'pronto', label: 'Prontas p/ Apartação', badge: '12', icon: 'check_circle' },
  { id: 'pesagem', label: 'Aguardando Pesagem', badge: '4', icon: 'scale' },
  { id: 'atencao', label: 'Atenção Sanitária', badge: '2', icon: 'warning' },
];

export const desmamaColumns: readonly string[] = [
  'CRIA / BRINCO', 'MATRIZ / RAÇA', 'NASCIMENTO / IDADE', 'PESO / GMD',
  'ECC', 'DESTINO', 'PRIORIDADE', 'STATUS', 'AÇÕES',
];

export const desmamaRecords: readonly DesmamaAlert[] = [
  {
    id: '3812', tag: '#3812', motherTag: '#1104', breed: 'Matriz Nelore Seleção', sex: 'M',
    birth: '14/Ago/2025', age: '9m 12d', weight: '220 kg (7,3 @)', gmd: '+0,670 kg/d', score: '3,8',
    pasture: 'Piquete 02', destination: 'Piquete 07 • Recria Machos', priority: 'critical',
    status: 'Desmama imediata', statusTone: 'warning',
    note: 'Ponto ótimo atingido • Garrote com potencial reprodutor',
    filters: ['todos', 'pronto', 'macho', 'pesado'],
  },
  {
    id: '3840', tag: '#3840', motherTag: '#0988', breed: 'Nelore Comercial', sex: 'F',
    birth: '21/Ago/2025', age: '9m 05d', weight: '202 kg (6,7 @)', gmd: '+0,620 kg/d', score: '3,5',
    pasture: 'Piquete 02', destination: 'Reposição de Matrizes', priority: 'critical',
    status: 'Aguardando apartação', statusTone: 'warning',
    note: 'Peso mínimo atingido • Destino definido pela reposição',
    filters: ['todos', 'pronto', 'femea', 'pesado'],
  },
  {
    id: '3771', tag: '#3771', motherTag: '#0834', breed: 'Angus x Nelore F1', sex: 'M',
    birth: '02/Ago/2025', age: '9m 24d', weight: '231 kg (7,7 @)', gmd: '+0,710 kg/d', score: '4,0',
    pasture: 'Piquete 07', destination: 'Confinamento B3', priority: 'high',
    status: 'Pronto p/ curral', statusTone: 'success',
    note: 'Melhor GMD do lote • ECC excelente',
    filters: ['todos', 'pronto', 'macho', 'pesado'],
  },
  {
    id: '3820', tag: '#3820', motherTag: '#0712', breed: 'Cruzamento Industrial', sex: 'F',
    birth: '17/Ago/2025', age: '9m 09d', weight: '194 kg (6,5 @)', gmd: '+0,480 kg/d', score: '2,8',
    pasture: 'Enfermaria', destination: 'Reposição • Reavaliar', priority: 'critical',
    status: 'Atenção: ECC baixo', statusTone: 'error',
    note: 'GMD abaixo da meta • Reavaliar escore antes da apartação',
    filters: ['todos', 'atencao', 'femea', 'critico'],
  },
  {
    id: '3888', tag: '#3888', motherTag: '#1199', breed: 'Nelore Mocho PO', sex: 'M',
    birth: '28/Ago/2025', age: '8m 29d', weight: 'Aferir na balança', gmd: '—', score: '—',
    pasture: 'Piquete 07', destination: 'Piquete 07 • Recria Machos', priority: 'high',
    status: 'Pesagem pendente', statusTone: 'warning',
    note: 'Completará 9 meses em 03/Jun • Antecipar pesagem no tronco',
    filters: ['todos', 'pesagem', 'macho', 'aguardando'],
  },
  {
    id: '3902', tag: '#3902', motherTag: '#1410', breed: 'Nelore PO (Lote 14)', sex: 'F',
    birth: '09/Set/2025', age: '8m 20d', weight: '188 kg (6,3 @)', gmd: '+0,590 kg/d', score: '3,2',
    pasture: 'Pasto 04', destination: 'Reposição de Matrizes', priority: 'medium',
    status: 'Aguardando 9 meses', statusTone: 'neutral',
    note: 'Janela prevista para 12/Jun • Manter creep-feeding',
    filters: ['todos', 'pesagem', 'femea', 'aguardando'],
  },
  {
    id: '3790', tag: '#3790', motherTag: '#0519', breed: 'Angus x Nelore', sex: 'F',
    birth: '02/Ago/2025', age: '9m 24d', weight: '195 kg (6,5 @)', gmd: '+0,610 kg/d', score: '3,6',
    pasture: 'Piquete 02', destination: 'Recria Novilhas', priority: 'high',
    status: 'Desmama concluída', statusTone: 'success',
    note: 'Apartada em 08/Mai • Pesagem pós-desmama registrada',
    filters: ['todos', 'concluido', 'femea'],
  },
  {
    id: '3931', tag: '#3931', motherTag: '#1502', breed: 'Nelore Comercial', sex: 'M',
    birth: '12/Set/2025', age: '8m 15d', weight: '181 kg (6,0 @)', gmd: '+0,550 kg/d', score: '3,4',
    pasture: 'Piquete 02', destination: 'Piquete 07 • Recria Machos', priority: 'medium',
    status: 'Monitorar GMD', statusTone: 'neutral',
    note: 'Gmd estável • Nova pesagem na rodada #09',
    filters: ['todos', 'pesagem', 'macho', 'aguardando'],
  },
];

export const desmamaChecklist: readonly { readonly label: string; readonly detail: string; readonly done: boolean }[] = [
  { label: 'Pesagem individual na balança', detail: 'Todas as 18 crias • Rodada #08', done: true },
  { label: 'Vermifugação e vacinação', detail: '16 de 18 crias em dia', done: false },
  { label: 'Identificação conferida', detail: 'Brincos e registros validados', done: true },
  { label: 'Destino definido no prontuário', detail: '17 de 18 crias alocadas', done: false },
  { label: 'Suplementação de transição no cocho', detail: 'Creep-feeding ativo no Piquete 02', done: true },
];

export const desmamaTimeline: readonly { readonly date: string; readonly title: string; readonly detail: string; readonly active?: boolean }[] = [
  { date: '26/Mai', title: 'Conferência sanitária', detail: 'Revisão de ECC e vacinas pendentes na maternidade.' },
  { date: '28/Mai', title: 'Apartação no Curral 02', detail: 'Separação das 18 crias e pesagem pós-desmama.', active: true },
  { date: '30/Mai', title: 'Distribuição nos piquetes', detail: 'Machos para Piquete 07 e fêmeas para reposição.' },
  { date: '04/Jun', title: 'Pesagem de acompanhamento', detail: 'Rodada #09 para medir adaptação ao cocho.' },
];

export const desmamaSchedule = {
  title: 'Agendar Apartação no Curral',
  subtitle: 'Lote #38 • 18 crias • Safra 2025/2026',
  dateLabel: 'Data da Apartação *',
  dateValue: '2026-05-28',
  timeLabel: 'Horário',
  timeValue: '07:30',
  curralLabel: 'Curral / Instalação',
  curralOptions: ['Curral 02 — Maternidade', 'Curral 04 — Tronco Principal', 'Curral 06 — Recria'],
  destinationLabel: 'Destino das Crias',
  destinationOptions: ['Piquete 07 — Recria Machos', 'Reposição de Matrizes', 'Confinamento B3'],
  checklistTitle: 'Checklist Pré-Apartação',
  checks: [
    'Pesagem individual registrada',
    'Vacinação e vermifugação em dia',
    'Suplementação de transição no cocho',
  ],
  notesLabel: 'Observações para a Equipe',
  notesPlaceholder: 'Ex.: separar #3820 para reavaliação de ECC...',
  cancel: 'Cancelar',
  save: 'Confirmar Agendamento',
} as const;

export const desmamaFooter = {
  showing: 'Mostrando 8 de 18 crias na janela de desmama',
  pages: ['1', '2', '3', 'Próxima'],
} as const;

export const desmamaToasts = {
  schedule: ['Apartação Agendada', 'Lote #38 inserido na fila do Curral 02 para 28/Mai às 07:30.', 'event'],
  weigh: ['Pesagem Registrada', 'Nova pesagem individual salva no prontuário da cria.', 'scale'],
  export: ['Lista de Desmama Exportada', 'Relatório das 18 crias pronto para PDF ou WhatsApp.', 'file_download'],
  detail: ['Ficha Zootécnica', 'Prontuário individual, pesagens e destino da cria.', 'badge'],
  done: ['Checklist Atualizado', 'Item marcado no plano de manejo da desmama.', 'check_circle'],
} as const;

export interface SaudeRecord {
  readonly id: string;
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

export const saudeHeader = {
  eyebrow: 'MÓDULO DE SANIDADE & MORTALIDADE • SAFRA 2025/2026 • MAI/2026',
  reference: 'REF: SAN-26/05',
  title: 'Mortalidade & Saúde',
  description:
    'Controle sanitário do rebanho: taxas de mortalidade por categoria, causas de baixa, animais em enfermaria, protocolos de vacinação e laudos veterinários.',
  actions: [
    { label: '+ Registrar Baixa / Óbito', icon: 'report', kind: 'baixa', variant: 'primary' },
    { label: 'Novo Protocolo', icon: 'vaccines', kind: 'protocolo', variant: 'neutral' },
    { label: 'Exportar Relatório', icon: 'file_download', kind: 'export', variant: 'neutral' },
  ],
} as const;

export const saudeKpis: readonly EngordaKpi[] = [
  {
    id: 'mortalidade-cria', label: 'MORTALIDADE CRIA (0-12M)', value: '2,4%', unit: 'meta < 3,5%', icon: 'pets',
    details: [{ label: 'Óbitos no ciclo', value: '9 crias' }, { label: 'Safra anterior', value: '3,1%' }],
    badge: 'Dentro da meta', badgeTone: 'success', progress: 69,
  },
  {
    id: 'mortalidade-matrizes', label: 'MORTALIDADE MATRIZES', value: '0,8%', unit: 'meta < 1,5%', icon: 'female',
    details: [{ label: 'Perdas no ciclo', value: '3 matrizes' }, { label: 'Rebanho', value: '420 matrizes' }],
    badge: 'Excelente', badgeTone: 'success', progress: 53,
  },
  {
    id: 'baixas-mes', label: 'BAIXAS NO MÊS', value: '3', unit: 'registros em Mai/26', icon: 'assignment_late',
    details: [{ label: 'Crias', value: '2 baixas' }, { label: 'Matrizes', value: '1 baixa' }],
    badge: '1 laudo pendente', badgeTone: 'warning',
  },
  {
    id: 'enfermaria', label: 'ANIMAIS EM ENFERMARIA', value: '7', unit: 'cab. em tratamento', icon: 'medical_services',
    details: [{ label: 'Críticos', value: '2 cab.' }, { label: 'Em observação', value: '5 cab.' }],
    badge: 'Acompanhamento diário', badgeTone: 'warning', progress: 35,
  },
  {
    id: 'vacinas', label: 'COBERTURA DE VACINAÇÃO', value: '96,8%', unit: 'do rebanho', icon: 'vaccines',
    details: [{ label: 'Pendentes', value: '12 cab.' }, { label: 'Próx. campanha', value: '10/Jun' }],
    badge: 'Meta: 98%', badgeTone: 'warning', progress: 97,
  },
];

export const saudeBanner = {
  badge: 'CAMPANHA SANITÁRIA EM ANDAMENTO • MAI/2026',
  title: 'Vacinação contra Febre Aftosa — Fase de Reforço',
  description:
    'A campanha cobre 1.374 de 1.420 animais. Faltam 46 doses para atingir a meta de 98% antes do período seco. Priorizar matrizes do Pasto 04 e machos do Piquete 07.',
  progressLabel: 'Cobertura da Campanha',
  progressValue: '96,8% • 1.374 / 1.420 animais',
  progress: 96.8,
  groups: [
    { icon: 'check_circle', label: '1.374 vacinados', meta: 'Doses aplicadas na safra' },
    { icon: 'schedule', label: '46 pendentes', meta: '12 com agendamento aberto' },
  ],
  actions: ['Ver Pendências (46)', 'Lançar Nova Dose'],
} as const;

export const saudeCauses: readonly { readonly label: string; readonly count: string; readonly share: string; readonly width: string; readonly tone: string }[] = [
  { label: 'Pneumonia Neonatal', count: '4 baixas', share: '44%', width: '44%', tone: 'bg-error' },
  { label: 'Diarreia Neonatal', count: '2 baixas', share: '22%', width: '22%', tone: 'bg-tertiary-container' },
  { label: 'Timpanismo / Meteorismo', count: '1 baixa', share: '11%', width: '11%', tone: 'bg-tertiary-fixed-dim' },
  { label: 'Mastite / Úbere', count: '1 baixa', share: '11%', width: '11%', tone: 'bg-secondary' },
  { label: 'Outras causas', count: '1 baixa', share: '12%', width: '12%', tone: 'bg-outline-variant' },
];

export interface SaudeProtocol {
  readonly title: string;
  readonly detail: string;
  readonly next: string;
  readonly icon: string;
  readonly tone: 'success' | 'warning' | 'neutral';
  readonly notes?: string;
}

export const saudeProtocols: readonly SaudeProtocol[] = [
  { title: 'Febre Aftosa — Reforço', detail: '1.374 de 1.420 doses aplicadas', next: 'Próxima: 10/Jun', icon: 'vaccines', tone: 'warning' },
  { title: 'Vermifugação da Cria', detail: 'Última aplicação em 02/Mai', next: 'Revisão: 28/Mai', icon: 'bug_report', tone: 'success' },
  { title: 'Controle de Carrapatos', detail: 'Banhos quinzenais no Piquete 07', next: 'Próximo: 24/Mai', icon: 'coronavirus', tone: 'neutral' },
  { title: 'Protocolo Neonatal', detail: 'Colostro e cura de umbigo', next: 'Monitoramento diário', icon: 'child_care', tone: 'success' },
];

export const saudeTabs: readonly { readonly id: string; readonly label: string; readonly badge: string; readonly icon: string }[] = [
  { id: 'todos', label: 'Todos os Atendimentos', badge: '14', icon: 'list_alt' },
  { id: 'baixas', label: 'Baixas Confirmadas', badge: '14', icon: 'assignment_late' },
  { id: 'enfermaria', label: 'Em Enfermaria', badge: '7', icon: 'medical_services' },
  { id: 'vacinas', label: 'Vacinas Pendentes', badge: '12', icon: 'vaccines' },
];

export const saudeColumns: readonly string[] = [
  'ANIMAL / CATEGORIA', 'EVENTO', 'DATA', 'DIAGNÓSTICO / CAUSA',
  'LOCAL', 'RESPONSÁVEL', 'SEVERIDADE', 'STATUS', 'AÇÕES',
];

export const saudeRecords: readonly SaudeRecord[] = [
  {
    id: '2904', tag: '#2904', category: 'Bezerro • 4 meses', breed: 'Cruzamento Industrial',
    event: 'Baixa / Óbito', eventDate: '18/Mai/2026', diagnosis: 'Pneumonia Neonatal',
    cause: 'Infecção respiratória aguda', location: 'Pasto 04 — Enfermaria', vet: 'Dr. Matheus (CRMV-MS)',
    status: 'Baixa confirmada', statusTone: 'error', severity: 'critical',
    note: 'Laudo de necrópsia anexado • Isolamento realizado', filters: ['todos', 'baixas', 'critico'],
  },
  {
    id: '1188', tag: '#1188', category: 'Novilho • 23 meses', breed: 'Nelore • Confinamento B3',
    event: 'Atendimento Clínico', eventDate: '15/Mai/2026', diagnosis: 'Timpanismo',
    cause: 'Excesso de fermentação no cocho', location: 'Confinamento B3', vet: 'Dr. Matheus (CRMV-MS)',
    status: 'Em tratamento', statusTone: 'warning', severity: 'critical',
    note: 'Antiespumante aplicado • Resposta favorável em 2h', filters: ['todos', 'enfermaria', 'critico'],
  },
  {
    id: '0871', tag: '#0871', category: 'Matriz • 7 anos', breed: 'Nelore PO (Lote 14)',
    event: 'Atendimento Clínico', eventDate: '12/Mai/2026', diagnosis: 'Mastite Subclínica',
    cause: 'Inflamação de glândula mamária', location: 'Pasto 04 — Maternidade', vet: 'Drª. Carla (CRMV-MS)',
    status: 'Em enfermaria', statusTone: 'warning', severity: 'high',
    note: 'Antibiótico tópico • Retorno previsto em 5 dias', filters: ['todos', 'enfermaria'],
  },
  {
    id: '3820', tag: '#3820', category: 'Bezerra • 9 meses', breed: 'Cruzamento Industrial',
    event: 'Acompanhamento Zootécnico', eventDate: '20/Mai/2026', diagnosis: 'Escore Corporal Baixo (ECC 2,8)',
    cause: 'GMD abaixo da meta (0,48 kg/d)', location: 'Enfermaria / Retiro', vet: 'Drª. Carla (CRMV-MS)',
    status: 'Em observação', statusTone: 'warning', severity: 'high',
    note: 'Suplementação energética iniciada antes da desmama', filters: ['todos', 'enfermaria'],
  },
  {
    id: '2988', tag: '#2988', category: 'Bezerro • 12 dias', breed: 'Nelore Comercial',
    event: 'Baixa / Óbito', eventDate: '02/Mai/2026', diagnosis: 'Diarreia Neonatal',
    cause: 'Desidratação por enterite', location: 'Pasto 04 — Maternidade', vet: 'Dr. Matheus (CRMV-MS)',
    status: 'Baixa confirmada', statusTone: 'error', severity: 'critical',
    note: 'Laudo emitido • Protocolo de colostro revisado', filters: ['todos', 'baixas', 'critico'],
  },
  {
    id: '4105', tag: '#4105', category: 'Bezerro • 6 dias', breed: 'Anelorada F1',
    event: 'Protocolo Neonatal', eventDate: '18/Mai/2026', diagnosis: 'Colostro Ingerido',
    cause: 'Vigor excelente (score 9)', location: 'Pasto 04 — Maternidade', vet: 'Dr. Matheus (CRMV-MS)',
    status: 'Alto e vigoroso', statusTone: 'success', severity: 'routine',
    note: 'Cura de umbigo e vacina neonatal realizadas', filters: ['todos', 'vacinas'],
  },
  {
    id: '1209', tag: '#1209', category: 'Matriz • 6 anos', breed: 'Nelore Seleção',
    event: 'Vacinação Pendente', eventDate: '22/Mai/2026', diagnosis: 'Febre Aftosa — Reforço',
    cause: 'Dose de reforço não aplicada', location: 'Pasto 12 — Confinamento', vet: 'Drª. Carla (CRMV-MS)',
    status: 'Vacina pendente', statusTone: 'neutral', severity: 'high',
    note: 'Agendado para 24/Mai • Lote com 12 matrizes', filters: ['todos', 'vacinas'],
  },
  {
    id: '0642', tag: '#0642', category: 'Touro • 8 anos', breed: 'Nelore PO — Reprodutor',
    event: 'Atendimento Clínico', eventDate: '08/Mai/2026', diagnosis: 'Claudicação Leve',
    cause: 'Trauma em membro posterior', location: 'Piquete 07 — Recria', vet: 'Dr. Matheus (CRMV-MS)',
    status: 'Alta concedida', statusTone: 'success', severity: 'routine',
    note: 'Anti-inflamatório aplicado • Alta em 10/Mai', filters: ['todos', 'altas'],
  },
];

export const saudeDrawer = {
  title: 'Registrar Baixa / Óbito',
  subtitle: 'Entrada sanitária no prontuário do animal',
  idLabel: 'Brinco / Identificação do Animal *',
  idPlaceholder: 'Ex.: #2904',
  dateLabel: 'Data do Evento *',
  dateValue: '2026-05-18',
  causeLabel: 'Causa Mortis / Diagnóstico *',
  causeOptions: [
    'Pneumonia Neonatal',
    'Diarreia Neonatal',
    'Timpanismo / Meteorismo',
    'Mastite / Úbere',
    'Acidente / Traumatismo',
    'Outra causa (especificar)',
  ],
  severityLabel: 'Classificação',
  severityOptions: ['Rotina', 'Atenção', 'Crítico'],
  vetLabel: 'Veterinário Responsável',
  vetOptions: ['Dr. Matheus (CRMV-MS)', 'Drª. Carla (CRMV-MS)', 'Equipe de Campo'],
  destinationLabel: 'Destino / Isolamento',
  destinationOptions: ['Enfermaria / Retiro', 'Necrópsia realizada', 'Descarte sanitário'],
  checklistTitle: 'Protocolo de Baixa Sanitária',
  checks: [
    'Laudo veterinário anexado',
    'Isolamento do lote realizado',
    'Atualização do inventário do rebanho',
  ],
  notesLabel: 'Observações do Laudo',
  notesPlaceholder: 'Descreva achados clínicos, necrópsia e providências...',
  cancel: 'Cancelar',
  save: 'Salvar Registro Sanitário',
} as const;

export const saudeFooter = {
  showing: 'Mostrando 8 de 14 atendimentos registrados em Mai/2026',
  pages: ['1', '2', 'Próxima'],
} as const;

export const saudeToasts = {
  baixa: ['Baixa Registrada', 'Óbito salvo no prontuário com laudo sanitário e inventário atualizado.', 'report'],
  laudo: ['Laudo Veterinário', 'Necrópsia e histórico clínico do animal disponíveis para consulta.', 'description'],
  treat: ['Atendimento Registrado', 'Tratamento clínico anexado ao prontuário do animal.', 'medical_services'],
  export: ['Relatório Sanitário Gerado', 'Dados de mortalidade e vacinação prontos para PDF ou WhatsApp.', 'file_download'],
  protocol: ['Novo Protocolo Criado', 'Protocolo sanitário adicionado ao calendário da safra.', 'vaccines'],
  check: ['Checklist Atualizado', 'Item do protocolo sanitário marcado.', 'check_circle'],
} as const;

export const saudeProtocoloDrawer = {
  title: 'Novo Protocolo Sanitário',
  subtitle: 'Campanha ou rotina vinculada ao calendário da safra',
  nameLabel: 'Nome do Protocolo *',
  namePlaceholder: 'Ex.: Brucelose - Vacinação, Vermifugação do Lote 38...',
  typeLabel: 'Tipo / Ícone',
  types: [
    { label: 'Vacinação', icon: 'vaccines' },
    { label: 'Vermifugação', icon: 'bug_report' },
    { label: 'Controle de Parasitas', icon: 'coronavirus' },
    { label: 'Protocolo Neonatal', icon: 'child_care' },
    { label: 'Exame / Diagnóstico', icon: 'science' },
    { label: 'Manejo Sanitário', icon: 'health_and_safety' },
  ],
  detailLabel: 'Detalhamento / Cobertura *',
  detailPlaceholder: 'Ex.: 0 de 120 doses aplicadas no Piquete 02',
  nextLabel: 'Próxima Ação / Data *',
  nextPlaceholder: 'Ex.: Início: 05/Jun, Revisão: 12/Jun',
  toneLabel: 'Situação',
  tones: [
    { value: 'neutral', label: 'Rotina' },
    { value: 'warning', label: 'Atenção' },
    { value: 'success', label: 'Em dia' },
  ],
  notesLabel: 'Observações',
  notesPlaceholder: 'Responsável, lote, produto utilizado, orientações...',
  cancel: 'Cancelar',
  save: 'Salvar Protocolo',
} as const;

export const novoRegistro = {
  title: 'Novo Registro',
  subtitle: 'Ações rápidas do manejo',
  footer: 'Atalhos: P • W • L • V • B • C',
  destinations: {
    parto: 'Cria & Bezerros',
    pesagem: 'Pesagens & Engorda',
    vaca: 'Vaca Leiteira',
    ordenha: 'Vaca Leiteira',
    baixa: 'Mortalidade & Saúde',
    custo: 'Lançamento imediato',
  },
} as const;

export const custoRapidoDrawer = {
  title: 'Lançar Custo / Insumo',
  subtitle: 'Vinculado ao prontuário da safra 2025/2026',
  categoryLabel: 'Categoria do Custo *',
  categories: ['Nutrição (58%)', 'Sanidade (18%)', 'Pasto / Operação (24%)'],
  lotLabel: 'Lote / Piquete *',
  lots: [
    'Lote #14 — Confinamento B3',
    'Piquete 02 — Cria e Reposição',
    'Pasto 04 — Maternidade',
    'Lote #38 — Desmama',
  ],
  descriptionLabel: 'Descrição *',
  descriptionPlaceholder: 'Ex.: Ração de transição pós-desmama',
  valueLabel: 'Valor (R$) *',
  valueValue: '1.850,00',
  dateLabel: 'Data do Lançamento',
  dateValue: '2026-05-19',
  recurringLabel: 'Repetir nos próximos 30 dias',
  notesLabel: 'Observações',
  notesPlaceholder: 'Nota fiscal, fornecedor ou observação da equipe...',
  cancel: 'Cancelar',
  save: 'Salvar Lançamento',
} as const;

export interface LeiteRecord {
  readonly id: string;
  readonly tag: string;
  readonly breed: string;
  readonly pasture: string;
  readonly days: string;
  readonly currentMilk: string;
  readonly average305: string;
  readonly composition: string;
  readonly ccs: string;
  readonly lastTest: string;
  readonly status: string;
  readonly statusTone: 'success' | 'warning' | 'error' | 'neutral';
  readonly priority: 'critical' | 'high' | 'routine';
  readonly note: string;
  readonly checks?: readonly boolean[];
  readonly filters: readonly string[];
}

export const leiteHeader = {
  eyebrow: 'MÓDULO DE LACTAÇÃO & ORDENHA • SAFRA 2025/2026 • MAI/2026',
  reference: 'REF: LEI-26/05',
  title: 'Vaca Leiteira',
  description:
    'Controle de ordenha, produção individual, composição do leite e sanidade da glândula mamária, integrado ao prontuário sanitário e ao calendário de partos da safra.',
  actions: [
    { label: '+ Cadastrar Vaca', icon: 'pets', kind: 'cadastrar', variant: 'primary' },
    { label: 'Registrar Ordenha', icon: 'local_drink', kind: 'ordenha', variant: 'neutral' },
    { label: 'Novo Controle Leiteiro', icon: 'science', kind: 'controle', variant: 'neutral' },
    { label: 'Exportar Relatório', icon: 'file_download', kind: 'export', variant: 'neutral' },
  ],
} as const;

export const leiteKpis: readonly EngordaKpi[] = [
  {
    id: 'rebanho', label: 'REBANHO LEITEIRO', value: '120', unit: 'vacas • Safra 25/26', icon: 'pets',
    details: [{ label: 'Em lactação', value: '86 cab.' }, { label: 'Secas / pré-parto', value: '24 / 10' }],
    badge: 'Controle ativo', badgeTone: 'success', progress: 72,
  },
  {
    id: 'producao', label: 'PRODUÇÃO DIÁRIA', value: '2.480', unit: 'litros / dia', icon: 'local_drink',
    details: [{ label: 'Turno manhã', value: '1.390 L' }, { label: 'Turno tarde', value: '1.090 L' }], progress: 82,
  },
  {
    id: 'media', label: 'MÉDIA POR VACA', value: '20,7', unit: 'L / dia', icon: 'monitor_weight',
    details: [{ label: 'Meta da safra', value: '21,5 L' }, { label: 'Média 305 dias', value: '6.312 kg' }],
    badge: '96% da meta', badgeTone: 'success', progress: 96,
  },
  {
    id: 'qualidade', label: 'QUALIDADE DO LEITE', value: '3,8%', unit: 'gordura • 3,2% proteína', icon: 'science',
    details: [{ label: 'CCS médio', value: '198 mil/mL' }, { label: 'Padrão', value: '≤ 400 mil' }],
    badge: 'Dentro do padrão', badgeTone: 'success', progress: 85,
  },
  {
    id: 'atencao-leite', label: 'ATENÇÃO SANITÁRIA', value: '7', unit: 'vacas em acompanhamento', icon: 'health_and_safety',
    details: [{ label: 'Mastite subclínica', value: '2 cab.' }, { label: 'Secagem programada', value: '5 cab.' }],
    badge: 'Revisar antes da ordenha', badgeTone: 'warning',
  },
];

export const leiteBanner = {
  badge: 'CONTROLE LEITEIRO MENSAL • MAI/2026',
  title: 'Prova de Produção — Maio/2026',
  description:
    '86 vacas em lactação foram controladas nas últimas 48 horas. A produção acumulada do mês acompanha a meta da safra e já permite identificar animais abaixo do padrão para ajuste de ração e revisão sanitária.',
  groups: [
    { icon: 'check_circle', label: '86 vacas controladas', meta: 'Última pesagem leiteira em 15/Mai' },
    { icon: 'schedule', label: '12 controles pendentes', meta: 'Priorizar turno da tarde' },
  ],
  progressLabel: 'Meta Mensal de Produção',
  progressValue: '76.880 L de 101.200 L • 76%',
  progress: 76,
  actions: ['Ver Pendências (12)', 'Registrar Ordenha do Dia'],
} as const;

export const leiteBreeds: readonly { readonly label: string; readonly count: string; readonly average: string; readonly width: string; readonly tone: string }[] = [
  { label: 'Holandês', count: '62 vacas', average: '22,4 L/dia', width: '78%', tone: 'bg-primary' },
  { label: 'Jersey', count: '28 vacas', average: '18,9 L/dia', width: '65%', tone: 'bg-secondary' },
  { label: 'Girolando', count: '30 vacas', average: '19,6 L/dia', width: '70%', tone: 'bg-tertiary-container' },
];

export const leiteProtocols: readonly { readonly title: string; readonly detail: string; readonly next: string; readonly icon: string; readonly tone: 'success' | 'warning' | 'neutral' }[] = [
  { title: 'Controle de Mastite', detail: '2 casos subclínicos em acompanhamento', next: 'Revisão: 26/Mai', icon: 'health_and_safety', tone: 'warning' },
  { title: 'Secagem Programada', detail: '5 vacas com último parto previsto', next: 'Início: 02/Jun', icon: 'event', tone: 'warning' },
  { title: 'Qualidade do Leite', detail: 'CCS médio 198 mil/mL', next: 'Próxima análise: 30/Mai', icon: 'science', tone: 'success' },
  { title: 'Colostro Neonatal', detail: 'Protocolo integrado à Cria & Bezerros', next: 'Monitoramento diário', icon: 'child_care', tone: 'success' },
];

export const leiteTabs: readonly { readonly id: string; readonly label: string; readonly badge: string; readonly icon: string }[] = [
  { id: 'todos', label: 'Todas as Vacas', badge: '120', icon: 'list_alt' },
  { id: 'lactacao', label: 'Em Lactação', badge: '86', icon: 'local_drink' },
  { id: 'secas', label: 'Secas', badge: '24', icon: 'pause_circle' },
  { id: 'atencao', label: 'Atenção Sanitária', badge: '7', icon: 'warning' },
  { id: 'parto', label: 'Próximas ao Parto', badge: '10', icon: 'child_care' },
];

export const leiteColumns: readonly string[] = [
  'BRINCO / RAÇA', 'LOTE / PASTO', 'DIAS EM LACTAÇÃO', 'PRODUÇÃO ATUAL',
  'MÉDIA 305D', 'GORDURA / PROTEÍNA', 'CCS', 'ÚLTIMO CONTROLE', 'STATUS', 'AÇÕES',
];

export const leiteRecords: readonly LeiteRecord[] = [
  {
    id: '0871', tag: '#0871', breed: 'Holandês PO', pasture: 'Pasto 04 — Maternidade', days: '142 dias',
    currentMilk: '24,6 L/dia', average305: '7.180 kg', composition: '3,9% / 3,3%', ccs: '186 mil',
    lastTest: '15/Mai/2026', status: 'Em lactação • Atenção mastite', statusTone: 'warning', priority: 'high',
    note: 'Mesmo animal em acompanhamento no módulo Sanidade', filters: ['todos', 'lactacao', 'atencao'],
  },
  {
    id: '1104', tag: '#1104', breed: 'Jersey', pasture: 'Pasto 04 — Maternidade', days: '88 dias',
    currentMilk: '19,2 L/dia', average305: '5.640 kg', composition: '4,6% / 3,6%', ccs: '142 mil',
    lastTest: '15/Mai/2026', status: 'Em lactação', statusTone: 'success', priority: 'routine',
    note: 'Melhor teor de gordura do rebanho', filters: ['todos', 'lactacao'],
  },
  {
    id: '1209', tag: '#1209', breed: 'Girolando F1', pasture: 'Pasto 12 — Leite', days: '210 dias',
    currentMilk: '21,8 L/dia', average305: '6.890 kg', composition: '3,7% / 3,1%', ccs: '220 mil',
    lastTest: '14/Mai/2026', status: 'Em lactação', statusTone: 'success', priority: 'routine',
    note: 'Matriz vinculada ao módulo Cria & Bezerros', filters: ['todos', 'lactacao'],
  },
  {
    id: '0988', tag: '#0988', breed: 'Holandês PO', pasture: 'Pasto 04 — Maternidade', days: '305 dias',
    currentMilk: '12,4 L/dia', average305: '6.420 kg', composition: '3,8% / 3,2%', ccs: '310 mil',
    lastTest: '12/Mai/2026', status: 'Secagem programada', statusTone: 'neutral', priority: 'high',
    note: 'Último parto previsto para 02/Jun', filters: ['todos', 'secas', 'parto'],
  },
  {
    id: '1355', tag: '#1355', breed: 'Jersey', pasture: 'Pasto 12 — Leite', days: '46 dias',
    currentMilk: '22,1 L/dia', average305: '6.120 kg', composition: '4,4% / 3,5%', ccs: '128 mil',
    lastTest: '15/Mai/2026', status: 'Em lactação • Pico', statusTone: 'success', priority: 'routine',
    note: 'Pico de lactação alcançado na 7ª semana', filters: ['todos', 'lactacao'],
  },
  {
    id: '1410', tag: '#1410', breed: 'Holandês PO', pasture: 'Enfermaria / Retiro', days: '176 dias',
    currentMilk: '8,6 L/dia', average305: '5.980 kg', composition: '3,5% / 2,9%', ccs: '680 mil',
    lastTest: '18/Mai/2026', status: 'Mastite clínica', statusTone: 'error', priority: 'critical',
    note: 'Tratamento registrado no módulo Sanidade', filters: ['todos', 'lactacao', 'atencao'],
  },
  {
    id: '1502', tag: '#1502', breed: 'Girolando F1', pasture: 'Pasto 04 — Maternidade', days: '0 dias',
    currentMilk: 'Aguardando parto', average305: '—', composition: '—', ccs: '—',
    lastTest: '18/Mai/2026', status: 'Pré-parto • Colostro', statusTone: 'warning', priority: 'high',
    note: 'Protocolo neonatal integrado à Cria', filters: ['todos', 'parto'],
  },
  {
    id: '0834', tag: '#0834', breed: 'Holandês PO', pasture: 'Pasto 12 — Leite', days: '268 dias',
    currentMilk: '14,2 L/dia', average305: '6.310 kg', composition: '3,8% / 3,2%', ccs: '198 mil',
    lastTest: '13/Mai/2026', status: 'Em lactação • Final', statusTone: 'neutral', priority: 'routine',
    note: 'Encaminhar para secagem após este ciclo', filters: ['todos', 'lactacao', 'secas'],
  },
];

export const leiteDrawer = {
  title: 'Registrar Ordenha do Dia',
  subtitle: 'Total de leite ordenhado no rebanho na data informada',
  dateLabel: 'Data da Ordenha *',
  dateValue: '2026-05-19',
  litersLabel: 'Litros Tirados no Dia *',
  litersValue: '2480',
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

export const leiteControleDrawer = {
  title: 'Novo Controle Leiteiro',
  subtitle: 'Prova de produção individual vinculada ao calendário da safra',
  cowLabel: 'Vaca / Brinco *',
  dateLabel: 'Data do Controle *',
  dateValue: '2026-05-19',
  milkLabel: 'Produção no Controle (L/dia) *',
  milkValue: '20,0',
  fatLabel: 'Gordura (%)',
  fatValue: '3,8',
  proteinLabel: 'Proteína (%)',
  proteinValue: '3,2',
  ccsLabel: 'CCS (mil/mL)',
  ccsValue: '200',
  notesLabel: 'Observações',
  notesPlaceholder: 'Ex.: coleta no turno da manhã, ajuste de dieta, suspeita de mastite...',
  cancel: 'Cancelar',
  save: 'Salvar Controle',
} as const;

export interface OrdenhaDiaria {
  readonly id: string;
  readonly date: string;
  readonly label: string;
  readonly liters: number;
  readonly notes: string;
  readonly checks?: readonly boolean[];
}

const ORDENHA_LITROS: readonly number[] = [
  2480, 2510, 2475, 2495, 2520, 2505, 2488, 2460, 2490, 2515,
  2530, 2500, 2470, 2485, 2525, 2498, 2465, 2508, 2518, 2478,
  2492, 2522, 2502, 2472, 2482, 2512, 2495, 2468, 2500, 2528,
];

const ORDENHA_INICIO = new Date('2026-04-20T12:00:00Z');

export const ordenhasDiarias: readonly OrdenhaDiaria[] = ORDENHA_LITROS.map((liters, index) => {
  const data = new Date(ORDENHA_INICIO);
  data.setUTCDate(ORDENHA_INICIO.getUTCDate() + index);
  const iso = data.toISOString().slice(0, 10);
  const [ano, mes, dia] = iso.split('-');
  return {
    id: `ordenha-${iso}`,
    date: iso,
    label: `${dia}/${mes}/${ano}`,
    liters,
    notes: 'Ordenha registrada no curral leiteiro',
  };
});

export const relatorioOrdenha = {
  eyebrow: 'RELATÓRIO DE PRODUÇÃO • ÚLTIMOS 30 DIAS',
  title: 'Relatório de Ordenha',
  periodLabel: 'Período Analisado',
  period: '20/Abr/2026 → 19/Mai/2026',
  daysLabel: 'Dias Registrados',
  totalLabel: 'Total de Litros no Período',
  averageLabel: 'Média Diária',
  goalLabel: 'Meta do Período',
  goalValue: '74.400 L',
  tableTitle: 'Produção Dia a Dia',
  tableSubtitle: 'Volume total tirado em cada data',
  dateColumn: 'DATA',
  litersColumn: 'LITROS TIRADOS',
  notesColumn: 'OBSERVAÇÃO',
  totalRow: 'TOTAL DO PERÍODO (30 DIAS)',
  complete: 'Período de 30 dias completo',
  missing: 'dias restantes para fechar o período',
  export: 'Exportar Relatório',
} as const;

export const cadastroVacaDrawer = {
  title: 'Cadastrar Vaca Leiteira',
  subtitle: 'Nova matriz vinculada ao rebanho da safra 25/26',
  tagLabel: 'Brinco / Identificação *',
  tagValue: '#1520',
  breedLabel: 'Raça *',
  breeds: ['Holandês PO', 'Jersey', 'Girolando F1'],
  birthLabel: 'Data de Nascimento *',
  birthValue: '2023-04-10',
  pastureLabel: 'Lote / Pasto *',
  pastures: ['Pasto 04 — Maternidade', 'Pasto 12 — Leite', 'Enfermaria / Retiro'],
  statusLabel: 'Situação Reprodutiva *',
  statuses: ['Em lactação', 'Seca', 'Pré-parto'],
  daysLabel: 'Dias em Lactação',
  daysValue: '32',
  milkLabel: 'Produção Inicial (L/dia)',
  milkValue: '21,4',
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

export const leiteFooter = {
  showing: 'Mostrando 8 de 120 vacas do rebanho leiteiro',
  pages: ['1', '2', '3', 'Próxima'],
} as const;

export const leiteToasts = {
  cadastro: ['Vaca Cadastrada', 'Nova matriz leiteira adicionada ao rebanho e vinculada ao prontuário sanitário.', 'pets'],
  ordenha: ['Ordenha do Dia Registrada', 'Volume total do dia salvo no relatório de produção.', 'local_drink'],
  relatorio: ['Relatório Leiteiro Atualizado', 'Produção dos 30 dias recalculada com o novo registro.', 'calendar_month'],
  controle: ['Controle Leiteiro Criado', 'Nova prova de produção adicionada ao calendário da safra.', 'science'],
  export: ['Relatório Leiteiro Gerado', 'Dados de produção e qualidade prontos para PDF ou WhatsApp.', 'file_download'],
  detail: ['Ficha da Vaca', 'Histórico de ordenhas, partos e prontuário sanitário.', 'badge'],
  pending: ['Controles Pendentes', '12 vacas aguardando pesagem leiteira no turno da tarde.', 'schedule'],
  check: ['Qualidade Atualizada', 'Item do controle de ordenha marcado.', 'check_circle'],
} as const;

export const notFound = {
  title: 'Página não encontrada',
  description: 'O módulo solicitado ainda não está disponível nesta safra.',
  action: 'Voltar para a Visão Geral',
} as const;
