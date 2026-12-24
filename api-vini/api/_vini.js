// Cérebro compartilhado do Vini — usado pelo /api/chat (site/painel) e pelo
// /api/webhook (WhatsApp). A lógica de prompt e a chamada ao OpenRouter vivem
// SÓ aqui, pra o Vini responder do mesmo jeito em todos os canais.
// Chave somente na env var OPENROUTER_API_KEY (Vercel). Arquivo com "_" na
// frente não vira rota na Vercel.

function montarSystem({ nicho, loja, base, contextoLoja, modoSite }) {
  /* ===== Modo assistente do lojista (painel) =====
     O que muda por loja é só o campo `contextoLoja` — um texto curto que o
     painel daquela loja monta na hora (estoque, falta, meta, vendas). */
  const ctx = contextoLoja ? String(contextoLoja).slice(0, 4000) : '';
  /* ===== Modo atendimento do site MFV (mini-chat do Vini flutuante) =====
     A home manda modoSite:true + base com os fatos oficiais do produto
     (planos, preços, piloto, instalação, prazos honestos). */
  const site = modoSite ? String(base || '').slice(0, 4000) : '';
  return site ? [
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
}

// Gera a resposta do Vini. Lança erro se a IA falhar ou a chave não existir —
// quem chama decide o que fazer (chat.js devolve 502/503; webhook só registra).
async function gerarResposta({ pergunta, nicho, loja, base, historico, contextoLoja, modoSite }) {
  if (!process.env.OPENROUTER_API_KEY) throw new Error('sem-chave');
  const system = montarSystem({ nicho, loja, base, contextoLoja, modoSite });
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
  if (!r.ok) throw new Error('ia-http-' + r.status);
  const j = await r.json();
  const texto = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (!texto) throw new Error('ia-vazia');
  return texto.trim();
}

module.exports = { gerarResposta, montarSystem };
