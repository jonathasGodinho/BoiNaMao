import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { ToastProvider } from './hooks/useAppToast';
import { AppSettingsProvider } from './hooks/useAppSettings';
import { CatalogsProvider } from './hooks/useCatalogs';
import { OfflineSyncProvider } from './hooks/useOfflineSync';
import { prepararDados } from './utils/migracao';
import { protegerListas } from './utils/nuvem';
import { ativarFuncionamentoOffline } from './utils/offline';


const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

prepararDados();
protegerListas();
ativarFuncionamentoOffline();

createRoot(rootElement).render(
  <StrictMode>
    <ToastProvider>
      <AppSettingsProvider>
        <CatalogsProvider>
          <OfflineSyncProvider>
            <App />
          </OfflineSyncProvider>
        </CatalogsProvider>
      </AppSettingsProvider>
    </ToastProvider>
  </StrictMode>,
);
