import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppFiltersProvider } from './hooks/useAppFilters';
import { useAuth } from './hooks/useAuth';
import { LoginScreen } from './components/auth/LoginScreen';
import { AppLayout } from './components/layout/AppLayout';
import { VisaoGeralPage } from './pages/VisaoGeralPage';
import { CriaBezerrosPage } from './pages/CriaBezerrosPage';
import { VacaLeiteiraPage } from './pages/VacaLeiteiraPage';
import { PesagensEngordaPage } from './pages/PesagensEngordaPage';
import { AlertasDesmamaPage } from './pages/AlertasDesmamaPage';
import { MortalidadeSaudePage } from './pages/MortalidadeSaudePage';
import { CustosVendasPage } from './pages/CustosVendasPage';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';

export interface AppProps {
  readonly preview?: boolean;
}

export const App = () => {
  const { autenticado, entrar } = useAuth();

  if (!autenticado) {
    return <LoginScreen onLogin={entrar} />;
  }

  return (
    <BrowserRouter>
      <AppFiltersProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<VisaoGeralPage />} />
            <Route path="cria-bezerros" element={<CriaBezerrosPage />} />
            <Route path="vaca-leiteira" element={<VacaLeiteiraPage />} />
            <Route path="pesagens-engorda" element={<PesagensEngordaPage />} />
            <Route path="mortalidade-saude" element={<MortalidadeSaudePage />} />
            <Route path="alertas-desmama" element={<AlertasDesmamaPage />} />
            <Route path="custos-vendas" element={<CustosVendasPage />} />
            <Route path="configuracoes" element={<ConfiguracoesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AppFiltersProvider>
    </BrowserRouter>
  );
};

export default App;