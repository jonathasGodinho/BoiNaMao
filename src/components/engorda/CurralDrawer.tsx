import { useEffect, useRef, useState } from 'react';
import { curralDrawer, type WeighingRecord } from '../../data/mockData';
import { avisoDeGanho, confirmarMesmoAssim, erroDePeso } from '../../utils/limites';
import { dataBr, formatar, hojeIso, numeroBr } from '../../utils/numeros';
import { KG_POR_ARROBA, calcularPesagem, dataAtual, normalizarBrinco } from '../../utils/pesagem';
import { Icon } from '../ui/Icon';

export interface CurralPayload {
  readonly tag: string;
  readonly weight: string;
  readonly date: string;
  readonly arroba: string;
  readonly phase: string;
  readonly bodyScore: string;
  readonly checks: readonly boolean[];
}

export interface CurralDrawerProps {
  readonly open: boolean;
  readonly initialTag?: string;
  readonly records: readonly WeighingRecord[];
  readonly conferir: (brinco: string) => { readonly ajuda: string; readonly erro: string; readonly aviso?: string };
  readonly onClose: () => void;
  readonly onSave: (payload: CurralPayload) => void;
}

export const CurralDrawer = ({ open, initialTag = '', records, conferir, onClose, onSave }: CurralDrawerProps) => {
  const brincoRef = useRef<HTMLInputElement>(null);
  const [tag, setTag] = useState<string>(initialTag);
  const [weight, setWeight] = useState<string>('');
  const [date, setDate] = useState<string>(hojeIso);
  const [phase, setPhase] = useState<string>(curralDrawer.phaseOptions[0]);
  const [bodyScore, setBodyScore] = useState('');
  const [checks, setChecks] = useState<readonly boolean[]>([false]);

  useEffect(() => {
    if (!open) return;
    setTag(initialTag);
    setWeight('');
    setDate(hojeIso());
    setPhase(curralDrawer.phaseOptions[0]);
    setBodyScore('');
    setChecks([false]);
  }, [open, initialTag]);

  const peso = numeroBr(weight) ?? 0;
  const arroba = formatar(peso / KG_POR_ARROBA, 2);
  const brinco = normalizarBrinco(tag);
  const animal = brinco ? records.find((item) => normalizarBrinco(item.tag) === brinco) : undefined;
  const situacao = conferir(tag);
  const calculo = calcularPesagem(animal, peso, date);
  const ultimaData = animal ? dataAtual(animal) : null;
  const dataFutura = date > hojeIso();
  const erroData = !date
    ? 'Informe a data da pesagem.'
    : dataFutura
      ? 'A data não pode ser depois de hoje.'
      : calculo.dataInvalida && ultimaData ? `A última pesagem deste animal foi em ${dataBr(ultimaData)}. Use essa data ou uma depois.` : '';
  const erroPeso = erroDePeso(peso);
  const aviso = erroData ? '' : avisoDeGanho(calculo.pesoBase, calculo.dias, peso);
  const ajudaBrinco = !brinco
    ? 'Digite o número do brinco'
    : situacao.aviso ? `Atenção: ${situacao.aviso}.` : animal
      ? `${animal.breed} • última: ${animal.currentWeight}${ultimaData ? ` em ${dataBr(ultimaData)}` : ''}`
      : situacao.ajuda.startsWith('Este brinco') ? 'Brinco novo: será cadastrado com esta pesagem' : `${situacao.ajuda}. Entra na engorda com esta pesagem`;

  // Depois de salvar, o formulário fica aberto e vazio para o próximo animal do curral.
  const salvar = () => {
    if (!confirmarMesmoAssim(situacao.aviso ?? '') || !confirmarMesmoAssim(aviso)) return;
    onSave({ tag, weight, date, arroba, phase, bodyScore, checks });
    setTag('');
    setWeight('');
    setPhase(curralDrawer.phaseOptions[0]);
    setBodyScore('');
    setChecks([false]);
    brincoRef.current?.focus();
  };
  const textoGanho = peso <= 0 || erroData || erroPeso
    ? '—'
    : calculo.gmd !== null && calculo.ganho !== null && calculo.dias !== null
      ? `${calculo.gmd >= 0 ? '+' : ''}${formatar(calculo.gmd, 3)} kg/dia (${calculo.ganho >= 0 ? '+' : ''}${formatar(calculo.ganho, 1)} kg em ${calculo.dias} ${calculo.dias === 1 ? 'dia' : 'dias'})`
      : calculo.pesoBase === null ? 'Primeira pesagem' : 'Sem data da pesagem anterior';

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-50 flex flex-col transform transition-[transform,visibility] duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'invisible translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name="scale" size={24} className="text-on-primary" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{curralDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-on-primary">{curralDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{curralDrawer.idLabel}</span>
          <span className="relative">
            <input
              ref={brincoRef}
              type="text"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              className="w-full px-3 py-3 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-metric-lg outline-none focus:ring-2 focus:ring-primary"
            />
          </span>
          {situacao.erro
            ? <span role="alert" className="font-body-sm text-body-sm text-error">{situacao.erro}</span>
            : <span className={`font-body-sm text-body-sm ${situacao.aviso ? 'font-semibold text-on-tertiary-fixed-variant' : 'text-on-surface-variant'}`}>{ajudaBrinco}</span>}
        </label>

        <div className="p-space-md rounded-xl bg-surface-container-low">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{curralDrawer.weightLabel}</span>
            {calculo.correcao && <span className="font-body-sm text-body-sm text-secondary">Corrige a pesagem deste dia</span>}
          </div>
          <div className="flex items-baseline gap-space-sm mt-1">
            <input
              type="text"
              inputMode="decimal"
              placeholder="Digite"
              aria-label={curralDrawer.weightLabel}
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              className="min-h-11 w-28 px-2 py-1 rounded-lg bg-surface-container-lowest text-primary font-metric-xl text-metric-xl font-bold tabular-nums outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="font-label-md text-label-md text-on-surface-variant">{curralDrawer.weightUnit}</span>
            <span className="ml-auto font-code-tabular font-bold text-secondary">{arroba} @</span>
          </div>
          <div className="h-px w-full bg-surface-variant my-space-sm" />
          <div className="flex items-center justify-between gap-space-sm">
            <span className="font-body-sm text-body-sm text-on-surface-variant">{curralDrawer.gmdLabel}</span>
            <span className="font-code-tabular font-bold text-secondary text-right">{textoGanho}</span>
          </div>
          {(erroPeso || aviso) && <p role="alert" className="mt-space-sm font-body-md text-body-md text-error">{erroPeso || `${aviso} Confira o número.`}</p>}
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{curralDrawer.dateLabel}</span>
          <input type="date" value={date} max={hojeIso()} onChange={(event) => setDate(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary" />
          {erroData && <span role="alert" className="font-body-sm text-body-sm text-error">{erroData}</span>}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{curralDrawer.phaseLabel}</span>
          <select value={phase} onChange={(event) => setPhase(event.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            {curralDrawer.phaseOptions.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{curralDrawer.bodyScoreLabel}</span>
          <div className="grid grid-cols-5 gap-1">
            {curralDrawer.bodyScores.map((score) => (
              <button
                key={score}
                type="button"
                aria-pressed={bodyScore === score}
                onClick={() => setBodyScore((atual) => atual === score ? '' : score)}
                className={`py-2 rounded-lg font-label-sm text-label-sm transition-colors ${
                  bodyScore === score ? 'bg-primary text-on-primary font-bold' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {score}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {curralDrawer.checks.map((check, index) => (
            <label key={check} className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={checks[index]}
                onChange={() => setChecks((current) => current.map((value, i) => i === index ? !value : value))}
                className="accent-primary w-5 h-5 shrink-0 rounded mt-0.5"
              />
              <span className="font-body-sm text-body-sm text-on-surface-variant">{check}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="p-space-md bg-surface-container-low flex items-center gap-space-sm">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
          {curralDrawer.cancel}
        </button>
        <button
          type="button"
          onClick={salvar}
          disabled={!brinco || peso <= 0 || Boolean(erroPeso) || Boolean(erroData) || Boolean(situacao.erro)}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {curralDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default CurralDrawer;
