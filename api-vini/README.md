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
## WhatsApp (webhook) — ligar o Vini ao número de teste da Meta

Endpoint: `api/webhook.js`, no ar (após o deploy) em
`https://meu-funcionario-virtual-api-vini.vercel.app/api/webhook`
Quem manda mensagem pro número de teste recebe a resposta do MESMO Vini do
site (cérebro compartilhado em `api/_vini.js`), em modo demonstração:
nenhuma loja real conectada ainda, ele explica isso e nunca inventa preço
de produto.

### Variáveis na Vercel (projeto api-vini → Settings → Environment Variables)
- `OPENROUTER_API_KEY` — já existe, não mexer.
- `WHATSAPP_TOKEN` — token de acesso gerado no painel da Meta (Etapa 1).
  ⚠️ O token temporário **dura umas 24h**: quando expirar, o Vini para de
  responder até gerar um novo. O token permanente (usuário do sistema) é um
  passo futuro — não fazer agora.
- `WHATSAPP_PHONE_NUMBER_ID` — `1507677535765532` (ID do número de teste
  +1 (555) 649-6107).
- `WHATSAPP_VERIFY_TOKEN` — uma senha/frase que o Luis inventa na hora; o
  MESMO valor é colado no painel da Meta (abaixo). Colar só nas telas
  oficiais (Vercel e Meta), nunca no chat.
Depois de salvar as variáveis, fazer **Redeploy** (Deployments → ⋯ →
Redeploy): variável nova só passa a valer com deploy novo.

### Configurar o webhook no painel da Meta (no computador)
1. developers.facebook.com → **Meus apps** → **Meu funcionário virtual**.
2. No menu do app, abrir a parte do **WhatsApp → Configuração/Webhook** →
   **Editar**:
   - URL de retorno (callback): `https://meu-funcionario-virtual-api-vini.vercel.app/api/webhook`
   - Token de verificação: o mesmo valor da `WHATSAPP_VERIFY_TOKEN`
   - **Verificar e salvar**.
3. Em **Campos do webhook**, assinar o campo **messages**.
4. O número que vai conversar precisa estar cadastrado como destinatário
   de teste (máx. 5 números) — o da loja, (11) 97732-8070, já foi.
5. Teste: do WhatsApp cadastrado, mandar um "oi" pro número de teste
   **+1 (555) 649-6107** e ver o Vini responder sozinho.

### Limites desta fase de teste
- Só responde a mensagem de **texto** recebida; avisos de
  entregue/lida são ignorados.
- Freio de custo: 15 respostas por número/dia, guardado na memória da
  instância da Vercel (pode zerar se a instância trocar — é freio de
  teste, não controle definitivo).
- Resposta com no máximo 1.000 caracteres; histórico curto da conversa
  só em memória.
