import { useOfflineSync } from '../../hooks/useOfflineSync';
import { LIMITE_SEM_INTERNET } from '../../utils/nuvem';
import { plural } from '../../utils/numeros';
import { BotaoWhatsApp } from '../ui/BotaoWhatsApp';
import { Icon } from '../ui/Icon';

/** Passou do limite sem internet. Abre sozinho quando o servidor confirmar o acesso. */
export const PrecisaInternet = () => {
  const { enviando, enviarAgora, erro, pendentes, semInternet } = useOfflineSync();

  return (
    <main data-testid="precisa-internet" className="flex min-h-[100dvh] flex-col items-center justify-center gap-space-md bg-surface px-space-md py-space-xl text-center">
      <div className="flex w-full max-w-sm flex-col items-center gap-space-md">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-container text-primary">
          <Icon name="cloud_off" size={28} />
        </span>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary">{enviando ? 'Conferindo seu acesso...' : 'Conecte à internet'}</h1>
        <p className="font-body-md text-body-md text-on-surface">
          Faz {LIMITE_SEM_INTERNET} dias ou mais que este aparelho não se conecta ao sistema. Ligue o Wi-Fi ou os dados do celular para continuar usando.
        </p>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Seus lançamentos estão guardados neste aparelho.{pendentes > 0 ? ` ${plural(pendentes, 'registro será enviado', 'registros serão enviados')} quando conectar.` : ''}
        </p>
        {!semInternet && !enviando && erro && <p role="alert" className="w-full rounded-lg bg-error-container p-space-sm text-left font-body-md text-body-md text-on-error-container">{erro}</p>}
        <button
          type="button"
          disabled={enviando || semInternet}
          onClick={() => void enviarAgora()}
          className="min-h-14 w-full rounded-xl bg-primary px-space-md font-label-md text-label-md font-bold text-on-primary hover:bg-primary/90 disabled:opacity-60"
        >
          {enviando ? 'Conferindo...' : semInternet ? 'Sem internet' : 'Tentar de novo'}
        </button>
        {!semInternet && !enviando && erro && <BotaoWhatsApp mensagem="Olá! O Boi na Mão pede internet e não consigo entrar." />}
      </div>
    </main>
  );
};

export default PrecisaInternet;
