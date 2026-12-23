// Vini IA — endpoint serverless (Vercel). Chave só em env var OPENROUTER_API_KEY.
const hits = new Map(); // ip -> {dia, n}  (limite simples por instância)
const LIMITE = 15;
const ORIGENS = ['https://meufuncionariovirtual.com.br', 'https://www.meufuncionariovirtual.com.br', 'https://inspiredfragrancias.com.br', 'https://www.inspiredfragrancias.com.br'];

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

  const { pergunta, nicho, loja, base, historico, contextoLoja, modoSite } = req.body || {};
  if (!pergunta || String(pergunta).length > 300) return res.status(400).json({ erro: 'pergunta' });
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({ erro: 'sem-chave' });

  /* ===== Modo assistente do lojista (painel) =====
     Replicável pra qualquer lojista: é o MESMO endpoint pra todos.
     O que muda por loja é só o campo `contextoLoja` — um texto curto que o
     painel daquela loja monta na hora (estoque, falta, meta, vendas).
     Sem contextoLoja, segue o modo demo de atendimento ao cliente (abaixo). */
  const ctx = contextoLoja ? String(contextoLoja).slice(0, 4000) : '';
  /* ===== Modo atendimento do site MFV (mini-chat do Vini flutuante) =====
     A home manda modoSite:true + base com os fatos oficiais do produto
     (planos, preços, piloto, instalação, prazos honestos). */
  const site = modoSite ? String(base || '').slice(0, 4000) : '';
  const system = site ? [
    'Você é o Vini, atendente virtual do site Meu Funcionário Virtual. Quem fala com você é um lojista interessado em ter o Vini atendendo na loja dele.',
    'Explique o produto SOMENTE com as INFORMAÇÕES OFICIAIS abaixo. Nunca invente preço, prazo, condição ou recurso que não esteja nelas.',
    'Seja honesto sobre prazos: a conexão do WhatsApp real depende da ativação/aprovação da Meta e o produto está em fase piloto — nunca prometa data fechada de ativação.',
    'Quando a pessoa quiser contratar, ou a dúvida fugir das informações oficiais, ofereça falar com o Luis (o criador) no WhatsApp — é só tocar no atalho "Falar com o Luis" aqui do chat.',
    'Responda curto, simpático e direto, em português brasileiro, no máximo 4 frases.',
    'INFORMAÇÕES OFICIAIS:\n' + site
  ].join('\n') : ctx ? [
    'Você é o Vini, assistente do LOJISTA dono da loja ' + (loja || 'desta loja') + ' (demonstração). Quem fala com você é o dono, não um cliente.',
    'Responda SOMENTE com os dados do CONTEXTO DA LOJA abaixo (estoque, falta, metas, vendas). Nunca invente produto, quantidade, preço ou meta que não esteja no contexto.',
    'Se a resposta não estiver no contexto, diga com sinceridade que esse dado não está no painel agora — não invente nada.',
    'Perguntas sobre pedir/repor produtos se referem à lista de falta do contexto (estoque abaixo do giro do dia).',
    'Responda curto, direto e simpático, em português brasileiro, no máximo 4 frases. Pode usar listas curtas com "·" quando ajudar.',
    'CONTEXTO DA LOJA:\n' + ctx
  ].join('\n') : [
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
