import { useState, type ReactNode } from 'react';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { GRUPOS_GADO, animalAvulso, textoPeso, type AnimalDoGado, type GrupoGado } from '../../utils/gado';
import { formatar } from '../../utils/numeros';
import { ARROBA_ACABAMENTO, KG_POR_ARROBA, normalizarBrinco } from '../../utils/pesagem';
import { conferirBrinco } from '../../utils/rebanho';
import { Badge } from '../ui/Badge';
import { FilterSelect } from '../ui/FilterBar';
import { CAMPO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

const ATALHO = 'min-h-11 rounded-lg bg-surface-container-low px-3 py-2 font-label-md text-label-md text-primary hover:bg-surface-container disabled:opacity-50';

export interface EscolherAnimaisProps {
  readonly dados: DadosFazenda;
  readonly animais: readonly AnimalDoGado[];
  readonly marcados: ReadonlySet<string>;
  readonly onMarcados: (marcados: ReadonlySet<string>) => void;
  /** Deixa incluir um brinco que não está em nenhuma lista. */
  readonly onIncluir?: (animal: AnimalDoGado) => void;
  /** Atalho para marcar só quem está perto do abate. */
  readonly atalhoAcabamento?: boolean;
  /** Linha a mais embaixo do animal, como o peso que falta. */
  readonly extra?: (animal: AnimalDoGado, marcado: boolean) => ReactNode;
}

export const EscolherAnimais = ({ dados, animais, marcados, onMarcados, onIncluir, atalhoAcabamento = false, extra }: EscolherAnimaisProps) => {
  const [grupo, setGrupo] = useState<GrupoGado | 'todos'>('todos');
  const [busca, setBusca] = useState('');
  const termo = busca.trim().toLowerCase();
  const visiveis = animais.filter((animal) => (grupo === 'todos' || animal.grupo === grupo)
    && (!termo || `${animal.brinco} ${animal.descricao} ${animal.local}`.toLowerCase().includes(termo)));
  const opcoes = [
    { value: 'todos', label: `Todo o gado (${animais.length})` },
    ...(Object.keys(GRUPOS_GADO) as GrupoGado[]).flatMap((id) => {
      const total = animais.filter((animal) => animal.grupo === id).length;
      return total ? [{ value: id, label: `${GRUPOS_GADO[id]} (${total})` }] : [];
    }),
  ];

  // Brinco digitado na busca que não existe em nenhuma lista: pode entrar assim mesmo.
  const chaveBusca = normalizarBrinco(busca);
  const podeIncluir = onIncluir !== undefined && /^[a-z0-9-]*\d[a-z0-9-]*$/.test(chaveBusca) && !animais.some((animal) => animal.chave === chaveBusca);
  const erroBusca = podeIncluir ? conferirBrinco(dados, busca).erro : '';

  const alternar = (chave: string) => {
    const novo = new Set(marcados);
    if (!novo.delete(chave)) novo.add(chave);
    onMarcados(novo);
  };

  const incluir = () => {
    onIncluir?.(animalAvulso(busca));
    setGrupo('todos');
    setBusca('');
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
        <input
          value={busca}
          onChange={(event) => { setBusca(event.target.value); setGrupo('todos'); }}
          placeholder="Buscar brinco, raça ou tipo"
          aria-label="Buscar brinco, raça ou tipo"
          className={CAMPO}
        />
        <FilterSelect label="Tipo de animal" value={grupo} onChange={(valor) => setGrupo(valor as GrupoGado | 'todos')} options={opcoes} />
      </div>
      <div className="flex flex-wrap gap-space-sm">
        <button type="button" disabled={visiveis.length === 0} className={ATALHO} onClick={() => onMarcados(new Set([...marcados, ...visiveis.map((animal) => animal.chave)]))}>
          {visiveis.length === 1 ? 'Marcar este' : `Marcar estes ${visiveis.length}`}
        </button>
        {atalhoAcabamento && (
          <button type="button" className={ATALHO} onClick={() => onMarcados(new Set(animais.filter((animal) => (animal.peso ?? 0) / KG_POR_ARROBA >= ARROBA_ACABAMENTO).map((animal) => animal.chave)))}>
            Só com 18,5 @ ou mais
          </button>
        )}
        <button type="button" disabled={marcados.size === 0} className={ATALHO} onClick={() => onMarcados(new Set())}>Limpar</button>
      </div>
      <ul className="max-h-80 overflow-y-auto rounded-xl border border-surface-variant">
        {visiveis.map((animal) => {
          const marcado = marcados.has(animal.chave);
          return (
            <li key={animal.chave} className={`border-b border-surface-variant last:border-b-0 ${marcado ? 'bg-surface-container-low' : ''}`}>
              <label className="flex min-h-14 cursor-pointer items-center gap-space-sm px-space-sm py-2 hover:bg-surface-container-low">
                <input type="checkbox" checked={marcado} onChange={() => alternar(animal.chave)} className="h-5 w-5 shrink-0 accent-primary" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-label-md text-label-md font-semibold text-on-surface">{animal.brinco}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{animal.descricao}</span>
                  {dados.atendimentos.has(animal.chave) && <span className="mt-1"><Badge tone="warning">Em tratamento</Badge></span>}
                </span>
                {animal.peso !== null ? (
                  <span className="flex shrink-0 flex-col items-end tabular-nums">
                    <span className="font-label-md text-label-md text-on-surface">{formatar(animal.peso / KG_POR_ARROBA, 1)} @</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{textoPeso(animal.peso)}</span>
                  </span>
                ) : animal.grupo !== 'sairam' && <span className="shrink-0 font-body-sm text-body-sm text-on-surface-variant">Sem peso</span>}
              </label>
              {extra?.(animal, marcado)}
            </li>
          );
        })}
        {visiveis.length === 0 && !podeIncluir && (
          <li className="p-space-md font-body-md text-body-md text-on-surface-variant">
            Nenhum animal encontrado.{onIncluir ? ' Digite o brinco para incluir um que não está no sistema.' : ''}
          </li>
        )}
      </ul>
      {erroBusca && <p role="alert" className="font-body-md text-body-md text-error">{erroBusca}</p>}
      {podeIncluir && !erroBusca && (
        <button type="button" onClick={incluir} className={`${ATALHO} inline-flex items-center justify-center gap-1.5`}>
          <Icon name="add" size={18} />
          Incluir o brinco #{busca.trim().replace(/^#/, '')}, que não está no sistema
        </button>
      )}
    </>
  );
};

export default EscolherAnimais;
