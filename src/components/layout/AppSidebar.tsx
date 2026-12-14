import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { brand, itemDoMenu, navigation, profile } from '../../data/mockData';
import { useAppSettings } from '../../hooks/useAppSettings';
import { useDadosFazenda } from '../../hooks/useDadosFazenda';
import { usePermissoes } from '../../hooks/usePermissoes';
import { situacaoEnvio, useOfflineSync } from '../../hooks/useOfflineSync';
import { contarRebanho } from '../../utils/gado';
import { resumoCrias } from '../../utils/indicadores';
import { Icon } from '../ui/Icon';

export interface AppSidebarProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onLogout: () => void;
}

export const AppSidebar = ({ open, onClose, onLogout }: AppSidebarProps) => {
  const { settings } = useAppSettings();
  const envio = useOfflineSync();
  const pode = usePermissoes();
  const { comConta, enviando, enviarAgora, pendentes, semInternet } = envio;
  const situacao = situacaoEnvio(envio);
  const dados = useDadosFazenda();
  const ativo = itemDoMenu(useLocation().pathname);
  const naFila = resumoCrias(dados.crias).fila.length;
  const [logoFailed, setLogoFailed] = useState(false);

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

          <nav className="flex-1 px-space-md py-space-sm space-y-0.5 overflow-y-auto overscroll-contain" aria-label="Navegação principal">
            {navigation.filter((item) => pode(item.exige ?? 'consulta')).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                aria-current={item === ativo ? 'page' : undefined}
                className={`flex min-h-12 items-center justify-between px-space-md py-2 rounded-lg transition-colors ${
                  item === ativo
                    ? 'bg-primary text-on-primary font-semibold shadow-soft'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="flex items-center gap-space-sm">
                  <Icon name={item.icon} size={22} />
                  <span className="font-label-md text-label-md">{item.label}</span>
                </span>
                {item.path === '/cria-bezerros' && naFila > 0 && (
                  <span title={`${naFila} na fila da desmama`} className="px-1.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-label-sm font-bold">
                    {naFila}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-space-md m-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-sm">
          <div className="flex items-center justify-between gap-space-sm">
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">{profile.activeHerd}</span>
            <span className="font-code-tabular font-bold text-primary text-label-sm shrink-0">{contarRebanho(dados)} cab.</span>
          </div>
          <div className="h-px w-full bg-surface-variant" />
          <div className="flex items-center justify-between gap-space-xs text-secondary">
            <span className="flex items-center gap-space-xs min-w-0">
              <Icon name={situacao.icone} size={18} className="shrink-0" />
              <span className="font-body-sm text-body-sm truncate">{situacao.titulo}</span>
            </span>
          </div>
          <span className="font-body-sm text-body-sm text-on-surface-variant">{situacao.detalhe}</span>
          {comConta && pendentes > 0 && !semInternet && (
            <button
              type="button"
              onClick={() => void enviarAgora()}
              disabled={enviando}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 font-label-md text-label-md transition-colors"
            >
              <Icon name="cloud_sync" size={18} />
              {enviando ? 'Enviando...' : 'Enviar agora'}
            </button>
          )}
          <Link
            to="/configuracoes"
            onClick={onClose}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-surface-container-highest px-3 py-2 font-label-md text-label-md text-primary sm:hidden"
          >
            <Icon name="settings" size={18} />
            Configurações
          </Link>
          <button
            type="button"
            onClick={() => { onLogout(); onClose(); }}
            className="w-full min-h-11 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-surface-container text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label-md text-label-md transition-colors"
          >
            <Icon name={comConta ? 'logout' : 'login'} size={18} />
            {comConta ? 'Sair do sistema' : 'Entrar com minha conta'}
          </button>
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;