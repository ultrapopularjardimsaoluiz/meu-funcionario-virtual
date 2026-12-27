"use strict";
/* _pedidos.js — núcleo dos pedidos da loja (SOMENTE servidor).
   - Catálogo com preço SÓ no servidor: o cliente manda código+quantidade,
     nunca o valor. Catálogo = TODOS os 108 perfumes do site (nomes e
     códigos das listas públicas FEM/MASC/UNI do index.html) + os itens
     especiais (BS, EXC50/EXC100, VALE120/VALE180). Preço pela regra da
     loja: clássico R$ 120; premium R$ 150 (só N95, N105, N99, N90, N107).
   - Kit montado (KITM): o cliente monta na seção "Monte seu kit" do
     site (base + perfume) e o preço é calculado AQUI, pela tabela de
     bases + regra do premium (ver KIT_BASES abaixo) — nunca vem valor
     do cliente. Complementos do montador NÃO têm preço e NÃO entram
     na compra pelo site (a loja confirma no WhatsApp).
   - Oferta do PAR DE CLÁSSICOS (decisão do Luis, 27/12/2026):
     levando 2 ou mais clássicos (R$ 120), cada par sai por R$ 199
     (economia de R$ 41 por par) — ver a seção da oferta abaixo e
     totais(). Premium NÃO entra (par premium de R$ 225 é acerto
     manual no WhatsApp).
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
  N01:  { nome: "Good Girl", preco: 120 },
  N02:  { nome: "Ange ou Démon", preco: 120 },
  N03:  { nome: "The One", preco: 120 },
  N04:  { nome: "Lady Million", preco: 120 },
  N05:  { nome: "Chloé Signature", preco: 120 },
  N06:  { nome: "Light Blue", preco: 120 },
  N07:  { nome: "Idôle", preco: 120 },
  N08:  { nome: "Chanel Nº5", preco: 120 },
  N09:  { nome: "Amor Amor", preco: 120 },
  N11:  { nome: "Midnight Fantasy", preco: 120 },
  N12:  { nome: "Flower by Kenzo", preco: 120 },
  N13:  { nome: "Gabriela Sabatini", preco: 120 },
  N14:  { nome: "Angel", preco: 120 },
  N15:  { nome: "J’Adore", preco: 120 },
  N16:  { nome: "Olympéa", preco: 120 },
  N17:  { nome: "212 VIP Rosé", preco: 120 },
  N18:  { nome: "Candy", preco: 120 },
  N19:  { nome: "La Vie Est Belle", preco: 120 },
  N20:  { nome: "Fantasy", preco: 120 },
  N21:  { nome: "Scandal", preco: 120 },
  N22:  { nome: "Coco Mademoiselle", preco: 120 },
  N23:  { nome: "L’Interdit", preco: 120 },
  N24:  { nome: "Aura Mugler", preco: 120 },
  N53:  { nome: "212 Sexy Woman", preco: 120 },
  N58:  { nome: "Rouge Royal", preco: 120 },
  N59:  { nome: "Hypnôse", preco: 120 },
  N60:  { nome: "Miss Dior Chérie", preco: 120 },
  N61:  { nome: "Marina de Bourbon", preco: 120 },
  N62:  { nome: "Amarige", preco: 120 },
  N63:  { nome: "Libre", preco: 120 },
  N64:  { nome: "La Nuit Trésor", preco: 120 },
  N65:  { nome: "Sí", preco: 120 },
  N71:  { nome: "Code Femme", preco: 120 },
  N72:  { nome: "Euphoria", preco: 120 },
  N73:  { nome: "My Way", preco: 120 },
  N74:  { nome: "212 NYC Feminino", preco: 120 },
  N77:  { nome: "White Patchouli", preco: 120 },
  N78:  { nome: "Eternity", preco: 120 },
  N82:  { nome: "Angel Elixir", preco: 120 },
  N83:  { nome: "Burberry Her", preco: 120 },
  N87:  { nome: "Scandal Le Parfum", preco: 120 },
  N92:  { nome: "Valaya", preco: 120 },
  N93:  { nome: "Poppy & Barley", preco: 120 },
  N94:  { nome: "La Belle Jean Paul", preco: 120 },
  N97:  { nome: "Le Male Feminino", preco: 120 },
  N98:  { nome: "Burberry Her Elixir", preco: 120 },
  N101:  { nome: "English Pear & Freesia", preco: 120 },
  N102:  { nome: "Yara Lattafa", preco: 120 },
  N103:  { nome: "Yara Elixir Lattafa", preco: 120 },
  N107:  { nome: "Delina", preco: 150 },
  N10:  { nome: "Le Male", preco: 120 },
  N25:  { nome: "Creed Aventus", preco: 120 },
  N26:  { nome: "Stronger With You", preco: 120 },
  N27:  { nome: "Ferrari Black", preco: 120 },
  N28:  { nome: "Acqua di Giò", preco: 120 },
  N29:  { nome: "One Million", preco: 120 },
  N30:  { nome: "212 Men NYC", preco: 120 },
  N31:  { nome: "Explorer", preco: 120 },
  N32:  { nome: "Invictus", preco: 120 },
  N33:  { nome: "Phantom", preco: 120 },
  N34:  { nome: "Versace Eros", preco: 120 },
  N35:  { nome: "Versace Eros Flame", preco: 120 },
  N36:  { nome: "Versace Pour Homme", preco: 120 },
  N37:  { nome: "Bleu de Chanel", preco: 120 },
  N38:  { nome: "Bvlgari Man", preco: 120 },
  N39:  { nome: "Sauvage", preco: 120 },
  N40:  { nome: "Scandal Pour Homme", preco: 120 },
  N41:  { nome: "Azzaro Wanted", preco: 120 },
  N43:  { nome: "The One for Men", preco: 120 },
  N44:  { nome: "Fierce", preco: 120 },
  N45:  { nome: "Ultra Male", preco: 120 },
  N46:  { nome: "212 VIP Men", preco: 120 },
  N47:  { nome: "Allure Homme Sport", preco: 120 },
  N48:  { nome: "Boss Bottled", preco: 120 },
  N49:  { nome: "Bad Boy", preco: 120 },
  N50:  { nome: "Animale for Men", preco: 120 },
  N51:  { nome: "Polo Blue", preco: 120 },
  N52:  { nome: "Armani Code", preco: 120 },
  N54:  { nome: "Fuel For Life", preco: 120 },
  N55:  { nome: "Armani Code Absolu", preco: 120 },
  N56:  { nome: "212 VIP Black", preco: 120 },
  N57:  { nome: "Bvlgari Man in Black", preco: 120 },
  N66:  { nome: "Fahrenheit", preco: 120 },
  N67:  { nome: "Lacoste Blanc", preco: 120 },
  N68:  { nome: "D&G Pour Homme", preco: 120 },
  N69:  { nome: "Hacivat", preco: 120 },
  N70:  { nome: "Spicebomb", preco: 120 },
  N79:  { nome: "Terre d’Hermès", preco: 120 },
  N80:  { nome: "Armani Code Profumo", preco: 120 },
  N81:  { nome: "Individuel", preco: 120 },
  N85:  { nome: "Light Blue Pour Homme", preco: 120 },
  N86:  { nome: "Le Male Elixir", preco: 120 },
  N88:  { nome: "Ani", preco: 120 },
  N89:  { nome: "Layton", preco: 120 },
  N91:  { nome: "Asad", preco: 120 },
  N95:  { nome: "Althaïr", preco: 150 },
  N96:  { nome: "CH Men", preco: 120 },
  N100:  { nome: "Asad Bourbon", preco: 120 },
  N104:  { nome: "Allure Homme Edition Blanche", preco: 120 },
  N106:  { nome: "Le Male Le Parfum", preco: 120 },
  N108:  { nome: "My Self", preco: 120 },
  N42:  { nome: "CK One", preco: 120 },
  N75:  { nome: "Tobacco Vanille", preco: 120 },
  N76:  { nome: "Neroli Portofino", preco: 120 },
  N84:  { nome: "CK Be", preco: 120 },
  N90:  { nome: "Baccarat Rouge 540", preco: 150 },
  N99:  { nome: "Sospiro Vibrato", preco: 150 },
  N105:  { nome: "Erba Pura", preco: 150 },
  BS:   { nome: "Body splash 200 ml", preco: 59.9 },
  /* Entrada (50%) do Perfume Exclusivo — SEM frete (ver totais). */
  EXC50:  { nome: "Perfume Exclusivo 50 ml — ENTRADA (50%)", preco: 90 },
  EXC100: { nome: "Perfume Exclusivo 100 ml — ENTRADA (50%)", preco: 150 },
  /* Vale-presente — SEM frete (ver totais): é um código (o número do
     pedido pago), não entrega física. Resgate v1 = manual com a loja. */
  VALE120: { nome: "Vale-presente R$ 120 — qualquer perfume clássico", preco: 120 },
  VALE180: { nome: "Vale-presente R$ 180 — perfume exclusivo 50 ml ou kit", preco: 180 },
};

