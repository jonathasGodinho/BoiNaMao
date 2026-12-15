import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { ReactElement } from 'react';
import { useAuth } from './hooks/useAuth';
import { usePermissoes } from './hooks/usePermissoes';
import { useSemConferir } from './hooks/useSemConferir';
import { LIMITE_SEM_INTERNET } from './utils/nuvem';
import { PrecisaInternet } from './components/auth/PrecisaInternet';
import { LoginScreen } from './components/auth/LoginScreen';
import { AppLayout } from './components/layout/AppLayout';
import { VisaoGeralPage } from './pages/VisaoGeralPage';
import { RebanhoPage } from './pages/RebanhoPage';
import { CriaBezerrosPage } from './pages/CriaBezerrosPage';
import { VacaLeiteiraPage } from './pages/VacaLeiteiraPage';
import { PesagensEngordaPage } from './pages/PesagensEngordaPage';
import { AlertasDesmamaPage } from './pages/AlertasDesmamaPage';
import { MortalidadeSaudePage } from './pages/MortalidadeSaudePage';
import { CustosVendasPage } from './pages/CustosVendasPage';
import { LucroPage } from './pages/LucroPage';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';

/** Vendas, custos e lucro: só para quem pode ver o dinheiro. */
const SoDinheiro = ({ children }: { readonly children: ReactElement }) => usePermissoes()('verDinheiro') ? children : <Navigate to="/" replace />;

export const App = () => {
  const { autenticado, conta, entrarSemConta } = useAuth();
  const semConferir = useSemConferir();

  if (!autenticado) {
    return <LoginScreen onSemConta={entrarSemConta} />;
  }

  if (conta && semConferir >= LIMITE_SEM_INTERNET) {
    return <PrecisaInternet />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<VisaoGeralPage />} />
          <Route path="rebanho" element={<RebanhoPage />} />
          <Route path="cria-bezerros" element={<CriaBezerrosPage />} />
          <Route path="vaca-leiteira" element={<VacaLeiteiraPage />} />
          <Route path="pesagens-engorda" element={<PesagensEngordaPage />} />
          <Route path="mortalidade-saude" element={<MortalidadeSaudePage />} />
          <Route path="alertas-desmama" element={<AlertasDesmamaPage />} />
          <Route path="custos-vendas" element={<SoDinheiro><CustosVendasPage /></SoDinheiro>} />
          <Route path="lucro" element={<SoDinheiro><LucroPage /></SoDinheiro>} />
          <Route path="configuracoes" element={<ConfiguracoesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;