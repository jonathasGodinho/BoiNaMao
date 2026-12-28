import { useState, type FormEvent } from 'react';
import { brand } from '../../data/mockData';
import { autenticar, avisoDeSaida, PagamentoPendente, CHAVE_MANTER, conectar, contarPendentes, desistirDaTroca, escolherManterConectado, esquecerAviso, lancamentosSemConta, MINIMO_DA_SENHA, precisaTrocarSenha, trocarSenha, type Conta } from '../../utils/nuvem';
import { plural } from '../../utils/numeros';
import { BotaoWhatsApp } from '../ui/BotaoWhatsApp';
import { PagarMensalidade } from '../ui/PagarMensalidade';
import { Icon } from '../ui/Icon';

export interface LoginScreenProps {
  readonly onSemConta: () => void;
}

const ULTIMO_USUARIO = 'boinamao-ultimo-usuario';
const CHAVE_TESTE = 'boinamao-area-de-teste';

/** A área de teste (sem conta, só neste aparelho) é só para o desenvolvedor: abre pelo link com ?teste=1 e vale enquanto a aba estiver aberta. */
const liberaAreaDeTeste = (): boolean => {
  try {
    if (new URLSearchParams(window.location.search).get('teste') === '1') window.sessionStorage.setItem(CHAVE_TESTE, 'sim');
    return window.sessionStorage.getItem(CHAVE_TESTE) === 'sim';
  } catch {
    return false;
  }
};
const CAMPO = 'h-12 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary';
const PRINCIPAL = 'flex min-h-14 w-full items-center justify-center gap-space-sm rounded-xl bg-primary px-space-md py-2 font-label-md text-label-md font-bold text-on-primary shadow-soft hover:bg-primary/90 disabled:cursor-wait disabled:opacity-60';
const SECUNDARIO = 'flex min-h-12 w-full items-center justify-center gap-space-sm rounded-xl bg-surface-container-low px-space-md py-2 font-label-md text-label-md text-primary hover:bg-surface-container disabled:opacity-60';

