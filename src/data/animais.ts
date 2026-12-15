/** Animais que não nasceram no sistema nem são vacas leiteiras: cadastrados direto na tela Rebanho. */
export type TipoAnimal = 'novilha' | 'matriz' | 'touro' | 'garrote' | 'boi' | 'outro';

export const TIPOS_ANIMAL: Readonly<Record<TipoAnimal, string>> = {
  novilha: 'Novilha',
  matriz: 'Matriz',
  touro: 'Touro',
  garrote: 'Garrote',
  boi: 'Boi',
  outro: 'Outro',
};

export interface AnimalCadastrado {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly brinco: string;
  readonly tipo: TipoAnimal;
  readonly raca: string;
  /** AAAA-MM-DD; vazio quando a fazenda não sabe. */
  readonly nascimento?: string;
  /** O nascimento foi calculado pela idade aproximada (animal comprado), não é a data certa. */
  readonly nascimentoAprox?: boolean;
  readonly peso: number | null;
  readonly pesoData?: string;
  readonly local: string;
  readonly nota: string;
}

/** Animais reunidos para saber o lucro do grupo. Quem já foi vendido continua no lote, para a conta fechar. */
export interface Lote {
  readonly id: string;
  readonly exemplo?: boolean;
  readonly nome: string;
  readonly animais: readonly string[];
}

/** Custo que não é de um lote nem de um animal. */
export const CUSTO_GERAL = 'Fazenda toda';

export const lotesIniciais: readonly Lote[] = [
  { id: 'ex-lote-1', exemplo: true, nome: 'Confinamento B3', animais: ['#3188', '#3176', '#3140', '#5101', '#5102', '#1188'] },
];
