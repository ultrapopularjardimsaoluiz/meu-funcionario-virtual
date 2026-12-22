"use strict";
/* GET /api/pix/status?id=<payment id>
   Consulta o Mercado Pago no servidor. Só com pagamento aprovado
   (e valor batendo com o produto do external_reference) devolve
   token de liberação assinado, que carrega loja + produto — é com
   ele que o painel marca a loja certa como EM DIA. "Já paguei"
   do cliente não vale: quem confirma é o provedor. */
const {
  PRODUCTS, pixConfigured, sendJson, originAllowed, applyCors, rateLimited,
  fetchPayment, parseExternalReference, issueUnlockToken,
} = require("../_lib");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "GET")
    return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req))
    return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "status", 120, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas consultas. Espera um pouquinho." });
  if (!pixConfigured())
    return sendJson(res, 503, {
      code: "PIX_NAO_CONFIGURADO",
      erro: "A cobrança real será ativada na conta central do Luis.",
    });

  const url = new URL(req.url || "/", "http://localhost");
  const id = (url.searchParams.get("id") || "").trim();
  if (!id || id.length > 80)
    return sendJson(res, 400, { erro: "Falta o código do pagamento." });

  try {
    const order = await fetchPayment(id);
    const ref = parseExternalReference(order.externalReference);
    if (!ref)
      return sendJson(res, 404, { erro: "Pagamento não encontrado." });
    if (order.status !== "approved")
      return sendJson(res, 200, { status: order.status, produto: ref.produto, idLoja: ref.idLoja });
    if (order.amountCents < PRODUCTS[ref.produto].amountCents)
      return sendJson(res, 200, { status: "pending", produto: ref.produto, idLoja: ref.idLoja });
    return sendJson(res, 200, {
      status: "approved",
      produto: ref.produto,
      idLoja: ref.idLoja,
      unlock_token: issueUnlockToken(order.id, ref.produto, ref.idLoja),
    });
  } catch (err) {
    console.error("[mfv/pix/status]", err && err.message);
    return sendJson(res, 502, {
      erro: "Não conseguimos confirmar o pagamento agora. Se você já pagou, espera um minuto e toca em verificar de novo.",
    });
  }
};