/* ===== Kit montado (KITM) =====
   O cliente monta o kit na seção "Monte seu kit" do site (base +
   perfume dos 108) e manda { cod:"KITM", base, perfume }: o preço é
   calculado AQUI, com a MESMA tabela e a MESMA regra do montador do
   site: base de 50 ml com perfume premium (N95, N105, N99, N90,
   N107) soma +R$ 30; as bases de 100 ml já são preço cheio, sem
   acréscimo. Complementos do montador (vela, chaveiro, Ferrero,
   cartão, polaroid, extras) NÃO têm preço e NÃO entram na compra
   pelo site — a loja confirma no WhatsApp. */
const KIT_BASES = {
  caneca50:  { nome: "Kit 50ml + caneca exclusiva", preco: 159.9, somaPremium: true },
  caneca100: { nome: "Kit 100ml + caneca exclusiva", preco: 219.9 },
  copo50:    { nome: "Kit 50ml + copo térmico exclusivo", preco: 179.9, somaPremium: true },
  copo100:   { nome: "Kit 100ml + copo térmico exclusivo", preco: 239.9 },
};
const KIT_PREMIUM = { N95: true, N105: true, N99: true, N90: true, N107: true };

/* ===== Oferta do PAR DE CLÁSSICOS (decisão do Luis, 27/12/2026) =====
   Clássico = perfume Nxx de R$ 120 — todos MENOS os premium (N95,
   N105, N99, N90, N107 = conjunto KIT_PREMIUM acima). A contagem soma
   as unidades clássicas do pedido INTEIRO: códigos diferentes contam
   juntos ("monte o seu par"). A cada PAR (2 un), o par sai por
   R$ 199 em vez de R$ 240 — economia de R$ 41 por par; a unidade
   ímpar que sobrar paga os R$ 120 cheios. Ex.: 2 → 199; 3 → 319;
   4 → 398. Premium NÃO tem desconto de par aqui (o par premium de
   R$ 225 é acerto manual no WhatsApp — o Vini não promete 225 no Pix
   do site). KITM, EXC50/EXC100, VALE120/VALE180 e BS NÃO contam como
   clássico. Forma de aplicar (a menos invasiva): o item guarda o
   preço CHEIO (R$ 120) no token do pedido e o desconto entra como
   AJUSTE no subtotal dentro de totais() — o total (token, resumo do
   cliente e painel) sai correto e totais() devolve descontoParCents
   pra exibição ("Par de clássicos: −R$ 41"). O frete é calculado
   sobre o subtotal JÁ com o desconto. */
