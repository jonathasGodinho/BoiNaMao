import { useState } from 'react';
import type { VendaItem } from '../../data/financeiro';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { ARROBAS_MAXIMAS } from '../../utils/limites';
import { formatar, hojeIso, moeda, numeroBr, plural } from '../../utils/numeros';
import { normalizarBrinco } from '../../utils/pesagem';
import { comBrinco, conferirBrinco, localizarAnimal } from '../../utils/rebanho';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

interface ConteudoProps {
  readonly dados: DadosFazenda;
  readonly venda: VendaItem;
  readonly onClose: () => void;
  readonly onSave: (venda: VendaItem) => void;
}

const Conteudo = ({ dados, venda, onClose, onSave }: ConteudoProps) => {
  // Vendas antigas de lote guardavam um texto no lugar do brinco.
  const lote = venda.animais !== undefined || /\s/.test(venda.animal.trim());
  const cabecas = venda.animais?.length ?? 1;
  const inicial = { arrobas: formatar(venda.arrobas, 1), preco: formatar(venda.price, 2) };
  const [brinco, setBrinco] = useState(venda.animal);
  const [comprador, setComprador] = useState(venda.buyer);
  const [arrobas, setArrobas] = useState(inicial.arrobas);
  const [preco, setPreco] = useState(inicial.preco);
  const [data, setData] = useState(venda.date);

  // Campo que ninguém mexeu mantém o número guardado, sem o arredondamento da tela.
  const numeroArrobas = arrobas === inicial.arrobas ? venda.arrobas : numeroBr(arrobas) ?? 0;
  const numeroPreco = preco === inicial.preco ? venda.price : numeroBr(preco) ?? 0;
  const mudouConta = numeroArrobas !== venda.arrobas || numeroPreco !== venda.price;
  const total = mudouConta ? (venda.porCabeca ? cabecas : numeroArrobas) * numeroPreco : venda.total;
  const trocou = !lote && normalizarBrinco(brinco) !== normalizarBrinco(venda.animal);
  const conferido = trocou ? conferirBrinco(dados, brinco) : { ajuda: '', erro: '' };
  const erro = !lote && !brinco.trim() ? 'Digite o brinco do animal.'
    : conferido.erro ? conferido.erro
      : !venda.porCabeca && numeroArrobas <= 0 ? 'Digite as arrobas.'
        : !venda.porCabeca && mudouConta && (venda.animais || !lote) && numeroArrobas / cabecas > ARROBAS_MAXIMAS ? `${formatar(numeroArrobas / cabecas, 1)} arrobas por animal é demais. Confira se faltou a vírgula.`
          : numeroPreco <= 0 ? 'Digite o preço.'
            : !data ? 'Escolha a data.' : data > hojeIso() ? 'A data não pode ser depois de hoje.' : '';

  const salvar = () => {
    if (erro) return;
    onSave({
      ...venda,
      date: data,
      animal: trocou ? localizarAnimal(dados, brinco)?.brinco ?? comBrinco(brinco) : venda.animal,
      buyer: comprador.trim() || 'Comprador não informado',
      arrobas: numeroArrobas,
      price: numeroPreco,
      total,
      // Cada animal continua com a mesma parte da venda.
      ...(venda.valores ? { valores: venda.valores.map((valor) => venda.total > 0 ? valor * (total / venda.total) : total / cabecas) } : {}),
    });
  };

  return (
    <>
      <GavetaTopo titulo="Corrigir venda" descricao={lote && venda.animais ? `Lote de ${plural(cabecas, 'animal', 'animais')}` : venda.animal} onClose={onClose} />
      <form id="corrigir-venda" onSubmit={(event) => { event.preventDefault(); salvar(); }} className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        {lote ? (
          <p className="rounded-lg bg-surface-container-low p-space-sm font-body-md text-body-md text-on-surface-variant">
            {venda.animal}. Para trocar os animais, apague esta venda e faça de novo.
          </p>
        ) : (
          <label className={ROTULO}>
            Brinco do animal
            <input value={brinco} onChange={(event) => setBrinco(event.target.value)} className={CAMPO} />
            {trocou && !conferido.erro && <span className="font-body-sm text-body-sm">{conferido.ajuda}. O animal {venda.animal} volta para o rebanho.</span>}
          </label>
        )}
        <label className={ROTULO}>
          Comprador
          <input value={comprador} onChange={(event) => setComprador(event.target.value)} className={CAMPO} />
        </label>
        <div className="grid grid-cols-2 items-end gap-space-sm">
          {!venda.porCabeca && (
            <label className={ROTULO}>
              Arrobas
              <input value={arrobas} onChange={(event) => setArrobas(event.target.value)} inputMode="decimal" className={CAMPO} />
            </label>
          )}
          <label className={ROTULO}>
            Preço por {venda.porCabeca ? 'cabeça' : '@'} (R$)
            <input value={preco} onChange={(event) => setPreco(event.target.value)} inputMode="decimal" className={CAMPO} />
          </label>
        </div>
        <label className={ROTULO}>
          Data
          <input type="date" max={hojeIso()} value={data} onChange={(event) => setData(event.target.value)} className={CAMPO} />
        </label>
        {erro && <p role="alert" className="font-body-md text-body-md text-error">{erro}</p>}
      </form>
      <div className="flex flex-col gap-space-sm bg-surface-container-low p-space-md">
        <div className="flex items-baseline justify-between gap-space-sm">
          <span className="font-body-md text-body-md text-on-surface-variant">Total da venda</span>
          <span className="font-headline-sm text-headline-sm font-bold tabular-nums text-primary">{moeda(total)}</span>
        </div>
        <div className="flex gap-space-sm">
          <button type="button" onClick={onClose} className={BOTAO_NEUTRO}>Cancelar</button>
          <button type="submit" form="corrigir-venda" disabled={Boolean(erro)} className={BOTAO_PRINCIPAL}>
            <Icon name="done_all" size={18} />
            Salvar correção
          </button>
        </div>
      </div>
    </>
  );
};

export const CorrigirVendaDrawer = ({ dados, venda, onClose, onSave }: Omit<ConteudoProps, 'venda'> & { readonly venda: VendaItem | null }) => (
  <Gaveta open={venda !== null} titulo="Corrigir venda">
    {venda && <Conteudo key={venda.id} dados={dados} venda={venda} onClose={onClose} onSave={onSave} />}
  </Gaveta>
);

export default CorrigirVendaDrawer;
