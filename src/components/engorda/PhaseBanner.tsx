import { Icon } from '../ui/Icon';

export interface PhaseBannerProps {
  readonly onViewGroup: () => void;
  /** Ausente para quem não pode vender. */
  readonly onSimulate?: () => void;
  readonly total: number;
}

/** Animais perto do ponto de abate: aparece só quando há algum. */
export const PhaseBanner = ({ onViewGroup, onSimulate, total }: PhaseBannerProps) => total === 0 ? null : (
  <section className="rounded-xl bg-tertiary-fixed p-space-md text-on-tertiary-fixed flex flex-col gap-space-md md:flex-row md:items-center md:justify-between">
    <div className="flex items-center gap-space-md">
      <Icon name="sell" size={28} className="shrink-0" />
      <div>
        <h2 className="font-headline-sm text-headline-sm font-bold">{total === 1 ? '1 animal com 18,5 @ ou mais' : `${total} animais com 18,5 @ ou mais`}</h2>
        <p className="font-body-sm text-body-sm">{onSimulate ? 'Veja a lista ou venda o lote. Você escolhe quais animais vão.' : 'Veja a lista dos animais.'}</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-space-sm">
      <button type="button" onClick={onViewGroup} className="min-h-11 rounded-lg bg-on-tertiary-fixed px-3.5 py-2.5 font-label-md text-label-md text-tertiary-fixed">
        Ver animais
      </button>
      {onSimulate && <button type="button" onClick={onSimulate} className="min-h-11 rounded-lg border border-on-tertiary-fixed px-3.5 py-2.5 font-label-md text-label-md text-on-tertiary-fixed">
        Vender lote
      </button>}
    </div>
  </section>
);

export default PhaseBanner;
