# api-pedidos — Pedidos + Pix da loja (Inspired Fragrâncias)

Backend serverless (Vercel) do fluxo "comprar pelo site" com o Vini.
Padrão herdado da SINA (provado em produção): Mercado Pago Payments API,
preço **só no servidor**, confirmação **só consultando o provedor**.

## Endpoints

| Rota | O que faz |
|---|---|
| `POST /api/chat` | Chat do Vini (mesmo cérebro da api-vini: `_vini.js`) |
| `POST /api/pedidos/criar` | Cria o pedido e o Pix real (valor do catálogo do servidor) e devolve QR + copia e cola + **token assinado do pedido** |
| `GET /api/pedidos/status?token=` | Lê o pedido do token, confere o pagamento no MP e devolve o status (com token novo se andou) |
| `POST /api/pedidos/comprovante` | Lê o comprovante de Pix anexado (visão, OpenRouter) — conferência de apoio, **não** aprova pagamento |
| `POST /api/admin/avancar` | Painel avança `pago → separando → concluido` (ordem validada no servidor; devolve token novo) |

## Desenho (v1, sem banco externo)

- O **estado do pedido vive no token HMAC** (`UNLOCK_SECRET`): itens,
  total, nome, endereço, status. O cliente guarda o token (localStorage)
  e acompanha o status; o painel lê o mesmo token (link `?pedido=` ou
  código colado) e, ao avançar, recebe um token novo.
- **Status só anda pra frente.** `pago` só entra se o Mercado Pago
  disser `approved` **e** o valor bater com o total do pedido.
- Catálogo no servidor (`api/_pedidos.js`): os 14 produtos do painel do
  lojista da Inspired, mesmos códigos/preços. Frete: **grátis ≥ R$ 299**,
  senão **R$ 15** fixos (mostrado antes de pagar).
- CPF e endereço do pagador vão **só ao Mercado Pago** — não são
  logados nem gravados.
- CORS restrito aos domínios do Luis (Inspired + MFV).

## Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Nome | O que é |
|---|---|
| `MP_ACCESS_TOKEN` | Token de acesso do Mercado Pago da conta que recebe (a mesma da SINA serve) |
| `UNLOCK_SECRET` | Segredo HMAC dos tokens (pode reusar o da SINA) |
| `OPENROUTER_API_KEY` | Chave da IA do Vini + leitura de comprovante (a mesma da api-vini serve) |

Sem as envs, os endpoints respondem 503 honesto e os sites oferecem o
WhatsApp — **nunca** geram Pix falso.

## Deploy (passo do Luis, ~5 min, no computador)

1. vercel.com → **Add New → Project** → importar o repositório
   `api-pedidos` (pasta `api-pedidos/` na raiz do projeto).
2. Nome do projeto: `meu-funcionario-virtual-api-pedidos`
   (os sites chamam exatamente esse endereço).
3. Cadastrar as 3 envs acima (Production).
4. Deploy. Testar: abrir o site da Inspired → Vini → "Comprar pelo
   site" num perfume → gerar um Pix de teste.
