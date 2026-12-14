import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { EVENTO_DADOS, gravar, ler } from '../utils/armazenamento';
import { CHAVE_HISTORICO, contarPendentes, ehChaveDaNuvem, lerConta, sairPorFaltaDeAcesso, sincronizar, textoDoErro } from '../utils/nuvem';
import { plural } from '../utils/numeros';
import { useAuth } from './useAuth';

const ULTIMO_ENVIO = 'boinamao-last-sync';
const MAXIMO_HISTORICO = 30;
/** Espera a pessoa terminar de lançar antes de enviar. */
const ESPERA = 1500;
const INTERVALO = 60000;

export interface RegistroOfflineInput {
  readonly modulo: string;
  readonly titulo: string;
  readonly detalhe: string;
  readonly icone: string;
  readonly payload?: unknown;
}

export interface LancamentoFeito extends RegistroOfflineInput {
  readonly id: string;
  readonly criadoEm: string;
}

export interface OfflineSyncContextValue {
  /** Sem conta, os dados ficam só neste aparelho. */
  readonly comConta: boolean;
  readonly semInternet: boolean;
  readonly enviando: boolean;
  /** Registros deste aparelho que ainda não chegaram ao banco. */
  readonly pendentes: number;
  readonly erro: string;
  readonly ultimoEnvio: string | null;
  readonly historico: readonly LancamentoFeito[];
  readonly enqueue: (input: RegistroOfflineInput) => void;
  readonly enviarAgora: () => Promise<void>;
}

const carregarHistorico = (): readonly LancamentoFeito[] => {
  const itens = ler<unknown>(CHAVE_HISTORICO, []);
  return Array.isArray(itens) ? itens.filter((item) => item && typeof item.id === 'string' && typeof item.titulo === 'string').slice(0, MAXIMO_HISTORICO) : [];
};

/** Quem não vê o dinheiro também não vê, nem guarda, vendas e custos na lista dos últimos feitos. */
const visiveis = (itens: readonly LancamentoFeito[]): readonly LancamentoFeito[] =>
  lerConta()?.permissoes?.dinheiro === false ? itens.filter((item) => item.modulo !== 'Dinheiro') : itens;

const OfflineSyncContext = createContext<OfflineSyncContextValue | null>(null);

