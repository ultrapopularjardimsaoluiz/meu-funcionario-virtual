"use strict";
/* POST /api/webhooks/mercadopago
   Recebe a notificação, NÃO confia no corpo: valida consultando a
   API do Mercado Pago. Sem banco nesta versão — a confirmação que
   vale pro painel é o polling em /api/pix/status; o webhook serve
   como registro/conferência (log mínimo, sem dado pessoal).
   ATENÇÃO: a conta Mercado Pago é a central do Luis. Se o app do
   Mercado Pago só aceita uma URL de webhook, NÃO trocar a URL de
   outro projeto dele (SINA/CriaFácil) sem testar — esta cobrança
   funciona sem webhook, só com o polling. */
const { pixConfigured, sendJson, rateLimited, readJsonBody, fetchPayment,
  parseExternalReference } = require("../_lib");

module.exports = async function handler(req, res) {
  if (req.method !== "POST")
    return sendJson(res, 405, { erro: "Método não permitido." });
  if (rateLimited(req, "webhook", 300, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas notificações." });

  let body = {};
  try { body = await readJsonBody(req); } catch (_) { body = {}; }
  const url = new URL(req.url || "/", "http://localhost");
  const dataId =
    (body && body.data && body.data.id) ||
    (body && body.id) ||
    url.searchParams.get("data.id") ||
    url.searchParams.get("id");
  const type = (body && (body.type || body.topic)) || url.searchParams.get("type") || "";

  if (dataId && pixConfigured()) {
    try {
      const order = await fetchPayment(String(dataId));
      const ref = parseExternalReference(order.externalReference);
      // Log mínimo: tipo, id, status confirmado no provedor, loja e
      // produto. Sem CPF/CNPJ/email.
      console.log("[mfv/webhook]", JSON.stringify({
        type: String(type).slice(0, 40), id: order.id, status: order.status,
        produto: ref ? ref.produto : null, idLoja: ref ? ref.idLoja : null,
      }));
    } catch (err) {
      console.error("[mfv/webhook] validar falhou", err && err.message);
    }
  } else {
    console.log("[mfv/webhook] notificação sem id ou Pix não configurado");
  }
  // 200 rápido sempre: quem libera é o polling consultando o MP.
  return sendJson(res, 200, { ok: true });
};
