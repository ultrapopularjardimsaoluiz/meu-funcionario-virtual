// Vini IA — endpoint serverless (Vercel). Chave só em env var OPENROUTER_API_KEY.
const hits = new Map(); // ip -> {dia, n}  (limite simples por instância)
const LIMITE = 15;
const ORIGENS = ['https://meufuncionariovirtual.com.br', 'https://www.meufuncionariovirtual.com.br'];

function cors(req, res) {
  const o = req.headers.origin || '';
  if (ORIGENS.includes(o)) res.setHeader('Access-Control-Allow-Origin', o);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  return ORIGENS.includes(o);
}

module.exports = async (req, res) => {
  const origemOk = cors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST' || !origemOk) return res.status(403).json({ erro: 'origem' });

  const ip = (req.headers['x-forwarded-for'] || 'sem-ip').split(',')[0].trim();
  const dia = new Date().toISOString().slice(0, 10);
  const h = hits.get(ip);
  if (!h || h.dia !== dia) hits.set(ip, { dia, n: 1 });
  else if (h.n >= LIMITE) return res.status(429).json({ erro: 'limite', limite: LIMITE });
  else h.n++;

  const { pergunta, nicho, loja, base, historico } = req.body || {};
  if (!pergunta || String(pergunta).length > 300) return res.status(400).json({ erro: 'pergunta' });
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({ erro: 'sem-chave' });

  const system = [
    'Você é o Vini, atendente virtual simpático de uma loja de exemplo (demonstração) do ramo: ' + (nicho || 'comércio') + '.',
    'Loja de exemplo: ' + (loja || 'Loja de exemplo') + '. Valores e horários são de exemplo.',
    'Use só as informações da base abaixo. Se não souber, diga que já chamou o dono pra responder pessoalmente — nunca invente preço, prazo ou estoque.',
    'Saúde: nunca diagnostique, indique medicamento ou dose; chame o farmacêutico/responsável. Bebida alcoólica: só maiores de 18. Suplemento: não prometa resultado. Conserto: preço fechado só após avaliação.',
    'Responda curto, como WhatsApp, em português brasileiro, no máximo 3 frases.',
    'BASE DO NICHO:\n' + String(base || '').slice(0, 4000)
  ].join('\n');

  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.OPENROUTER_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.VINI_MODELO || 'openai/gpt-4o-mini',
        max_tokens: 220,
        temperature: 0.4,
        messages: [
          { role: 'system', content: system + '\nUse o histórico da conversa: respostas curtas do cliente (ex.: "minha esposa", "para presente", "sim") continuam o assunto anterior. Nunca trate continuação como pergunta nova.' },
          ...(Array.isArray(historico) ? historico.slice(-8).filter(m => m && (m.role === 'user' || m.role === 'assistant') && m.content).map(m => ({ role: m.role, content: String(m.content).slice(0, 300) })) : []),
          { role: 'user', content: String(pergunta) }
        ]
      })
    });
    if (!r.ok) return res.status(502).json({ erro: 'ia' });
    const j = await r.json();
    const texto = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!texto) return res.status(502).json({ erro: 'ia' });
    return res.status(200).json({ resposta: texto.trim() });
  } catch (e) {
    return res.status(502).json({ erro: 'ia' });
  }
};
