import { useMemo, useState } from 'react';
import { saudeDrawer } from '../../data/mockData';
import { useAppSettings } from '../../hooks/useAppSettings';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { listarGado, type AnimalDoGado } from '../../utils/gado';
import { hojeIso, plural } from '../../utils/numeros';
import { normalizarBrinco } from '../../utils/pesagem';
import { EscolherAnimais } from '../animais/EscolherAnimais';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

const VACINAS = ['Febre aftosa', 'Brucelose', 'Brucelose — reforço', 'Clostridioses', 'Raiva', 'Leptospirose', 'IBR e BVD', 'Vermífugo'];

export interface VacinaPayload {
  readonly animais: readonly AnimalDoGado[];
  readonly vacina: string;
  readonly aplicada: boolean;
  readonly data: string;
  readonly responsavel: string;
  readonly nota: string;
}

export interface VacinaDrawerProps {
  readonly dados: DadosFazenda;
  /** Brinco que abre marcado; vazio abre sem ninguém; null com a gaveta fechada. */
  readonly alvo: string | null;
  readonly onClose: () => void;
  readonly onSave: (payload: VacinaPayload) => void;
}

const Conteudo = ({ dados, alvo, onClose, onSave }: VacinaDrawerProps & { readonly alvo: string }) => {
  const { settings } = useAppSettings();
  const responsaveis = [...new Set([settings.veterinarianName.trim(), ...saudeDrawer.vetOptions])].filter(Boolean);
  const [marcados, setMarcados] = useState<ReadonlySet<string>>(() => new Set(alvo ? [normalizarBrinco(alvo)] : []));
  const [vacina, setVacina] = useState('');
  const [aplicada, setAplicada] = useState(false);
  const [data, setData] = useState(hojeIso);
  const [responsavel, setResponsavel] = useState(responsaveis[0]);
  const [nota, setNota] = useState('');
  const animais = useMemo(() => listarGado(dados), [dados]);
  const escolhidos = animais.filter((animal) => marcados.has(animal.chave));
  const falta = escolhidos.length === 0 ? 'Marque pelo menos um animal.'
    : !vacina.trim() ? 'Falta digitar o nome da vacina.'
      : !data ? 'Falta a data.'
        : aplicada && data > hojeIso() ? 'A vacina já aplicada não pode ter data depois de hoje.' : '';

  return (
    <>
      <GavetaTopo titulo="Lançar vacina" descricao="Marque os animais e diga se a vacina falta ou já foi dada." onClose={onClose} />
      <div className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        <section className="flex flex-col gap-space-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-space-sm">
            <h3 className="font-headline-sm text-headline-sm text-primary">1. Escolha os animais</h3>
            <p aria-live="polite" className="font-label-md text-label-md text-on-surface">{plural(escolhidos.length, 'marcado', 'marcados')}</p>
          </div>
          <EscolherAnimais dados={dados} animais={animais} marcados={marcados} onMarcados={setMarcados} />
        </section>
        <section className="flex flex-col gap-space-sm">
          <h3 className="font-headline-sm text-headline-sm text-primary">2. Informe a vacina</h3>
          <div role="group" aria-label="Situação da vacina" className="grid grid-cols-2 gap-space-sm">
            {[{ label: 'Falta aplicar', valor: false }, { label: 'Já foi aplicada', valor: true }].map((opcao) => (
              <button
                key={opcao.label}
                type="button"
                aria-pressed={aplicada === opcao.valor}
                onClick={() => setAplicada(opcao.valor)}
                className={`min-h-11 rounded-lg px-3 py-2 font-label-md text-label-md ${aplicada === opcao.valor ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-primary hover:bg-surface-container'}`}
              >
                {opcao.label}
              </button>
            ))}
          </div>
          <label className={ROTULO}>
            Vacina
            <input value={vacina} onChange={(event) => setVacina(event.target.value)} placeholder="Digite ou escolha o nome" list="vacinas" className={CAMPO} />
            <datalist id="vacinas">{VACINAS.map((nome) => <option key={nome} value={nome} />)}</datalist>
          </label>
          <div className="grid grid-cols-1 gap-space-sm sm:grid-cols-2">
            <label className={ROTULO}>
              {aplicada ? 'Dia em que foi aplicada' : 'Dia para aplicar'}
              <input type="date" max={aplicada ? hojeIso() : undefined} value={data} onChange={(event) => setData(event.target.value)} className={CAMPO} />
            </label>
            <label className={ROTULO}>
              Responsável
              <select value={responsavel} onChange={(event) => setResponsavel(event.target.value)} className={CAMPO}>
                {responsaveis.map((nome) => <option key={nome}>{nome}</option>)}
              </select>
            </label>
          </div>
          <label className={ROTULO}>
            Observações
            <input value={nota} onChange={(event) => setNota(event.target.value)} placeholder="Se quiser" className={CAMPO} />
          </label>
        </section>
      </div>
      <div className="flex flex-col gap-space-sm border-t border-surface-variant bg-surface-container-low p-space-md">
        {falta && <p className="font-body-md text-body-md text-on-surface-variant">{falta}</p>}
        <div className="flex gap-space-sm">
          <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Cancelar</button>
          <button type="button" disabled={Boolean(falta)} onClick={() => onSave({ animais: escolhidos, vacina: vacina.trim(), aplicada, data, responsavel, nota: nota.trim() })} className={BOTAO_PRINCIPAL}>
            <Icon name="vaccines" size={18} />
            Salvar vacina
          </button>
        </div>
      </div>
    </>
  );
};

export const VacinaDrawer = ({ alvo, ...props }: VacinaDrawerProps) => (
  <Gaveta open={alvo !== null} titulo="Lançar vacina" larga>
    {alvo !== null && <Conteudo key={alvo} alvo={alvo} {...props} />}
  </Gaveta>
);

export default VacinaDrawer;
