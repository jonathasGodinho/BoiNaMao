import { useEffect, useState, type ReactNode } from 'react';
import { usePermissoes, type Exige } from '../../hooks/usePermissoes';
import { plural } from '../../utils/numeros';
import { Icon } from './Icon';
import { Pagination } from './Pagination';

export interface Coluna<T> {
  readonly titulo: string;
  readonly celula: (item: T) => ReactNode;
}

export interface AcaoLinha {
  readonly label: string;
  readonly icon: string;
  readonly onClick: () => void;
  readonly tom?: 'principal' | 'perigo';
  /** Sem isto, a ação é de lançar e some para quem só consulta. */
  readonly exige?: Exige;
}

export interface DataTableProps<T> {
  readonly itens: readonly T[];
  readonly chave: (item: T) => string;
  /** A primeira coluna identifica o registro e vira o título do cartão no celular. */
  readonly colunas: readonly Coluna<T>[];
  readonly acoes?: (item: T) => readonly AcaoLinha[];
  readonly vazio: string;
  readonly nome: readonly [um: string, varios: string];
  readonly rodape?: ReactNode;
  /** Registros cadastrados há pouco: vão para o topo, destacados, e a lista volta para a página 1. */
  readonly destaque?: (item: T) => boolean;
  /** Texto do selo dos destacados. */
  readonly selo?: string;
}

const POR_PAGINA = 8;

const Selo = ({ texto }: { readonly texto: string }) => (
  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-tertiary-fixed px-2 py-0.5 font-label-sm text-label-sm text-on-tertiary-fixed">
    <Icon name="new_releases" size={16} />
    {texto}
  </span>
);

const TOM: Readonly<Record<string, string>> = {
  principal: 'bg-primary text-on-primary hover:bg-primary/90',
  perigo: 'bg-surface-container-low text-error hover:bg-surface-container',
  normal: 'bg-surface-container-low text-primary hover:bg-surface-container',
};

const Acoes = ({ acoes }: { readonly acoes: readonly AcaoLinha[] }) => (
  <div className="flex flex-wrap gap-1.5">
    {acoes.map((acao) => (
      <button
        key={acao.label}
        type="button"
        onClick={acao.onClick}
        className={`inline-flex min-h-11 items-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 font-label-sm text-label-sm transition-colors ${TOM[acao.tom ?? 'normal']}`}
      >
        <Icon name={acao.icon} size={18} />
        {acao.label}
      </button>
    ))}
  </div>
);

/** Tabela em telas largas e cartões no celular e no tablet, sem rolagem para o lado. */
export const DataTable = <T,>({ itens: todos, chave, colunas, acoes: todasAcoes, vazio, nome, rodape, destaque, selo = 'Acabou de cadastrar' }: DataTableProps<T>) => {
  const pode = usePermissoes();
  const [page, setPage] = useState(1);
  const marcados = destaque ? todos.filter(destaque) : [];
  const itens = marcados.length > 0 && destaque ? [...marcados, ...todos.filter((item) => !destaque(item))] : todos;
  const novos = marcados.map(chave).join('|');
  // Cadastrou agora: mostra a primeira página, onde o registro novo está.
  useEffect(() => { if (novos) setPage(1); }, [novos]);
  const ehNovo = (item: T): boolean => marcados.includes(item);
  const totalPages = Math.max(1, Math.ceil(itens.length / POR_PAGINA));
  const atual = Math.min(page, totalPages);
  const visiveis = itens.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA);
  const [principal, ...demais] = colunas;
  const permitidas = (item: T): readonly AcaoLinha[] => (todasAcoes?.(item) ?? []).filter((acao) => pode(acao.exige));
  const acoes = visiveis.some((item) => permitidas(item).length > 0) ? permitidas : undefined;

  return (
    <section className="card-surface overflow-hidden">
      {itens.length === 0 && <p className="px-space-md py-10 text-center font-body-md text-body-md text-on-surface-variant">{vazio}</p>}

      {itens.length > 0 && (
        <>
          <table className="hidden w-full border-collapse text-left xl:table">
            <thead>
              <tr className="bg-surface-container-low font-label-sm text-label-sm text-on-surface-variant">
                {colunas.map((coluna) => <th key={coluna.titulo} className="px-3 py-3">{coluna.titulo}</th>)}
                {acoes && <th className="px-3 py-3">Ações</th>}
              </tr>
            </thead>
            <tbody className="font-body-md text-body-md text-on-surface">
              {visiveis.map((item) => (
                <tr key={chave(item)} data-novo={ehNovo(item) || undefined} className={`border-t border-outline-variant/30 ${ehNovo(item) ? 'bg-tertiary-fixed/25' : 'hover:bg-surface-container-low/60'}`}>
                  {colunas.map((coluna, indice) => (
                    <td key={coluna.titulo} className="px-3 py-3 align-top">
                      {indice === 0 && ehNovo(item) ? <span className="flex flex-col gap-1"><Selo texto={selo} />{coluna.celula(item)}</span> : coluna.celula(item)}
                    </td>
                  ))}
                  {acoes && <td className="px-3 py-2.5 align-top"><Acoes acoes={acoes(item)} /></td>}
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="divide-y divide-outline-variant/30 xl:hidden">
            {visiveis.map((item) => (
              <li key={chave(item)} data-novo={ehNovo(item) || undefined} className={`flex flex-col gap-space-sm p-space-md font-body-md text-body-md text-on-surface ${ehNovo(item) ? 'bg-tertiary-fixed/25' : ''}`}>
                {ehNovo(item) && <Selo texto={selo} />}
                {principal.celula(item)}
                <dl className="grid grid-cols-2 gap-space-sm sm:grid-cols-3">
                  {demais.map((coluna) => (
                    <div key={coluna.titulo} className="min-w-0">
                      <dt className="font-body-sm text-body-sm text-on-surface-variant">{coluna.titulo}</dt>
                      <dd className="break-words">{coluna.celula(item)}</dd>
                    </div>
                  ))}
                </dl>
                {acoes && <Acoes acoes={acoes(item)} />}
              </li>
            ))}
          </ul>
        </>
      )}

      {(itens.length > 0 || rodape) && (
        <div className="flex flex-col items-center justify-between gap-space-sm bg-surface-container-low px-space-md py-3 font-body-sm text-body-sm text-on-surface-variant sm:flex-row">
          <span>
            {totalPages > 1 ? `Mostrando ${visiveis.length} de ${plural(itens.length, nome[0], nome[1])}` : plural(itens.length, nome[0], nome[1])}
            {rodape && <> • {rodape}</>}
          </span>
          {totalPages > 1 && <Pagination page={atual} totalPages={totalPages} onPage={setPage} />}
        </div>
      )}
    </section>
  );
};

export interface DuplaProps {
  readonly cima: ReactNode;
  readonly baixo?: ReactNode;
  readonly forte?: boolean;
}

/** Valor e complemento, um embaixo do outro. */
export const Dupla = ({ cima, baixo, forte = false }: DuplaProps) => (
  <span className="flex flex-col">
    <span className={forte ? 'font-label-md text-label-md font-semibold text-primary' : ''}>{cima}</span>
    {baixo && <span className="font-body-sm text-body-sm text-on-surface-variant">{baixo}</span>}
  </span>
);

export default DataTable;