const CLASSICO_CENTS = 12000;                    /* R$ 120 a unidade */
const PAR_CLASSICO_CENTS = 19900;                /* R$ 199 o par */
const DESCONTO_PAR_CENTS = 2 * CLASSICO_CENTS - PAR_CLASSICO_CENTS; /* R$ 41 */
function ehClassico(cod) {
  return /^N\d+$/.test(cod) && !KIT_PREMIUM[cod] && !!CATALOGO[cod]
    && Math.round(CATALOGO[cod].preco * 100) === CLASSICO_CENTS;
}
function descontoParClassicos(itens) {
  const qtd = (itens || []).reduce((a, i) => a + (ehClassico(i.cod) ? (i.qtd || 0) : 0), 0);
  return Math.floor(qtd / 2) * DESCONTO_PAR_CENTS;
}

const FRETE_CENTS = 1500;
const FRETE_GRATIS_CENTS = 29900;
const STATUS_ORDEM = ["aguardando_pagamento", "pago", "separando", "concluido", "cancelado"];

function itensValidos(brutos) {
  if (!Array.isArray(brutos) || !brutos.length || brutos.length > 10) return null;
  const out = [];
  for (const it of brutos) {
    const cod = String((it && it.cod) || "").toUpperCase().trim();
    if (cod === "KITM") {
      /* Kit montado: o preço é calculado AQUI (base + regra do
         premium) — nunca vem do cliente. A qtd do kit é sempre 1 por
         item e kit NÃO funde com outro item (cada kit tem sua base e
         seu perfume): dois kits = dois itens KITM na lista. Se vier
         qtd > 1 num item de kit, vale 1 (decisão registrada). O item
         guarda base e perfume pra exibição no painel. */
      const baseCod = String((it && it.base) || "");
      const base = KIT_BASES[baseCod];
      const perfume = String((it && it.perfume) || "").toUpperCase().trim();
      const perf = CATALOGO[perfume];
      if (!base || !perf || !/^N\d+$/.test(perfume)) return null;
      let preco = base.preco;
      if (base.somaPremium && KIT_PREMIUM[perfume]) preco += 30;
      out.push({
        cod: "KITM",
        nome: base.nome + " — Inspired " + perfume + " · " + perf.nome,
        preco, qtd: 1, base: baseCod, perfume,
      });
      continue;
    }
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
  const bruto = itens.reduce((a, i) => a + Math.round(i.preco * 100) * i.qtd, 0);
  /* Oferta do par de clássicos: o desconto (R$ 41 por par de
     clássicos, ver a seção da oferta) sai do subtotal ANTES do frete —
     o corte dos R$ 299 do frete grátis vale sobre o valor já com o
     desconto. subtotalCents devolvido é o LÍQUIDO (bruto − desconto);
     descontoParCents vai junto só pra exibição. */
  const descontoParCents = descontoParClassicos(itens);
  const subtotal = bruto - descontoParCents;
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
  return { subtotalCents: subtotal, freteCents: frete, totalCents: subtotal + frete, descontoParCents };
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
  CATALOGO, KIT_BASES, KIT_PREMIUM, FRETE_CENTS, FRETE_GRATIS_CENTS, STATUS_ORDEM,
  CLASSICO_CENTS, PAR_CLASSICO_CENTS, DESCONTO_PAR_CENTS,
  ehClassico, descontoParClassicos,
  itensValidos, totais, lerToken, tokenDoPedido, numeroPedido,
  sincronizar, visaoPublica,
};
