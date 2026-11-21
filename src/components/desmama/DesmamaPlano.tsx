import { desmamaChecklist, desmamaTimeline } from '../../data/mockData';
import { Icon } from '../ui/Icon';
import type { DesmamaAgendamentoPayload } from './DesmamaDrawer';

export interface DesmamaPlanoProps {
  readonly done: readonly boolean[];
  readonly agendamentos: readonly DesmamaAgendamentoPayload[];
  readonly onToggleCheck: (index: number, label: string) => void;
}

export const DesmamaPlano = ({ done, agendamentos, onToggleCheck }: DesmamaPlanoProps) => {
  const concluidos = done.filter(Boolean).length;
  const progresso = Math.round((concluidos / Math.max(done.length, 1)) * 100);

  return (
  <section className="grid grid-cols-1 xl:grid-cols-2 gap-space-md">
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center justify-between gap-space-sm mb-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
            <Icon name="fact_check" size={20} />
          </span>
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary">Checklist Pré-Apartação</h2>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{concluidos} de {done.length} itens concluídos</span>
          </div>
        </div>
        <BadgeProgress value={progresso} />
      </div>
      <div className="flex flex-col gap-2">
        {desmamaChecklist.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onToggleCheck(index, item.label)}
            className="flex items-start gap-space-sm p-2.5 rounded-lg bg-surface-container-low/60 hover:bg-surface-container-low text-left w-full transition-colors"
          >
            <span className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 ${
              done[index] ? 'bg-secondary text-on-secondary' : 'bg-surface-container-highest text-on-surface-variant'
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
          <h2 className="font-headline-sm text-headline-sm text-primary">Cronograma do Manejo</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Janela de desmama • Maio a Jun/2026</span>
        </div>
      </div>
      <ol className="relative flex flex-col gap-space-md pl-1">
        {desmamaTimeline.map((item, index) => (
          <li key={item.date} className="relative flex gap-space-md">
            <div className="flex flex-col items-center">
              <span className={`w-3 h-3 rounded-full shrink-0 mt-1 ${item.active ? 'bg-tertiary-container ring-4 ring-tertiary-fixed' : index === 0 ? 'bg-secondary' : 'bg-outline-variant'}`} />
              {index < desmamaTimeline.length - 1 && <span className="w-px flex-1 bg-outline-variant mt-1" />}
            </div>
            <div className="pb-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className={`font-code-tabular font-bold text-label-sm ${item.active ? 'text-tertiary-container' : 'text-on-surface-variant'}`}>{item.date}</span>
                <span className={`font-label-md text-label-md ${item.active ? 'text-primary font-bold' : 'text-on-surface'}`}>{item.title}</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{item.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {agendamentos.length > 0 && (
        <div className="mt-space-md pt-space-md border-t border-outline-variant/20 flex flex-col gap-2">
          <h3 className="font-label-sm text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            Apartações agendadas ({agendamentos.length})
          </h3>
          {agendamentos.map((item, index) => (
            <div key={`${item.tag}-${index}`} className="flex items-start gap-space-sm p-2.5 rounded-lg bg-secondary-fixed/20">
              <Icon name="event_available" size={18} className="text-secondary mt-0.5" />
              <span className="flex flex-col">
                <span className="font-label-md text-label-md font-semibold text-primary">{item.tag} • {item.date} às {item.time}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{item.curral} → {item.destination}{item.notes ? ` • ${item.notes}` : ''}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  </section>
  );
};

const BadgeProgress = ({ value }: { readonly value: number }) => (
  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold bg-secondary-fixed text-on-secondary-fixed-variant">
    <Icon name="task_alt" size={14} />
    {value}%
  </span>
);

export default DesmamaPlano;
