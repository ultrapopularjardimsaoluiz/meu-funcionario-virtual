// Webhook do WhatsApp Cloud API (Meta) — liga o Vini ao número de teste.
// GET  = verificação do webhook (hub.challenge) usando WHATSAPP_VERIFY_TOKEN.
// POST = recebe mensagens, pede a resposta pro MESMO cérebro do site
//        (./_vini.js, modo demonstração) e devolve pelo Graph API.
// Env vars (Vercel): OPENROUTER_API_KEY (já existe), WHATSAPP_TOKEN,
// WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_VERIFY_TOKEN. Nenhum segredo no código.
// DIAGNÓSTICO 27/12/2026 (sessão do token): adicionados logs de depuração —
// (a) no POST: quantas mensagens/statuses vieram em cada payload;
// (b) no envio: imprime o corpo INTEIRO da resposta da Meta (inclui o
// messages[0].id do envio aceito) e marca explicitamente "FALHOU" quando
// a Meta aceita (HTTP 200) mas não devolve id de mensagem.
const { gerarResposta } = require('./_vini');

const GRAPH_VERSAO = 'v27.0';
const LIMITE_DIA = 15;              // mesmo espírito do /api/chat: 15 msgs/dia por pessoa
const MAX_ENTRADA = 500;            // caracteres aceitos da mensagem do cliente
const MAX_RESPOSTA = 1000;          // caracteres da resposta (WhatsApp aceita até 4096)

// Memória simples POR INSTÂNCIA serverless: limite diário e histórico curto.
// Limitação conhecida: a Vercel pode trocar de instância e zerar os dois —
// serve como freio de custo no teste, não como controle definitivo.
const contagem = new Map(); // numero -> {dia, n}
const historicos = new Map(); // numero -> [{role, content}]

const BASE_DEMO = [
  'Esta conversa é um TESTE no número de demonstração do Meu Funcionário Virtual.',
  'O Vini é o atendente virtual criado pelo Luis: na loja de verdade, ele atende os clientes no WhatsApp 24 horas, responde as perguntas repetidas (horário, endereço, preço, entrega) usando só os dados cadastrados daquela loja, anota pedidos e chama o dono quando não sabe responder.',
  'Nesta demonstração ainda NÃO há uma loja real conectada: se perguntarem preço ou estoque de um produto específico, explique com simpatia que é uma demonstração e que, numa loja conectada, ele responderia com os dados reais cadastrados dela — e ofereça mostrar como o Vini funciona.',
  'Planos reais do Meu Funcionário Virtual: instalação de R$ 297 (uma única vez); Básico R$ 97/mês; Profissional R$ 149/mês; Profissional + Agente Pessoal R$ 249/mês. A mensalidade só começa no 2º mês e não tem fidelidade.',
  'Quem quiser saber mais ou ter o Vini na própria loja: site meufuncionariovirtual.com.br ou falar direto com o Luis.',
  'Atendimento do Vini: 24 horas, todos os dias.'
].join('\n');

function dentroDoLimite(numero) {
  const dia = new Date().toISOString().slice(0, 10);
  const c = contagem.get(numero);
  if (!c || c.dia !== dia) { contagem.set(numero, { dia, n: 1 }); return true; }
  if (c.n >= LIMITE_DIA) return false;
  c.n++;
  return true;
}

async function enviarWhatsApp(para, texto) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    console.error('[webhook] WHATSAPP_TOKEN ou WHATSAPP_PHONE_NUMBER_ID ausente — resposta não enviada. tokenExiste=' + !!token + ' phoneIdExiste=' + !!phoneId);
    return false;
  }
  try {
    console.log('[webhook] DEBUG tokenLen=' + String(token||'').length + ' ini=' + String(token||'').slice(0,6) + ' fim=' + String(token||'').slice(-4) + ' phoneId=' + phoneId);
    const r = await fetch('https://graph.facebook.com/' + GRAPH_VERSAO + '/' + phoneId + '/messages', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: para,
        type: 'text',
        text: { body: String(texto).slice(0, MAX_RESPOSTA) }
      })
    });
    if (!r.ok) {
      const detalhe = await r.text().catch(() => '');
      console.error('[webhook] Graph API respondeu ' + r.status + ': ' + detalhe.slice(0, 300));
      return false;
    }
    const corpo = await r.text().catch(() => '');
    console.log('[webhook] ENVIO RESPOSTA META (corpo inteiro): ' + corpo);
    // Diagnóstico: HTTP 200 sem messages[0].id = a Meta "aceitou" o POST mas
    // não gerou mensagem nenhuma (aceite vazio) — deixar isso gritante no log.
    let idEnvio = null;
    try { const j = JSON.parse(corpo); idEnvio = j && j.messages && j.messages[0] && j.messages[0].id; } catch (e) { /* corpo não-JSON */ }
    if (idEnvio) {
      console.log('[webhook] ENVIO OK id=' + idEnvio + ' para=' + para);
    } else {
      console.error('[webhook] FALHOU: Meta respondeu HTTP ' + r.status + ' mas SEM id de mensagem — corpo: ' + corpo.slice(0, 500));
    }
    return !!idEnvio;
  } catch (e) {
    console.error('[webhook] Falha ao enviar pelo Graph API:', e && e.message);
    return false;
  }
}

