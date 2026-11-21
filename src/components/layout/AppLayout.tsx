import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { TopBar } from './TopBar';
import { CustoRapidoDrawer, type CustoRapidoPayload } from './CustoRapidoDrawer';
import { Toast } from '../ui/Toast';
import { Icon } from '../ui/Icon';
import { useTheme } from '../../hooks/useTheme';
import { useAppFilters } from '../../hooks/useAppFilters';
import { useAppToast } from '../../hooks/useAppToast';
import { useRegistroOffline } from '../../hooks/useOfflineSync';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useAuth } from '../../hooks/useAuth';

export interface AppLayoutProps {
  readonly children?: never;
}

const QUICK_ROUTES: Readonly<Record<string, string>> = {
  parto: '/cria-bezerros?acao=parto',
  pesagem: '/pesagens-engorda?acao=pesagem',
  baixa: '/mortalidade-saude?acao=baixa',
  vaca: '/vaca-leiteira?acao=cadastrar',
  ordenha: '/vaca-leiteira?acao=ordenha',
};

export const AppLayout = () => {
  const { dark, toggle } = useTheme();
  const { sair } = useAuth();
  const { setHarvest } = useAppFilters();
  const { toast, showToast, hideToast } = useAppToast();
  const registrar = useRegistroOffline();
  const navigate = useNavigate();
  const location = useLocation();
  const [costOpen, setCostOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ultimoCusto, setUltimoCusto] = usePersistentState<CustoRapidoPayload | null>('boinamao-ultimo-custo', null);

  const handleQuickAction = useCallback((id: string) => {
    const route = QUICK_ROUTES[id];
    if (route) {
      navigate(route);
      return;
    }
    if (id === 'custo') setCostOpen(true);
  }, [navigate]);

  const shortcuts = useMemo(() => ({
    P: () => handleQuickAction('parto'),
    W: () => handleQuickAction('pesagem'),
    B: () => handleQuickAction('baixa'),
    C: () => handleQuickAction('custo'),
    L: () => handleQuickAction('ordenha'),
    V: () => handleQuickAction('vaca'),
  }), [handleQuickAction]);

  useKeyboardShortcuts({ shortcuts });

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = anterior; };
  }, [sidebarOpen]);

  useEffect(() => {
    const listener = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      handleQuickAction(detail);
    };
    window.addEventListener('boinamao:quick-action', listener);
    return () => window.removeEventListener('boinamao:quick-action', listener);
  }, [handleQuickAction]);

  return (
    <div className="min-h-screen bg-surface">
      <AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={sair} />
      <div className="flex flex-col min-h-screen lg:pl-72">
        <TopBar
          dark={dark}
          onThemeToggle={toggle}
          onQuickAction={handleQuickAction}
          onHarvestChange={setHarvest}
          onMenuOpen={() => setSidebarOpen(true)}
          onLogout={sair}
        />
        <main className="w-full flex-1 bg-surface px-space-md pb-20 pt-16 sm:px-space-lg lg:px-space-xl lg:pb-0">
          <div className="flex flex-col w-full pb-space-2xl pt-space-md lg:pt-space-lg">
            {ultimoCusto && (
              <div className="mb-space-md flex flex-wrap items-center gap-space-sm px-space-md py-2.5 rounded-lg bg-secondary-fixed/50 text-on-secondary-fixed-variant">
                <Icon name="receipt_long" size={18} />
                <span className="font-label-md text-label-md font-semibold">Último custo registrado:</span>
                <span className="font-body-sm text-body-sm">{ultimoCusto.description || ultimoCusto.category} • {ultimoCusto.lot}</span>
                <span className="font-code-tabular font-bold text-primary sm:ml-auto">R$ {ultimoCusto.value}</span>
              </div>
            )}
            <Outlet />
          </div>
        </main>
      </div>
      <MobileBottomNav onMore={() => setSidebarOpen(true)} />
      <Toast visible={toast.visible} title={toast.title} message={toast.message} icon={toast.icon} onClose={hideToast} />
      <CustoRapidoDrawer
        open={costOpen}
        onClose={() => setCostOpen(false)}
        onSave={(payload) => {
          setUltimoCusto(payload);
          setCostOpen(false);
          window.dispatchEvent(new CustomEvent('boinamao:custo-registrado', { detail: payload }));
          const pendente = registrar({
            modulo: 'Custos & Vendas',
            titulo: 'Custo rápido lançado',
            detalhe: `${payload.description || payload.category} • ${payload.lot} • R$ ${payload.value}`,
            icone: 'receipt_long',
            payload,
          });
          showToast(
            'Custo Lançado!',
            `${payload.description || payload.category} • ${payload.lot} • R$ ${payload.value} em ${payload.date}${payload.recurring ? ' • recorrente 30 dias' : ''}.${pendente ? ' Pendente de sincronização.' : ''}`,
            'receipt_long',
          );
        }}
      />
    </div>
  );
};

export default AppLayout;