import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePermissoes } from '../../hooks/usePermissoes';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { listarGado, listarSaidos, type AnimalDoGado } from '../../utils/gado';
import { plural } from '../../utils/numeros';
import { normalizarBrinco } from '../../utils/pesagem';
import { comBrinco } from '../../utils/rebanho';
import { Icon } from '../ui/Icon';

const MAXIMO = 8;

export interface BuscaAnimalProps {
  readonly dados: DadosFazenda;
  readonly onEscolher: (brinco: string) => void;
}

/** Primeiro o brinco igual, depois os que começam assim e por fim os que têm o número no meio. */
const procurar = (animais: readonly AnimalDoGado[], termo: string): readonly AnimalDoGado[] => {
  const nota = (chave: string): number => chave === termo ? 0 : chave.startsWith(termo) ? 1 : 2;
  return animais.filter((item) => item.chave.includes(termo)).sort((a, b) => nota(a.chave) - nota(b.chave));
};

/** Busca pelo brinco, no alto de todas as telas. No celular abre pela lupa e ocupa a barra inteira. */
export const BuscaAnimal = ({ dados, onEscolher }: BuscaAnimalProps) => {
  const navigate = useNavigate();
  const pode = usePermissoes();
  const caixa = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState('');
  const [aberta, setAberta] = useState(false);
  const termo = normalizarBrinco(texto);
  const animais = useMemo(() => [...listarGado(dados), ...listarSaidos(dados)], [dados]);
  const achados = useMemo(() => termo ? procurar(animais, termo) : [], [animais, termo]);

  const fechar = () => { setAberta(false); setTexto(''); campo.current?.blur(); };
  const escolher = (brinco: string) => { fechar(); onEscolher(brinco); };
  const buscar = (event: FormEvent) => {
    event.preventDefault();
    if (achados[0]) escolher(achados[0].brinco);
  };

  useEffect(() => {
    if (!aberta) return undefined;
    campo.current?.focus();
    const fora = (event: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(event.target as Node)) setAberta(false);
    };
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, [aberta]);

  return (
    <div ref={caixa} className="lg:relative lg:w-96 lg:max-w-full">
      <button
        type="button"
        onClick={() => setAberta(true)}
        aria-label="Buscar animal pelo brinco"
        className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-primary lg:hidden"
      >
        <Icon name="search" size={22} />
      </button>

      <form
        role="search"
        onSubmit={buscar}
        onKeyDown={(event) => { if (event.key === 'Escape') fechar(); }}
        className={`${aberta ? 'flex' : 'hidden lg:flex'} absolute inset-x-0 top-0 z-10 h-16 items-center gap-space-sm bg-surface px-space-md lg:static lg:h-auto lg:bg-transparent lg:px-0`}
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Brinco do animal</span>
          <Icon name="search" size={22} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            ref={campo}
            type="text"
            value={texto}
            autoComplete="off"
            enterKeyHint="search"
            onFocus={() => setAberta(true)}
            onChange={(event) => { setTexto(event.target.value); setAberta(true); }}
            placeholder="Buscar animal pelo brinco"
            className="h-11 w-full rounded-lg bg-surface-container-low pl-11 pr-3 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary"
          />
        </label>
        <button type="button" onClick={fechar} aria-label="Fechar busca" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container lg:hidden">
          <Icon name="close" size={22} />
        </button>

        {aberta && termo !== '' && (
          <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto bg-surface-container-lowest p-space-sm shadow-elevated lg:mt-2 lg:rounded-xl lg:border lg:border-outline-variant/30">
            {achados.length === 0 && (
              <div className="flex flex-col items-start gap-space-sm p-space-sm">
                <p role="status" className="font-body-md text-body-md text-on-surface">Nenhum animal com o brinco {comBrinco(texto)}.</p>
                {pode() && <button type="button" onClick={() => { fechar(); navigate('/rebanho?acao=cadastrar'); }} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary px-3.5 font-label-md text-label-md text-on-primary hover:bg-primary/90">
                  <Icon name="add_circle" size={20} />
                  Cadastrar animal
                </button>}
              </div>
            )}
            <ul>
              {achados.slice(0, MAXIMO).map((animal) => (
                <li key={animal.chave}>
                  <button type="button" onClick={() => escolher(animal.brinco)} className="flex min-h-12 w-full flex-wrap items-center justify-between gap-x-space-sm rounded-lg px-space-sm py-2 text-left hover:bg-surface-container-low focus:bg-surface-container-low">
                    <span className="font-headline-sm text-headline-sm text-primary">{animal.brinco}</span>
                    <span className="min-w-0 font-body-sm text-body-sm text-on-surface-variant">
                      {animal.grupo === 'sairam' ? `Já saiu: ${animal.descricao.toLowerCase()}` : animal.descricao}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {achados.length > MAXIMO && (
              <p className="p-space-sm font-body-sm text-body-sm text-on-surface-variant">E mais {plural(achados.length - MAXIMO, 'animal', 'animais')}. Digite o brinco inteiro.</p>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default BuscaAnimal;
