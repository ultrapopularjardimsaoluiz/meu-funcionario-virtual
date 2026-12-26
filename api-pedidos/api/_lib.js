"use strict";
/* API-PEDIDOS — backend Pix (herdado da SINA, provado) (Mercado Pago Payments API clássica). SOMENTE
   servidor. POST /v1/payments (payment_method_id pix) -> QR em
   point_of_interaction.transaction_data; pago = status approved.
   Trocado da Orders API em 18/12/2026 porque ela exigiu endereço
   completo do pagador no teste real do Luis; a Payments API pede
   só email + CPF. Endereço vira último recurso (passo 2). Nenhum
   segredo aqui: MP_ACCESS_TOKEN e UNLOCK_SECRET vêm da Vercel. */
const crypto = require("crypto");

const API = "https://api.mercadopago.com";

/* Preços SÓ no servidor. O cliente manda o produto, nunca o valor. */
const PRODUCTS = {
  tarot3: { amountCents: 790, description: "MFV — produto" },
  tarot5: { amountCents: 1990, description: "SINA — Tarô do amor, 5 cartas" },
  signos: { amountCents: 990, description: "SINA — combinação de signos completa" },
  mapa: { amountCents: 1490, description: "SINA — mapa astral e numerologia completos" },
  /* Order bump do Mapa: mapa + compatibilidade num Pix só (14,90+9,90). */
  mapa_combo: { amountCents: 2480, description: "SINA — mapa astral + compatibilidade de signos" },
};

function pixConfigured() {
  return Boolean(process.env.MP_ACCESS_TOKEN && process.env.UNLOCK_SECRET);
}
function mpToken() {
  const t = process.env.MP_ACCESS_TOKEN;
  if (!t) throw new Error("MP_ACCESS_TOKEN não configurado.");
  return t;
}

/* ---------- respostas / CORS / rate limit ---------- */
function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}
/* CORS restrito ao próprio domínio: navegador de outro site não chama
   a API. Sem Origin (curl, webhook) passa; localhost passa pra teste. */
/* Origens dos sites do Luis (a API vive noutro domínio Vercel, então
   a comparação com o host não serve — lista explícita). */
const ORIGENS_LOJAS = [
  "inspiredfragrancias.com.br", "www.inspiredfragrancias.com.br",
  "meufuncionariovirtual.com.br", "www.meufuncionariovirtual.com.br",
];
function originAllowed(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return true;
  try {
    const o = new URL(origin);
    if (o.hostname === "localhost" || o.hostname === "127.0.0.1") return true;
    return ORIGENS_LOJAS.includes(o.hostname);
  } catch (_) {
    return false;
  }
}
function applyCors(req, res) {
  const origin = req.headers && req.headers.origin;
  if (origin && originAllowed(req)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
}
/* Rate limit simples por IP, em memória (por instância serverless —
   suficiente pra segurar abuso bobo; não é defesa completa). */
const hits = new Map();
function rateLimited(req, bucket, max, windowMs) {
  const fwd = String((req.headers && req.headers["x-forwarded-for"]) || "");
  const ip = fwd.split(",")[0].trim() || (req.socket && req.socket.remoteAddress) || "?";
  const key = bucket + ":" + ip;
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > max;
}
async function readJsonBody(req, maxBytes) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) {
    try { return JSON.parse(req.body); } catch (_) { return {}; }
  }
  const limite = maxBytes || 64 * 1024;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limite) throw new Error("body grande demais");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch (_) { return {}; }
}

/* ---------- validação do pagador (lição da CriaFácil) ----------
   Tentativa mínima: nome completo + email + CPF. Endereço só como
   passo 2, se o Mercado Pago rejeitar a criação sem ele. CPF e
   endereço vão só ao Mercado Pago; nunca são logados nem gravados. */
const onlyDigits = (v) => String(v || "").replace(/\D/g, "");
function isValidCpf(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (const pos of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < pos; i++) sum += Number(cpf[i]) * (pos + 1 - i);
    if (((sum * 10) % 11) % 10 !== Number(cpf[pos])) return false;
  }
  return true;
}
/* Nome completo real: aceita caixa baixa, partículas (de/da/do/dos/
   das), sobrenome curto (Sá, Li) e hífen/apóstrofo. Só exige pelo
   menos dois pedaços com letras — "Luis Alberto de jesus" passa. */