export const LoginScreen = ({ onSemConta }: LoginScreenProps) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const [usuario, setUsuario] = useState(() => window.localStorage.getItem(ULTIMO_USUARIO) ?? '');
  const [senha, setSenha] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [manter, setManter] = useState(() => window.localStorage.getItem(CHAVE_MANTER) !== 'nao');
  const [ocupado, setOcupado] = useState('');
  const [erro, setErro] = useState(avisoDeSaida);
  /** Conta conferida, esperando a pessoa decidir sobre o que já está no aparelho. */
  const [conferida, setConferida] = useState<Conta | null>(null);
  /** Conta com senha criada pelo painel: precisa criar uma senha própria antes de continuar. */
  const [trocar, setTrocar] = useState<Conta | null>(null);
  const [nova, setNova] = useState('');
  const [repetida, setRepetida] = useState('');
  const [semConta] = useState(lancamentosSemConta);
  const [guardados] = useState(contarPendentes);
  const [teste] = useState(liberaAreaDeTeste);
  /** Fazenda bloqueada por mensalidade: mostra o Pix para pagar ali mesmo. */
  const [pagar, setPagar] = useState<string | null>(null);

  const ligar = async (conta: Conta, enviar: boolean) => {
    setOcupado('Buscando os dados da fazenda...');
    setErro('');
    try {
      await conectar(conta, enviar);
    } catch (falha) {
      setErro((falha as Error).message);
      setOcupado('');
    }
  };

  const seguir = async (conta: Conta) => {
    if (semConta > 0) {
      setConferida(conta);
      setOcupado('');
    } else await ligar(conta, false);
  };

  const criarSenha = async (event: FormEvent) => {
    event.preventDefault();
    if (!trocar) return;
    const aviso = nova.length < MINIMO_DA_SENHA ? `Use pelo menos ${MINIMO_DA_SENHA} letras ou números.`
      : repetida !== nova ? 'As duas senhas estão diferentes.'
        : nova === senha ? 'Crie uma senha diferente da que você recebeu.' : '';
    setErro(aviso);
    if (aviso) return;
    setOcupado('Salvando a senha...');
    try {
      await trocarSenha(nova);
      setTrocar(null);
      setSenha('');
      setNova('');
      setRepetida('');
      await seguir(trocar);
    } catch (falha) {
      setErro((falha as Error).message);
      setOcupado('');
    }
  };

  const voltar = async () => {
    await desistirDaTroca();
    setTrocar(null);
    setSenha('');
    setNova('');
    setRepetida('');
    setErro('');
  };

  const entrar = async (event?: FormEvent) => {
    event?.preventDefault();
    setPagar(null);
    setOcupado('Entrando...');
    setErro('');
    esquecerAviso();
    escolherManterConectado(manter);
    try {
      const conta = await autenticar(usuario, senha);
      window.localStorage.setItem(ULTIMO_USUARIO, conta.login);
      if (await precisaTrocarSenha()) {
        setTrocar(conta);
        setOcupado('');
      } else await seguir(conta);
    } catch (falha) {
      setErro((falha as Error).message);
      if (falha instanceof PagamentoPendente) setPagar(falha.fazenda);
      setOcupado('');
    }
  };

  /** Desiste de pagar agora: fecha a conta que ficou aberta para o Pix. */
  const pagarDepois = async () => {
    setPagar(null);
    await desistirDaTroca();
  };

  return (
    <div
      data-testid="login-screen"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-surface px-space-md py-space-xl"
    >
      <main className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-surface-container-lowest shadow-elevated ring-1 ring-outline-variant/30">
          {logoFailed ? (
            <Icon name="pets" size={28} className="text-primary" />
          ) : (
            <img src={brand.logoUrl} alt={brand.logoAlt} onError={() => setLogoFailed(true)} className="h-20 w-20 object-contain" />
          )}
        </div>
        <h1 className="mt-space-md font-display text-display leading-none tracking-tight text-primary">{brand.name}</h1>
        <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">{brand.tagline}</p>

        {conferida ? (
          <section className="mt-space-lg flex w-full flex-col gap-space-sm text-left">
            <h2 className="font-headline-sm text-headline-sm text-primary">Este aparelho já tem {plural(semConta, 'registro', 'registros')}</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Eles foram lançados aqui antes de entrar na conta da {conferida.nomeFazenda}. Quer levar para a conta?</p>
            <button type="button" disabled={Boolean(ocupado)} onClick={() => void ligar(conferida, true)} className={PRINCIPAL}>{ocupado || 'Sim, levar para a conta'}</button>
            <button type="button" disabled={Boolean(ocupado)} onClick={() => void ligar(conferida, false)} className={SECUNDARIO}>Não, eram só testes</button>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Nos dois casos, uma cópia fica guardada neste aparelho.</p>
          </section>
        ) : trocar ? (
          <form onSubmit={(event) => void criarSenha(event)} data-testid="criar-senha" className="mt-space-lg flex w-full flex-col gap-space-md text-left">
            <h2 className="font-headline-sm text-headline-sm text-primary">Crie sua senha</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Olá, {trocar.nome}. Esta senha foi criada pelo suporte. Para sua segurança, crie uma senha só sua antes de continuar. Use pelo menos {MINIMO_DA_SENHA} letras ou números.
            </p>
            <label className="flex flex-col gap-1 font-label-md text-label-md text-on-surface">
              Senha nova
              <input type={mostrar ? 'text' : 'password'} required autoComplete="new-password" value={nova} onChange={(event) => setNova(event.target.value)} className={CAMPO} />
            </label>
            <label className="flex flex-col gap-1 font-label-md text-label-md text-on-surface">
              Repita a senha nova
              <input type={mostrar ? 'text' : 'password'} required autoComplete="new-password" value={repetida} onChange={(event) => setRepetida(event.target.value)} className={CAMPO} />
            </label>
            <button type="button" onClick={() => setMostrar((atual) => !atual)} className="flex items-center gap-1 self-start font-label-md text-label-md text-primary">
              <Icon name={mostrar ? 'visibility_off' : 'visibility'} size={20} />
              {mostrar ? 'Esconder as senhas' : 'Mostrar as senhas'}
            </button>
            <button type="submit" disabled={Boolean(ocupado)} className={PRINCIPAL}>
              <Icon name="lock" size={22} />
              {ocupado || 'Salvar e entrar'}
            </button>
            <button type="button" disabled={Boolean(ocupado)} onClick={() => void voltar()} className={SECUNDARIO}>Voltar</button>
          </form>
        ) : (
          <form onSubmit={(event) => void entrar(event)} className="mt-space-lg flex w-full flex-col gap-space-md text-left">
            {guardados > 0 && (
              <p className="rounded-lg bg-tertiary-fixed p-space-sm font-body-md text-body-md text-on-tertiary-fixed">
                {plural(guardados, 'registro ainda não foi enviado', 'registros ainda não foram enviados')}. Entre com a mesma conta para enviar.
              </p>
            )}
            <label className="flex flex-col gap-1 font-label-md text-label-md text-on-surface">
              Usuário
              <input type="text" required autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={usuario} onChange={(event) => setUsuario(event.target.value)} className={CAMPO} />
            </label>
            <div className="flex flex-col gap-1">
              <label htmlFor="senha" className="font-label-md text-label-md text-on-surface">Senha</label>
              <span className="relative">
                <input id="senha" type={mostrar ? 'text' : 'password'} required autoComplete="current-password" value={senha} onChange={(event) => setSenha(event.target.value)} className={`${CAMPO} pr-12`} />
                <button type="button" onClick={() => setMostrar((atual) => !atual)} aria-label={mostrar ? 'Esconder senha' : 'Mostrar senha'} className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-lg text-on-surface-variant hover:text-primary">
                  <Icon name={mostrar ? 'visibility_off' : 'visibility'} size={22} />
                </button>
              </span>
            </div>
            <label className="flex cursor-pointer items-start gap-space-sm font-body-md text-body-md text-on-surface">
              <input type="checkbox" checked={manter} onChange={(event) => setManter(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
              <span>
                Manter conectado neste aparelho
                <span className="block font-body-sm text-body-sm text-on-surface-variant">
                  {manter ? 'Bom para o seu celular: não pede a senha de novo.' : 'Ao fechar o navegador, a conta sai. Use em computador de outra pessoa. Para entrar de novo precisa de internet.'}
                </span>
              </span>
            </label>
            <button type="submit" disabled={Boolean(ocupado)} className={PRINCIPAL}>
              <Icon name="login" size={22} />
              {ocupado || 'Entrar'}
            </button>
          </form>
        )}

        {erro && <p role="alert" className="mt-space-md w-full rounded-lg bg-error-container p-space-sm text-left font-body-md text-body-md text-on-error-container">{erro}</p>}
        {pagar && (
          <div className="mt-space-md flex w-full flex-col gap-space-sm text-left">
            <PagarMensalidade fazenda={pagar} titulo="Pague agora pelo Pix" ocultarSemPix onSemPix={() => void pagarDepois()} onPago={() => { setErro(''); window.setTimeout(() => void entrar(), 1500); }} />
            <button type="button" onClick={() => void pagarDepois()} className={SECUNDARIO}>Pagar depois</button>
          </div>
        )}
        {erro.includes('WhatsApp') && <div className="mt-space-sm flex w-full flex-col"><BotaoWhatsApp mensagem="Olá! Preciso liberar meu acesso ao Boi na Mão." /></div>}

        {teste && !conferida && !trocar && guardados === 0 && (
          <button type="button" data-testid="login-button" onClick={onSemConta} disabled={Boolean(ocupado)} className={`${SECUNDARIO} mt-space-md`}>
            {semConta > 0 ? 'Continuar sem conta, só neste aparelho' : 'Conhecer com dados de exemplo'}
          </button>
        )}
      </main>
    </div>
  );
};

export default LoginScreen;
