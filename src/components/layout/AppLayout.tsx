import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AbasDaArea } from './AbasDaArea';
import { AppSidebar } from './AppSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { TopBar } from './TopBar';
import { CustoRapidoDrawer } from './CustoRapidoDrawer';
import { FichaAnimalDrawer } from '../animais/FichaAnimalDrawer';
import { Toast } from '../ui/Toast';
import { useTheme } from '../../hooks/useTheme';
import { useAppToast } from '../../hooks/useAppToast';
import { useDadosFazenda } from '../../hooks/useDadosFazenda';
import { useOfflineSync, useRegistroOffline } from '../../hooks/useOfflineSync';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useAuth } from '../../hooks/useAuth';
import { usePermissoes } from '../../hooks/usePermissoes';
import { custosIniciais, textoDestino, type CustoItem } from '../../data/financeiro';
import { CHAVES } from '../../utils/armazenamento';
import { montarCusto } from '../../utils/custos';
import { resumoCrias } from '../../utils/indicadores';
import { contarPendentes } from '../../utils/nuvem';
import { dataBr, moeda, plural } from '../../utils/numeros';
import { conferirBrinco } from '../../utils/rebanho';
import { nomesDeLotes } from '../../utils/resultados';


const QUICK_ROUTES: Readonly<Record<string, string>> = {
  parto: '/cria-bezerros?acao=parto',
  pesagem: '/pesagens-engorda?acao=pesagem',
  baixa: '/mortalidade-saude?acao=baixa',
  vaca: '/vaca-leiteira?acao=cadastrar',
  animal: '/rebanho?acao=cadastrar',
  vacina: '/mortalidade-saude?acao=vacina',
  ordenha: '/vaca-leiteira?acao=ordenha',
};

export const AppLayout = () => {
  const { dark, toggle } = useTheme();
  const { conta, sair } = useAuth();
  const { enviarAgora, pendentes } = useOfflineSync();
  const sairDoSistema = async () => {
    if (conta && pendentes > 0) {
      showToast('Enviando...', 'Guardando o que falta antes de sair.', 'cloud_sync');
      // Sem resposta do servidor, pergunta logo em vez de deixar a pessoa esperando.
      await Promise.race([enviarAgora(), new Promise((pronto) => window.setTimeout(pronto, 4000))]);
      const restam = contarPendentes();
      if (restam > 0 && !window.confirm(`${plural(restam, 'registro ainda não foi enviado', 'registros ainda não foram enviados')}. Eles ficam guardados neste aparelho até você entrar de novo. Sair mesmo assim?`)) return;
    }
    await sair();
  };
  const { toast, showToast, hideToast } = useAppToast();
  const registrar = useRegistroOffline();
  const navigate = useNavigate();
  const location = useLocation();
  const dados = useDadosFazenda();
  const lotes = useMemo(() => nomesDeLotes(dados), [dados]);
  const pode = usePermissoes();
  const [ficha, setFicha] = useState<string | null>(null);
  const [costOpen, setCostOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [, setCustos] = usePersistentState<readonly CustoItem[]>(CHAVES.custos, custosIniciais);

  const handleQuickAction = useCallback((id: string) => {
    if (!pode(id === 'custo' ? 'vender' : 'lancar')) return;
    const route = QUICK_ROUTES[id];
    if (route) {
      navigate(route);
      return;
    }
    if (id === 'custo') setCostOpen(true);
  }, [navigate, pode]);

  const shortcuts = useMemo(() => ({
    P: () => handleQuickAction('parto'),
    W: () => handleQuickAction('pesagem'),
    B: () => handleQuickAction('baixa'),
    C: () => handleQuickAction('custo'),
    L: () => handleQuickAction('ordenha'),
    V: () => handleQuickAction('vaca'),
    A: () => handleQuickAction('animal'),
    S: () => handleQuickAction('vacina'),
  }), [handleQuickAction]);

  useKeyboardShortcuts({ shortcuts });

  useEffect(() => {
    setSidebarOpen(false);
    setFicha(null);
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
      <AppSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={() => void sairDoSistema()} />
      <div className="flex flex-col min-h-screen lg:pl-72">
        <TopBar
          dados={dados}
          onAnimal={setFicha}
          dark={dark}
          onThemeToggle={toggle}
          onQuickAction={handleQuickAction}
          onMenuOpen={() => setSidebarOpen(true)}
        />
        <main className="w-full flex-1 bg-surface px-space-md pb-20 pt-16 sm:px-space-lg lg:px-space-xl lg:pb-0">
          <div className="flex flex-col w-full pb-space-2xl pt-space-md lg:pt-space-lg">
            <AbasDaArea avisos={{ '/alertas-desmama': resumoCrias(dados.crias).fila.length }} />
            <Outlet />
          </div>
        </main>
      </div>
      <MobileBottomNav onMore={() => setSidebarOpen(true)} />
      <FichaAnimalDrawer dados={dados} brinco={ficha} onClose={() => setFicha(null)} />
      <Toast visible={toast.visible} title={toast.title} message={toast.message} icon={toast.icon} onClose={hideToast} />
      <CustoRapidoDrawer
        open={costOpen}
        lotes={lotes}
        ajudaBrinco={(brinco) => { const { ajuda, erro } = conferirBrinco(dados, brinco); return erro || ajuda; }}
        onClose={() => setCostOpen(false)}
        onSave={(payload) => {
          const custo: CustoItem = { id: `c-${Date.now()}`, ...montarCusto(dados, lotes, payload) };
          const { value: valor } = custo;
          const paraQuem = textoDestino(custo);
          setCostOpen(false);
          setCustos((current) => [custo, ...current]);
          registrar({
            modulo: 'Dinheiro',
            titulo: 'Custo lançado',
            detalhe: `${payload.description || payload.category} • ${paraQuem} • ${moeda(valor)}`,
            icone: 'receipt_long',
            payload,
          });
          showToast(
            'Custo salvo',
            `${payload.description || payload.category} • ${paraQuem} • ${moeda(valor)} em ${dataBr(payload.date)}. Salvo neste aparelho.`,
            'receipt_long',
          );
        }}
      />
    </div>
  );
};

export default AppLayout;