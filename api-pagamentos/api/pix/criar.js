"use strict";
/* POST /api/pix/criar
   {produto, idLoja, nome, email, tipo: "pf"|"pj", documento}
   (aceita também cpf/cnpj no lugar de documento, por compatibilidade)
   Preço definido no servidor (api/_lib.js PRODUCTS) — o valor
   NUNCA vem do cliente. A cobrança cai na conta central do Luis.
   Retorna {id, qr_code, qr_code_base64}. Sem env configurada,
   responde 503 PIX_NAO_CONFIGURADO e o painel mostra o aviso de
   demonstração — nunca um Pix falso. */
const {
  PRODUCTS, pixConfigured, sendJson, originAllowed, applyCors, rateLimited,
  readJsonBody, validatePayer, sanitizeLojaId, PixProviderError,
  createPixPayment,
} = require("../_lib");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "POST")
    return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req))
    return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "criar", 10, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas tentativas. Espera um pouquinho e tenta de novo." });
  if (!pixConfigured())
    return sendJson(res, 503, {
      code: "PIX_NAO_CONFIGURADO",
      erro: "A cobrança real será ativada na conta central do Luis.",
    });

  let body;
  try { body = await readJsonBody(req); }
  catch (_) { return sendJson(res, 400, { erro: "Pedido inválido." }); }

  const produto = body && body.produto;
  if (!PRODUCTS[produto])
    return sendJson(res, 400, { erro: "Produto inválido." });

  const idLoja = sanitizeLojaId(body && body.idLoja);
  if (!idLoja)
    return sendJson(res, 400, { erro: "Loja não identificada." });

  const tipo = body && body.tipo === "pj" ? "pj" : "pf";
  const payer = {
    nome: body.nome, email: body.email, tipo,
    documento: (body && (body.documento || (tipo === "pj" ? body.cnpj : body.cpf))),
  };
  const invalid = validatePayer(payer);
  if (invalid) return sendJson(res, 400, { erro: invalid });

  try {
    const charge = await createPixPayment({ produto, idLoja, payer });
    if (!charge.qr_code && !charge.qr_code_base64)
      return sendJson(res, 502, { erro: "O Pix foi criado sem QR Code. Tenta de novo em alguns minutos — nenhum valor foi cobrado." });
    return sendJson(res, 200, {
      id: charge.id, status: charge.status, produto, idLoja,
      qr_code: charge.qr_code, qr_code_base64: charge.qr_code_base64,
    });
  } catch (err) {
    if (err instanceof PixProviderError)
      return sendJson(res, 502, { code: err.code, diag: err.diag, erro: err.message });
    console.error("[mfv/pix/criar]", err && err.message);
    return sendJson(res, 502, {
      erro: (err && err.message) ||
        "Não conseguimos gerar o Pix agora. Tente de novo em alguns minutos. Nenhum valor foi cobrado.",
    });
  }
};
