import type { OrdenhaDiaria } from '../../data/mockData';
import { usePermissoes } from '../../hooks/usePermissoes';
import { litros } from '../../utils/numeros';
import type { MesOrdenha } from '../../utils/ordenhaMensal';
import { Badge } from '../ui/Badge';
import { DataTable, type Coluna } from '../ui/DataTable';
import { FilterSelect } from '../ui/FilterBar';
import { Icon } from '../ui/Icon';
import { GraficoOrdenhaMes } from './GraficoOrdenhaMes';

export interface RelatorioOrdenhaProps {
  readonly meses: readonly MesOrdenha[];
  readonly mes: MesOrdenha | undefined;
  readonly onMes: (mes: string) => void;
  readonly onEditDay: (record: OrdenhaDiaria) => void;
  readonly onLancarDia: (data: string) => void;
  readonly onExport: (mes: MesOrdenha) => void;
}

/** Acima disso, a lista de dias sem ordenha só atrapalha: mostra a quantidade. */
const MAXIMO_FALTAS = 10;

export const RelatorioOrdenha = ({ meses, mes, onMes, onEditDay, onLancarDia, onExport }: RelatorioOrdenhaProps) => {
  const pode = usePermissoes();
  if (!mes) {
    return (
      <section className="card-surface p-space-md">
        <h2 className="font-headline-sm text-headline-sm text-primary">Ordenha por mês</h2>
        <p className="mt-1 font-body-md text-body-md text-on-surface-variant">{pode() ? 'Lance a primeira ordenha do dia para começar o mês.' : 'Nenhuma ordenha lançada ainda.'}</p>
      </section>
    );
  }

  const maximo = Math.max(...mes.dias.map((registro) => registro.liters), 1);
  const colunas: readonly Coluna<OrdenhaDiaria>[] = [
    { titulo: 'Data', celula: (registro) => <span className="font-semibold tabular-nums">{registro.label}</span> },
    {
      titulo: 'Litros no dia',
      celula: (registro) => (
        <span className="flex items-center gap-space-sm">
          <span className="w-16 shrink-0 font-semibold tabular-nums text-primary">{litros(registro.liters)} L</span>
          <span className="hidden h-2 w-48 overflow-hidden rounded-full bg-surface-container-high xl:block">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${(registro.liters / maximo) * 100}%` }} />
          </span>
        </span>
      ),
    },
    { titulo: 'Observação', celula: (registro) => registro.notes || '—' },
  ];

  return (
    <section id="ordenha-por-mes" className="flex scroll-mt-20 flex-col gap-space-sm">
      <div className="card-surface p-space-md flex flex-col gap-space-md">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div>
            <h2 className="font-headline-sm text-headline-sm text-primary">Ordenha por mês</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Total de litros. Toque em um mês para ver os dias.</p>
          </div>
          <FilterSelect label="Mês da ordenha" value={mes.mes} onChange={onMes} options={[...meses].reverse().map((item) => ({ value: item.mes, label: item.nome }))} />
        </div>
        <GraficoOrdenhaMes meses={meses} selecionado={mes.mes} onSelecionar={onMes} />
      </div>

      <div data-testid="fechamento-mes" className="card-surface p-space-md flex flex-col gap-space-md">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex flex-wrap items-center gap-space-sm">
            <h3 className="font-headline-sm text-headline-sm text-primary">{mes.nome}</h3>
            <Badge tone={mes.fechado ? 'success' : 'neutral'}>{mes.fechado ? 'Mês fechado' : 'Em andamento'}</Badge>
          </div>
          <button type="button" onClick={() => onExport(mes)} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-surface-container-low px-3.5 py-2.5 font-label-md text-label-md text-primary hover:bg-surface-container">
            <Icon name="picture_as_pdf" size={18} />
            PDF do mês
          </button>
        </div>
        <dl className="grid grid-cols-2 gap-space-md sm:grid-cols-3">
          {[
            { label: mes.fechado ? 'Total do mês' : 'Total até agora', valor: `${litros(mes.total)} L`, largo: true },
            { label: 'Média por dia', valor: `${litros(mes.media)} L` },
            { label: 'Dias lançados', valor: `${mes.diasLancados} de ${mes.diasDoMes}` },
          ].map((item) => (
            <div key={item.label} className={item.largo ? 'col-span-2 sm:col-span-1' : ''}>
              <dt className="font-body-sm text-body-sm text-on-surface-variant">{item.label}</dt>
              <dd className="font-metric-lg text-metric-lg text-primary tabular-nums">{item.valor}</dd>
            </div>
          ))}
        </dl>
        {mes.faltam.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-tertiary-fixed p-space-sm font-body-md text-body-md text-on-tertiary-fixed">
            {mes.faltam.length > MAXIMO_FALTAS
              ? `${mes.faltam.length} dias ficaram sem ordenha lançada.`
              : (
                <>
                  <span>{pode() ? 'Sem ordenha lançada, toque para lançar:' : 'Dias sem ordenha lançada:'}</span>
                  {mes.faltam.map((dia) => {
                    const numero = String(dia).padStart(2, '0');
                    return (
                      <button key={dia} type="button" disabled={!pode()} aria-label={`Lançar o dia ${numero}`} onClick={() => onLancarDia(`${mes.mes}-${numero}`)} className="min-h-11 min-w-11 rounded-lg border border-on-tertiary-fixed px-2 font-semibold">
                        {numero}
                      </button>
                    );
                  })}
                </>
              )}
          </div>
        )}
      </div>

      <DataTable
        key={mes.mes}
        itens={[...mes.dias].reverse()}
        chave={(registro) => registro.id}
        colunas={colunas}
        acoes={(registro) => [{ label: 'Corrigir', icon: 'edit', onClick: () => onEditDay(registro) }]}
        vazio="Nenhuma ordenha lançada neste mês."
        nome={['dia', 'dias']}
      />
    </section>
  );
};

export default RelatorioOrdenha;
