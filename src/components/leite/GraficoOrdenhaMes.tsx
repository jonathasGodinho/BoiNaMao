import { formatar, litros } from '../../utils/numeros';
import type { MesOrdenha } from '../../utils/ordenhaMensal';

export interface GraficoOrdenhaMesProps {
  readonly meses: readonly MesOrdenha[];
  readonly selecionado?: string;
  readonly onSelecionar: (mes: string) => void;
}

const MAXIMO = 12;
const NO_CELULAR = 6;

/** Uma barra por mês, com o total de litros em cima. A barra vazada é o mês que ainda não fechou. */
export const GraficoOrdenhaMes = ({ meses, selecionado, onSelecionar }: GraficoOrdenhaMesProps) => {
  const visiveis = meses.slice(-MAXIMO);
  const maior = Math.max(1, ...visiveis.map((item) => item.total));
  const temAberto = visiveis.some((item) => !item.fechado);

  return (
    <div data-testid="grafico-ordenha-mes">
      <div className="flex items-stretch gap-1 sm:gap-space-sm" role="group" aria-label="Litros de leite por mês">
        {visiveis.map((item, indice) => (
          <button
            key={item.mes}
            type="button"
            data-mes={item.mes}
            aria-pressed={selecionado === undefined ? undefined : item.mes === selecionado}
            aria-label={`${item.nome}: ${litros(item.total)} litros, ${item.fechado ? 'mês fechado' : 'em andamento'}`}
            title={`${item.nome}: ${litros(item.total)} L • média de ${litros(item.media)} L por dia • ${item.diasLancados} de ${item.diasDoMes} dias • ${item.fechado ? 'fechado' : 'em andamento'}`}
            onClick={() => onSelecionar(item.mes)}
            className={`min-w-0 flex-1 flex-col items-center rounded-lg px-0.5 pt-1.5 hover:bg-surface-container-low ${item.mes === selecionado ? 'bg-surface-container-low' : ''} ${
              indice < visiveis.length - NO_CELULAR ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <span className="flex h-40 w-full flex-col items-center justify-end border-b border-outline-variant">
              <span className="mb-1 whitespace-nowrap font-body-sm text-body-sm font-semibold tabular-nums text-on-surface">{formatar(item.total)}</span>
              <span
                className={`w-full max-w-10 shrink-0 rounded-t ${item.fechado ? 'bg-primary' : 'border-2 border-b-0 border-primary bg-primary/10'}`}
                style={{ height: `${(item.total / maior) * 80}%` }}
              />
            </span>
            <span className={`py-1.5 font-body-sm text-body-sm ${item.mes === selecionado ? 'font-semibold text-on-surface' : 'text-on-surface-variant'}`}>{item.curto}</span>
          </button>
        ))}
      </div>
      {temAberto && (
        <div className="mt-1 flex flex-wrap gap-x-space-md gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-primary" />Mês fechado</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border-2 border-primary bg-primary/10" />Em andamento</span>
        </div>
      )}
    </div>
  );
};

export default GraficoOrdenhaMes;
