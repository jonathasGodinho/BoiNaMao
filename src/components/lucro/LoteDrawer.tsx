import { useMemo, useState } from 'react';
import type { Lote } from '../../data/animais';
import { usePermissoes } from '../../hooks/usePermissoes';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { listarGado, listarSaidos } from '../../utils/gado';
import { plural } from '../../utils/numeros';
import { normalizarBrinco } from '../../utils/pesagem';
import { chaveLote, ehGeral } from '../../utils/resultados';
import { EscolherAnimais } from '../animais/EscolherAnimais';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

/** Lote que já existe, ou só o nome quando ele veio de um custo lançado. */
export interface AlvoLote {
  readonly nome: string;
  readonly lote?: Lote;
}

export interface LoteDrawerProps {
  readonly dados: DadosFazenda;
  readonly alvo: AlvoLote | null;
  readonly onClose: () => void;
  readonly onSave: (nome: string, animais: readonly string[]) => void;
  readonly onDelete: () => void;
}

const Conteudo = ({ dados, alvo, onClose, onSave, onDelete }: LoteDrawerProps & { readonly alvo: AlvoLote }) => {
  const pode = usePermissoes();
  const [nome, setNome] = useState(alvo.nome);
  const [marcados, setMarcados] = useState<ReadonlySet<string>>(() => new Set(alvo.lote?.animais.map(normalizarBrinco)));
  const animais = useMemo(() => {
    const outros = new Map(dados.lotes.filter((item) => item.id !== alvo.lote?.id).flatMap((item) => item.animais.map((brinco) => [normalizarBrinco(brinco), item.nome] as const)));
    return [...listarGado(dados), ...listarSaidos(dados)].map((animal) => {
      const outro = outros.get(animal.chave);
      return outro ? { ...animal, descricao: `${animal.descricao} • hoje no lote ${outro}` } : animal;
    });
  }, [alvo.lote?.id, dados]);
  const escolhidos = animais.filter((animal) => marcados.has(animal.chave));
  const repetido = dados.lotes.some((item) => item.id !== alvo.lote?.id && chaveLote(item.nome) === chaveLote(nome));
  const erro = !nome.trim() ? 'Digite o nome do lote.'
    : ehGeral(nome) ? 'Escolha outro nome: este é usado para os custos da fazenda toda.'
      : repetido ? 'Já existe um lote com este nome.'
        : escolhidos.length === 0 ? 'Marque pelo menos um animal.' : '';

  return (
    <>
      <GavetaTopo titulo={alvo.lote ? `Lote ${alvo.lote.nome}` : 'Montar lote'} descricao="O lucro do lote é o que os animais renderam menos o que custaram." onClose={onClose} />
      <div className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        <label className={ROTULO}>
          Nome do lote
          <input value={nome} onChange={(event) => setNome(event.target.value)} placeholder="Digite o nome do lote" className={CAMPO} />
        </label>
        <section className="flex flex-col gap-space-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-space-sm">
            <h3 className="font-headline-sm text-headline-sm text-primary">Animais do lote</h3>
            <p aria-live="polite" className="font-label-md text-label-md text-on-surface">{plural(escolhidos.length, 'marcado', 'marcados')}</p>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant">Deixe marcado quem já foi vendido, para a venda contar no lucro. Cada animal fica em um lote só.</p>
          <EscolherAnimais dados={dados} animais={animais} marcados={marcados} onMarcados={setMarcados} />
        </section>
        {alvo.lote && pode('apagar') && (
          <button type="button" onClick={onDelete} className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg bg-surface-container-low px-3.5 py-2.5 font-label-md text-label-md text-error hover:bg-surface-container">
            <Icon name="delete" size={18} />
            Desfazer este lote
          </button>
        )}
      </div>
      <div className="flex flex-col gap-space-sm border-t border-surface-variant bg-surface-container-low p-space-md">
        {erro && <p className="font-body-md text-body-md text-on-surface-variant">{erro}</p>}
        <div className="flex gap-space-sm">
          <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Cancelar</button>
          <button type="button" disabled={Boolean(erro)} onClick={() => onSave(nome.trim().replace(/\s+/g, ' '), escolhidos.map((animal) => animal.brinco))} className={BOTAO_PRINCIPAL}>
            <Icon name="done_all" size={18} />
            Salvar lote
          </button>
        </div>
      </div>
    </>
  );
};

export const LoteDrawer = ({ alvo, ...props }: LoteDrawerProps) => (
  <Gaveta open={alvo !== null} titulo="Lote" larga>
    {alvo && <Conteudo alvo={alvo} {...props} />}
  </Gaveta>
);

export default LoteDrawer;
