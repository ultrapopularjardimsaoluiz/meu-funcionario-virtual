"use strict";
/* POST /api/admin/avancar { token, para }
   O PAINEL do lojista avança o status do pedido: pago -> separando ->
   concluido. Exige o token do pedido (que só quem comprou e o painel
   que leu o QR/link têm) e a ordem é validada no servidor: status só
   anda pra frente, um passo por vez. Devolve o token novo — é ele que
   o cliente usa pra acompanhar (o painel mostra o link/QR atualizado). */
const { pixConfigured, sendJson, originAllowed, applyCors, rateLimited, readJsonBody } = require("../_lib");
const { lerToken, tokenDoPedido, sincronizar, visaoPublica, STATUS_ORDEM } = require("../_pedidos");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "POST") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "ped-avancar", 60, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas tentativas. Espera um pouquinho." });
  if (!pixConfigured())
    return sendJson(res, 503, { code: "PIX_NAO_CONFIGURADO", erro: "O pagamento por Pix ainda não foi ligado nesta loja." });

  let body;
  try { body = await readJsonBody(req); } catch (_) { return sendJson(res, 400, { erro: "Pedido inválido." }); }
  const p0 = lerToken(body && body.token);
  if (!p0) return sendJson(res, 400, { erro: "Pedido não encontrado." });
  const p = await sincronizar(p0);

  const para = String((body && body.para) || "");
  const iAtual = STATUS_ORDEM.indexOf(p.status);
  const iPara = STATUS_ORDEM.indexOf(para);
  if (iPara < 0 || para === "cancelado" || iPara !== iAtual + 1 || p.status === "aguardando_pagamento")
    return sendJson(res, 400, { erro: "Esse pedido ainda não pode avançar pra esse status." });

  const novo = { ...p, status: para };
  return sendJson(res, 200, { pedido: visaoPublica(novo), token: tokenDoPedido(novo) });
};
