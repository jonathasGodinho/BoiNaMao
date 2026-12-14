/** Instala o funcionamento sem internet (só na versão publicada; no desenvolvimento atrapalharia as atualizações). */
export const ativarFuncionamentoOffline = (): void => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const iniciar = async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      const registro = await navigator.serviceWorker.ready;
      await document.fonts.ready;
      const urls = performance.getEntriesByType('resource').map((item) => item.name).filter((url) => url.startsWith('https://'));
      registro.active?.postMessage({ tipo: 'guardar', urls: [...new Set(urls)] });
    } catch {
      // Sem suporte ou sem permissão: o sistema continua funcionando normalmente com internet.
    }
  };
  if (document.readyState === 'complete') void iniciar();
  else window.addEventListener('load', () => void iniciar(), { once: true });
};
