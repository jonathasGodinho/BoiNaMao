import { createClient } from '@supabase/supabase-js';
import { brand, desmamaChecklist, profile } from '../data/mockData';
import { CHAVES, gravar, gravarJuntos, ler } from './armazenamento';

// Conta da fazenda e cópia dos lançamentos na internet. O aparelho continua sendo a primeira gravação:
// tudo funciona sem sinal, e aqui só se compara o que mudou dos dois lados.

// Endereço e chave pública: podem ficar no site. Quem protege os dados são as regras do banco (banco/001-inicio.sql).
const ENDERECO = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://rhhrlzstcybptyhyvagg.supabase.co';
const CHAVE_PUBLICA = (import.meta.env.VITE_SUPABASE_KEY as string | undefined) || 'sb_publishable_tsxEoM3enLDNiweWH6XNbw_9u8lbEHz';

/** Com sinal fraco, um pedido preso não pode travar os próximos envios. */
const LIMITE_DO_PEDIDO = 45000;
const pedir: typeof fetch = async (endereco, opcoes) => {
  const corte = new AbortController();
  const relogio = window.setTimeout(() => corte.abort(), LIMITE_DO_PEDIDO);
  opcoes?.signal?.addEventListener('abort', () => corte.abort());
  try {
    return await fetch(endereco, { ...opcoes, signal: corte.signal });
  } finally {
    window.clearTimeout(relogio);
  }
};

export const nuvem = createClient(ENDERECO, CHAVE_PUBLICA, {
  auth: { storageKey: 'boinamao-sessao', detectSessionInUrl: false },
  global: { fetch: pedir },
});

const CHAVE_CONTA = 'boinamao-conta';
/** Marca o uso sem conta: dados só neste aparelho. */
export const CHAVE_SEM_CONTA = 'boinamao-sem-conta';
const CHAVE_BASE = 'boinamao-nuvem-base';
const CHAVE_COPIA = 'boinamao-copia-antes-da-conta';
/** Vendas e custos que ainda não tinham sido enviados quando a pessoa deixou de ver o dinheiro. */
const CHAVE_DINHEIRO = 'boinamao-copia-dinheiro';
const CHAVE_CONFIGURACAO = 'boinamao-settings';
const CHAVE_CADASTROS = 'boinamao-catalogs';
export const CHAVE_HISTORICO = 'boinamao-offline-fila';
export const EVENTO_CONTA = 'boinamao:conta';

export interface Conta {
  readonly usuario: string;
  /** Nome escolhido pela pessoa para entrar. */
  readonly login: string;
  readonly nome: string;
  readonly fazenda: string;
  readonly nomeFazenda: string;
  /** Ausente enquanto não foi conferido: vale tudo, e o banco recusa o que não pode. */
  readonly permissoes?: Permissoes;
  /** Mensalidade vencida, ainda no prazo para pagar. */
  readonly vencida?: MensalidadeVencida;
}

export interface MensalidadeVencida {
  readonly venceu: string;
  /** Dias que faltam para bloquear. */
  readonly dias: number;
}

/** O que a pessoa pode fazer. Quem decide é o painel, e o banco confere de novo (banco/002-painel.sql). */
export interface Permissoes {
  readonly lancar: boolean;
  readonly apagar: boolean;
  readonly dinheiro: boolean;
}

export const PODE_TUDO: Permissoes = { lancar: true, apagar: true, dinheiro: true };

/** A pessoa na fazenda, como vem do banco. */
interface Membro {
  readonly fazenda_id: string;
  readonly nome: string;
  readonly ativo?: boolean;
  readonly pode_lancar?: boolean;
  readonly pode_apagar?: boolean;
  readonly ve_dinheiro?: boolean;
  readonly fazendas: { readonly nome: string; readonly bloqueada?: boolean } | null;
  readonly vencida?: MensalidadeVencida;
}

const permissoesDe = (membro: Membro): Permissoes => ({
  lancar: membro.pode_lancar !== false,
  apagar: membro.pode_lancar !== false && membro.pode_apagar !== false,
  dinheiro: membro.ve_dinheiro !== false,
});

