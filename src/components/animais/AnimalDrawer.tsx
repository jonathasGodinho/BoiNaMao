import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TIPOS_ANIMAL, type TipoAnimal } from '../../data/animais';
import { useAppToast } from '../../hooks/useAppToast';
import { useCatalogs } from '../../hooks/useCatalogs';
import { useRegistroOffline } from '../../hooks/useOfflineSync';
import { usePermissoes } from '../../hooks/usePermissoes';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { FICHA_NOVA, apagarAnimal, conferirFicha, impedeApagar, lerFicha, salvarFicha, type FichaAnimal } from '../../utils/fichaAnimal';
import { hojeIso } from '../../utils/numeros';
import { comBrinco } from '../../utils/rebanho';
import { marcarRecente } from '../../utils/recentes';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

export interface AnimalDrawerProps {
  readonly dados: DadosFazenda;
  /** Brinco para corrigir, texto vazio para cadastrar um novo, null com a gaveta fechada. */
  readonly alvo: string | null;
  readonly onClose: () => void;
}

/** Boi e garrote são acompanhados na Engorda, que só mostra quem já foi pesado. */
const VAI_PARA_ENGORDA: readonly (TipoAnimal | undefined)[] = ['boi', 'garrote'];

/** Depois de cadastrar boi ou garrote: avisa que ele só entra na Engorda com a primeira pesagem. */
const PesarAgora = ({ brinco, tipo, onClose }: { readonly brinco: string; readonly tipo: string; readonly onClose: () => void }) => {
  const navigate = useNavigate();
  const pesar = () => {
    onClose();
    navigate(`/pesagens-engorda?acao=pesagem&brinco=${encodeURIComponent(brinco)}`);
  };
  return (
    <>
      <GavetaTopo titulo="Animal cadastrado" descricao={`${tipo} ${brinco} já está no Rebanho.`} onClose={onClose} />
      <div data-testid="pesar-agora" className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        <p className="flex items-start gap-space-sm rounded-lg bg-tertiary-fixed/40 p-space-md font-body-md text-body-md text-on-surface">
          <Icon name="scale" size={22} />
          <span>Para ele aparecer na <strong>Engorda</strong>, faça a primeira pesagem. A Engorda acompanha o peso e o ganho por dia, por isso só mostra quem já foi pesado.</span>
        </p>
        {/* Botões logo abaixo do texto: no celular o aviso de "Animal cadastrado" cobre o rodapé por alguns segundos. */}
        <div className="flex gap-space-sm">
          <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Agora não</button>
          <button type="button" onClick={pesar} className={BOTAO_PRINCIPAL}>
            <Icon name="scale" size={18} />
            Pesar agora
          </button>
        </div>
      </div>
    </>
  );
};

