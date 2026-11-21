import { leiteBreeds, leiteProtocols } from '../../data/mockData';
import { useCatalogs } from '../../hooks/useCatalogs';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';

export interface LeiteIndicatorsProps {
  readonly onSelectBreed: (breed: string) => void;
  readonly onSelectProtocol: (title: string) => void;
}

export const LeiteIndicators = ({ onSelectBreed, onSelectProtocol }: LeiteIndicatorsProps) => {
  const { catalogs } = useCatalogs();
  const indicadores = catalogs.breeds.map((breed, index) => {
    const base = leiteBreeds.find((item) => breed.toLocaleLowerCase('pt-BR').startsWith(item.label.toLocaleLowerCase('pt-BR')));
    return {
      label: breed,
      count: base?.count ?? '0 vacas',
      average: base?.average ?? '—',
      width: base?.width ?? `${Math.max(12, 44 - index * 4)}%`,
    };
  });

  return (
  <section className="grid grid-cols-1 xl:grid-cols-2 gap-space-md">
    <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
      <div className="flex items-center gap-space-sm mb-space-md">
        <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
          <Icon name="bar_chart" size={20} />
        </span>
        <div>
          <h2 className="font-headline-sm text-headline-sm text-primary">Produção por Raça</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Média diária por animal • Safra 2025/2026</span>
        </div>
      </div>
      <div className="flex flex-col gap-space-md">
        {indicadores.map((breed) => (
          <button key={breed.label} type="button" onClick={() => onSelectBreed(breed.label)} className="text-left">
            <div className="flex items-center justify-between gap-space-sm mb-1.5">
              <span className="flex items-center gap-space-sm">
                <span className="font-label-md text-label-md text-primary font-semibold">{breed.label}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{breed.count}</span>
              </span>
              <span className="font-code-tabular font-bold text-label-sm text-primary">{breed.average}</span>
            </div>
            <ProgressBar value={Number.parseInt(breed.width, 10)} />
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
          <h2 className="font-headline-sm text-headline-sm text-primary">Sanidade & Qualidade</h2>
          <span className="font-body-sm text-body-sm text-on-surface-variant">Protocolos integrados aos módulos de Cria e Saúde</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
        {leiteProtocols.map((protocol) => (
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
            <span className="font-body-sm text-body-sm text-secondary flex items-center gap-1">
              <Icon name="schedule" size={14} />
              {protocol.next}
            </span>
          </button>
        ))}
      </div>
    </div>
  </section>
  );
};

export default LeiteIndicators;
