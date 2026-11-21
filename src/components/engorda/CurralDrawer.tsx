import { useEffect, useState } from 'react';
import { curralDrawer } from '../../data/mockData';
import { Icon } from '../ui/Icon';

export interface CurralPayload {
  readonly tag: string;
  readonly weight: string;
  readonly arroba: string;
  readonly phase: string;
  readonly bodyScore: string;
  readonly checks: readonly boolean[];
}

export interface CurralDrawerProps {
  readonly open: boolean;
  readonly initialTag?: string;
  readonly initialWeight?: string;
  readonly initialGmd?: string;
  readonly onClose: () => void;
  readonly onSave: (payload: CurralPayload) => void;
}

export const CurralDrawer = ({ open, initialTag, initialWeight, initialGmd, onClose, onSave }: CurralDrawerProps) => {
  const [tag, setTag] = useState<string>(initialTag ?? curralDrawer.idValue);
  const [weight, setWeight] = useState<string>(curralDrawer.weightValue);
  const [phase, setPhase] = useState<string>(curralDrawer.phaseOptions[0]);
  const [bodyScore, setBodyScore] = useState<string>(curralDrawer.defaultBodyScore);
  const [checks, setChecks] = useState<readonly boolean[]>([true, false]);

  useEffect(() => {
    if (!open) return;
    setTag(initialTag ?? curralDrawer.idValue);
    setWeight(initialWeight ?? curralDrawer.weightValue);
  }, [open, initialTag, initialWeight]);

  const peso = Number(weight.replace(',', '.')) || 0;
  const arroba = (peso / 30).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <aside
      className={`fixed right-0 top-16 bottom-0 w-full max-w-md bg-surface-container-lowest shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
        open ? 'translate-x-0' : 'translate-x-full'
      }`}
      aria-hidden={!open}
    >
      <div className="p-space-md bg-primary text-on-primary flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="w-10 h-10 rounded-lg bg-surface-container-lowest/15 flex items-center justify-center">
            <Icon name="scale" size={24} className="text-secondary-fixed" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold">{curralDrawer.title}</span>
            <span className="font-body-sm text-body-sm text-primary-fixed-dim">{curralDrawer.subtitle}</span>
          </span>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-surface-container-lowest/15" aria-label="Fechar">
          <Icon name="close" size={20} />
        </button>
      </div>

      <div className="px-space-md py-2.5 bg-secondary-fixed/50 flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-secondary-fixed-variant font-semibold">
          <Icon name="sensors" size={16} />
          {curralDrawer.scale}
        </span>
        <span className="flex items-center gap-1.5 font-label-sm text-label-sm text-secondary">
          <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
          {curralDrawer.bluetooth}
        </span>
      </div>

      <div className="p-space-md flex-1 overflow-y-auto flex flex-col gap-space-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{curralDrawer.idLabel}</span>
          <span className="relative">
            <input
              type="text"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              className="w-full px-3 py-3 rounded-lg bg-surface-container-low text-on-surface font-code-tabular font-bold text-metric-lg outline-none focus:ring-2 focus:ring-primary"
            />

          </span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">{curralDrawer.idHelper}</span>
        </label>

        <div className="p-space-md rounded-xl bg-surface-container-low">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{curralDrawer.weightLabel}</span>
            <span className="font-body-sm text-body-sm text-secondary">{curralDrawer.weightStable}</span>
          </div>
          <div className="flex items-baseline gap-space-sm mt-1">
            <input
              type="text"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              className="w-28 px-2 py-1 rounded-lg bg-surface-container-lowest text-primary font-metric-xl text-metric-xl font-bold tabular-nums outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="font-label-md text-label-md text-on-surface-variant">{curralDrawer.weightUnit}</span>
            <span className="ml-auto font-code-tabular font-bold text-secondary">{arroba} @</span>
          </div>
          <div className="h-px w-full bg-surface-variant my-space-sm" />
          <div className="flex items-center justify-between">
            <span className="font-body-sm text-body-sm text-on-surface-variant">{curralDrawer.gmdLabel}</span>
            <span className="font-code-tabular font-bold text-secondary">{initialGmd ?? curralDrawer.gmdValue}</span>
          </div>
        </div>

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
                onClick={() => setBodyScore(score)}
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
                className="accent-primary w-4 h-4 rounded mt-0.5"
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
          onClick={() => onSave({ tag, weight, arroba, phase, bodyScore, checks })}
          disabled={!tag.trim() || !Number.isFinite(Number(weight)) || Number(weight) <= 0}
          className="flex-1 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed font-label-md text-label-md flex items-center justify-center gap-1.5"
        >
          <Icon name="done_all" size={18} />
          {curralDrawer.save}
        </button>
      </div>
    </aside>
  );
};

export default CurralDrawer;