const Conteudo = ({ dados, original, onClose }: { readonly dados: DadosFazenda; readonly original: FichaAnimal; readonly onClose: () => void }) => {
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const { catalogs } = useCatalogs();
  const [ficha, setFicha] = useState(original);
  const [cadastrado, setCadastrado] = useState<string | null>(null);
  const pode = usePermissoes();
  const novo = !original.brinco;
  // Custos e vendas guardam o brinco. Quem não recebe essa parte trocaria o nome do animal pela metade.
  const brincoFixo = !novo && !pode('verDinheiro');
  const mudar = (campos: Partial<FichaAnimal>) => setFicha((atual) => ({ ...atual, ...campos }));
  const erro = conferirFicha(dados, original, ficha);
  const bloqueio = novo ? '' : impedeApagar(dados, original);
  const racas = [...new Set([...catalogs.breeds, ...dados.pesagens.map((item) => item.breed), ...dados.crias.map((item) => item.motherBreed), ...dados.animais.map((item) => item.raca)])].filter(Boolean).sort();
  const locais = [...new Set([...catalogs.pastures, ...dados.crias.map((item) => item.destination), ...dados.animais.map((item) => item.local)])].filter(Boolean).sort();
  const semEspaco = () => showToast('Não foi salvo', 'O aparelho está sem espaço. Nada foi alterado.', 'error');

  const salvar = () => {
    if (erro || !ficha.brinco.trim()) return;
    if (!salvarFicha(original, ficha)) { semEspaco(); return; }
    const brinco = comBrinco(ficha.brinco);
    const trocou = !novo && brinco !== original.brinco;
    registrar({
      modulo: 'Rebanho',
      titulo: novo ? 'Animal cadastrado' : 'Cadastro corrigido',
      detalhe: trocou ? `${original.brinco} agora é ${brinco}` : brinco,
      icone: novo ? 'pets' : 'edit',
      payload: { antes: novo ? null : original, depois: { ...ficha, brinco } },
    });
    if (novo) marcarRecente(brinco);
    showToast(
      novo ? 'Animal cadastrado' : 'Cadastro corrigido',
      trocou ? `${original.brinco} agora é ${brinco} em todas as telas.` : `${brinco}. Salvo neste aparelho.`,
      novo ? 'pets' : 'edit',
    );
    if (novo && VAI_PARA_ENGORDA.includes(ficha.tipo)) { setCadastrado(brinco); return; }
    onClose();
  };

  const apagar = () => {
    const aviso = `Apagar o cadastro de ${original.brinco}? Ele some de todas as telas, junto com as pesagens e os registros de saúde dele. Use só para cadastro errado: se o animal foi vendido ou morreu, registre a venda ou a baixa.`;
    if (!window.confirm(aviso)) return;
    if (!apagarAnimal(original.brinco)) { semEspaco(); return; }
    registrar({ modulo: 'Rebanho', titulo: 'Cadastro apagado', detalhe: original.brinco, icone: 'delete', payload: original });
    showToast('Cadastro apagado', `${original.brinco} saiu de todas as telas.`, 'delete');
    onClose();
  };

  if (cadastrado) return <PesarAgora brinco={cadastrado} tipo={ficha.tipo ? TIPOS_ANIMAL[ficha.tipo] : 'Animal'} onClose={onClose} />;

  return (
    <>
      <GavetaTopo
        titulo={novo ? 'Cadastrar animal' : `Corrigir ${original.brinco}`}
        descricao={novo ? 'Novilha, matriz, touro ou outro animal.' : 'A correção vale em todas as telas.'}
        onClose={onClose}
      />
      <form id="animal-form" onSubmit={(event) => { event.preventDefault(); salvar(); }} className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        {novo && (
          <p className="rounded-lg bg-surface-container-low p-space-sm font-body-md text-body-md text-on-surface-variant">
            Bezerro que nasceu na fazenda entra em "Registrar parto". Vaca leiteira entra em "Cadastrar vaca".
          </p>
        )}
        <label className={ROTULO}>
          Brinco
          <input value={ficha.brinco} onChange={(event) => mudar({ brinco: event.target.value })} placeholder="Digite o brinco" required disabled={brincoFixo} className={CAMPO} />
          {brincoFixo && 'Só quem vê o Dinheiro pode trocar o brinco.'}
        </label>
        {ficha.tipo !== undefined && (
          <label className={ROTULO}>
            Tipo
            <select value={ficha.tipo} onChange={(event) => mudar({ tipo: event.target.value as TipoAnimal })} className={CAMPO}>
              {Object.entries(TIPOS_ANIMAL).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </label>
        )}
        {ficha.mae !== undefined && (
          <label className={ROTULO}>
            Brinco da mãe
            <input value={ficha.mae} onChange={(event) => mudar({ mae: event.target.value })} placeholder="Digite o brinco da mãe" required className={CAMPO} />
          </label>
        )}
        <label className={ROTULO}>
          {original.origem === 'cria' ? 'Raça da mãe' : 'Raça'}
          <input value={ficha.raca} onChange={(event) => mudar({ raca: event.target.value })} placeholder="Digite a raça" list="racas-animal" className={CAMPO} />
          <datalist id="racas-animal">{racas.map((raca) => <option key={raca} value={raca} />)}</datalist>
        </label>
        {ficha.sexo !== undefined && (
          <label className={ROTULO}>
            Sexo
            <select value={ficha.sexo} onChange={(event) => mudar({ sexo: event.target.value === 'F' ? 'F' : 'M' })} className={CAMPO}>
              <option value="M">Macho</option>
              <option value="F">Fêmea</option>
            </select>
          </label>
        )}
        {ficha.idadeAnos !== undefined && (
          <fieldset className="flex flex-col gap-1">
            <legend className={ROTULO}>Idade aproximada (se souber)</legend>
            <div className="mt-1 grid grid-cols-2 gap-space-sm">
              <label className="flex items-center gap-2 font-body-md text-body-md text-on-surface">
                <input value={ficha.idadeAnos} onChange={(event) => mudar({ idadeAnos: event.target.value.replace(/\D/g, '').slice(0, 2) })} inputMode="numeric" placeholder="0" aria-label="Anos" className={`${CAMPO} text-center`} />
                anos
              </label>
              <label className="flex items-center gap-2 font-body-md text-body-md text-on-surface">
                <input value={ficha.idadeMeses} onChange={(event) => mudar({ idadeMeses: event.target.value.replace(/\D/g, '').slice(0, 2) })} inputMode="numeric" placeholder="0" aria-label="Meses" className={`${CAMPO} text-center`} />
                meses
              </label>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant">Ex.: novilha de 1 ano e 6 meses. Nasceu na fazenda? Use "Registrar parto", que pede a data certa.</span>
          </fieldset>
        )}
        {(ficha.nascimento !== undefined || ficha.peso !== undefined) && (
          <div className={`grid items-end gap-space-sm ${ficha.nascimento !== undefined && ficha.peso !== undefined ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {ficha.nascimento !== undefined && (
              <label className={ROTULO}>
                Nascimento{original.origem === 'cria' ? '' : ' (se souber)'}
                <input type="date" max={hojeIso()} value={ficha.nascimento} onChange={(event) => mudar({ nascimento: event.target.value })} className={CAMPO} />
              </label>
            )}
            {ficha.peso !== undefined && (
              <label className={ROTULO}>
                {original.origem === 'cria' ? 'Último peso (kg)' : 'Peso em kg (se souber)'}
                <input value={ficha.peso} onChange={(event) => mudar({ peso: event.target.value })} inputMode="decimal" placeholder="Digite o peso" className={CAMPO} />
              </label>
            )}
          </div>
        )}
        {ficha.local !== undefined && (
          <label className={ROTULO}>
            Pasto ou local
            <input value={ficha.local} onChange={(event) => mudar({ local: event.target.value })} placeholder="Digite o pasto" list="locais-animal" className={CAMPO} />
            <datalist id="locais-animal">{locais.map((local) => <option key={local} value={local} />)}</datalist>
          </label>
        )}
        {ficha.nota !== undefined && (
          <label className={ROTULO}>
            Observações
            <textarea rows={2} value={ficha.nota} onChange={(event) => mudar({ nota: event.target.value })} placeholder="Se quiser" className={`${CAMPO} resize-none`} />
          </label>
        )}
        {original.origem === 'engorda' && (
          <p className="font-body-md text-body-md text-on-surface-variant">Peso errado? Em Engorda, toque em "Pesar" e lance de novo com a mesma data da última pesagem.</p>
        )}
        {erro && <p role="alert" className="font-body-md text-body-md text-error">{erro}</p>}
        {!novo && pode('apagar') && (
          <div className="mt-auto border-t border-surface-variant pt-space-md">
            {bloqueio
              ? <p className="font-body-md text-body-md text-on-surface-variant">{bloqueio}</p>
              : (
                <button type="button" onClick={apagar} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-surface-container-low px-3.5 py-2.5 font-label-md text-label-md text-error hover:bg-surface-container">
                  <Icon name="delete" size={18} />
                  Apagar este cadastro
                </button>
              )}
          </div>
        )}
      </form>
      <div className="flex gap-space-sm bg-surface-container-low p-space-md">
        <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Cancelar</button>
        <button type="submit" form="animal-form" disabled={Boolean(erro) || !ficha.brinco.trim()} className={BOTAO_PRINCIPAL}>
          <Icon name="done_all" size={18} />
          {novo ? 'Cadastrar' : 'Salvar correção'}
        </button>
      </div>
    </>
  );
};

/** Cadastro de animal novo e correção de qualquer um que já está no sistema. */
export const AnimalDrawer = ({ dados, alvo, onClose }: AnimalDrawerProps) => {
  const original = alvo === null ? null : alvo ? lerFicha(dados, alvo) : FICHA_NOVA;
  return (
    <Gaveta open={original !== null} titulo="Cadastro do animal">
      {original && <Conteudo key={alvo} dados={dados} original={original} onClose={onClose} />}
    </Gaveta>
  );
};

export default AnimalDrawer;
