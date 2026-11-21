import { useId, useState, type FormEvent } from 'react';
import { useAppToast } from '../../hooks/useAppToast';
import { Icon } from './Icon';

const ADICIONAR = '__adicionar_opcao__';

export interface CatalogSelectProps {
  readonly label: string;
  readonly value: string;
  readonly options: readonly string[];
  readonly addLabel: string;
  readonly newTitle: string;
  readonly newPlaceholder: string;
  readonly onChange: (value: string) => void;
  readonly onAdd: (value: string) => string;
}

export const CatalogSelect = ({ label, value, options, addLabel, newTitle, newPlaceholder, onChange, onAdd }: CatalogSelectProps) => {
  const selectId = useId();
  const inputId = useId();
  const { showToast } = useAppToast();
  const [aberto, setAberto] = useState(false);
  const [novoValor, setNovoValor] = useState('');

  const abrir = () => {
    setNovoValor('');
    setAberto(true);
  };

  const confirmar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const nome = novoValor.trim();
    if (!nome) {
      showToast('Informe o nome', `Digite um nome válido para ${addLabel.toLocaleLowerCase('pt-BR')}.`, 'warning');
      return;
    }
    const escolhido = onAdd(nome);
    if (escolhido) onChange(escolhido);
    setAberto(false);
    setNovoValor('');
    showToast('Opção cadastrada', `${escolhido || nome} já está disponível neste cadastro.`, 'check_circle');
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="font-label-sm text-label-sm text-on-surface-variant font-semibold">{label}</label>
      <div className="flex gap-1.5">
        <select
          id={selectId}
          value={value}
          onChange={(event) => event.target.value === ADICIONAR ? abrir() : onChange(event.target.value)}
          className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary cursor-pointer"
        >
          {options.map((opcao) => <option key={opcao}>{opcao}</option>)}
          <option value={ADICIONAR}>＋ {addLabel}</option>
        </select>
        <button
          type="button"
          onClick={abrir}
          aria-label={addLabel}
          className="w-11 shrink-0 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant hover:bg-secondary-container flex items-center justify-center"
        >
          <Icon name="add" size={20} />
        </button>
      </div>

      {aberto && (
        <form onSubmit={confirmar} className="mt-1 p-space-sm rounded-lg bg-surface-container-low/70 border border-outline-variant flex flex-col gap-2">
          <span className="font-label-sm text-label-sm text-primary font-semibold">{newTitle}</span>
          <label htmlFor={inputId} className="sr-only">{newTitle}</label>
          <input
            id={inputId}
            type="text"
            value={novoValor}
            onChange={(event) => setNovoValor(event.target.value)}
            placeholder={newPlaceholder}
            autoFocus
            className="px-3 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
          />
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setAberto(false)} className="flex-1 py-2 rounded-lg bg-surface-container-lowest text-on-surface-variant font-label-sm text-label-sm hover:bg-surface-container">
              Cancelar
            </button>
            <button type="submit" className="flex-1 py-2 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm hover:bg-primary-container">
              Adicionar
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CatalogSelect;
