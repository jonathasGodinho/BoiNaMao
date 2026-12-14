import { desmamaChecklist } from '../../data/mockData';
import { usePermissoes } from '../../hooks/usePermissoes';
import { dataBr } from '../../utils/numeros';
import { Icon } from '../ui/Icon';
import type { DesmamaAgendamentoPayload } from './DesmamaDrawer';

export interface DesmamaPlanoProps {
  readonly done: readonly boolean[];
  readonly agendamentos: readonly DesmamaAgendamentoPayload[];
  readonly onToggleCheck: (index: number) => void;
  readonly onRemove: (agendamento: DesmamaAgendamentoPayload) => void;
}

export const DesmamaPlano = ({ done, agendamentos, onToggleCheck, onRemove }: DesmamaPlanoProps) => {
  const pode = usePermissoes();
  const concluidos = done.filter(Boolean).length;

  return (
  <section className="grid grid-cols-1 xl:grid-cols-2 gap-space-md">
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center justify-between gap-space-sm mb-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
            <Icon name="fact_check" size={20} />
          </span>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary">Antes de apartar</h2>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{concluidos} de {done.length} itens concluídos</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        {desmamaChecklist.map((item, index) => (
          <button
            key={item.label}
            type="button"
            disabled={!pode()}
            onClick={() => onToggleCheck(index)}
            className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low/60 hover:bg-surface-container-low text-left w-full transition-colors"
          >
            <span className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 ${
              done[index] ? 'bg-secondary text-on-secondary' : 'border border-outline bg-surface-container-lowest'
            }`}>
              {done[index] && <Icon name="check" size={14} />}
            </span>
            <span className="flex flex-col">
              <span className={`font-label-md text-label-md ${done[index] ? 'text-on-surface' : 'text-primary font-semibold'}`}>{item.label}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{item.detail}</span>
            </span>
          </button>
        ))}
      </div>
    </div>

    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
          <Icon name="event_note" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Apartações agendadas</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Saem daqui quando a cria é desmamada</span>
        </div>
      </div>
      {agendamentos.length === 0 && (
        <p className="p-space-md rounded-lg bg-surface-container-low/60 font-body-md text-body-md text-on-surface-variant">
          Nenhuma apartação agendada.{pode() ? ' Use o botão “Agendar apartação” para marcar a data.' : ''}
        </p>
      )}
      {agendamentos.length > 0 && (
        <div className="flex flex-col gap-2">
          {agendamentos.map((item, index) => (
            <div key={`${item.tag}-${index}`} className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low">
              <Icon name="event_available" size={18} className="text-secondary mt-0.5" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-label-md text-label-md font-semibold text-primary">{item.tag} • {dataBr(item.date)} às {item.time}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{item.curral} → {item.destination}{item.notes ? ` • ${item.notes}` : ''}</span>
              </span>
              {pode() && <button type="button" onClick={() => onRemove(item)} className="min-h-11 shrink-0 px-2 font-label-sm text-label-sm text-error hover:underline">Remover</button>}
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
  );
};

export default DesmamaPlano;
