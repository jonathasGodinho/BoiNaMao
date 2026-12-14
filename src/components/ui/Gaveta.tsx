import type { ReactNode } from 'react';
import { Icon } from './Icon';

export const CAMPO = 'min-w-0 w-full rounded-lg bg-surface-container-low px-3 py-2.5 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary';
export const ROTULO = 'flex min-w-0 flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant';
export const BOTAO_PRINCIPAL = 'inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 font-label-md text-label-md text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';
export const BOTAO_NEUTRO = 'inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface-container-lowest px-3.5 py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container disabled:cursor-not-allowed disabled:opacity-50';

export interface GavetaProps {
  readonly open: boolean;
  readonly titulo: string;
  readonly larga?: boolean;
  /** Montado só enquanto a gaveta está aberta, para o formulário recomeçar limpo. */
  readonly children: ReactNode;
}

export const Gaveta = ({ open, titulo, larga = false, children }: GavetaProps) => (
  <aside
    className={`fixed bottom-0 right-0 top-16 z-[60] flex w-full transform flex-col bg-surface-container-lowest shadow-2xl transition-[transform,visibility] duration-300 ease-in-out ${larga ? 'max-w-2xl' : 'max-w-md'} ${
      open ? 'translate-x-0' : 'invisible translate-x-full'
    }`}
    aria-hidden={!open}
    aria-label={titulo}
  >
    {open && children}
  </aside>
);

export const GavetaTopo = ({ titulo, descricao, onClose }: { readonly titulo: string; readonly descricao: string; readonly onClose: () => void }) => (
  <div className="flex items-start justify-between gap-space-sm bg-primary p-space-md text-on-primary">
    <div>
      <h2 className="font-headline-sm text-headline-sm font-bold">{titulo}</h2>
      <p className="font-body-sm text-body-sm">{descricao}</p>
    </div>
    <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-on-primary/15" aria-label="Fechar">
      <Icon name="close" size={20} />
    </button>
  </div>
);

export default Gaveta;
