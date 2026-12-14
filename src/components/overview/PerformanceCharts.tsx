import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { OrdenhaDiaria, WeighingRecord } from '../../data/mockData';
import { faixaDeGanho, resumoEngorda } from '../../utils/indicadores';
import { ganhoDiario } from '../../utils/pesagem';
import { formatar } from '../../utils/numeros';
import { ordenhasPorMes } from '../../utils/ordenhaMensal';
import { GraficoOrdenhaMes } from '../leite/GraficoOrdenhaMes';

export interface PerformanceChartsProps {
  readonly ordenhas: readonly OrdenhaDiaria[];
  readonly pesagens: readonly WeighingRecord[];
}

const ANIMAIS = 6;

const COR: Readonly<Record<string, string>> = { success: 'bg-secondary', error: 'bg-error' };

export const PerformanceCharts = ({ ordenhas, pesagens }: PerformanceChartsProps) => {
  const navigate = useNavigate();
  const meses = useMemo(() => ordenhasPorMes(ordenhas), [ordenhas]);

  const ganho = useMemo(() => {
    const animais = pesagens
      .flatMap((item) => {
        const valor = ganhoDiario(item);
        return valor === null ? [] : [{ id: item.id, tag: item.tag, valor, faixa: faixaDeGanho(item) }];
      })
      .sort((a, b) => a.valor - b.valor);
    return { animais: animais.slice(0, ANIMAIS), total: animais.length, maior: Math.max(0.1, ...animais.map((item) => item.valor)) };
  }, [pesagens]);

  return (
    <section data-testid="performance-charts" aria-label="Gráficos" className="grid grid-cols-1 gap-space-md xl:grid-cols-3">
      <article data-chart="leite" className="card-surface flex flex-col p-space-md xl:col-span-2">
        <h2 className="font-headline-sm text-headline-sm text-primary">Leite por mês</h2>
        {meses.length === 0 ? (
          <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">Nenhuma ordenha registrada.</p>
        ) : (
          <>
            <p className="mb-space-sm font-body-md text-body-md text-on-surface-variant">Total de litros. Toque em um mês para ver os dias.</p>
            <GraficoOrdenhaMes meses={meses} onSelecionar={(mes) => navigate(`/vaca-leiteira?mes=${mes}`)} />
          </>
        )}
      </article>

      <article data-chart="ganho" className="card-surface p-space-md">
        <h2 className="font-headline-sm text-headline-sm text-primary">Ganho por dia na engorda</h2>
        {ganho.total === 0 ? (
          <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">Precisa de duas pesagens do mesmo animal.</p>
        ) : (
          <>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Média de {formatar(resumoEngorda(pesagens).ganhoMedio, 2)} kg/dia.{ganho.total > ANIMAIS ? ` Abaixo, os ${ANIMAIS} menores ganhos.` : ''}
            </p>
            <ul className="mt-space-md flex flex-col gap-2.5">
              {ganho.animais.map((animal) => (
                <li key={animal.id} className="flex items-center gap-space-sm font-body-sm text-body-sm">
                  <span className="w-12 shrink-0 font-semibold text-on-surface">{animal.tag}</span>
                  <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-container">
                    <span className={`block h-full rounded-full ${COR[animal.faixa.tom] ?? 'bg-outline'}`} style={{ width: `${Math.max(2, (animal.valor / ganho.maior) * 100)}%` }} />
                  </span>
                  <span className="w-20 shrink-0 text-right tabular-nums text-on-surface-variant">{formatar(animal.valor, 2)} kg/dia</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </article>
    </section>
  );
};

export default PerformanceCharts;
