"use strict";
/* POST /api/pedidos/comprovante { imagem (base64 ou data URL), nomeArquivo? }
   O Vini LÊ o comprovante de Pix que o cliente anexou (foto ou print),
   usando o modelo de visão da OpenRouter (a mesma chave do chat).
   Devolve o que conseguiu ler: valor, data/hora, pagador, recebedor,
   código da transação e se PARECE um comprovante de Pix.
   ⚠️ HONESTIDADE: isto é uma conferência de apoio — NÃO é a confirmação
   do pagamento. Quem aprova o pedido é o status do Mercado Pago
   (status.js consulta o provedor). Comprovante falso bem feito pode
   enganar a leitura; o dinheiro de verdade é o do extrato/MP. */
const { sendJson, originAllowed, applyCors, rateLimited, readJsonBody } = require("../_lib");

const PROMPT = [
  "Você recebe a imagem de um suposto comprovante de pagamento Pix brasileiro.",
  "Extraia SOMENTE o que estiver legível na imagem, sem inventar nada.",
  "Responda APENAS com um JSON válido, sem texto antes ou depois, neste formato:",
  '{"comprovante": true/false, "valor": 0.00, "data": "texto da data/hora como está na imagem ou null", "pagador": "nome ou null", "recebedor": "nome ou null", "transacao": "código/id da transação ou null"}',
  "comprovante = true somente se a imagem for mesmo um comprovante/recibo de Pix (tem valor, data e identificação da transação).",
  "valor = número decimal com ponto (ex.: 135.00). Se não houver valor legível, use null.",
  "Se a imagem não for um comprovante, devolva comprovante=false e os demais campos null.",
].join("\n");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "POST") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "ped-comp", 12, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas tentativas. Espera um pouquinho e tenta de novo." });
  if (!process.env.OPENROUTER_API_KEY)
    return sendJson(res, 503, { code: "VISAO_NAO_CONFIGURADA", erro: "A leitura de comprovante ainda não foi ligada nesta loja." });

  let body;
  try { body = await readJsonBody(req, 7 * 1024 * 1024); } catch (_) { return sendJson(res, 400, { erro: "Imagem inválida ou muito grande." }); }
  let img = String((body && body.imagem) || "");
  if (!img) return sendJson(res, 400, { erro: "Manda a foto do comprovante." });
  if (!img.startsWith("data:")) img = "data:image/jpeg;base64," + img;
  if (img.length > 6 * 1024 * 1024)
    return sendJson(res, 400, { erro: "Imagem muito grande. Tira uma foto mais leve ou um print." });

  try {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.OPENROUTER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.VINI_MODELO_VISAO || "openai/gpt-4o-mini",
        max_tokens: 300,
        temperature: 0,
        messages: [{
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            { type: "image_url", image_url: { url: img } },
          ],
        }],
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!r.ok) throw new Error("visao-http-" + r.status);
    const j = await r.json();
    const texto = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!texto) throw new Error("visao-vazia");
    const m = String(texto).match(/\{[\s\S]*\}/);
    if (!m) throw new Error("visao-sem-json");
    const dados = JSON.parse(m[0]);
    return sendJson(res, 200, {
      comprovante: Boolean(dados.comprovante),
      valor: typeof dados.valor === "number" ? dados.valor : null,
      data: dados.data || null,
      pagador: dados.pagador || null,
      recebedor: dados.recebedor || null,
      transacao: dados.transacao || null,
      aviso: "Leitura automática do comprovante — a confirmação oficial é a do Mercado Pago.",
    });
  } catch (err) {
    console.error("[pedidos/comprovante]", err && err.message);
    return sendJson(res, 502, { erro: "Não consegui ler esse comprovante agora. Confere se a foto está nítida e tenta de novo." });
  }
};