function isFullName(value) {
  const tokens = String(value || "")
    .replace(/\u00a0/g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t));
  return tokens.length >= 2;
}
function validatePayerMinimal(p) {
  if (!isFullName(p && p.nome))
    return "Escreva seu nome completo (nome e sobrenome) para gerar o Pix.";
  const email = String((p && p.email) || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Confira o email: ele parece incompleto.";
  if (!isValidCpf(p && p.cpf)) return "Confira o CPF: ele parece incompleto ou inválido.";
  return null;
}
function payerHasAddress(p) {
  if (!p) return false;
  return (
    onlyDigits(p.cep).length === 8 &&
    Boolean(String(p.rua || "").trim()) &&
    Boolean(String(p.numero || "").trim()) &&
    Boolean(String(p.bairro || "").trim()) &&
    Boolean(String(p.cidade || "").trim()) &&
    /^[A-Za-z]{2}$/.test(String(p.uf || "").trim())
  );
}
function validateAddress(p) {
  if (onlyDigits(p && p.cep).length !== 8) return "Confira o CEP (8 números).";
  if (!String((p && p.rua) || "").trim()) return "Escreva a rua do endereço.";
  if (!String((p && p.numero) || "").trim()) return "Escreva o número do endereço.";
  if (!String((p && p.bairro) || "").trim()) return "Escreva o bairro.";
  if (!String((p && p.cidade) || "").trim()) return "Escreva a cidade.";
  if (!/^[A-Za-z]{2}$/.test(String((p && p.uf) || "").trim()))
    return "Escreva a UF com 2 letras (ex.: SP).";
  return null;
}

/* ---------- Mercado Pago ---------- */
class PixNeedsAddressError extends Error {
  constructor(diag) {
    super("Quase lá: o Mercado Pago pediu seu endereço pra gerar esse Pix. Completa aqui embaixo — nome, email e CPF já ficam preenchidos. Nenhum valor foi cobrado.");
    this.code = "NEEDS_ADDRESS";
    this.diag = diag || null;
  }
}
class PixProviderError extends Error {
  constructor(diag) {
    super("Não conseguimos gerar o Pix agora. Confira nome, email e CPF e tente de novo em alguns minutos. Nenhum valor foi cobrado." +
      (diag ? " (código " + diag + ")" : ""));
    this.code = "PIX_MP_ERRO";
    this.diag = diag || null;
  }
}
/* Erro do MP: só vira pedido de endereço se a causa citar endereço.
   Antes QUALQUER rejeição sem endereço virava NEEDS_ADDRESS — foi
   isso que prendeu o Luis no formulário gigante em 18/12 mesmo
   depois da troca pra Payments API. Diagnóstico sem dado pessoal:
   status HTTP + código/causa do MP (nunca nome/email/CPF). */
function mpErrorInfo(status, data) {
  const causes = (data && Array.isArray(data.cause)) ? data.cause : [];
  const texts = [data && data.message, data && data.error,
    ...causes.map((c) => (c && (c.description || c.message)) || "")]
    .filter(Boolean).join(" | ");
  const firstCode = causes.length && causes[0] && causes[0].code != null
    ? String(causes[0].code) : String((data && data.error) || "erro");
  const diag = ("MP" + status + "-" + firstCode)
    .replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
  const needsAddress =
    /address|zip[_ ]?code|street|neighborhood|federal[_ ]?unit|endere[cç]o|cep|bairro/i
      .test(texts);
  return { diag, needsAddress, texts: texts.slice(0, 300) };
}
/* date_of_expiration no formato que a Payments API espera:
   ISO com offset (-03:00), não "Z". */
function expirationIso(minutes) {
  const t = new Date(Date.now() + minutes * 60 * 1000 - 3 * 60 * 60 * 1000);
  return t.toISOString().replace(/\.\d{3}Z$/, ".000-03:00");
}
const amountString = (cents) => (cents / 100).toFixed(2);
function amountToCents(v) {
  const n = typeof v === "string" ? Number(v) : v;
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}
function normalizePaymentStatus(data) {
  if (!data) return "pending";
  if (data.status === "approved") return "approved";
  if (data.status === "cancelled" || data.status === "canceled") return "cancelled";
  if (data.status_detail === "expired") return "expired";
  if (["rejected", "refunded", "charged_back"].includes(data.status)) return "rejected";
  return "pending";
}

/* Payments API clássica: payer só com email, nome e CPF — sem
   endereço. Se mesmo assim o MP rejeitar e não veio endereço, o
   front pede endereço como passo 2 (último recurso) e tenta de novo
   com payer.address. Preço sempre do servidor. */
async function createPixPayment({ produto, payer }) {
  const product = PRODUCTS[produto];
  const externalReference =
    "sina_" + produto + "_" + crypto.randomBytes(12).toString("hex");
  const parts = String(payer.nome).replace(/\u00a0/g, " ").trim().split(/\s+/);
  const withAddress = payerHasAddress(payer);
  const body = {
    transaction_amount: Number(amountString(product.amountCents)),
    description: product.description,
    payment_method_id: "pix",
    external_reference: externalReference,
    date_of_expiration: expirationIso(30),
    statement_descriptor: "INSPIRED",
    additional_info: { items: [{ id: produto, title: product.description,
      description: product.description, category_id: "others",
      quantity: 1, unit_price: Number(amountString(product.amountCents)) }] },
    payer: {
      entity_type: "individual",
      email: String(payer.email).trim(),
      first_name: parts[0],
      last_name: parts.slice(1).join(" "),
      identification: { type: "CPF", number: onlyDigits(payer.cpf) },
      ...(withAddress
        ? {
            address: {
              zip_code: onlyDigits(payer.cep),
              street_name: String(payer.rua).trim(),
              street_number: String(payer.numero).trim(),
              neighborhood: String(payer.bairro).trim(),
              city: String(payer.cidade).trim(),
              federal_unit: String(payer.uf || "").trim().toUpperCase(),
            },
          }
        : {}),
    },
  };
  const res = await fetch(API + "/v1/payments", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + mpToken(),
      "Content-Type": "application/json",
      "X-Idempotency-Key": externalReference,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    let data = null;
    try { data = await res.json(); } catch (_) { /* corpo não-JSON */ }
    const info = mpErrorInfo(res.status, data);
    // Log de diagnóstico SEM dado pessoal: status + código/causa do MP.
    console.error("[sina/mp] criar pagamento falhou", info.diag, info.texts);
    if (!withAddress && info.needsAddress) throw new PixNeedsAddressError(info.diag);
    throw new PixProviderError(info.diag);
  }
  const data = await res.json();
  const tx =
    (data.point_of_interaction && data.point_of_interaction.transaction_data) || {};
  return {
    id: String(data.id),
    status: normalizePaymentStatus(data),
    qr_code: tx.qr_code || null,
    qr_code_base64: tx.qr_code_base64 || null,
  };
}

/* Busca o pagamento NO PROVEDOR. Nunca confiar no cliente nem no
   corpo do webhook. */
async function fetchPayment(providerId) {
  const res = await fetch(API + "/v1/payments/" + encodeURIComponent(providerId), {
    headers: { Authorization: "Bearer " + mpToken() },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error("MP respondeu " + res.status);
  const data = await res.json();
  return {
    id: String(data.id),
    status: normalizePaymentStatus(data),
    amountCents: amountToCents(data.transaction_amount),
    externalReference: data.external_reference || null,
  };
}
function productFromExternalReference(ref) {
  const m = /^sina_(tarot3|tarot5|signos|mapa_combo|mapa)_/.exec(String(ref || ""));
  return m ? m[1] : null;
}

/* ---------- token de liberação (HMAC, validade curta) ---------- */
const b64url = (buf) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function issueUnlockToken(orderId, produto) {
  const payload = b64url(JSON.stringify({
    id: orderId, produto, exp: Math.floor(Date.now() / 1000) + 2 * 60 * 60,
  }));
  const sig = b64url(
    crypto.createHmac("sha256", process.env.UNLOCK_SECRET).update(payload).digest()
  );
  return payload + "." + sig;
}
function verifyUnlockToken(token) {
  try {
    const [payload, sig] = String(token || "").split(".");
    if (!payload || !sig || !process.env.UNLOCK_SECRET) return null;
    const expected = b64url(
      crypto.createHmac("sha256", process.env.UNLOCK_SECRET).update(payload).digest()
    );
    const a = Buffer.from(expected), b = Buffer.from(sig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(
      Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8")
    );
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch (_) {
    return null;
  }
}

module.exports = {
  PRODUCTS, pixConfigured, sendJson, originAllowed, applyCors, rateLimited,
  readJsonBody, validatePayerMinimal, validateAddress, payerHasAddress,
  PixNeedsAddressError, PixProviderError, mpErrorInfo, expirationIso, isFullName, createPixPayment, fetchPayment,
  // aliases antigos (compatibilidade)
  createPixOrder: createPixPayment, fetchOrder: fetchPayment,
  productFromExternalReference, issueUnlockToken, verifyUnlockToken,
};
