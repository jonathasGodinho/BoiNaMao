import type { SaudeProtocol } from '../../data/mockData';
import { usePermissoes } from '../../hooks/usePermissoes';
import { dataBr } from '../../utils/numeros';
import { protocolosEmOrdem, situacaoProtocolo } from '../../utils/protocolos';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';

const BOTAO = 'inline-flex min-h-11 items-center gap-1 rounded-lg px-3 py-1.5 font-label-sm text-label-sm';

export interface SaudeIndicatorsProps {
  readonly protocols: readonly SaudeProtocol[];
  readonly onDone: (protocol: SaudeProtocol) => void;
  readonly onEdit: (protocol: SaudeProtocol) => void;
  readonly onDelete: (protocol: SaudeProtocol) => void;
  readonly causes: readonly { readonly label: string; readonly count: string; readonly share: number }[];
}

export const SaudeIndicators = ({ protocols, causes, onDone, onEdit, onDelete }: SaudeIndicatorsProps) => {
  const pode = usePermissoes();

  return (
  <section className="grid grid-cols-1 xl:grid-cols-2 gap-space-md">
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
          <Icon name="pie_chart" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Causas das baixas</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Contadas pelas baixas registradas</span>
        </div>
      </div>
      <div className="flex flex-col gap-space-sm">
        {causes.length === 0 && <p className="font-body-md text-body-md text-on-surface-variant">Nenhuma baixa registrada.</p>}
        {causes.map((cause) => (
          <div key={cause.label}>
            <div className="flex items-center justify-between gap-space-sm mb-1">
              <span className="font-label-md text-label-md text-on-surface">{cause.label}</span>
              <span className="flex items-center gap-space-sm">
                <span className="font-body-sm text-body-sm text-on-surface-variant">{cause.count}</span>
                <span className="font-code-tabular font-bold text-label-sm text-primary">{Math.round(cause.share)}%</span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-container-high overflow-hidden">
              <div className="h-full rounded-full bg-error" style={{ width: `${cause.share}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
          <Icon name="health_and_safety" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Protocolos sanitários</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Vacinas e cuidados para lembrar</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
        {protocols.length === 0 && <p className="font-body-md text-body-md text-on-surface-variant">Nenhum protocolo.{pode() ? ' Use o botão "Novo protocolo", no alto da tela.' : ''}</p>}
        {protocolosEmOrdem(protocols).map((protocol) => {
          const situacao = situacaoProtocolo(protocol);
          return (
            <div key={protocol.id} data-protocolo={protocol.title} className="flex flex-col gap-2 rounded-lg bg-surface-container-low p-space-md">
              <span className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-surface-container-lowest text-secondary flex items-center justify-center">
                  <Icon name={protocol.icon} size={18} />
                </span>
                <Badge tone={situacao.tom}>{situacao.texto}</Badge>
              </span>
              <span className="font-label-md text-label-md text-primary font-semibold">{protocol.title}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{protocol.detail}</span>
              {protocol.notes && <span className="font-body-sm text-body-sm text-on-surface-variant italic">“{protocol.notes}”</span>}
              <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1">
                <Icon name="schedule" size={14} />
                {situacao.quando}
              </span>
              {protocol.doneAt && <span className="font-body-sm text-body-sm text-on-surface-variant">Feito em {dataBr(protocol.doneAt)}</span>}
              <span className="mt-auto flex flex-wrap gap-1.5 pt-1">
                {protocol.date && pode() && <button type="button" onClick={() => onDone(protocol)} className={`${BOTAO} bg-primary text-on-primary hover:bg-primary/90`}><Icon name="check_circle" size={16} />Feito</button>}
                {pode() && <button type="button" onClick={() => onEdit(protocol)} className={`${BOTAO} bg-surface-container-lowest text-primary hover:bg-surface-container`}><Icon name="edit" size={16} />Corrigir</button>}
                {pode('apagar') && <button type="button" onClick={() => onDelete(protocol)} className={`${BOTAO} bg-surface-container-lowest text-error hover:bg-surface-container`}><Icon name="delete" size={16} />Apagar</button>}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </section>
  );
};

export default SaudeIndicators;
