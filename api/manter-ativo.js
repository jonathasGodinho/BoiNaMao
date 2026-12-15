// Chamada uma vez por dia pela Vercel (veja "crons" no vercel.json) para o Supabase grátis não pausar o banco.
const ENDERECO = process.env.VITE_SUPABASE_URL || 'https://rhhrlzstcybptyhyvagg.supabase.co';
const CHAVE_PUBLICA = process.env.VITE_SUPABASE_KEY || 'sb_publishable_tsxEoM3enLDNiweWH6XNbw_9u8lbEHz';

export default async function handler(req, res) {
  // Se a Vercel tiver CRON_SECRET, só ela pode chamar.
  const segredo = process.env.CRON_SECRET;
  if (segredo && req.headers.authorization !== `Bearer ${segredo}`) {
    res.status(401).json({ ok: false });
    return;
  }
  try {
    const resposta = await fetch(`${ENDERECO}/rest/v1/rpc/manter_ativo`, {
      method: 'POST',
      headers: { apikey: CHAVE_PUBLICA, 'content-type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(20000),
    });
    const corpo = await resposta.text();
    if (!resposta.ok) {
      console.error('manter-ativo falhou', resposta.status, corpo.slice(0, 300));
      res.status(502).json({ ok: false, status: resposta.status });
      return;
    }
    res.status(200).json({ ok: true, ultimoSinal: JSON.parse(corpo) });
  } catch (erro) {
    console.error('manter-ativo sem resposta', erro);
    res.status(502).json({ ok: false });
  }
}
