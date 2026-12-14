import { Link, useLocation } from 'react-router-dom';
import { itemDoMenu, navigation } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface MobileBottomNavProps {
  readonly onMore: () => void;
}

/** Os mais usados no curral; o resto fica em "Mais". */
const ATALHOS = navigation.filter((item) => ['/', '/cria-bezerros', '/vaca-leiteira', '/pesagens-engorda'].includes(item.path));

const classeItem = (isActive: boolean): string =>
  `flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${
    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
  }`;

export const MobileBottomNav = ({ onMore }: MobileBottomNavProps) => {
  const ativo = itemDoMenu(useLocation().pathname);

  return (
    <nav
      data-testid="mobile-bottom-nav"
      aria-label="Navegação inferior"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-outline-variant/30 bg-surface-container-lowest/95 pb-safe backdrop-blur-xl lg:hidden"
    >
      {ATALHOS.map((item) => (
        <Link key={item.path} to={item.path} aria-current={item === ativo ? 'page' : undefined} className={classeItem(item === ativo)}>
          <span className={`flex h-7 w-11 items-center justify-center rounded-full ${item === ativo ? 'bg-secondary-container' : ''}`}>
            <Icon name={item.icon} size={22} />
          </span>
          <span className="font-label-sm text-label-sm font-semibold">{item.label}</span>
        </Link>
      ))}
      <button
        type="button"
        onClick={onMore}
        aria-label={`Abrir menu completo (${navigation.length} seções)`}
        className="flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-on-surface-variant transition-colors hover:text-on-surface"
      >
        <span className="flex h-7 w-11 items-center justify-center rounded-full">
          <Icon name="menu" size={22} />
        </span>
        <span className="font-label-sm text-label-sm font-semibold">Mais</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;