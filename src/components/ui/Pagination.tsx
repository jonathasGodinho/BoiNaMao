import { Icon } from './Icon';

export interface PaginationProps {
  readonly page: number;
  readonly totalPages: number;
  readonly onPage: (page: number) => void;
}

const pageItems = (page: number, totalPages: number): readonly (number | '...')[] => {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

  const current = Math.min(Math.max(page, 1), totalPages);
  const inicio = Math.max(2, current - 1);
  const fim = Math.min(totalPages - 1, current + 1);
  const items: (number | '...')[] = [1];

  if (inicio > 2) items.push('...');
  for (let value = inicio; value <= fim; value += 1) items.push(value);
  if (fim < totalPages - 1) items.push('...');
  items.push(totalPages);
  return items;
};

export const Pagination = ({ page, totalPages, onPage }: PaginationProps) => {
  const atual = Math.min(Math.max(page, 1), totalPages);

  return (
    <div className="flex flex-wrap items-center justify-center gap-1">
      <button
        type="button"
        disabled={atual <= 1}
        onClick={() => onPage(atual - 1)}
        className="w-11 h-11 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
        aria-label="Página anterior"
      >
        <Icon name="chevron_left" size={22} />
      </button>
      {pageItems(atual, totalPages).map((item, index) => item === '...' ? (
        <span key={`dots-${index}`} className="text-outline-variant px-1">...</span>
      ) : (
        <button
          key={item}
          type="button"
          onClick={() => onPage(item)}
          className={`min-h-11 min-w-11 px-2 rounded-lg font-code-tabular text-label-sm ${
            atual === item ? 'bg-primary text-on-primary font-bold' : 'text-on-surface-variant hover:bg-surface-container'
          }`}
          aria-current={atual === item ? 'page' : undefined}
        >
          {item}
        </button>
      ))}
      <button
        type="button"
        disabled={atual >= totalPages}
        onClick={() => onPage(atual + 1)}
        className="w-11 h-11 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container disabled:opacity-40"
        aria-label="Próxima página"
      >
        <Icon name="chevron_right" size={22} />
      </button>
    </div>
  );
};

export default Pagination;