async function responderMensagem(de, textoCliente) {
  if (!dentroDoLimite(de)) {
    console.log('[webhook] Limite diário atingido para ' + de + ' — sem resposta automática.');
    return;
  }
  const historico = historicos.get(de) || [];
  let resposta;
  try {
    resposta = await gerarResposta({
      pergunta: String(textoCliente).slice(0, MAX_ENTRADA),
      nicho: 'perfumaria',
      loja: 'Inspired Fragrâncias (loja de teste)',
      base: BASE_DEMO,
      historico,
      catalogoInspired: true
    });
  } catch (e) {
    console.error('[webhook] IA falhou para ' + de + ':', e && e.message);
    resposta = 'Oi! Aqui é o Vini 🤖 Tive uma instabilidade rápida agora — pode repetir a pergunta, por favor?';
  }
  const ok = await enviarWhatsApp(de, resposta);
  if (ok) {
    historico.push(
      { role: 'user', content: String(textoCliente).slice(0, 300) },
      { role: 'assistant', content: resposta.slice(0, 300) }
    );
    historicos.set(de, historico.slice(-8));
  }
}

module.exports = async (req, res) => {
  // ===== Verificação do webhook (Meta chama uma vez, ao configurar) =====
  if (req.method === 'GET') {
    const q = req.query || {};
    const mode = q['hub.mode'];
    const token = q['hub.verify_token'];
    const challenge = q['hub.challenge'];
    if (mode === 'subscribe' && process.env.WHATSAPP_VERIFY_TOKEN && token === process.env.WHATSAPP_VERIFY_TOKEN) {
      return res.status(200).send(String(challenge || ''));
    }
    console.error('[webhook] Verificação recusada (mode=' + mode + ').');
    return res.status(403).end();
  }

  if (req.method !== 'POST') return res.status(405).end();

  // ===== Mensagens recebidas =====
  // Sempre 200 no final: a Meta reenvia (e pode punir) se receber erro.
  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
    if (!body || body.object !== 'whatsapp_business_account') return res.status(200).end();

    const entradas = Array.isArray(body.entry) ? body.entry : [];
    for (const entry of entradas) {
      const changes = Array.isArray(entry && entry.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = (change && change.value) || {};
        const mensagens = Array.isArray(value.messages) ? value.messages : [];
        const statuses = Array.isArray(value.statuses) ? value.statuses : [];
        // Diagnóstico 27/12: loga TODO payload que chega — inclusive os só de
        // statuses (entregue/lida/erro das NOSSAS respostas), que antes eram
        // ignorados em silêncio e escondiam falhas de entrega da Meta.
        console.log('[webhook] POST recebido: field=' + (change && change.field) + ' mensagens=' + mensagens.length + ' statuses=' + statuses.length);
        for (const st of statuses) {
          console.log('[webhook] STATUS: ' + JSON.stringify(st).slice(0, 600));
        }
        for (const msg of mensagens) {
          try {
            if (!msg || msg.type !== 'text' || !msg.from || !msg.text || !msg.text.body) continue;
            await responderMensagem(msg.from, msg.text.body);
          } catch (e) {
            console.error('[webhook] Erro tratando uma mensagem:', e && e.message);
          }
        }
      }
    }
  } catch (e) {
    console.error('[webhook] Payload inesperado:', e && e.message);
  }
  return res.status(200).end();
};
