import { Link, useLocation } from 'react-router-dom';
import { itemDoMenu } from '../../data/mockData';

/** Telas que ficam dentro do mesmo item do menu, como Crias e Desmama. */
export const AbasDaArea = ({ avisos }: { readonly avisos: Readonly<Record<string, number>> }) => {
  const { pathname } = useLocation();
  const area = itemDoMenu(pathname);
  if (!area?.partes) return null;
  return (
    <nav aria-label={`Telas de ${area.label}`} className="mb-space-md flex gap-space-sm border-b border-outline-variant/50">
      {area.partes.map((parte) => {
        const ativa = parte.path === pathname;
        const aviso = avisos[parte.path] ?? 0;
        return (
          <Link
            key={parte.path}
            to={parte.path}
            aria-current={ativa ? 'page' : undefined}
            className={`-mb-px flex min-h-12 items-center gap-2 border-b-4 px-space-md font-label-md text-label-md ${ativa ? 'border-primary text-primary' : 'border-transparent text-on-surface-variant hover:text-on-surface'}`}
          >
            {parte.label}
            {aviso > 0 && <span className="rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm font-bold text-on-tertiary-fixed">{aviso}</span>}
          </Link>
        );
      })}
    </nav>
  );
};

export default AbasDaArea;
