# Cobrança centralizada do Vini — Pix (Mercado Pago)

Esta pasta é um **projeto Vercel separado**. Ela cuida do dinheiro do
Meu Funcionário Virtual: instalação e mensalidade de **todas** as
lojas caem numa conta só do Mercado Pago — a **conta central do
Luis**. Nada aqui está no ar ainda: falta o Luis fazer o deploy e
ligar as chaves (passos abaixo). Sem as chaves, os painéis mostram
"cobrança em demonstração" e **nenhum Pix é gerado**.

## O que cada parte faz

| Endereço | O que faz |
|---|---|
| `POST /api/pix/criar` | Cria o Pix. Recebe produto, loja e dados de quem paga. O **valor sai da tabela do servidor**, nunca do navegador. |
| `GET /api/pix/status?id=...` | Confere no Mercado Pago se pagou. Se pagou, devolve um código assinado (token) com a loja e o produto — é ele que marca a loja **EM DIA** no painel. |
| `POST /api/webhooks/mercadopago` | Aviso automático do Mercado Pago. Só confere no servidor e registra; quem libera é a consulta de status. |

Produtos e preços (fixos no servidor, em `api/_lib.js`):

| Produto | Valor |
|---|---|
| `instalacao` | R$ 297,00 |
| `basico` | R$ 97,00/mês |
| `profissional` | R$ 149,00/mês |
| `premium` | R$ 249,00/mês |

Quem paga informa **nome/razão social + e-mail + documento**:
pessoa física usa **CPF**; empresa usa o **CNPJ da própria empresa**.
O documento vai só pro Mercado Pago — não fica gravado aqui.

## Como colocar no ar (o Luis faz, com as chaves dele)

1. Na Vercel, criar um projeto novo apontando pra pasta
   `api-pagamentos` deste repositório (Root Directory =
   `api-pagamentos`).
2. Em **Settings → Environment Variables** do projeto, criar as duas
   variáveis abaixo (os valores o Luis pega nas telas oficiais —
   **nunca** mandar no chat nem colar em arquivo):
   - `MP_ACCESS_TOKEN` — token de produção do Mercado Pago
     (conta central do Luis).
   - `UNLOCK_SECRET` — uma frase secreta longa, inventada na hora,
     só pra assinar os códigos de liberação.
3. Fazer o deploy e anotar o endereço do projeto
   (algo como `https://mfv-pagamentos-xxxx.vercel.app`).
4. Colar esse endereço na constante `PAG_API_URL` dos painéis
   (`acesso/index.html` do MFV e `painel-lojista/index.html` da
   Inspired). A partir daí o botão "Pagar" gera o Pix de verdade.
5. Testar com um Pix pequeno de verdade antes de divulgar.

Webhook é opcional: a confirmação funciona só com a consulta de
status. Se for configurar, a URL é
`<endereço do projeto>/api/webhooks/mercadopago` — e **não** trocar
a URL de webhook de outro projeto do Luis (SINA/CriaFácil) sem
testar antes, porque um app do Mercado Pago pode aceitar uma URL só.

## Segurança em uma frase

Preço só existe no servidor; pagamento só é aceito depois de
conferido direto na API do Mercado Pago; o código de liberação é
assinado e vale 2 horas; documento de quem paga nunca é logado.
