import { useEffect, useState, type ReactNode } from 'react';
import { registroDrawer } from '../../data/mockData';
import { avisoDePesoAoNascer, confirmarMesmoAssim, erroDePesoAoNascer } from '../../utils/limites';
import { hojeIso, numeroBr } from '../../utils/numeros';
import { Icon } from '../ui/Icon';

export interface RegistroPayload {
  readonly mother: string;
  readonly calf: string;
  readonly sex: string;
  readonly birthType: string;
  readonly weight: string;
  readonly date: string;
  readonly destination: string;
  readonly protocol: readonly boolean[];
  readonly notes: string;
}

export interface RegistroDrawerProps {
  readonly open: boolean;
  /** Devolve o motivo quando o brinco da cria não pode ser usado. */
  readonly conferirCria: (brinco: string) => string;
  /** Diz quem é a mãe, ou por que ela não pode ser mãe desta cria. */
  readonly conferirMae: (mae: string, cria: string, nascimento: string) => { readonly ajuda: string; readonly erro: string; readonly aviso?: string };
  readonly onClose: () => void;
  readonly onSave: (payload: RegistroPayload) => void;
}

const inputClass =
  'w-full px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant';

export const RegistroDrawer = ({ open, conferirCria, conferirMae, onClose, onSave }: RegistroDrawerProps) => {
  const config = registroDrawer.parto;
  const [mother, setMother] = useState('');
  const [calf, setCalf] = useState('');
  const [sex, setSex] = useState<string>(registroDrawer.sexOptions[0].value);
  const [birthType, setBirthType] = useState<string>(registroDrawer.birthTypeOptions[0].value);
  const [weight, setWeight] = useState<string>('');
  const [date, setDate] = useState<string>(hojeIso);
  const [destination, setDestination] = useState<string>(registroDrawer.destinationOptions[0]);
  const [protocol, setProtocol] = useState<readonly boolean[]>([false, false, false]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    setMother('');
    setCalf('');
    setSex(registroDrawer.sexOptions[0].value);
    setBirthType(registroDrawer.birthTypeOptions[0].value);
    setWeight('');
    setDate(hojeIso());
    setNotes('');
    setProtocol([false, false, false]);
  }, [open]);

  const erroCria = conferirCria(calf);
  const mae = conferirMae(mother, calf, date);
  const peso = numeroBr(weight) ?? 0;
  const erroPeso = erroDePesoAoNascer(peso);
  const bloqueado = Boolean(erroCria || mae.erro || erroPeso);

  const save = () => {
    if (bloqueado || !confirmarMesmoAssim(mae.aviso ?? '') || !confirmarMesmoAssim(avisoDePesoAoNascer(peso))) return;
    onSave({ mother, calf, sex, birthType, weight, date, destination, protocol, notes });
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-40 transition-opacity ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`fixed right-0 top-0 h-screen w-full max-w-md bg-surface-container-lowest shadow-2xl z-50 transform transition-[transform,visibility] duration-300 ease-in-out flex flex-col justify-between ${
          open ? 'translate-x-0' : 'invisible translate-x-full'
        }`}
        aria-hidden={!open}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-space-md flex items-start justify-between gap-space-sm border-b border-surface-variant">
            <div className="flex items-center gap-space-sm">
              <span className="w-10 h-10 rounded-lg flex items-center justify-center bg-secondary-fixed text-on-secondary-fixed-variant">
                <Icon name={config.icon} size={22} />
              </span>
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary font-bold">{config.title}</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{config.subtitle}</p>
              </div>
            </div>
            <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-surface-container text-on-surface-variant" aria-label="Fechar">
              <Icon name="close" size={20} />
            </button>
          </div>

          <form
            id="registro-form"
            className="p-space-md flex flex-col gap-space-md"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <Field label={registroDrawer.motherLabel} hintIcon="qr_code_scanner">
              <input type="text" required value={mother} onChange={(event) => setMother(event.target.value)} placeholder={registroDrawer.motherPlaceholder} className={inputClass} />
              {mae.erro
                ? <span role="alert" className="font-body-sm text-body-sm text-error">{mae.erro}</span>
                : <span className={`font-body-sm text-body-sm ${mae.aviso ? 'font-semibold text-on-tertiary-fixed-variant' : 'text-on-surface-variant'}`}>{mae.ajuda}</span>}
            </Field>
            <Field label={registroDrawer.calfLabel}>
              <input type="text" required value={calf} onChange={(event) => setCalf(event.target.value)} placeholder={registroDrawer.calfPlaceholder} className={inputClass} />
              {erroCria && <span role="alert" className="font-body-sm text-body-sm text-error">{erroCria}</span>}
            </Field>
            <div className="grid grid-cols-2 gap-space-sm">
              <Field label={registroDrawer.sexLabel}>
                <Select options={registroDrawer.sexOptions} value={sex} onChange={setSex} />
              </Field>
              <Field label={registroDrawer.birthTypeLabel}>
                <Select options={registroDrawer.birthTypeOptions} value={birthType} onChange={setBirthType} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-space-sm">
              <Field label={registroDrawer.weightLabel}>
                <input type="number" step="0.1" min="1" required value={weight} onChange={(event) => setWeight(event.target.value)} className={inputClass} />
              </Field>
              <Field label={registroDrawer.dateLabel}>
                <input type="date" required max={hojeIso()} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
              </Field>
            </div>
            {erroPeso && <p role="alert" className="font-body-sm text-body-sm text-error">{erroPeso}</p>}
            <Field label={registroDrawer.destinationLabel}>
              <Select
                options={registroDrawer.destinationOptions.map((option) => ({ value: option, label: option }))}
                value={destination}
                onChange={setDestination}
              />
            </Field>

              <div className="p-space-sm rounded-xl bg-surface-container-low">
                <p className="font-label-md text-label-md text-primary font-semibold mb-2">{registroDrawer.protocolTitle}</p>
                <div className="flex flex-col gap-2">
                  {registroDrawer.protocol.map((item, index) => (
                    <label key={item} className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={protocol[index]}
                        onChange={() => setProtocol((current) => current.map((value, i) => i === index ? !value : value))}
                        className="accent-primary w-5 h-5 shrink-0 rounded mt-0.5"
                      />
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{item}</span>
                    </label>
                  ))}
                </div>
              </div>

            <Field label={registroDrawer.notesLabel}>
              <textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={registroDrawer.notesPlaceholder} className={`${inputClass} resize-none`} />
            </Field>
            <button type="submit" className="hidden" aria-hidden="true" />
          </form>
        </div>

        <div className="p-space-md bg-surface-container-low flex items-center justify-end gap-space-sm border-t border-surface-variant">
          <button type="button" onClick={onClose} className="px-space-md py-2.5 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-md text-label-md hover:bg-surface-container">
            {registroDrawer.cancel}
          </button>
          <button
            type="submit"
            form="registro-form"
            disabled={bloqueado}
            className="px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 font-label-md text-label-md flex items-center gap-1.5"
          >
            <Icon name="save" size={18} />
            {registroDrawer.save}
          </button>
        </div>
      </aside>
    </>
  );
};

interface FieldProps {
  readonly label: string;
  readonly hintIcon?: string;
  readonly children: ReactNode;
}

const Field = ({ label, hintIcon, children }: FieldProps) => (
  <label className="flex flex-col gap-1.5">
    <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold flex items-center gap-1">
      {hintIcon && <Icon name={hintIcon} size={14} />}
      {label}
    </span>
    {children}
  </label>
);

interface SelectProps {
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly value: string;
  readonly onChange: (value: string) => void;
}

const Select = ({ options, value, onChange }: SelectProps) => (
  <select value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass} appearance-none cursor-pointer`}>
    {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
  </select>
);

export default RegistroDrawer;
