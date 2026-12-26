"use strict";
/* _resumos.js — "Resumo pro lojista" enviado pelo cliente ao finalizar
   o atendimento no chat do site (botão "✅ Finalizar atendimento").

   ⚠️ ARMAZENAMENTO V1 — EM MEMÓRIA, DE PROPÓSITO E DOCUMENTADO:
   os resumos ficam num array na memória DESTE processo serverless
   (limite de 50, expiração de 24h). Isso significa:
   - some se a função reiniciar/esfriar (instância nova = lista vazia);
   - NÃO é compartilhado entre instâncias simultâneas da Vercel.
   É o degrau 1: o painel do lojista lê via GET /api/resumos (polling)
   enquanto a aba está aberta. O canal definitivo do resumo é o
   WhatsApp oficial (webhook da api-vini) — quando o inbound real da
   Meta estiver ativo, o resumo passa a chegar lá; aqui NÃO se cria
   envio novo nem se duplica token da Meta.
   Privacidade: o resumo é texto do atendimento (gosto/perfil do
   cliente). CPF e número de cartão são REJEITADOS na entrada — nunca
   gravar documento nem dado de pagamento aqui. */
const MAX_RESUMOS = 50;
const EXPIRA_MS = 24 * 60 * 60 * 1000;

const resumos = []; // {id, quando, origem, texto} — mais novo primeiro
let seq = 0;

function limparExpirados() {
  const agora = Date.now();
  while (resumos.length && agora - resumos[resumos.length - 1].quando > EXPIRA_MS) resumos.pop();
}
function guardar({ texto, origem }) {
  limparExpirados();
  const item = { id: ++seq, quando: Date.now(), origem: String(origem || "site"), texto: String(texto) };
  resumos.unshift(item);
  if (resumos.length > MAX_RESUMOS) resumos.length = MAX_RESUMOS;
  return item;
}
function listar() {
  limparExpirados();
  return resumos.slice();
}

/* CPF formatado ou corrido (111.222.333-44 / 11122233344 com separadores
   típicos) e sequências longas de cartão (13–19 dígitos, com ou sem
   espaços/traços) são barrados. */
const RE_CPF = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/;
const RE_CARTAO = /\b(?:\d[ -]?){13,19}\b/;
function validarResumo(textoBruto) {
  const texto = String(textoBruto || "").trim();
  if (texto.length < 20) return { erro: "Resumo muito curto." };
  if (texto.length > 2000) return { erro: "Resumo muito longo." };
  if (RE_CPF.test(texto)) return { erro: "O resumo não pode conter CPF." };
  if (RE_CARTAO.test(texto)) return { erro: "O resumo não pode conter número de cartão." };
  return { texto };
}

module.exports = { guardar, listar, validarResumo, MAX_RESUMOS, EXPIRA_MS };
