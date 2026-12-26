"use strict";
/* POST /api/resumo  {resumo, origem}
   O cliente tocou em "✅ Finalizar atendimento" no chat do site: o
   "Resumo pro lojista" gerado pelo Vini é guardado aqui (fila v1 em
   memória — ver _resumos.js) pro painel do lojista ler via polling
   (GET /api/resumos).

   AVISO IMEDIATO NO WHATSAPP: NÃO é feito aqui, de propósito. O envio
   oficial é da api-vini (webhook), que hoje só responde a quem manda
   mensagem (o token temporário da Meta expirou e não existe endpoint
   interno de envio pra reaproveitar). Criar um envio novo aqui
   duplicaria token/lógica da Meta — proibido pelo desenho do projeto.
   O aviso imediato hoje é o PAINEL (polling de 30s + destaque de
   resumo novo); o WhatsApp automático entra com o canal oficial. */
const { sendJson, originAllowed, applyCors, rateLimited, readJsonBody } = require("./_lib");
const { guardar, validarResumo } = require("./_resumos");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "POST") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "resumo-post", 30, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitos envios. Espera um pouquinho." });

  let body;
  try { body = await readJsonBody(req, 4000); }
  catch (_) { return sendJson(res, 413, { erro: "Envio grande demais." }); }

  const v = validarResumo(body && body.resumo);
  if (v.erro) return sendJson(res, 400, { erro: v.erro });

  const origem = String((body && body.origem) || "site").slice(0, 40);
  const item = guardar({ texto: v.texto, origem });
  return sendJson(res, 200, { ok: true, id: item.id });
};
