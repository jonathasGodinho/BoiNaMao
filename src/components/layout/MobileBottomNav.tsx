import { NavLink, useLocation } from 'react-router-dom';
import { navigation } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface MobileBottomNavProps {
  readonly onMore: () => void;
}

const ATALHOS = [
  { path: '/', label: 'Inicio', icon: 'grid_view' },
  { path: '/cria-bezerros', label: 'Cria', icon: 'pets' },
  { path: '/vaca-leiteira', label: 'Leite', icon: 'local_drink' },
  { path: '/pesagens-engorda', label: 'Engorda', icon: 'scale' },
] as const;

const classeItem = ({ isActive }: { readonly isActive: boolean }): string =>
  `flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 transition-colors ${
    isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
  }`;

export const MobileBottomNav = ({ onMore }: MobileBottomNavProps) => {
  const location = useLocation();

  return (
    <nav
      data-testid="mobile-bottom-nav"
      aria-label="Navegacao inferior"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-outline-variant/30 bg-surface-container-lowest/95 pb-safe backdrop-blur-xl lg:hidden"
    >
      {ATALHOS.map((item) => (
        <NavLink key={item.path} to={item.path} end={item.path === '/'} className={classeItem}>
          <span className={`flex h-7 w-11 items-center justify-center rounded-full ${location.pathname === item.path ? 'bg-secondary-fixed/60' : ''}`}>
            <Icon name={item.icon} size={22} />
          </span>
          <span className="font-label-sm text-label-sm font-semibold">{item.label}</span>
        </NavLink>
      ))}
      <button
        type="button"
        onClick={onMore}
        aria-label={`Abrir menu completo (${navigation.length} secoes)`}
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