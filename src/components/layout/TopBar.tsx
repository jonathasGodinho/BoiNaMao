import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { brand, novoRegistro, profile, quickActions } from '../../data/mockData';
import { useAppSettings } from '../../hooks/useAppSettings';
import { usePermissoes } from '../../hooks/usePermissoes';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { Icon } from '../ui/Icon';
import { BuscaAnimal } from './BuscaAnimal';

export interface TopBarProps {
  readonly dados: DadosFazenda;
  readonly onAnimal: (brinco: string) => void;
  readonly dark: boolean;
  readonly onThemeToggle: () => void;
  readonly onQuickAction: (id: string) => void;
  readonly onMenuOpen: () => void;
}

const VARIANT_TONES: Readonly<Record<string, string>> = {
  primary: 'bg-secondary-fixed text-on-secondary-fixed-variant',
  neutral: 'bg-surface-container text-on-surface-variant',
  error: 'bg-error-container text-on-error-container',
  tertiary: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
};

const iniciais = (nome: string): string => nome
  .trim()
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((parte) => parte[0]?.toUpperCase() ?? '')
  .join('') || 'US';

export const TopBar = ({ dados, onAnimal, dark, onThemeToggle, onQuickAction, onMenuOpen }: TopBarProps) => {
  const { settings } = useAppSettings();
  const { pathname } = useLocation();
  const pode = usePermissoes();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [settings.userPhoto]);

  const handleAction = (id: string) => {
    setMenuOpen(false);
    onQuickAction(id);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-40 h-16 bg-surface/90 backdrop-blur-xl shadow-subtle lg:left-72">
      <div className="flex h-16 w-full items-center justify-between gap-space-sm px-space-md sm:px-space-lg lg:px-space-xl">
        <div className="flex min-w-0 items-center gap-space-sm sm:gap-space-md lg:hidden">
          <button
            type="button"
            onClick={onMenuOpen}
            aria-label="Abrir menu de navegação"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant hover:text-primary"
          >
            <Icon name="menu" size={22} />
          </button>
          <span className="truncate font-headline-sm text-headline-sm text-primary">{brand.name}</span>
        </div>

        <div className="flex shrink-0 items-center gap-space-sm lg:flex-1">
          <div className="lg:mr-auto"><BuscaAnimal dados={dados} onEscolher={onAnimal} /></div>
          <button
            type="button"
            onClick={onThemeToggle}
            className="h-11 w-11 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center transition-colors"
            aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            <Icon name={dark ? 'light_mode' : 'dark_mode'} size={20} />
          </button>

          {pathname !== '/' && pode() && <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={profile.newRecord}
              className="h-11 bg-primary hover:bg-primary/90 text-on-primary hover:text-on-primary-container px-space-sm sm:px-space-md py-2 rounded-lg font-label-md text-label-md font-semibold shadow-soft transition-colors flex items-center gap-1.5"
            >
              <Icon name="add_circle" size={20} />
              <span className="hidden sm:inline">{profile.newRecord}</span>
              <Icon name={menuOpen ? 'arrow_drop_up' : 'arrow_drop_down'} size={18} className="hidden sm:inline" />
            </button>

            {menuOpen && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-5rem)] overflow-y-auto bg-surface-container-lowest rounded-xl shadow-elevated border border-outline-variant/30 p-space-sm z-50">
                <div className="px-space-sm pb-space-sm border-b border-surface-variant">
                  <span className="font-headline-sm text-headline-sm text-primary font-bold">{novoRegistro.title}</span>
                  <span className="block font-body-sm text-body-sm text-on-surface-variant">{novoRegistro.subtitle}</span>
                </div>
                <div className="flex flex-col gap-1 py-space-sm">
                  {quickActions.filter((action) => pode(action.exige)).map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleAction(action.id)}
                      className="flex items-center gap-space-sm p-2 rounded-lg hover:bg-surface-container-low text-left transition-colors min-h-11"
                    >
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${VARIANT_TONES[action.variant]}`}>
                        <Icon name={action.icon} size={20} />
                      </span>
                      <span className="flex flex-col flex-1 min-w-0">
                        <span className="font-label-md text-label-md text-primary font-semibold">{action.title}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{action.subtitle}</span>
                      </span>
                      <span className="hidden sm:flex flex-col items-end gap-0.5">
                        <span className="font-code-tabular font-bold text-label-sm px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">{action.shortcut}</span>
                        <span className="font-body-sm text-body-sm text-secondary text-right">{novoRegistro.destinations[action.id as keyof typeof novoRegistro.destinations]}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="px-space-sm pt-space-sm border-t border-surface-variant font-body-sm text-body-sm text-on-surface-variant">
                  {novoRegistro.footer}
                </div>
              </div>
            )}
          </div>}

          <div className="hidden md:block h-6 w-px bg-surface-variant" />
          <Link to="/configuracoes" title="Configurações" aria-label="Configurações" className="hidden min-h-11 items-center gap-space-sm rounded-lg px-2 hover:bg-surface-container sm:flex">
            {avatarFailed ? (
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-sm font-bold">
                {iniciais(settings.userName)}
              </span>
            ) : (
              <img
                src={settings.userPhoto}
                alt={`Foto de ${settings.userName}`}
                className="w-8 h-8 rounded-full object-cover"
                onError={() => setAvatarFailed(true)}
              />
            )}
            <div className="hidden md:flex flex-col leading-tight">
              <span className="font-label-md text-label-md font-semibold text-primary">{settings.userName}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Configurações</span>
            </div>
            <Icon name="settings" size={22} className="text-on-surface-variant" />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default TopBar;