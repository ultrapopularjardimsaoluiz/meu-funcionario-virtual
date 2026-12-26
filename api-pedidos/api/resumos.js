"use strict";
/* GET /api/resumos
   Lista os resumos de atendimento recebidos (mais novos primeiro) pro
   painel do lojista (polling de 30s). Fila v1 EM MEMÓRIA — ver as
   ressalvas em _resumos.js (some em restart, não é multi-instância). */
const { sendJson, originAllowed, applyCors, rateLimited } = require("./_lib");
const { listar } = require("./_resumos");

module.exports = async function handler(req, res) {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; res.end(); return; }
  if (req.method !== "GET") return sendJson(res, 405, { erro: "Método não permitido." });
  if (!originAllowed(req)) return sendJson(res, 403, { erro: "Origem não permitida." });
  if (rateLimited(req, "resumo-list", 300, 10 * 60 * 1000))
    return sendJson(res, 429, { erro: "Muitas consultas. Espera um pouquinho." });

  const resumos = listar().map((r) => ({
    id: r.id, quando: r.quando, origem: r.origem, texto: r.texto,
  }));
  return sendJson(res, 200, { resumos });
};
