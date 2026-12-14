import { useMemo, useState } from 'react';
import type { VendaLote, VendaLoteDados } from '../../hooks/useVendaLote';
import type { DadosFazenda } from '../../utils/dadosFazenda';
import { somarDias } from '../../utils/datas';
import { listarGado, textoPeso, type AnimalDoGado } from '../../utils/gado';
import { PESO_MAXIMO } from '../../utils/limites';
import { dataBr, formatar, hojeIso, media, moeda, numeroBr, plural } from '../../utils/numeros';
import { KG_POR_ARROBA, normalizarBrinco } from '../../utils/pesagem';
import { printReportPdf } from '../../utils/reports';
import { EscolherAnimais } from '../animais/EscolherAnimais';
import { BOTAO_NEUTRO, BOTAO_PRINCIPAL, CAMPO, Gaveta, GavetaTopo, ROTULO } from '../ui/Gaveta';
import { Icon } from '../ui/Icon';

const numero = (valor: string): number => Math.max(0, numeroBr(valor) ?? 0);

const Conteudo = ({ dados, iniciais, onClose, onConfirm }: {
  readonly dados: DadosFazenda;
  readonly iniciais: readonly string[];
  readonly onClose: () => void;
  readonly onConfirm: (venda: VendaLoteDados) => void;
}) => {
  const [marcados, setMarcados] = useState<ReadonlySet<string>>(() => new Set(iniciais.map(normalizarBrinco)));
  const [avulsos, setAvulsos] = useState<readonly AnimalDoGado[]>([]);
  const [pesos, setPesos] = useState<Readonly<Record<string, string>>>({});
  const [porCabeca, setPorCabeca] = useState(false);
  const [preco, setPreco] = useState('');
  const [comprador, setComprador] = useState('');
  const [dias, setDias] = useState('0');
  const [custo, setCusto] = useState('');
  const [ganhoDigitado, setGanho] = useState<string | null>(null);

  const doSistema = useMemo(() => listarGado(dados), [dados]);
  const animais = useMemo(() => [...avulsos, ...doSistema], [avulsos, doSistema]);
  const escolhidos = animais.filter((animal) => marcados.has(animal.chave));
  const total = escolhidos.length;
  const compradores = [...new Set(dados.vendas.map((venda) => venda.buyer))];

  const pesoDe = (animal: AnimalDoGado): number => animal.peso ?? numero(pesos[animal.chave] ?? '');
  const semPeso = porCabeca ? [] : escolhidos.filter((animal) => pesoDe(animal) <= 0);
  // Sem valor digitado, usa o ganho médio real dos animais marcados que têm duas pesagens.
  const ganho = ganhoDigitado ?? formatar(media(escolhidos.map((animal) => animal.ganho)) ?? 0, 2);
  const prazo = porCabeca ? 0 : Math.round(numero(dias));
  const entrega = dataBr(somarDias(hojeIso(), prazo));
  const pesoNaEntrega = (animal: AnimalDoGado): number => pesoDe(animal) + (numeroBr(ganho) ?? 0) * prazo;
  const pesado = porCabeca ? undefined : escolhidos.find((animal) => pesoNaEntrega(animal) > PESO_MAXIMO);
  const somaHoje = escolhidos.reduce((soma, animal) => soma + pesoDe(animal), 0);
  const arrobas = porCabeca || semPeso.length > 0 ? 0 : escolhidos.reduce((soma, animal) => soma + pesoNaEntrega(animal), 0) / KG_POR_ARROBA;
  const quantidade = porCabeca ? total : arrobas;
  const receita = quantidade * numero(preco);
  const sobra = receita - quantidade * numero(custo);
  const percentual = receita > 0 ? (sobra / receita) * 100 : 0;
  const unidade = porCabeca ? 'cabeça' : '@';
  const pronta = total > 0 && semPeso.length === 0 && !pesado && receita > 0;

  const venda: VendaLoteDados = {
    brincos: escolhidos.map((animal) => animal.brinco),
    comprador: comprador.trim() || 'Comprador não informado',
    porCabeca,
    valores: escolhidos.map((animal) => porCabeca ? numero(preco) : (pesoNaEntrega(animal) / KG_POR_ARROBA) * numero(preco)),
    arrobas,
    preco: numero(preco),
    total: receita,
  };

  const exportar = () => printReportPdf({
    title: 'Simulação de Venda do Lote',
    subtitle: `${plural(total, 'animal', 'animais')} • ${venda.comprador}`,
    lines: [
      ...(prazo > 0 ? [`Entrega em ${entrega}, com o peso previsto para o dia`] : []),
      `Preço por ${unidade}: ${moeda(venda.preco)}`,
      ...(porCabeca ? [] : [`Total de arrobas: ${formatar(arrobas, 1)} @`]),
      `Total da venda: ${moeda(receita)}`,
      ...(numero(custo) > 0 ? [`Custo por ${unidade}: ${moeda(numero(custo))}`, `${sobra < 0 ? 'Prejuízo' : 'Sobra'}: ${moeda(Math.abs(sobra))} (${formatar(Math.abs(percentual), 1)}%)`] : []),
    ],
    columns: ['Brinco', 'Animal', prazo > 0 ? 'Peso na entrega' : 'Peso', 'Valor'],
    rows: escolhidos.map((animal) => [
      animal.brinco,
      animal.descricao,
      pesoDe(animal) > 0 ? textoPeso(pesoNaEntrega(animal)) : '—',
      moeda(porCabeca ? venda.preco : (pesoNaEntrega(animal) / KG_POR_ARROBA) * venda.preco),
    ]),
  });

  return (
    <>
      <GavetaTopo titulo="Vender lote" descricao="Marque os animais, informe o preço e confirme." onClose={onClose} />

      <div className="flex flex-1 flex-col gap-space-md overflow-y-auto p-space-md">
        <section className="flex flex-col gap-space-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-space-sm">
            <h3 className="font-headline-sm text-headline-sm text-primary">1. Escolha os animais</h3>
            <p aria-live="polite" className="font-label-md text-label-md text-on-surface">{plural(total, 'marcado', 'marcados')}</p>
          </div>
          <EscolherAnimais
            dados={dados}
            animais={animais}
            marcados={marcados}
            onMarcados={setMarcados}
            onIncluir={(animal) => { setAvulsos((atual) => [animal, ...atual]); setMarcados((atual) => new Set([...atual, animal.chave])); }}
            atalhoAcabamento
            extra={(animal, marcado) => marcado && !porCabeca && animal.peso === null && (
              <label className="flex items-center justify-end gap-space-sm px-space-sm pb-space-sm font-label-sm text-label-sm text-on-surface-variant">
                Peso de {animal.brinco} (kg)
                <input
                  value={pesos[animal.chave] ?? ''}
                  onChange={(event) => setPesos((atual) => ({ ...atual, [animal.chave]: event.target.value }))}
                  inputMode="decimal"
                  placeholder="Digite"
                  className="w-28 rounded-lg bg-surface-container-lowest px-3 py-2.5 font-body-md text-body-md text-on-surface outline-none placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary"
                />
              </label>
            )}
          />
        </section>

        <section className="flex flex-col gap-space-sm">
          <h3 className="font-headline-sm text-headline-sm text-primary">2. Informe a venda</h3>
          <div role="group" aria-label="Forma de venda" className="grid grid-cols-2 gap-space-sm">
            {[{ label: 'Por arroba', valor: false }, { label: 'Por cabeça', valor: true }].map((opcao) => (
              <button
                key={opcao.label}
                type="button"
                aria-pressed={porCabeca === opcao.valor}
                onClick={() => { if (porCabeca !== opcao.valor) { setPorCabeca(opcao.valor); setPreco(''); setCusto(''); } }}
                className={`min-h-11 rounded-lg px-3 py-2 font-label-md text-label-md ${porCabeca === opcao.valor ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-primary hover:bg-surface-container'}`}
              >
                {opcao.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 items-end gap-space-sm">
            <label className={ROTULO}>
              Preço por {unidade} (R$)
              <input value={preco} placeholder="Digite o preço" onChange={(event) => setPreco(event.target.value)} inputMode="decimal" className={CAMPO} />
            </label>
            <label className={ROTULO}>
              Custo por {unidade} (opcional)
              <input value={custo} placeholder="Se quiser" onChange={(event) => setCusto(event.target.value)} inputMode="decimal" className={CAMPO} />
            </label>
            <label className={`${ROTULO} col-span-2`}>
              Comprador
              <input value={comprador} placeholder="Nome do comprador" list="compradores-lote" onChange={(event) => setComprador(event.target.value)} className={CAMPO} />
              <datalist id="compradores-lote">{compradores.map((nome) => <option key={nome} value={nome} />)}</datalist>
            </label>
            {!porCabeca && (
              <label className={ROTULO}>
                Dias até a entrega (0 = hoje)
                <input value={dias} onChange={(event) => setDias(event.target.value)} inputMode="numeric" className={CAMPO} />
              </label>
            )}
            {prazo > 0 && (
              <label className={ROTULO}>
                Ganho esperado (kg por dia)
                <input value={ganho} onChange={(event) => setGanho(event.target.value)} inputMode="decimal" className={CAMPO} />
              </label>
            )}
          </div>
          {prazo > 0 && total > 0 && semPeso.length === 0 && (
            <p className="rounded-lg bg-surface-container-low p-space-sm font-body-md text-body-md text-on-surface-variant">
              Entrega em {entrega}. O peso médio passa de {textoPeso(somaHoje / total)} para {textoPeso((arrobas * KG_POR_ARROBA) / total)}, e o total usa esse peso previsto.
            </p>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-space-sm border-t border-surface-variant bg-surface-container-low p-space-md">
        <div className="flex flex-wrap items-baseline justify-between gap-x-space-md">
          <span className="font-body-md text-body-md text-on-surface-variant">{plural(total, 'animal', 'animais')}{porCabeca ? '' : ` • ${formatar(arrobas, 1)} @`}</span>
          <span data-total-lote={receita.toFixed(2)} className="font-headline-sm text-headline-sm font-bold tabular-nums text-primary">{moeda(receita)}</span>
        </div>
        {numero(custo) > 0 && receita > 0 && (
          <p className={`font-body-md text-body-md ${sobra < 0 ? 'text-error' : 'text-on-surface-variant'}`}>
            {sobra < 0 ? 'Prejuízo' : 'Sobra'} depois do custo: {moeda(Math.abs(sobra))} ({formatar(Math.abs(percentual), 1)}%)
          </p>
        )}
        <p className={total > 0 && !pronta ? 'rounded-lg bg-tertiary-fixed p-space-sm font-label-md text-label-md text-on-tertiary-fixed' : 'font-body-sm text-body-sm text-on-surface-variant'}>
          {total === 0 ? 'Marque pelo menos um animal.'
            : semPeso.length > 0 ? `Falta o peso de ${semPeso.length > 3 ? `${semPeso.length} animais` : semPeso.map((animal) => animal.brinco).join(', ')}. Digite na lista ou venda por cabeça.`
              : pesado ? `O peso de ${pesado.brinco} ficou em ${textoPeso(pesoNaEntrega(pesado))}, e isso é demais para um animal. Confira se faltou a vírgula.`
              : receita <= 0 ? `Falta digitar o preço por ${unidade}. O total aparece em seguida.` : 'Os animais marcados saem do rebanho. Os outros continuam.'}
        </p>
        <div className="flex flex-col gap-space-sm sm:flex-row">
          <button type="button" disabled={!pronta} onClick={exportar} className={BOTAO_NEUTRO}>
            <Icon name="picture_as_pdf" size={18} />
            Exportar PDF
          </button>
          <button type="button" disabled={!pronta} onClick={() => onConfirm(venda)} className={BOTAO_PRINCIPAL}>
            <Icon name="done_all" size={18} />
            Confirmar venda do lote
          </button>
        </div>
      </div>
    </>
  );
};

/** Escolha dos animais e venda de vários de uma vez. O conteúdo recomeça limpo a cada abertura. */
export const VendaLoteDrawer = ({ venda, dados }: { readonly venda: VendaLote; readonly dados: DadosFazenda }) => (
  <Gaveta open={venda.marcados !== null} titulo="Vender lote" larga>
    {venda.marcados && <Conteudo key={venda.marcados.join()} dados={dados} iniciais={venda.marcados} onClose={venda.fechar} onConfirm={venda.confirmar} />}
  </Gaveta>
);

export default VendaLoteDrawer;
