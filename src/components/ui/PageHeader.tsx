import { usePermissoes, type Exige } from '../../hooks/usePermissoes';
import { Icon } from './Icon';

export interface AcaoCabecalho {
  readonly label: string;
  readonly icon: string;
  readonly onClick: () => void;
  /** Sem isto, a ação é de lançar e some para quem só consulta. */
  readonly exige?: Exige;
}

export interface PageHeaderProps {
  readonly titulo: string;
  readonly descricao: string;
  /** A primeira ação é a principal da tela. */
  readonly acoes?: readonly AcaoCabecalho[];
}

export const PageHeader = ({ titulo, descricao, acoes: todas = [] }: PageHeaderProps) => {
  const pode = usePermissoes();
  const acoes = todas.filter((acao) => pode(acao.exige));

  return (
  <header className={`flex flex-col gap-space-md ${acoes.length > 3 ? '' : 'xl:flex-row xl:items-end xl:justify-between'}`}>
    <div className="min-w-0">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary sm:font-headline-lg sm:text-headline-lg">{titulo}</h1>
      <p className="mt-1 max-w-2xl font-body-md text-body-md text-on-surface-variant">{descricao}</p>
    </div>
    <div className="flex shrink-0 flex-wrap gap-space-sm">
      {acoes.map((acao, index) => (
        <button
          key={acao.label}
          type="button"
          onClick={acao.onClick}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 py-2.5 font-label-md text-label-md transition-colors ${
            index === 0 ? 'bg-primary text-on-primary hover:bg-primary/90' : 'bg-surface-container-lowest text-primary shadow-sm hover:bg-surface-container'
          }`}
        >
          <Icon name={acao.icon} size={18} />
          {acao.label}
        </button>
      ))}
    </div>
  </header>
  );
};

export default PageHeader;