/** O que este aparelho e o banco tinham em comum na última conferência. */
interface Base {
  readonly fazenda: string;
  readonly ultimaRevisao: number;
  /** Até a primeira conferência terminar, o que já está no banco vale mais. */
  readonly primeira?: boolean;
  /** As vendas deste aparelho estão sem valores e os custos não vieram. */
  readonly semDinheiro?: boolean;
  readonly resumos: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

type Item = Readonly<Record<string, unknown>>;

interface Lista {
  readonly nome: string;
  readonly chave: string;
  readonly ler: (valor: unknown) => ReadonlyMap<string, unknown>;
  /** Devolve o valor da lista com as mudanças; nulo apaga. */
  readonly aplicar: (valor: unknown, mudancas: ReadonlyMap<string, unknown>) => unknown;
}

const itens = (valor: unknown): readonly Item[] => Array.isArray(valor) ? valor.filter((item): item is Item => typeof item === 'object' && item !== null) : [];

/** Os exemplos nunca saem do aparelho. */
const lista = (nome: string, chave: string, idDe: (item: Item) => string = (item) => String(item.id)): Lista => ({
  nome,
  chave,
  ler: (valor) => new Map(itens(valor).filter((item) => !item.exemplo).map((item) => [idDe(item), item])),
  aplicar: (valor, mudancas) => {
    const atuais = itens(valor);
    const existentes = new Set(atuais.filter((item) => !item.exemplo).map(idDe));
    const novos = [...mudancas].flatMap(([id, dados]) => dados !== null && !existentes.has(id) ? [dados] : []);
    return [...novos, ...atuais.flatMap((item) => {
      const mudanca = item.exemplo ? undefined : mudancas.get(idDe(item));
      return mudanca === null ? [] : [mudanca ?? item];
    })];
  },
});

const UNICO = 'unico';

/** Valor guardado inteiro, como uma ficha só. */
const ficha = (nome: string, chave: string, campos?: readonly string[]): Lista => {
  const recortar = (valor: unknown): unknown => campos ? Object.fromEntries(campos.map((campo) => [campo, (valor as Item)[campo]])) : valor;
  return {
    nome,
    chave,
    ler: (valor) => valor === null ? new Map() : new Map([[UNICO, recortar(valor)]]),
    aplicar: (valor, mudancas) => {
      const novo = mudancas.get(UNICO);
      if (novo === undefined || novo === null) return valor;
      return campos ? { ...(valor as Item | null), ...(recortar(novo) as Item) } : novo;
    },
  };
};

const LISTAS: readonly Lista[] = [
  lista('crias', CHAVES.crias),
  lista('pesagens', CHAVES.pesagens),
  lista('vacas', CHAVES.leite),
  // Uma ordenha por dia: lançar o mesmo dia em dois aparelhos não conta em dobro.
  lista('ordenhas', CHAVES.ordenhas, (item) => String(item.date)),
  lista('saude', CHAVES.saude),
  lista('protocolos', CHAVES.protocolos),
  lista('custos', CHAVES.custos),
  lista('vendas', CHAVES.vendas),
  lista('animais', CHAVES.animais),
  lista('lotes', CHAVES.lotes),
  lista('agendamentos', CHAVES.agendamentos, (item) => `${String(item.tag)}|${String(item.date)}|${String(item.time)}`),
  ficha('abates', CHAVES.abatesAgendados),
  ficha('checklist', CHAVES.checklist),
  ficha('cadastros', CHAVE_CADASTROS),
  ficha('configuracao', CHAVE_CONFIGURACAO, ['farmName', 'veterinarianName']),
];

const DE_REGISTROS = LISTAS.slice(0, 11);
const NOMES_DE_REGISTROS: ReadonlySet<string> = new Set(DE_REGISTROS.map((item) => item.nome));
const DO_DINHEIRO: ReadonlySet<string> = new Set(['vendas', 'custos']);
const CHAVES_DE_LISTAS: ReadonlySet<string> = new Set(LISTAS.map((item) => item.chave));
export const ehChaveDaNuvem = (chave: string): boolean => CHAVES_DE_LISTAS.has(chave);

/** Texto igual para conteúdo igual, mesmo que o banco devolva os campos em outra ordem. */
const textoFixo = (valor: unknown): string => {
  if (Array.isArray(valor)) return `[${valor.map((item) => textoFixo(item ?? null)).join()}]`;
  if (typeof valor === 'object' && valor !== null) {
    return `{${Object.entries(valor).filter(([, conteudo]) => conteudo !== undefined).sort(([a], [b]) => a < b ? -1 : 1)
      .map(([campo, conteudo]) => `${JSON.stringify(campo)}:${textoFixo(conteudo)}`).join()}}`;
  }
  return JSON.stringify(valor);
};

/** Resumo curto do conteúdo, para não guardar os dados duas vezes no aparelho. */
const resumir = (valor: unknown): string => {
  const texto = textoFixo(valor);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let posicao = 0; posicao < texto.length; posicao += 1) {
    const codigo = texto.charCodeAt(posicao);
    a = Math.imul(a ^ codigo, 2654435761);
    b = Math.imul(b ^ codigo, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(36)}-${(a >>> 0).toString(36)}`;
};

export const lerConta = (): Conta | null => ler<Conta | null>(CHAVE_CONTA, null);
const lerBase = (): Base | null => ler<Base | null>(CHAVE_BASE, null);

const guardarConta = (conta: Conta | null): void => {
  // Quem tem conta não volta para o uso sem conta se o acesso cair.
  window.localStorage.removeItem(CHAVE_SEM_CONTA);
  if (conta) window.localStorage.setItem(CHAVE_CONTA, JSON.stringify(conta));
  else [CHAVE_CONTA, CHAVE_CONFERENCIA, CHAVE_SESSAO_TEMPORARIA].forEach((chave) => window.localStorage.removeItem(chave));
  window.dispatchEvent(new CustomEvent(EVENTO_CONTA));
};

/** Marcado quando a pessoa desmarca "Manter conectado": a conta sai quando o navegador fecha. */
const CHAVE_SESSAO_TEMPORARIA = 'boinamao-sessao-temporaria';
/** Some sozinho quando a aba fecha: é assim que o app sabe que o navegador foi fechado. */
const MARCA_SESSAO_ABERTA = 'boinamao-sessao-aberta';
const CANAL_SESSAO = 'boinamao-sessao';
export const CHAVE_MANTER = 'boinamao-manter-conectado';

/** Guarda a escolha da tela de entrada. A última escolha fica marcada na próxima vez. */
export const escolherManterConectado = (manter: boolean): void => {
  window.localStorage.setItem(CHAVE_MANTER, manter ? 'sim' : 'nao');
  if (manter) window.localStorage.removeItem(CHAVE_SESSAO_TEMPORARIA);
  else window.localStorage.setItem(CHAVE_SESSAO_TEMPORARIA, '1');
  window.sessionStorage.setItem(MARCA_SESSAO_ABERTA, '1');
};

const abrirCanal = (): BroadcastChannel | null => {
  try {
    return typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CANAL_SESSAO);
  } catch {
    return null;
  }
};

/** Outra aba do app ainda aberta responde: assim abrir uma aba nova não derruba a conta. */
const perguntarOutrasAbas = (canal: BroadcastChannel | null): Promise<boolean> => new Promise((resolver) => {
  if (!canal) return resolver(false);
  const pergunta = new BroadcastChannel(CANAL_SESSAO);
  const fim = (resposta: boolean) => { window.clearTimeout(espera); pergunta.close(); resolver(resposta); };
  const espera = window.setTimeout(() => fim(false), 400);
  pergunta.onmessage = (evento) => { if (evento.data === 'aberta') fim(true); };
  pergunta.postMessage('alguem-aberto');
});

const CHAVE_CONFERENCIA = 'boinamao-conferencia';
const UM_DIA = 86400000;
/** Dias que o sistema funciona sem falar com o servidor, que é quem sabe se o acesso continua liberado. */
export const LIMITE_SEM_INTERNET = 7;

/** Quando o acesso foi conferido pela última vez e a maior hora que este aparelho já mostrou. */
interface Conferencia {
  readonly em: number;
  readonly visto: number;
}

const marcarConferencia = (): void => {
  const agora = Date.now();
  const antes = ler<Conferencia | null>(CHAVE_CONFERENCIA, null);
  window.localStorage.setItem(CHAVE_CONFERENCIA, JSON.stringify({ em: agora, visto: agora }));
  if (antes && Math.abs(agora - antes.em) >= UM_DIA) window.dispatchEvent(new CustomEvent(EVENTO_CONTA));
};

/** Dias inteiros desde a última conferência. Relógio atrasado de propósito conta como prazo vencido. */
export const diasSemConferir = (): number => {
  if (!lerConta()) return 0;
  const agora = Date.now();
  const guardada = ler<Conferencia | null>(CHAVE_CONFERENCIA, null);
  // Quem já usava antes deste limite começa a contar agora.
  const { em, visto } = guardada && Number.isFinite(guardada.em) && Number.isFinite(guardada.visto) ? guardada : { em: agora, visto: agora };
  if (agora < visto - UM_DIA) return LIMITE_SEM_INTERNET;
  if (!guardada || agora > visto) window.localStorage.setItem(CHAVE_CONFERENCIA, JSON.stringify({ em, visto: Math.max(agora, visto) }));
  return Math.max(0, Math.floor((agora - em) / UM_DIA));
};

interface Mudanca {
  readonly lista: string;
  readonly id: string;
  readonly dados: unknown;
  readonly apagado: boolean;
  readonly resumo: string | null;
}

/** O que foi lançado, corrigido ou apagado aqui e ainda não chegou ao banco. */
const mudancasDaqui = (base: Base): readonly Mudanca[] => LISTAS.flatMap((item) => {
  const valor = ler<unknown>(item.chave, null);
  // Lista que sumiu do aparelho não é lista apagada pela pessoa.
  if (valor === null) return [];
  const daqui = item.ler(valor);
  const conhecidos = base.resumos[item.nome] ?? {};
  return [
    ...[...daqui].flatMap(([id, dados]): readonly Mudanca[] => {
      const resumo = resumir(dados);
      return conhecidos[id] === resumo ? [] : [{ lista: item.nome, id, dados, apagado: false, resumo }];
    }),
    ...Object.keys(conhecidos).filter((id) => !daqui.has(id)).map((id): Mudanca => ({ lista: item.nome, id, dados: {}, apagado: true, resumo: null })),
  ];
});

/** Nulo: não conta como lançamento da pessoa, porque ela não mexe nessa parte. */
const podeEnviar = (item: Mudanca, base: Base, pode: Permissoes): boolean | null => {
  if (DO_DINHEIRO.has(item.lista) && (base.semDinheiro || !pode.dinheiro)) return null;
  if (!pode.lancar) return NOMES_DE_REGISTROS.has(item.lista) ? false : null;
  return !item.apagado || pode.apagar || item.lista === 'agendamentos';
};

export const contarPendentes = (): number => {
  const base = lerBase();
  const pode = lerConta()?.permissoes ?? PODE_TUDO;
  return base ? mudancasDaqui(base).filter((item) => podeEnviar(item, base, pode) !== null).length : 0;
};

const comResumos = (base: Base, novos: readonly { readonly lista: string; readonly id: string; readonly resumo: string | null }[]): Base => {
  const resumos: Record<string, Record<string, string>> = Object.fromEntries(Object.entries(base.resumos).map(([nome, valor]) => [nome, { ...valor }]));
  novos.forEach((item) => {
    const daLista = resumos[item.lista] ??= {};
    if (item.resumo === null) delete daLista[item.id];
    else daLista[item.id] = item.resumo;
  });
  return { ...base, resumos };
};

const guardarBase = (base: Base): void => window.localStorage.setItem(CHAVE_BASE, JSON.stringify(base));

interface Linha {
  readonly lista: string;
  readonly id: string;
  readonly dados: unknown;
  readonly apagado: boolean;
  readonly revisao: number;
}

const POR_PAGINA = 1000;
const POR_ENVIO = 200;
/** Relê um pouco do que já viu: dois aparelhos gravando juntos podem chegar fora de ordem. */
const SOBREPOSICAO = 200;

const buscarMudancas = async (fazenda: string, desde: number): Promise<readonly Linha[]> => {
  const linhas: Linha[] = [];
  let ultima = Math.max(0, desde - SOBREPOSICAO);
  for (;;) {
    const { data, error } = await nuvem.from('registros').select('lista,id,dados,apagado,revisao')
      .eq('fazenda_id', fazenda).gt('revisao', ultima).order('revisao').limit(POR_PAGINA);
    if (error) throw error;
    const pagina = data as readonly Linha[];
    linhas.push(...pagina);
    if (pagina.length < POR_PAGINA) return linhas;
    ultima = pagina[pagina.length - 1].revisao;
  }
};

/** Para quem não vê o dinheiro: só a data e os brincos vendidos, para eles saírem do rebanho. */
const buscarVendasSemValores = async (desde: number): Promise<readonly Linha[]> => {
  const linhas: Linha[] = [];
  let ultima = Math.max(0, desde - SOBREPOSICAO);
  for (;;) {
    const { data, error } = await nuvem.rpc('vendas_sem_valores', { desde: ultima });
    if (error) throw error;
    const pagina = data as readonly Linha[];
    linhas.push(...pagina);
    if (pagina.length < POR_PAGINA) return linhas;
    ultima = pagina[pagina.length - 1].revisao;
  }
};

/** Junta o que veio do banco. Se o mesmo registro mudou dos dois lados, vale o deste aparelho, que é enviado em seguida. */
const juntar = (base: Base, linhas: readonly Linha[]): Base => {
  const gravacoes: (readonly [string, unknown])[] = [];
  const novos: { lista: string; id: string; resumo: string | null }[] = [];
  LISTAS.forEach((item) => {
    const vindas = linhas.filter((linha) => linha.lista === item.nome);
    if (vindas.length === 0) return;
    const valor = ler<unknown>(item.chave, null);
    const daqui = item.ler(valor);
    const conhecidos = base.resumos[item.nome] ?? {};
    const mudancas = new Map<string, unknown>();
    vindas.forEach((linha) => {
      const deLa = linha.apagado ? null : resumir(linha.dados);
      const meu = daqui.has(linha.id) ? resumir(daqui.get(linha.id)) : null;
      const mudouAqui = meu !== (conhecidos[linha.id] ?? null);
      // Apagado aqui e corrigido lá: fica o corrigido, para ninguém perder lançamento.
      const ficaODeLa = !mudouAqui || (meu === null && deLa !== conhecidos[linha.id]) || (base.primeira && conhecidos[linha.id] === undefined && deLa !== null);
      if (deLa !== meu && ficaODeLa) mudancas.set(linha.id, linha.apagado ? null : linha.dados);
      novos.push({ lista: item.nome, id: linha.id, resumo: deLa });
    });
    if (mudancas.size > 0) gravacoes.push([item.chave, item.aplicar(valor, mudancas)]);
  });
  if (gravacoes.length > 0 && !gravarJuntos(gravacoes)) throw new Error('SEM_ESPACO');
  return {
    ...comResumos(base, novos),
    ultimaRevisao: linhas.reduce((maior, linha) => Math.max(maior, linha.revisao), base.ultimaRevisao),
  };
};

const daMesmaConta = (fazenda: string): Base | null => {
  const base = lerBase();
  return base?.fazenda === fazenda ? base : null;
};

const motivoDoBloqueio = (membro: Membro): string => membro.vencida ? 'SEM_PAGAMENTO' : 'BLOQUEADA';

const buscarMembro = async (usuario: string): Promise<Membro | null> => {
  const { data, error } = await nuvem.from('membros').select('*,fazendas(*)').eq('usuario', usuario).maybeSingle();
  if (error) throw error;
  const membro = data as unknown as Membro | null;
  if (!membro?.fazendas || membro.fazendas.bloqueada) return membro;
  // Mensalidade vencida também bloqueia. Banco sem essa função (antes do 003-mensalidade.sql) não bloqueia.
  const atraso = await nuvem.rpc('mensalidade_vencida');
  if (atraso.error && atraso.error.code !== 'PGRST202') throw atraso.error;
  const vencida = atraso.data as (MensalidadeVencida & { readonly bloqueada: boolean }) | null;
  if (!vencida) return membro;
  return { ...membro, vencida: { venceu: vencida.venceu, dias: vencida.dias }, fazendas: { ...membro.fazendas, bloqueada: vencida.bloqueada } };
};

/** Esquece o que este aparelho sabia destas listas e busca tudo de novo. */
const recomecar = (base: Base, listas: ReadonlySet<string>): Base => ({
  ...base,
  ultimaRevisao: 0,
  resumos: Object.fromEntries(Object.entries(base.resumos).filter(([nome]) => !listas.has(nome))),
});

/** Passou a ver, ou deixou de ver, o dinheiro: vendas e custos saem do aparelho e voltam do jeito certo. */
const trocarDinheiro = (base: Base, dinheiro: boolean): Base => {
  if (Boolean(base.semDinheiro) === !dinheiro) return base;
  const naoEnviados = base.semDinheiro ? [] : mudancasDaqui(base).filter((item) => DO_DINHEIRO.has(item.lista) && !item.apagado);
  if (naoEnviados.length > 0 && !gravar(CHAVE_DINHEIRO, naoEnviados)) throw new Error('SEM_ESPACO');
  // A base muda antes das listas: lista vazia com a base antiga pareceria lista apagada.
  const nova: Base = { ...recomecar(base, DO_DINHEIRO), primeira: true, semDinheiro: dinheiro ? undefined : true };
  guardarBase(nova);
  gravarJuntos([[CHAVES.vendas, []], [CHAVES.custos, []]]);
  return nova;
};

const conferir = async (conta: Conta, deNovo = false): Promise<void> => {
  const { fazenda } = conta;
  if (!daMesmaConta(fazenda)) return;
  const membro = await buscarMembro(conta.usuario);
  if (!membro || membro.fazenda_id !== fazenda) throw new Error('SEM_ACESSO');
  if (membro.ativo === false) throw new Error('DESLIGADO');
  if (membro.fazendas?.bloqueada) throw new Error(motivoDoBloqueio(membro));
  marcarConferencia();
  const pode = permissoesDe(membro);
  const guardada = daMesmaConta(fazenda);
  if (!guardada) return;
  const antes = trocarDinheiro(guardada, pode.dinheiro);
  const atualizada: Conta = { ...conta, nome: membro.nome, nomeFazenda: membro.fazendas?.nome ?? conta.nomeFazenda, permissoes: pode, vencida: membro.vencida };
  if (lerConta()?.usuario === conta.usuario && JSON.stringify(atualizada) !== JSON.stringify(conta)) guardarConta(atualizada);
  const ajustes = ler<Item>(CHAVE_CONFIGURACAO, {});
  if (membro.nome !== conta.nome && ajustes.userName === conta.nome) gravar(CHAVE_CONFIGURACAO, { ...ajustes, userName: membro.nome });
  const linhas = [
    ...await buscarMudancas(fazenda, antes.ultimaRevisao),
    ...(pode.dinheiro ? [] : await buscarVendasSemValores(antes.ultimaRevisao)),
  ];
  // A pessoa pode ter saído, ou lançado algo, enquanto a resposta vinha.
  const atual = daMesmaConta(fazenda);
  if (!atual) return;
  const junto = juntar(atual, linhas);
  guardarBase(junto);
  const mudancas = mudancasDaqui(junto);
  const enviar = mudancas.filter((item) => podeEnviar(item, junto, pode));
  const recusadas = mudancas.filter((item) => podeEnviar(item, junto, pode) === false);
  // Apagado por quem não pode apagar: o registro volta do banco.
  const apagadas = recusadas.filter((item) => item.apagado);
  if (apagadas.length > 0 && !deNovo) {
    guardarBase({ ...comResumos(junto, apagadas), ultimaRevisao: 0 });
    return conferir(conta, true);
  }
  for (let inicio = 0; inicio < enviar.length; inicio += POR_ENVIO) {
    const parte = enviar.slice(inicio, inicio + POR_ENVIO);
    const { error } = await nuvem.from('registros').upsert(
      parte.map(({ lista: nome, id, dados, apagado }) => ({ fazenda_id: fazenda, lista: nome, id, dados, apagado })),
      { onConflict: 'fazenda_id,lista,id' },
    );
    if (error) throw error;
    const base = daMesmaConta(fazenda);
    if (!base) return;
    guardarBase(comResumos(base, parte));
  }
  const fim = daMesmaConta(fazenda);
  if (fim?.primeira) guardarBase({ ...fim, primeira: undefined });
  if (recusadas.length > 0) throw new Error('SEM_PERMISSAO');
};

/** Busca o que os outros lançaram e envia o que foi lançado aqui. Uma aba por vez. */
export const sincronizar = async (conta: Conta): Promise<void> => {
  if ('locks' in navigator) await navigator.locks.request('boinamao-nuvem', () => conferir(conta));
  else await conferir(conta);
};

/** Cada pessoa entra com um nome de usuário. O Supabase exige um endereço, então o nome ganha este final por dentro. O banco usa o mesmo. */
const FINAL_DO_USUARIO = '@boinamao.jgsistemas.dev.br';
/** "João Silva" e "joao.silva" são o mesmo usuário. */
const enderecoDoUsuario = (usuario: string): string => {
  const nome = usuario.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '.');
  return nome.includes('@') ? nome : `${nome}${FINAL_DO_USUARIO}`;
};

const SUPORTE = 'Fale com o suporte da JG Sistemas pelo WhatsApp (62) 98219-9003';

/** Texto para a pessoa, a partir do erro técnico. */
export const textoDoErro = (erro: unknown): string => {
  const { message = '', code = '', status } = (erro ?? {}) as { message?: string; code?: string; status?: number };
  if (message === 'SEM_ESPACO') return 'O aparelho está sem espaço para guardar os dados. Libere espaço e tente de novo.';
  if (message === 'BLOQUEADA') return `O acesso desta fazenda está suspenso. ${SUPORTE}.`;
  if (message === 'SEM_PAGAMENTO') return `Mensalidade vencida. Seu acesso foi bloqueado. ${SUPORTE} para regularizar.`;
  if (message === 'DESLIGADO') return `Seu acesso está desligado. ${SUPORTE}.`;
  if (message === 'SEM_PERMISSAO') return 'Há lançamentos neste aparelho que o seu acesso não permite enviar. Fale com a JG Sistemas';
  if (message === 'SEM_ACESSO') return `Seu acesso a esta fazenda foi retirado. ${SUPORTE}.`;
  if (code === 'invalid_credentials') return 'Usuário ou senha errados.';
  if (code === 'email_not_confirmed') return 'Este usuário ainda não foi liberado. Fale com quem instalou o sistema.';
  if (status === 429 || code.startsWith('over_')) return 'Muitas tentativas seguidas. Espere alguns minutos.';
  if (code === 'weak_password') return 'Use uma senha mais forte, com letras e números.';
  if (code === 'same_password') return 'A senha nova precisa ser diferente da atual.';
  if (code === '42501') return 'Esta conta não tem permissão nesta fazenda.';
  if (!navigator.onLine || /fetch|network|load failed|timeout|abort/i.test(message)) return 'Sem conexão com a internet. Tente de novo quando o sinal voltar.';
  return 'Não foi possível falar com o servidor. Tente de novo em alguns minutos.';
};

/** Mensalidade vencida e bloqueada: a pessoa continua com a senha conferida para poder pagar pelo Pix ali mesmo. */
export class PagamentoPendente extends Error {
  constructor(mensagem: string, readonly fazenda: string) {
    super(mensagem);
  }
}

/** Confere usuário e senha e descobre a fazenda da pessoa. Ainda não mexe nos dados do aparelho. */
export const autenticar = async (usuario: string, senha: string): Promise<Conta> => {
  const { data, error } = await nuvem.auth.signInWithPassword({ email: enderecoDoUsuario(usuario), password: senha });
  if (error) throw new Error(textoDoErro(error));
  const membro = await buscarMembro(data.user.id).catch((falha: unknown) => { throw new Error(textoDoErro(falha)); });
  const recusa = !membro ? 'Sua conta ainda não foi ligada a uma fazenda. Fale com quem instalou o sistema.'
    : membro.ativo === false ? textoDoErro(new Error('DESLIGADO'))
      : membro.fazendas?.bloqueada ? textoDoErro(new Error(motivoDoBloqueio(membro))) : '';
  if (membro && recusa && membro.ativo !== false && membro.vencida) throw new PagamentoPendente(recusa, membro.fazenda_id);
  if (!membro || recusa) {
    await nuvem.auth.signOut({ scope: 'local' });
    throw new Error(recusa);
  }
  return {
    usuario: data.user.id, login: (data.user.email ?? usuario.trim()).replace(FINAL_DO_USUARIO, ''), nome: membro.nome,
    fazenda: membro.fazenda_id, nomeFazenda: membro.fazendas?.nome ?? '', permissoes: permissoesDe(membro), vencida: membro.vencida,
  };
};

export const MINIMO_DA_SENHA = 8;

/** Senha criada pelo painel: a pessoa cria uma senha só dela antes de usar o sistema. */
export const precisaTrocarSenha = async (): Promise<boolean> => {
  const { data } = await nuvem.auth.getSession();
  return data.session?.user.user_metadata?.trocar_senha === true;
};

/** Troca a senha e tira o pedido de troca que o painel deixou. */
export const trocarSenha = async (senha: string): Promise<void> => {
  const { error } = await nuvem.auth.updateUser({ password: senha, data: { trocar_senha: false } });
  if (error) throw new Error(textoDoErro(error));
};

/** Desiste de criar a senha agora: volta para a tela de entrada sem ficar com a conta aberta. */
export const desistirDaTroca = async (): Promise<void> => {
  await nuvem.auth.signOut({ scope: 'local' }).catch(() => undefined);
};

/** Lançamentos feitos neste aparelho antes de ele ter conta. */
export const lancamentosSemConta = (): number => lerBase()
  ? 0
  : DE_REGISTROS.reduce((total, item) => total + item.ler(ler<unknown>(item.chave, null)).size, 0);

const guardarCopia = (nome: string): void => {
  const valores = LISTAS.flatMap((item) => {
    const valor = ler<unknown>(item.chave, null);
    return valor === null ? [] : [[item.chave, valor] as const];
  });
  if (valores.length > 0 && !gravar(nome, Object.fromEntries(valores))) throw new Error(textoDoErro(new Error('SEM_ESPACO')));
};

const COMUNS = LISTAS.filter((item) => item.chave !== CHAVE_CONFIGURACAO && item.chave !== CHAVE_CADASTROS);
const vazia = (item: Lista): readonly unknown[] => item.chave === CHAVES.checklist ? desmamaChecklist.map(() => false) : [];
const limparListas = (): void => COMUNS.forEach((item) => { gravar(item.chave, vazia(item)); });

/** Liga o aparelho à fazenda: tira os exemplos, busca os dados dela e, se a pessoa quiser, envia os que já estavam aqui. */
export const conectar = async (conta: Conta, enviarDoAparelho: boolean): Promise<void> => {
  const base = lerBase();
  if (base?.fazenda !== conta.fazenda) {
    if (base) {
      // Outra fazenda usou este aparelho: o que ela não enviou fica guardado à parte.
      if (contarPendentes() > 0) guardarCopia(`boinamao-copia-${base.fazenda}`);
      window.localStorage.removeItem(CHAVE_HISTORICO);
      limparListas();
    } else {
      guardarCopia(CHAVE_COPIA);
      if (enviarDoAparelho) {
        DE_REGISTROS.forEach((item) => gravar(item.chave, itens(ler<unknown>(item.chave, [])).filter((registro) => !registro.exemplo)));
        gravar(CHAVES.abatesAgendados, ler<readonly string[]>(CHAVES.abatesAgendados, []));
        gravar(CHAVES.checklist, ler(CHAVES.checklist, desmamaChecklist.map(() => false)));
      } else limparListas();
    }
    const ajustes = ler<Item>(CHAVE_CONFIGURACAO, {});
    gravar(CHAVE_CONFIGURACAO, {
      ...ajustes,
      ...(base || !ajustes.farmName || ajustes.farmName === brand.farm ? { farmName: conta.nomeFazenda } : {}),
      ...(base || !ajustes.userName || ajustes.userName === profile.name ? { userName: conta.nome } : {}),
    });
    guardarBase({ fazenda: conta.fazenda, ultimaRevisao: 0, primeira: true, resumos: {} });
  }
  try {
    await sincronizar(conta);
  } catch (erro) {
    // Entra mesmo assim: o aviso do que não pode ser enviado aparece no menu.
    if ((erro as Error).message !== 'SEM_PERMISSAO') throw new Error(textoDoErro(erro));
  }
  guardarConta(conta);
};

/** Sai da conta. Com tudo enviado, os dados da fazenda saem do aparelho; senão, esperam a próxima entrada. */
export const desconectar = async (): Promise<void> => {
  const limpar = contarPendentes() === 0;
  const base = lerBase();
  guardarConta(null);
  if (limpar && base) {
    [...LISTAS.map((item) => item.chave), CHAVE_BASE, CHAVE_HISTORICO, 'boinamao-last-sync'].forEach((chave) => window.localStorage.removeItem(chave));
  }
  await nuvem.auth.signOut({ scope: 'local' }).catch(() => undefined);
};

const CHAVE_AVISO = 'boinamao-aviso-saida';

/** O acesso foi bloqueado, desligado ou retirado no painel: sai da conta e deixa o motivo na tela de entrada. */
export const sairPorFaltaDeAcesso = async (erro: unknown): Promise<boolean> => {
  if (!['BLOQUEADA', 'SEM_PAGAMENTO', 'DESLIGADO', 'SEM_ACESSO'].includes((erro as Error)?.message)) return false;
  window.sessionStorage.setItem(CHAVE_AVISO, textoDoErro(erro));
  await desconectar();
  return true;
};

/**
 * Na abertura do app: se a pessoa não quis manter conectado e o navegador foi fechado, sai da conta.
 * O que ainda não foi enviado continua no aparelho e vai quando ela entrar de novo.
 */
export const encerrarSessaoTemporaria = async (): Promise<void> => {
  const canal = abrirCanal();
  if (canal) canal.onmessage = (evento) => {
    if (evento.data === 'alguem-aberto' && window.sessionStorage.getItem(MARCA_SESSAO_ABERTA)) canal.postMessage('aberta');
  };
  if (window.localStorage.getItem(CHAVE_SESSAO_TEMPORARIA) !== '1' || !lerConta()) {
    window.sessionStorage.setItem(MARCA_SESSAO_ABERTA, '1');
    return;
  }
  if (window.sessionStorage.getItem(MARCA_SESSAO_ABERTA) || await perguntarOutrasAbas(canal)) {
    window.sessionStorage.setItem(MARCA_SESSAO_ABERTA, '1');
    return;
  }
  window.sessionStorage.setItem(CHAVE_AVISO, 'Por segurança, a conta foi fechada quando o navegador foi fechado. Entre de novo para continuar.');
  await desconectar();
  window.sessionStorage.setItem(MARCA_SESSAO_ABERTA, '1');
};

export const avisoDeSaida = (): string => window.sessionStorage.getItem(CHAVE_AVISO) ?? '';
export const esquecerAviso = (): void => window.sessionStorage.removeItem(CHAVE_AVISO);

/** A senha mudou em outro lugar ou o acesso foi retirado: pede para entrar de novo, sem mexer nos dados. */
nuvem.auth.onAuthStateChange((evento) => {
  if (evento === 'SIGNED_OUT' && lerConta()) guardarConta(null);
});

/** Na abertura: lista que sumiu ou estragou no aparelho é buscada de novo no banco, e não tratada como apagada. */
export const protegerListas = (): void => {
  const base = lerBase();
  if (!base) return;
  const perdidas = COMUNS.filter((item) => ler<unknown>(item.chave, null) === null);
  if (perdidas.length === 0) return;
  guardarBase({ ...base, ultimaRevisao: 0, primeira: true, resumos: Object.fromEntries(Object.entries(base.resumos).filter(([nome]) => !perdidas.some((item) => item.nome === nome))) });
  perdidas.forEach((item) => window.localStorage.setItem(item.chave, JSON.stringify(vazia(item))));
};
