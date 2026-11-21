import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { brand, navigation, profile } from '../../data/mockData';
import { useAppSettings } from '../../hooks/useAppSettings';
import { useAppToast } from '../../hooks/useAppToast';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import { Icon } from '../ui/Icon';

export interface AppSidebarProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onLogout: () => void;
}

export const AppSidebar = ({ open, onClose, onLogout }: AppSidebarProps) => {
  const { settings } = useAppSettings();
  const { showToast } = useAppToast();
  const { offline, pending, syncPending, toggleOffline } = useOfflineSync();
  const [logoFailed, setLogoFailed] = useState(false);

  const alternarOffline = () => {
    const ativar = !offline;
    toggleOffline();
    showToast(
      'Modo Curral',
      ativar
        ? 'Offline ativado: novos lançamentos ficarão pendentes neste dispositivo.'
        : 'Online ativado: as pendências permanecem até sincronizar.',
      ativar ? 'offline_pin' : 'cloud_done',
    );
  };

  const sincronizar = () => {
    const total = syncPending();
    if (total > 0) showToast('Sincronização concluída', `${total} lançamento(s) sincronizado(s) neste dispositivo e removido(s) da fila.`, 'cloud_done');
  };

  return (
    <>
      <button
        type="button"
        aria-label="Fechar menu de navegação"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-inverse-surface/50 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed left-0 top-0 z-50 flex h-[100dvh] w-[min(19rem,86vw)] flex-col justify-between bg-surface-container-lowest shadow-elevated transition-transform duration-300 ease-out lg:h-screen lg:w-72 lg:translate-x-0 lg:shadow-subtle ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="px-space-lg pt-space-lg pb-space-md flex flex-col gap-space-xs">
            <div className="flex items-center justify-between gap-space-sm">
              <Link to="/" onClick={onClose} className="flex items-center gap-space-sm group min-w-0">
                {logoFailed ? (
                  <span className="h-8 w-8 shrink-0 rounded-lg bg-primary text-on-primary flex items-center justify-center">
                    <Icon name="pets" size={20} />
                  </span>
                ) : (
                  <img
                    src={brand.logoUrl}
                    alt={brand.logoAlt}
                    className="h-8 w-auto max-w-[7rem] shrink-0 object-contain"
                    onError={() => setLogoFailed(true)}
                  />
                )}
                <span className="flex flex-col min-w-0">
                  <span className="font-headline-sm text-headline-sm text-primary tracking-tight truncate">{brand.name}</span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant font-normal truncate">{brand.tagline}</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar menu"
                className="w-11 h-11 shrink-0 rounded-lg bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center lg:hidden"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            <span className="mt-space-sm inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold w-fit max-w-full truncate">
              <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-secondary" />
              {settings.farmName}
            </span>
          </div>

          <nav className="flex-1 px-space-md py-space-sm space-y-1 overflow-y-auto overscroll-contain" aria-label="Navegação principal">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex min-h-11 items-center justify-between px-space-md py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary text-on-primary font-semibold shadow-soft'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`
                }
              >
                <span className="flex items-center gap-space-sm">
                  <Icon name={item.icon} size={20} />
                  <span className="font-label-md text-label-md">{item.label}</span>
                </span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-label-sm font-bold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-space-md m-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-sm">
          <div className="flex items-center justify-between gap-space-sm">
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">{profile.activeHerd}</span>
            <span className="font-code-tabular font-bold text-primary text-label-sm shrink-0">{profile.activeHerdValue}</span>
          </div>
          <div className="h-px w-full bg-surface-variant" />
          <div className="flex items-center justify-between gap-space-xs text-secondary">
            <span className="flex items-center gap-space-xs min-w-0">
              <Icon name={offline ? 'cloud_off' : 'cloud_done'} size={18} className="shrink-0" />
              <span className="font-body-sm text-body-sm truncate">{offline ? 'Registrando no dispositivo' : profile.network}</span>
            </span>
            {pending.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-code-tabular font-bold text-label-sm shrink-0">
                {pending.length}
              </span>
            )}
          </div>
          {pending.length > 0 && (
            <span className="font-body-sm text-body-sm text-tertiary">
              {pending.length} lançamento(s) aguardando sincronização
            </span>
          )}
          <button
            type="button"
            onClick={alternarOffline}
            className="w-full min-h-11 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-surface-container-highest hover:bg-surface-container-high text-primary hover:text-on-surface font-label-md text-label-md transition-colors"
          >
            <Icon name="offline_pin" size={18} />
            {offline ? 'Modo Curral Ativo' : profile.offlineMode}
          </button>
          {pending.length > 0 && (
            <button
              type="button"
              onClick={sincronizar}
              disabled={offline}
              title={offline ? 'Desative o Modo Curral para sincronizar' : 'Enviar pendências'}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-label-md text-label-md transition-colors"
            >
              <Icon name="cloud_sync" size={18} />
              Sincronizar {pending.length} pendente(s)
            </button>
          )}
          <button
            type="button"
            onClick={() => { onLogout(); onClose(); }}
            className="w-full min-h-11 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-surface-container text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label-md text-label-md transition-colors"
          >
            <Icon name="logout" size={18} />
            Sair do sistema
          </button>
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;