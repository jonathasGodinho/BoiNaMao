import { useEffect, useRef, useState } from 'react';
import { buscarMensalidade, conferirPagamento, type Cobranca } from '../../utils/mensalidade';
import { dataBr, moeda } from '../../utils/numeros';
import { Icon } from './Icon';

/** De quanto em quanto tempo pergunta se o pagamento entrou, e por quanto tempo no máximo. */
const INTERVALO = 5_000;
const LIMITE = 30 * 60_000;

export interface PagarMensalidadeProps {
  readonly fazenda: string;
  /** Pagamento confirmado: o acesso já foi liberado. */
  readonly onPago: () => void;
  /** Título em cima do Pix. Some junto quando a fazenda não paga pelo app. */
  readonly titulo?: string;
  /** Fazenda que não paga pelo app: não mostra nada, nem o título. */
  readonly ocultarSemPix?: boolean;
  /** A fazenda não paga pelo app (sem CPF ou CNPJ no Asaas). */
  readonly onSemPix?: () => void;
}

type Estado =
  | { readonly etapa: 'buscando' }
  | { readonly etapa: 'erro'; readonly texto: string }
  | { readonly etapa: 'sem-pix' }
  | { readonly etapa: 'aberta'; readonly cobranca: Cobranca; readonly esperando: boolean }
  | { readonly etapa: 'pago' };

/** QR do Pix e boleto da mensalidade. Fica conferindo sozinho e libera quando o pagamento entra. */
export const PagarMensalidade = ({ fazenda, onPago, titulo, ocultarSemPix = false, onSemPix }: PagarMensalidadeProps) => {
  const [estado, setEstado] = useState<Estado>({ etapa: 'buscando' });
  const [copiado, setCopiado] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const avisar = useRef(onPago);
  avisar.current = onPago;
  const semPix = useRef(onSemPix);
  semPix.current = onSemPix;

  useEffect(() => {
    let ativo = true;
    setEstado({ etapa: 'buscando' });
    buscarMensalidade(fazenda).then((m) => {
      if (!ativo) return;
      if (m.situacao === 'em-dia') {
        setEstado({ etapa: 'pago' });
        avisar.current();
      } else if (m.situacao === 'sem-pix') {
        setEstado({ etapa: 'sem-pix' });
        semPix.current?.();
      }
      else setEstado({ etapa: 'aberta', cobranca: m.cobranca, esperando: true });
    }, (erro: unknown) => {
      if (ativo) setEstado({ etapa: 'erro', texto: (erro as Error).message });
    });
    return () => { ativo = false; };
  }, [fazenda, tentativa]);

  const aberta = estado.etapa === 'aberta' && estado.esperando;
  useEffect(() => {
    if (!aberta) return undefined;
    const inicio = Date.now();
    let conferindo = false;
    const relogio = window.setInterval(() => {
      if (Date.now() - inicio > LIMITE) {
        window.clearInterval(relogio);
        setEstado((atual) => (atual.etapa === 'aberta' ? { ...atual, esperando: false } : atual));
        return;
      }
      if (conferindo || document.hidden) return;
      conferindo = true;
      conferirPagamento(fazenda).then((pago) => {
        if (!pago) return;
        window.clearInterval(relogio);
        setEstado({ etapa: 'pago' });
        avisar.current();
      }, () => undefined).finally(() => { conferindo = false; });
    }, INTERVALO);
    return () => window.clearInterval(relogio);
  }, [aberta, fazenda]);

  const copiar = (texto: string) => {
    void navigator.clipboard?.writeText(texto).then(() => {
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 3000);
    }, () => undefined);
  };

  if (estado.etapa === 'sem-pix' && ocultarSemPix) return null;
  const cabecalho = titulo ? <h2 className="font-headline-sm text-headline-sm text-primary">{titulo}</h2> : null;
  return <div className="flex w-full flex-col gap-space-sm text-left">{cabecalho}{conteudo()}</div>;

  function conteudo() {
  if (estado.etapa === 'buscando') {
    return <p data-testid="pagar-mensalidade" className="font-body-md text-body-md text-on-surface-variant">Gerando o Pix...</p>;
  }
  if (estado.etapa === 'pago') {
    return (
      <p data-testid="pagar-mensalidade" role="status" className="flex items-center gap-space-sm rounded-lg bg-primary-container p-space-sm font-body-md text-body-md text-on-primary-container">
        <Icon name="check_circle" size={22} />
        Pagamento recebido. Obrigado! O acesso foi liberado.
      </p>
    );
  }
  if (estado.etapa === 'sem-pix') {
    return <p data-testid="pagar-mensalidade" className="font-body-md text-body-md text-on-surface-variant">O pagamento pelo app ainda não está disponível. Fale com o suporte pelo WhatsApp.</p>;
  }
  if (estado.etapa === 'erro') {
    return (
      <div data-testid="pagar-mensalidade" className="flex flex-col gap-space-sm">
        <p className="font-body-md text-body-md">{estado.texto}</p>
        <button type="button" onClick={() => setTentativa((n) => n + 1)} className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-surface-container-low px-3.5 font-label-md text-label-md text-primary">
          <Icon name="refresh" size={18} />
          Tentar de novo
        </button>
      </div>
    );
  }

  const { cobranca, esperando } = estado;
  return (
    <section data-testid="pagar-mensalidade" className="flex flex-col items-center gap-space-sm rounded-xl bg-surface-container-lowest p-space-md text-center text-on-surface shadow-soft">
      <p className="font-body-md text-body-md">
        Mensalidade de <b>{moeda(cobranca.valor)}</b>, vencimento {dataBr(cobranca.vencimento)}
      </p>
      {cobranca.ambiente === 'teste' && <p className="rounded-full bg-tertiary-fixed px-3 py-0.5 font-label-md text-label-md text-on-tertiary-fixed">Teste: não pague de verdade</p>}
      {cobranca.pix ? (
        <>
          <img src={cobranca.pix.imagem} alt="QR Code do Pix" width={208} height={208} className="h-52 w-52 rounded-lg bg-white p-1" />
          <p className="font-body-sm text-body-sm text-on-surface-variant">Abra o app do banco, escolha Pix e leia o QR Code. Ou copie o código:</p>
          <button type="button" onClick={() => copiar(cobranca.pix?.copiaECola ?? '')} className="flex min-h-12 w-full items-center justify-center gap-space-sm rounded-xl bg-primary px-space-md font-label-md text-label-md font-bold text-on-primary hover:bg-primary/90">
            <Icon name={copiado ? 'check' : 'content_copy'} size={20} />
            {copiado ? 'Código copiado' : 'Copiar código Pix'}
          </button>
        </>
      ) : null}
      {cobranca.link && (
        <a href={cobranca.link} target="_blank" rel="noopener noreferrer" className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-3.5 font-label-md text-label-md text-primary hover:bg-surface-container">
          <Icon name="receipt_long" size={18} />
          {cobranca.pix ? 'Pagar com boleto' : 'Pagar com Pix ou boleto'}
        </a>
      )}
      {esperando ? (
        <p className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
          <Icon name="hourglass_top" size={16} />
          Esperando o pagamento. Quando entrar, o acesso é liberado sozinho.
        </p>
      ) : (
        <button type="button" onClick={() => setTentativa((n) => n + 1)} className="font-label-md text-label-md text-primary underline">Já paguei: conferir de novo</button>
      )}
    </section>
  );
  }
};

export default PagarMensalidade;
