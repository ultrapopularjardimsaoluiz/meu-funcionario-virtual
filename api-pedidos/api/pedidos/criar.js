"use strict";
/* POST /api/pedidos/criar
   { itens:[{cod,qtd}], nome, email, cpf, endereco, entrega }
   entrega=false = retirada / combinar com a loja: endereço NÃO é
   exigido, frete 0 e o pedido nasce sem endereço (o painel mostra
   "Retirada / combinar com a loja"). Na retirada o endereço pode vir
   mesmo assim quando o MP o pede pra confirmar o pagamento — nesse
   caso ele vai SÓ ao MP, nunca pro token/painel.
   Preço SEMPRE do catálogo do servidor (_pedidos.js). Cria o Pix no
   Mercado Pago (Payments API, padrão SINA) e devolve QR + copia e cola
   + token assinado do pedido (o cliente guarda; é com ele que acompanha
   o status e que o painel lê o pedido). CPF/endereço vão só ao MP. */
const {
  pixConfigured, sendJson, originAllowed, applyCors, rateLimited,
  readJsonBody, validatePayerMinimal, validateAddress, payerHasAddress,
  PixNeedsAddressError, PixProviderError, mpErrorInfo, expirationIso,
} = require("../_lib");
const crypto = require("crypto");
const { itensValidos, totais, tokenDoPedido, numeroPedido } = require("../_pedidos");

const onlyDigits = (v) => String(v || "").replace(/\D/g, "");

async function criarPixPedido({ totalCents, itensTxt, payer, externalReference }) {
  const parts = String(payer.nome).replace(/ /g, " ").trim().split(/\s+/);
  const end = payer.endereco || {};
  /* Padrão SINA: sem endereço completo, o payer vai SEM address — a
     Payments API aceita (a SINA vende produto digital assim). Se o MP
     rejeitar pedindo endereço, vira PixNeedsAddressError e o front
     pede o endereço como passo extra (vale também pra retirada). */
  const comEndereco = payerHasAddress(end);
  const body = {
    transaction_amount: Number((totalCents / 100).toFixed(2)),
    description: "Inspired Fragrâncias — pedido " + itensTxt,
    payment_method_id: "pix",
    external_reference: externalReference,
    date_of_expiration: expirationIso(30),
    statement_descriptor: "INSPIRED",
    payer: {
      entity_type: "individual",
      email: String(payer.email).trim(),
      first_name: parts[0],
      last_name: parts.slice(1).join(" "),
      identification: { type: "CPF", number: onlyDigits(payer.cpf) },
      ...(comEndereco ? {
        address: {
          zip_code: onlyDigits(end.cep),
          street_name: String(end.rua).trim(),
          street_number: String(end.numero).trim(),
          neighborhood: String(end.bairro).trim(),
          city: String(end.cidade).trim(),
          federal_unit: String(end.uf || "").trim().toUpperCase(),
        },
      } : {}),
    },
  };
  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.MP_ACCESS_TOKEN,
      "Content-Type": "application/json",
      "X-Idempotency-Key": externalReference,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const info = mpErrorInfo(res.status, data);
    console.error("[pedidos/mp] criar falhou", info.diag, info.texts);
    if (!comEndereco && info.needsAddress) throw new PixNeedsAddressError(info.diag);
    throw new PixProviderError(info.diag);
  }
  const tx = (data.point_of_interaction && data.point_of_interaction.transaction_data) || {};
  return { id: String(data.id), qr_code: tx.qr_code || null, qr_code_base64: tx.qr_code_base64 || null };
}

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "POST") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "ped-criar", 10, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas tentativas. Espera um pouquinho e tenta de novo." });
  if (!pixConfigured())
    return sendJson(res, 503, { code: "PIX_NAO_CONFIGURADO", erro: "O pagamento por Pix ainda não foi ligado nesta loja." });

  let body;
  try { body = await readJsonBody(req); } catch (_) { return sendJson(res, 400, { erro: "Pedido inválido." }); }

  const itens = itensValidos(body && body.itens);
  if (!itens) return sendJson(res, 400, { erro: "Escolha pelo menos um perfume válido do catálogo." });

  const end = (body && body.endereco) || {};
  /* entrega === false: retirada / combinar com a loja — endereço não
     é exigido (pode vir só pro MP, se ele pedir) e o frete é 0. */
  const entrega = !body || body.entrega !== false;
  const payer = { nome: body.nome, email: body.email, cpf: body.cpf, endereco: end };
  const invalido = validatePayerMinimal(payer);
  if (invalido) return sendJson(res, 400, { erro: invalido });
  if (entrega) {
    const endInvalido = validateAddress(end);
    if (endInvalido) return sendJson(res, 400, { erro: "Endereço de entrega: " + endInvalido });
  }

  const { subtotalCents, freteCents, totalCents, descontoParCents } = totais(itens, entrega);
  const externalReference = "inspired_pedido_" + crypto.randomBytes(12).toString("hex");
  const itensTxt = itens.map((i) => i.cod + "×" + i.qtd).join(", ");

  try {
    const charge = await criarPixPedido({ totalCents, itensTxt, payer, externalReference });
    if (!charge.qr_code && !charge.qr_code_base64)
      return sendJson(res, 502, { erro: "O Pix foi criado sem QR Code. Tenta de novo em alguns minutos — nenhum valor foi cobrado." });
    const pedido = {
      pid: charge.id, itens, totalCents,
      nome: String(payer.nome).trim(),
      /* Retirada: endereco fica null no token (o painel mostra
         "Retirada / combinar com a loja"); endereço que veio só pro
         MP (passo extra) NUNCA é gravado aqui. */
      endereco: entrega ? {
        cep: onlyDigits(end.cep), rua: String(end.rua).trim(), numero: String(end.numero).trim(),
        bairro: String(end.bairro).trim(), cidade: String(end.cidade).trim(),
        uf: String(end.uf).trim().toUpperCase(),
        complemento: String(end.complemento || "").trim().slice(0, 80),
      } : null,
      entrega,
      status: "aguardando_pagamento",
      criadoEm: Date.now(),
    };
    return sendJson(res, 200, {
      numero: numeroPedido(pedido.pid),
      token: tokenDoPedido(pedido),
      qr_code: charge.qr_code, qr_code_base64: charge.qr_code_base64,
      subtotalCents, freteCents, totalCents, descontoParCents, entrega,
    });
  } catch (err) {
    if (err instanceof PixNeedsAddressError)
      return sendJson(res, 422, { code: "NEEDS_ADDRESS", diag: err.diag, erro: err.message });
    if (err instanceof PixProviderError)
      return sendJson(res, 502, { code: err.code, diag: err.diag, erro: err.message });
    console.error("[pedidos/criar]", err && err.message);
    return sendJson(res, 502, { erro: "Não conseguimos gerar o Pix agora. Tenta de novo em alguns minutos. Nenhum valor foi cobrado." });
  }
};
