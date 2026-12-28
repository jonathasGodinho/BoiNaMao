import { nuvem } from './nuvem';

/** O painel da JG Sistemas gera o Pix e o boleto no Asaas e dá a baixa quando o pagamento entra. */
const PAINEL = ((import.meta.env.VITE_PAINEL_URL as string | undefined) || 'https://painel.jgsistemas.dev.br').replace(/\/+$/, '');

export interface Cobranca {
  readonly valor: number;
  readonly vencimento: string;
  /** Página do Asaas para pagar por Pix ou boleto. */
  readonly link: string | null;
  readonly pix: { readonly imagem: string; readonly copiaECola: string } | null;
  /** 'teste' é o sandbox do Asaas: dinheiro de mentira. */
  readonly ambiente: 'real' | 'teste';
}

export type Mensalidade =
  | { readonly situacao: 'em-dia' }
  | { readonly situacao: 'sem-pix' }
  | { readonly situacao: 'aberta'; readonly cobranca: Cobranca };

const pedir = async (caminho: string, fazenda: string): Promise<Record<string, unknown>> => {
  const token = (await nuvem.auth.getSession()).data.session?.access_token;
  if (!token) throw new Error('Entre de novo no Boi na Mão para pagar.');
  let resposta: Response;
  try {
    resposta = await fetch(`${PAINEL}/api/boi-na-mao${caminho}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fazenda }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error('Sem conexão com a internet. Tente de novo quando o sinal voltar.');
  }
  const dados = (await resposta.json().catch(() => null)) as Record<string, unknown> | null;
  if (!resposta.ok || !dados) throw new Error(typeof dados?.erro === 'string' ? dados.erro : 'Não foi possível buscar o pagamento agora. Tente de novo.');
  return dados;
};

/** O Pix e o boleto da mensalidade vencida. É a mesma cobrança em todos os aparelhos da fazenda. */
export const buscarMensalidade = async (fazenda: string): Promise<Mensalidade> => {
  const dados = await pedir('/mensalidade', fazenda);
  if (dados.emDia) return { situacao: 'em-dia' };
  if (dados.semAsaas || !dados.link) return { situacao: 'sem-pix' };
  return { situacao: 'aberta', cobranca: dados as unknown as Cobranca };
};

/** Já pagou? Quando sim, o acesso já foi liberado. */
export const conferirPagamento = async (fazenda: string): Promise<boolean> => (await pedir('/mensalidade/conferir', fazenda)).pago === true;
