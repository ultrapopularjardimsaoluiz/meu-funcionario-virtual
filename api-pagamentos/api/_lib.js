"use strict";
/* Meu Funcionário Virtual — cobrança CENTRALIZADA (Mercado Pago
   Payments API clássica, Pix). SOMENTE servidor.
   UMA conta Mercado Pago só: a do Luis. Todas as lojas pagam pra
   ela; o que muda é o idLoja gravado no external_reference e no
   token de liberação. Padrão de código herdado da SINA (provado em
   produção): POST /v1/payments (payment_method_id pix) -> QR em
   point_of_interaction.transaction_data; pago = status approved.
   Nenhum segredo aqui: MP_ACCESS_TOKEN e UNLOCK_SECRET vêm das
   variáveis de ambiente da Vercel. CPF/CNPJ e endereço vão só ao
   Mercado Pago; nunca são logados nem gravados. */
const crypto = require("crypto");

const API = "https://api.mercadopago.com";

/* Preços SÓ no servidor. O cliente manda o produto, nunca o valor. */
const PRODUCTS = {
  instalacao: { amountCents: 29700, description: "Meu Funcionário Virtual — instalação e configuração" },
  basico: { amountCents: 9700, description: "Meu Funcionário Virtual — mensalidade plano Básico" },
  profissional: { amountCents: 14900, description: "Meu Funcionário Virtual — mensalidade plano Profissional" },
  premium: { amountCents: 24900, description: "Meu Funcionário Virtual — mensalidade plano Profissional + Agente Pessoal" },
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
/* CORS: a API roda num projeto Vercel próprio e é chamada pelos
   painéis das lojas (domínios do Luis). Só esses origins passam;
   sem Origin (curl, webhook) passa; localhost passa pra teste. */
const ALLOWED_HOSTS = new Set([
  "meufuncionariovirtual.com.br",
  "www.meufuncionariovirtual.com.br",
  "inspiredfragrancias.com.br",
  "www.inspiredfragrancias.com.br",
]);
function originAllowed(req) {
  const origin = req.headers && req.headers.origin;
  if (!origin) return true;
  try {
    const o = new URL(origin);
    if (o.hostname === "localhost" || o.hostname === "127.0.0.1") return true;
    if (ALLOWED_HOSTS.has(o.hostname)) return true;
    const host = String((req.headers && req.headers.host) || "").split(":")[0];
    return o.hostname === host;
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
async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) {
    try { return JSON.parse(req.body); } catch (_) { return {}; }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error("body grande demais");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch (_) { return {}; }
}

/* ---------- validação do pagador ----------
   Pessoa física: nome completo + email + CPF.
   Empresa: razão social + email + CNPJ da PRÓPRIA empresa.
   Documento vai só ao Mercado Pago; nunca é logado nem gravado. */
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
function isValidCnpj(value) {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;
  for (const pos of [12, 13]) {
    let sum = 0;
    let weight = pos - 7;
    for (let i = 0; i < pos; i++) {
      sum += Number(cnpj[i]) * weight;
      weight = weight === 2 ? 9 : weight - 1;
    }
    const rest = sum % 11;
    const digit = rest < 2 ? 0 : 11 - rest;
    if (digit !== Number(cnpj[pos])) return false;
  }
  return true;
}
/* Nome completo (pessoa física): pelo menos dois pedaços com letras. */
function isFullName(value) {
  const tokens = String(value || "")
    .replace(/ /g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(t));
  return tokens.length >= 2;
}
/* p: {nome, email, tipo: "pf"|"pj", documento} */
function validatePayer(p) {
  const tipo = p && p.tipo === "pj" ? "pj" : "pf";
  const nome = String((p && p.nome) || "").trim();
  if (tipo === "pf") {
    if (!isFullName(nome))
      return "Escreva o nome completo (nome e sobrenome) para gerar o Pix.";
  } else if (nome.replace(/[^\p{L}]/gu, "").length < 2) {
    return "Escreva a razão social da empresa para gerar o Pix.";
  }
  const email = String((p && p.email) || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Confira o email: ele parece incompleto.";
  if (tipo === "pf") {
    if (!isValidCpf(p && p.documento)) return "Confira o CPF: ele parece incompleto ou inválido.";
  } else {
    if (!isValidCnpj(p && p.documento)) return "Confira o CNPJ da empresa: ele parece incompleto ou inválido.";
  }
  return null;
}
function sanitizeLojaId(v) {
  const s = String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
  return s.length >= 2 ? s : null;
}

/* ---------- Mercado Pago ---------- */
class PixProviderError extends Error {
  constructor(diag) {
    super("Não conseguimos gerar o Pix agora. Confira nome, email e documento e tente de novo em alguns minutos. Nenhum valor foi cobrado." +
      (diag ? " (código " + diag + ")" : ""));
    this.code = "PIX_MP_ERRO";
    this.diag = diag || null;
  }
}
/* Diagnóstico sem dado pessoal: status HTTP + código/causa do MP
   (nunca nome/email/documento). */
function mpErrorInfo(status, data) {
  const causes = (data && Array.isArray(data.cause)) ? data.cause : [];
  const texts = [data && data.message, data && data.error,
    ...causes.map((c) => (c && (c.description || c.message)) || "")]
    .filter(Boolean).join(" | ");
  const firstCode = causes.length && causes[0] && causes[0].code != null
    ? String(causes[0].code) : String((data && data.error) || "erro");
  const diag = ("MP" + status + "-" + firstCode)
    .replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
  return { diag, texts: texts.slice(0, 300) };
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

/* external_reference carrega produto + loja:
   mfv_<produto>_<idLoja>_<aleatório>. A conta que RECEBE é sempre
   a do Luis (token da env); a loja é só identificação. */
function buildExternalReference(produto, idLoja) {
  return "mfv_" + produto + "_" + idLoja + "_" + crypto.randomBytes(10).toString("hex");
}
function parseExternalReference(ref) {
  const m = /^mfv_(instalacao|profissional|basico|premium)_([a-z0-9-]{2,40})_/.exec(String(ref || ""));
  return m ? { produto: m[1], idLoja: m[2] } : null;
}

/* Payments API clássica: payer só com email, nome e documento
   (CPF individual / CNPJ empresa). Preço sempre do servidor. */
async function createPixPayment({ produto, idLoja, payer }) {
  const product = PRODUCTS[produto];
  const externalReference = buildExternalReference(produto, idLoja);
  const tipo = payer.tipo === "pj" ? "pj" : "pf";
  const parts = String(payer.nome).replace(/ /g, " ").trim().split(/\s+/);
  const body = {
    transaction_amount: Number(amountString(product.amountCents)),
    description: product.description,
    payment_method_id: "pix",
    external_reference: externalReference,
    date_of_expiration: expirationIso(30),
    statement_descriptor: "MFV VINI",
    additional_info: { items: [{ id: produto, title: product.description,
      description: product.description, category_id: "others",
      quantity: 1, unit_price: Number(amountString(product.amountCents)) }] },
    payer: {
      entity_type: tipo === "pj" ? "association" : "individual",
      email: String(payer.email).trim(),
      first_name: parts[0],
      last_name: parts.slice(1).join(" ") || parts[0],
      identification: {
        type: tipo === "pj" ? "CNPJ" : "CPF",
        number: onlyDigits(payer.documento),
      },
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
    console.error("[mfv/mp] criar pagamento falhou", info.diag, info.texts);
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

/* ---------- token de liberação (HMAC, validade curta) ----------
   Carrega loja + produto: é ele que o painel usa pra marcar a
   loja certa como EM DIA quando o status confirma "approved". */
const b64url = (buf) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function issueUnlockToken(orderId, produto, idLoja) {
  const payload = b64url(JSON.stringify({
    id: orderId, produto, idLoja, exp: Math.floor(Date.now() / 1000) + 2 * 60 * 60,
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
  readJsonBody, validatePayer, isValidCpf, isValidCnpj, isFullName,
  sanitizeLojaId, PixProviderError, mpErrorInfo, createPixPayment,
  fetchPayment, parseExternalReference, buildExternalReference,
  issueUnlockToken, verifyUnlockToken,
};
