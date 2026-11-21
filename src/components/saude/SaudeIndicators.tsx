import { saudeCauses, type SaudeProtocol } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface SaudeIndicatorsProps {
  readonly protocols: readonly SaudeProtocol[];
  readonly onSelectCause: (label: string) => void;
  readonly onSelectProtocol: (title: string) => void;
}

export const SaudeIndicators = ({ protocols, onSelectCause, onSelectProtocol }: SaudeIndicatorsProps) => (
  <section className="grid grid-cols-1 xl:grid-cols-2 gap-space-md">
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
          <Icon name="pie_chart" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Causas de Mortalidade</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Distribuição das 9 baixas do ciclo 2025/2026</span>
        </div>
      </div>
      <div className="flex flex-col gap-space-sm">
        {saudeCauses.map((cause) => (
          <button key={cause.label} type="button" onClick={() => onSelectCause(cause.label)} className="text-left">
            <div className="flex items-center justify-between gap-space-sm mb-1">
              <span className="font-label-md text-label-md text-on-surface">{cause.label}</span>
              <span className="flex items-center gap-space-sm">
                <span className="font-body-sm text-body-sm text-on-surface-variant">{cause.count}</span>
                <span className="font-code-tabular font-bold text-label-sm text-primary">{cause.share}</span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-container-high overflow-hidden">
              <div className={`h-full rounded-full ${cause.tone}`} style={{ width: cause.width }} />
            </div>
          </button>
        ))}
      </div>
    </div>

    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
          <Icon name="health_and_safety" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Protocolos Ativos</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Calendário sanitário da safra atual</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
        {protocols.map((protocol) => (
          <button
            key={protocol.title}
            type="button"
            onClick={() => onSelectProtocol(protocol.title)}
            className="p-space-md rounded-lg bg-surface-container-low/60 hover:bg-surface-container-low text-left flex flex-col gap-2 transition-colors"
          >
            <span className="flex items-center justify-between">
              <span className="w-8 h-8 rounded-lg bg-surface-container-lowest text-secondary flex items-center justify-center">
                <Icon name={protocol.icon} size={18} />
              </span>
              <span className={`inline-flex px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                protocol.tone === 'success' ? 'bg-secondary-fixed text-on-secondary-fixed-variant'
                  : protocol.tone === 'warning' ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                    : 'bg-surface-container text-on-surface-variant'
              }`}>
                {protocol.tone === 'success' ? 'Em dia' : protocol.tone === 'warning' ? 'Atenção' : 'Rotina'}
              </span>
            </span>
            <span className="font-label-md text-label-md text-primary font-semibold">{protocol.title}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{protocol.detail}</span>
            {protocol.notes && <span className="font-body-sm text-body-sm text-on-surface-variant italic">“{protocol.notes}”</span>}
            <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1">
              <Icon name="schedule" size={14} />
              {protocol.next}
            </span>
            <ProgressBar value={protocol.tone === 'success' ? 100 : protocol.tone === 'warning' ? 82 : 64} />
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default SaudeIndicators;
