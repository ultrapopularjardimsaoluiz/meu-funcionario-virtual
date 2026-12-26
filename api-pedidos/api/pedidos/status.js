"use strict";
/* GET /api/pedidos/status?token=<token do pedido>
   Lê o pedido do token assinado, confere o pagamento NO Mercado Pago
   (nunca confia no cliente) e devolve a visão pública + um token novo
   se o status tiver andado (ex.: aguardando -> pago). */
const { pixConfigured, sendJson, originAllowed, applyCors, rateLimited } = require("../_lib");
const { lerToken, tokenDoPedido, sincronizar, visaoPublica } = require("../_pedidos");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "GET") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "ped-status", 180, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas consultas. Espera um pouquinho." });
  if (!pixConfigured())
    return sendJson(res, 503, { code: "PIX_NAO_CONFIGURADO", erro: "O pagamento por Pix ainda não foi ligado nesta loja." });

  const url = new URL(req.url || "/", "http://localhost");
  const token = (url.searchParams.get("token") || "").trim();
  const p = lerToken(token);
  if (!p) return sendJson(res, 400, { erro: "Pedido não encontrado. Confere o número/link do pedido." });

  const atualizado = await sincronizar(p);
  const out = { pedido: visaoPublica(atualizado) };
  if (atualizado.status !== p.status) out.token = tokenDoPedido(atualizado);
  return sendJson(res, 200, out);
};
