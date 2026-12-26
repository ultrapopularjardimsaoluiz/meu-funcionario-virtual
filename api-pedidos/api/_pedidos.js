"use strict";
/* _pedidos.js — núcleo dos pedidos da loja (SOMENTE servidor).
   - Catálogo com preço SÓ no servidor: o cliente manda código+quantidade,
     nunca o valor. Catálogo = os 14 produtos do painel do lojista da
     Inspired (mesmos códigos/preços exibidos no painel).
   - Frete: grátis a partir de R$ 299; abaixo, taxa fixa de R$ 15
     (regra simples v1 — o site já dizia "frete calculado no atendimento";
     aqui o cálculo é a taxa fixa, mostrada antes de pagar).
   - Token do pedido: HMAC (UNLOCK_SECRET) carrega o pedido inteiro
     (itens, total, nome, endereço, paymentId, status). É o "banco" v1:
     sem banco externo, o estado vive assinado no token que o cliente
     guarda (localStorage) e o painel lê do mesmo token via QR/link.
     Status anda SÓ pra frente. Pagamento aprovado só vale consultando
     o Mercado Pago no servidor (fetchPayment) — nunca o cliente. */
const crypto = require("crypto");
const { fetchPayment } = require("./_lib");

const CATALOGO = {
  N21:  { nome: "Scandal", preco: 120 },
  N10:  { nome: "Le Male", preco: 120 },
  N90:  { nome: "Baccarat Rouge 540", preco: 150 },
  N01:  { nome: "Good Girl", preco: 120 },
  N108: { nome: "My Self", preco: 120 },
  N29:  { nome: "One Million", preco: 120 },
  N30:  { nome: "212 Men NYC", preco: 120 },
  N107: { nome: "Delina", preco: 150 },
  N105: { nome: "Erba Pura", preco: 150 },
  N95:  { nome: "Althair", preco: 150 },
  N102: { nome: "Yara Lattafa", preco: 120 },
  N20:  { nome: "Fantasy", preco: 120 },
  KIT:  { nome: "Kit presente (perfume + caixa)", preco: 180 },
  BS:   { nome: "Body splash 200 ml", preco: 59.9 },
  /* Entrada (50%) do Perfume Exclusivo — SEM frete (ver totais). */
  EXC50:  { nome: "Perfume Exclusivo 50 ml — ENTRADA (50%)", preco: 90 },
  EXC100: { nome: "Perfume Exclusivo 100 ml — ENTRADA (50%)", preco: 150 },
  /* Vale-presente — SEM frete (ver totais): é um código (o número do
     pedido pago), não entrega física. Resgate v1 = manual com a loja. */
  VALE120: { nome: "Vale-presente R$ 120 — qualquer perfume clássico", preco: 120 },
  VALE180: { nome: "Vale-presente R$ 180 — perfume exclusivo 50 ml ou kit", preco: 180 },
};
const FRETE_CENTS = 1500;
const FRETE_GRATIS_CENTS = 29900;
const STATUS_ORDEM = ["aguardando_pagamento", "pago", "separando", "concluido", "cancelado"];

function itensValidos(brutos) {
  if (!Array.isArray(brutos) || !brutos.length || brutos.length > 10) return null;
  const out = [];
  for (const it of brutos) {
    const cod = String((it && it.cod) || "").toUpperCase().trim();
    const prod = CATALOGO[cod];
    const qtd = Math.floor(Number(it && it.qtd));
    if (!prod || !(qtd >= 1 && qtd <= 20)) return null;
    const ja = out.find((o) => o.cod === cod);
    if (ja) ja.qtd += qtd;
    else out.push({ cod, nome: prod.nome, preco: prod.preco, qtd });
  }
  return out.length ? out : null;
}
function totais(itens, entrega) {
  const subtotal = itens.reduce((a, i) => a + Math.round(i.preco * 100) * i.qtd, 0);
  /* Pedido SÓ de entrada do exclusivo (EXC50/EXC100) ou SÓ de
     vale-presente (VALE120/VALE180): sem frete — entrada é sinal de
     encomenda (o restante e a entrega acertam na entrega) e vale é um
     código (o número do pedido), não entrega física. Mistura com
     produto físico segue a regra normal abaixo.
     Retirada / combinar com a loja (entrega === false): sem frete.
     Entrega em casa: frete FIXO de R$ 15 abaixo de R$ 299 e grátis a
     partir de R$ 299 (decisão do Luis, 26/12 — nada de tabela por CEP).
     totais(itens) sem o 2º argumento = entrega em casa (padrão). */
  const soSemFrete = itens.length > 0 && itens.every((i) => /^(EXC50|EXC100|VALE120|VALE180)$/.test(i.cod));
  const frete = entrega === false || soSemFrete || subtotal >= FRETE_GRATIS_CENTS ? 0 : FRETE_CENTS;
  return { subtotalCents: subtotal, freteCents: frete, totalCents: subtotal + frete };
}

/* ---------- token do pedido (HMAC) ---------- */
const b64url = (buf) =>
  Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function assinar(payloadObj) {
  const payload = b64url(JSON.stringify(payloadObj));
  const sig = b64url(crypto.createHmac("sha256", process.env.UNLOCK_SECRET).update(payload).digest());
  return payload + "." + sig;
}
function lerToken(token) {
  try {
    const [payload, sig] = String(token || "").split(".");
    if (!payload || !sig || !process.env.UNLOCK_SECRET) return null;
    const expected = b64url(crypto.createHmac("sha256", process.env.UNLOCK_SECRET).update(payload).digest());
    const a = Buffer.from(expected), b = Buffer.from(sig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    if (!data || data.v !== 1 || !data.pid || !Array.isArray(data.itens)) return null;
    return data;
  } catch (_) { return null; }
}
function numeroPedido(pid) {
  let h = 0;
  const s = String(pid || "");
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return 1000 + (h % 9000);
}
function tokenDoPedido(p) {
  return assinar({
    v: 1, pid: p.pid, itens: p.itens, totalCents: p.totalCents,
    nome: p.nome, endereco: p.endereco, entrega: p.entrega !== false,
    status: p.status, criadoEm: p.criadoEm,
  });
}
/* Confere no Mercado Pago e devolve o pedido com o status atualizado.
   "pago" só entra se o MP disser approved E o valor bater com o total. */
async function sincronizar(p) {
  if (!p || p.status !== "aguardando_pagamento") return p;
  try {
    const pay = await fetchPayment(p.pid);
    if (pay.status === "approved" && pay.amountCents >= p.totalCents) {
      return { ...p, status: "pago" };
    }
    if (pay.status === "cancelled" || pay.status === "rejected" || pay.status === "expired") {
      return { ...p, status: "cancelado" };
    }
  } catch (_) { /* MP fora do ar: mantém o status atual */ }
  return p;
}
function visaoPublica(p) {
  return {
    numero: numeroPedido(p.pid),
    itens: p.itens, totalCents: p.totalCents,
    nome: p.nome, endereco: p.endereco, entrega: p.entrega !== false,
    status: p.status, criadoEm: p.criadoEm,
  };
}

module.exports = {
  CATALOGO, FRETE_CENTS, FRETE_GRATIS_CENTS, STATUS_ORDEM,
  itensValidos, totais, lerToken, tokenDoPedido, numeroPedido,
  sincronizar, visaoPublica,
};
