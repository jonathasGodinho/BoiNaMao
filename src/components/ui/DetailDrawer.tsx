import type { ReactNode } from 'react';
import { Icon } from './Icon';

export interface DetailRow {
  readonly label: string;
  readonly value: string;
  readonly icon?: string;
}

export interface DetailSection {
  readonly title: string;
  readonly rows: readonly DetailRow[];
}

export interface DetailDrawerProps {
  readonly open: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon?: string;
  readonly sections: readonly DetailSection[];
  readonly footer?: ReactNode;
  readonly onClose: () => void;
}

export const DetailDrawer = ({ open, title, subtitle, icon = 'badge', sections, footer, onClose }: DetailDrawerProps) => (
  <>
    {open && (
      <button
        type="button"
        aria-label="Fechar detalhes"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-inverse-surface/40 backdrop-blur-sm lg:hidden"
      />
    )}
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-[60] flex flex-col transform transition-[transform,visibility] duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'invisible translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name={icon} size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{title}</span>
            {subtitle && <span className="font-body-sm text-body-sm text-on-primary">{subtitle}</span>}
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2">
            <h3 className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{section.title}</h3>
            <div className="rounded-xl bg-surface-container-low/60 divide-y divide-outline-variant/10">
              {section.rows.map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-space-md px-3 py-2.5">
                  <span className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
                    {row.icon && <Icon name={row.icon} size={16} />}
                    {row.label}
                  </span>
                  <span className="font-label-md text-label-md font-semibold text-on-surface text-right max-w-[60%]">{row.value}</span>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="p-space-md pb-[max(1rem,env(safe-area-inset-bottom))] bg-surface-container-low flex items-center gap-space-sm">
        {footer ?? (
          <button type="button" onClick={onClose} className="w-full py-3 min-h-11 rounded-lg bg-primary text-on-primary hover:bg-primary/90 font-label-md text-label-md">
            Fechar
          </button>
        )}
      </div>
    </aside>
  </>
);

export default DetailDrawer;