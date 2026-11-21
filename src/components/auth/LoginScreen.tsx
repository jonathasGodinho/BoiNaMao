import { useState } from 'react';
import { brand } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface LoginScreenProps {
  readonly onLogin: () => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div
      data-testid="login-screen"
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-surface px-space-md py-space-2xl"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/2 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-secondary/10 blur-3xl" />
        <div className="absolute -bottom-28 -right-24 h-80 w-80 rounded-full bg-tertiary/10 blur-3xl" />
      </div>

      <main className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="animate-logo-pulse relative flex h-32 w-32 items-center justify-center rounded-full bg-surface-container-lowest shadow-elevated ring-1 ring-outline-variant/30 sm:h-36 sm:w-36">
          {logoFailed ? (
            <Icon name="pets" size={28} className="!text-[3.5rem] text-primary" />
          ) : (
            <img
              src={brand.logoUrl}
              alt={brand.logoAlt}
              onError={() => setLogoFailed(true)}
              className="h-24 w-24 object-contain sm:h-28 sm:w-28"
            />
          )}
        </div>

        <p className="mt-space-lg font-label-sm text-label-sm uppercase tracking-[0.28em] text-secondary font-semibold">
          {brand.tagline}
        </p>
        <h1 className="mt-space-sm font-display text-display text-primary leading-none tracking-tight">
          {brand.name}
        </h1>
        <p className="mt-space-md font-body-md text-body-md text-on-surface-variant">
          {brand.farm} • Safra Atual
        </p>

        <button
          type="button"
          data-testid="login-button"
          onClick={onLogin}
          className="mt-space-xl flex h-14 w-full items-center justify-center gap-space-sm rounded-xl bg-primary px-space-lg font-label-md text-label-md font-bold text-on-primary shadow-soft transition-transform hover:scale-[1.02] hover:bg-primary-container active:scale-[0.99]"
        >
          <Icon name="login" size={22} />
          Entrar no sistema
          <Icon name="arrow_forward" size={20} />
        </button>

        <p className="mt-space-md flex items-center justify-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
          <Icon name="lock" size={16} className="text-secondary" />
          Acesso local e privado • sem senha nesta versão
        </p>
      </main>
    </div>
  );
};

export default LoginScreen;