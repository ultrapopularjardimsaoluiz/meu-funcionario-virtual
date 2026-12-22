# Meu Funcionário Virtual — landing page

Construída em 2026-12-21 a pedido do Luis. Ainda **não publicada**.

## Arquivos
- `index.html` — página completa (azul/branco, celular primeiro)
- `vini.webp` — mascote Vini recortado da arte original (hero)
- `favicon.png` — rosto do Vini
- `share.jpg` — imagem de compartilhamento 1200×630 (Open Graph)

## Como ligar o montador
No topo do `<script>` do `index.html`, num lugar só:

```js
const MONTADOR_URL = ''; // cole a URL do montador aqui
const WHATSAPP = '5511992623051';
```

- `MONTADOR_URL` vazia: o botão "Montar meu funcionário" abre o WhatsApp do Luis
  com a mensagem "🤖 Vim pelo site Meu Funcionário Virtual. Quero montar meu
  funcionário virtual." (captura interesse sem fingir que o montador existe).
- `MONTADOR_URL` preenchida: o botão vai direto pro montador.

## Domínio
Consulta BrasilAPI em 2026-12-21: `meufuncionariovirtual.com.br` consta
**registrado** (published), vencendo em 21/12/2027. Confirmar se é do Luis
antes de apontar DNS.

## Pra publicar
1. Criar repositório no GitHub (ex.: `meu-funcionario-virtual`), subir estes arquivos.
2. Ativar GitHub Pages (branch main, raiz).
3. Apontar o domínio no Registro.br (A @ ×4 do GitHub Pages + CNAME www),
   igual ao Idade Real do Seu Pet, e aguardar HTTPS.
4. Conferir ao vivo: página, prévia de compartilhamento e botão WhatsApp.

## Painel do dono (/painel)
Tela mobile do lojista vendo o Vini trabalhar: status/pose animada, números do dia e extrato de atividades clicável (abre a conversa). Hoje roda em modo demonstração com clientes simulados da Inspired. A tela só escuta eventos via `ViniPainel.emit('status'|'atividade'|'numeros', dados)`; para ligar o WhatsApp real, o webhook emite os mesmos eventos no lugar da simulação, sem refazer a tela.

### Estoque e vendas no painel (demonstração)
Abaixo das atividades, o `/painel` mostra: estoque de exemplo de farmácia (ok/baixo/zerado), lista de falta do fim do dia com urgência "pedir hoje" (estoque menor que o giro diário) e botões copiar/WhatsApp, gráfico de mais vendidos, ticket médio, metas diária/mensal editáveis e meta por vendedor (salvas no navegador do lojista). Para ligar o estoque real, um leitor do XML do sistema da loja alimenta o mesmo formato `{nome, preco, estoque, giroDia, vendidosHoje}` e emite `ViniPainel.emit('estoque', produtos)`; a tela não muda.
