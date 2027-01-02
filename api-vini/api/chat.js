// Vini IA — endpoint serverless (Vercel). Chave só em env var OPENROUTER_API_KEY.
// O cérebro (prompt + OpenRouter) mora em ./_vini.js, compartilhado com o
// webhook do WhatsApp — aqui ficam só CORS, limite e a parte HTTP.
const { gerarResposta } = require('./_vini');
const hits = new Map(); // ip -> {dia, n}  (limite simples por instância)
const LIMITE = 15;
const ORIGENS = ['https://meufuncionariovirtual.com.br', 'https://www.meufuncionariovirtual.com.br', 'https://inspiredfragrancias.com.br', 'https://www.inspiredfragrancias.com.br', 'https://ultrapopularjardimsaoluiz.github.io'];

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

  const { pergunta, nicho, loja, base, historico, contextoLoja, modoSite, catalogoInspired, catalogoUltra, produtos } = req.body || {};
  if (!pergunta || String(pergunta).length > 300) return res.status(400).json({ erro: 'pergunta' });
  if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({ erro: 'sem-chave' });

  try {
    const texto = await gerarResposta({ pergunta, nicho, loja, base, historico, contextoLoja, modoSite, catalogoInspired, catalogoUltra, produtos });
    return res.status(200).json({ resposta: texto });
  } catch (e) {
    return res.status(502).json({ erro: 'ia' });
  }
};
