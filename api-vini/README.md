# IA do Vini — como ligar (passo do Luis)

O teste do site continua funcionando com o banco de respostas enquanto a IA não é ligada.
Quando ligar, pergunta livre passa pela IA (limite de 15 mensagens por pessoa/dia);
se a IA falhar ou bater o limite, volta sozinho pro banco local.

## Passo único do Luis (na tela oficial da Vercel)
1. Entrar em vercel.com com a conta dele → **Add New → Project** → importar esta pasta `vini-api` (ou subir os arquivos).
2. Em **Settings → Environment Variables**, criar:
   - Nome: `OPENROUTER_API_KEY`
   - Valor: a chave do OpenRouter dele (colar só na tela da Vercel, nunca no chat)
3. **Deploy** e mandar pro Muse a URL que a Vercel mostrar (ex.: `https://vini-api.vercel.app`).
4. O Muse coloca essa URL no front (`VINI_API_URL` no teste-vini.js) e publica.

## Segurança e custo
- Chave só na Vercel, nunca no site nem no código.
- CORS aceita meufuncionariovirtual.com.br e inspiredfragrancias.com.br (painel do lojista).
- **Modo assistente do lojista (contextoLoja):** o painel de cada lojista pode mandar
  o campo opcional `contextoLoja` (texto curto com estoque, falta, meta e vendas
  daquela loja). Com ele, o Vini responde como assistente DO LOJISTA usando só
  esses dados, sem inventar. É o mesmo endpoint pra todos os lojistas futuros —
  o que muda é só o `contextoLoja` que cada painel monta.
- Limite 15 mensagens/IP/dia, resposta curta (máx. 220 tokens).
- Modelo padrão: gpt-4o-mini via OpenRouter — custo de poucos centavos por conversa curta de teste.
- Trocar modelo: variável `VINI_MODELO` na Vercel, sem mexer no código.