export const OfflineSyncProvider = ({ children }: { readonly children: ReactNode }) => {
  const { conta } = useAuth();
  const fazenda = conta?.fazenda ?? null;
  const veDinheiro = conta?.permissoes?.dinheiro !== false;
  const [semInternet, setSemInternet] = useState<boolean>(() => !navigator.onLine);
  const [historico, setHistorico] = useState<readonly LancamentoFeito[]>(carregarHistorico);
  const [ultimoEnvio, setUltimoEnvio] = useState<string | null>(() => window.localStorage.getItem(ULTIMO_ENVIO));
  const [pendentes, setPendentes] = useState(contarPendentes);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const emCurso = useRef(false);

  const enviarAgora = useCallback(async () => {
    const atual = lerConta();
    if (!fazenda || !atual || emCurso.current || !navigator.onLine) return;
    emCurso.current = true;
    setEnviando(true);
    try {
      await sincronizar(atual);
      const agora = new Date().toISOString();
      window.localStorage.setItem(ULTIMO_ENVIO, agora);
      setUltimoEnvio(agora);
      setErro('');
    } catch (falha) {
      if (await sairPorFaltaDeAcesso(falha)) {
        window.location.assign('/');
        return;
      }
      setErro(textoDoErro(falha));
    } finally {
      emCurso.current = false;
      setEnviando(false);
      setPendentes(contarPendentes());
    }
  }, [fazenda]);

  useEffect(() => {
    if (veDinheiro) return;
    setHistorico((current) => {
      const novo = visiveis(current);
      if (novo.length !== current.length) gravar(CHAVE_HISTORICO, novo);
      return novo;
    });
  }, [veDinheiro]);

  useEffect(() => {
    const atualizar = () => setSemInternet(!navigator.onLine);
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
    };
  }, []);

  // Envia depois de cada lançamento, quando o sinal volta, quando a pessoa volta para a tela e de minuto em minuto.
  useEffect(() => {
    if (!fazenda) return undefined;
    let espera = 0;
    const jaJa = (prazo = ESPERA) => {
      window.clearTimeout(espera);
      espera = window.setTimeout(() => {
        if (emCurso.current) jaJa();
        else void enviarAgora();
      }, prazo);
    };
    const aoGravar = (event: Event) => {
      if (!ehChaveDaNuvem((event as CustomEvent<string>).detail)) return;
      const total = contarPendentes();
      setPendentes(total);
      if (total > 0) jaJa();
    };
    const aoVoltar = () => { if (document.visibilityState === 'visible') jaJa(0); };
    const aoConectar = () => jaJa(0);
    jaJa(0);
    const relogio = window.setInterval(aoVoltar, INTERVALO);
    window.addEventListener(EVENTO_DADOS, aoGravar);
    window.addEventListener('online', aoConectar);
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      window.clearTimeout(espera);
      window.clearInterval(relogio);
      window.removeEventListener(EVENTO_DADOS, aoGravar);
      window.removeEventListener('online', aoConectar);
      document.removeEventListener('visibilitychange', aoVoltar);
    };
  }, [enviarAgora, fazenda]);

  const enqueue = useCallback((input: RegistroOfflineInput) => {
    setHistorico((current) => {
      const novo = [{ ...input, id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, criadoEm: new Date().toISOString() }, ...current].slice(0, MAXIMO_HISTORICO);
      gravar(CHAVE_HISTORICO, novo);
      return novo;
    });
  }, []);

  const value = useMemo<OfflineSyncContextValue>(
    () => ({ comConta: fazenda !== null, enqueue, enviando, enviarAgora, erro, historico, pendentes, semInternet, ultimoEnvio }),
    [enqueue, enviando, enviarAgora, erro, fazenda, historico, pendentes, semInternet, ultimoEnvio],
  );

  return <OfflineSyncContext.Provider value={value}>{children}</OfflineSyncContext.Provider>;
};

export const useOfflineSync = (): OfflineSyncContextValue => {
  const context = useContext(OfflineSyncContext);
  if (!context) throw new Error('useOfflineSync must be used within OfflineSyncProvider');
  return context;
};

/** Frase curta e verdadeira sobre onde estão os lançamentos. */
export const situacaoEnvio = (
  { comConta, enviando, erro, pendentes, semInternet, ultimoEnvio }: OfflineSyncContextValue,
): { readonly icone: string; readonly titulo: string; readonly detalhe: string } => {
  const faltam = `${plural(pendentes, 'registro', 'registros')} para enviar`;
  if (!comConta) return { icone: 'save', titulo: 'Só neste aparelho', detalhe: semInternet ? 'Sem internet. Pode lançar normalmente' : 'Entre com sua conta para guardar na internet' };
  if (semInternet) return { icone: 'cloud_off', titulo: 'Sem internet', detalhe: pendentes ? `${faltam} quando o sinal voltar` : 'Pode lançar normalmente' };
  if (erro) return { icone: 'cloud_off', titulo: 'Envio parado', detalhe: erro };
  if (enviando && pendentes > 0) return { icone: 'cloud_sync', titulo: 'Enviando...', detalhe: faltam };
  if (pendentes > 0) return { icone: 'cloud_sync', titulo: 'Envio pendente', detalhe: faltam };
  return { icone: 'cloud_done', titulo: 'Tudo guardado', detalhe: ultimoEnvio ? `Conferido em ${new Date(ultimoEnvio).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : 'Seus dados estão na internet' };
};

/** Anota o lançamento na lista dos últimos feitos. O dado em si já está gravado no aparelho. */
export const useRegistroOffline = () => useOfflineSync().enqueue;

export default OfflineSyncProvider;
