import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { ToastProvider } from './hooks/useAppToast';
import { AppSettingsProvider } from './hooks/useAppSettings';
import { CatalogsProvider } from './hooks/useCatalogs';
import { OfflineSyncProvider } from './hooks/useOfflineSync';

export interface MainProps {
  readonly children?: never;
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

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
