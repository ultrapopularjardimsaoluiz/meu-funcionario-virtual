// Teste do Vini — banco de perguntas/respostas por nicho (demonstração, tudo local)
(function(){
  var NICHOS = {
    pet: { nome:'Pet shop', ico:'🐾', loja:'Pet Shop Amigo Fiel (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente do Pet Shop Amigo Fiel 🐾 Posso ajudar com banho, ração, entrega e horários. O que seu pet precisa hoje?',
      qa:[
        ['Quanto custa o banho?', ['banho','tosa','quanto custa','preco','valor'], 'O banho sai a partir de R$ 45 (valor de exemplo), dependendo do porte e da pelagem. Quer que eu veja um horário pra hoje?'],
        ['Tem horário pra banho amanhã?', ['horario','agenda','agendar','amanha','vaga'], 'Temos horários de manhã e à tarde (demonstração). Me fala o nome e o porte do seu pet que eu já deixo reservado ✅'],
        ['Vocês entregam ração?', ['entrega','entregam','delivery','racao'], 'Entregamos sim! Pedidos até às 17h chegam no mesmo dia na região (exemplo). Me manda a marca e o tamanho do pacote que eu confirmo o valor.'],
        ['Qual ração vocês indicam?', ['indica','indicam','melhor racao','filhote','gato','cachorro'], 'Depende da idade, porte e se é castrado. Me conta um pouquinho do seu pet que eu te mostro as opções que temos aqui.'],
        ['Vocês têm vacina?', ['vacina','veterinario','consulta','exame'], 'Trabalhamos com agendamento de vacina e consulta com o veterinário parceiro (exemplo). Quer que eu veja os dias disponíveis?'],
        ['Aceita Pix e cartão?', ['pix','cartao','pagamento','paga','parcel'], 'Aceitamos Pix, cartão de crédito e débito (exemplo). No Pix à vista tem condição especial na loja.'],
        ['Que horas vocês abrem?', ['abre','fecha','funciona','horario de funcionamento'], 'Abrimos de segunda a sábado, das 8h às 19h, e domingo das 9h às 13h (horário de exemplo).'],
        ['Tem brinquedo e petisco?', ['brinquedo','petisco','coleira','caminha','areia'], 'Temos sim! Brinquedos, petiscos, coleiras, caminhas e areia pra gato. Quer que eu separe alguma coisa pra você retirar?'],
        ['Meu cachorro tá passando mal', ['passando mal','doente','vomit','dor','emergencia','sangue'], 'Sinto muito 😟 Nesse caso o certo é atendimento veterinário o quanto antes. Já chamei o responsável da loja pra te orientar agora — aguarda um minutinho, por favor.']
      ]},
    drogaria: { nome:'Drogaria', ico:'💊', loja:'Drogaria Saúde Total (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Drogaria Saúde Total 💊 Posso ajudar com preços, entrega e disponibilidade. O que você procura?',
      qa:[
        ['Vocês têm dipirona?', ['dipirona','tem','estoque','disponivel','remedio','medicamento'], 'Temos opções em estoque (demonstração). Me fala a apresentação que você usa que eu confirmo o valor certinho.'],
        ['Quanto custa?', ['quanto custa','preco','valor','custa'], 'Me fala o nome do produto e a quantidade que eu te passo o preço na hora. Em muitos itens temos desconto no cadastro (exemplo).'],
        ['Vocês entregam em casa?', ['entrega','entregam','delivery','motoboy','casa'], 'Entregamos na região, geralmente em até 1 hora (exemplo). Me passa seu bairro que eu confirmo a taxa e o prazo.'],
        ['Precisa de receita?', ['receita','controlado','antibiotico','tarja'], 'Alguns medicamentos só podem ser vendidos com receita, por lei. Me manda uma foto da receita que o farmacêutico confere e já te responde.'],
        ['Tô com dor, o que eu tomo?', ['dor','febre','gripe','o que tomo','indicacao','sintoma'], 'Pra sua segurança, quem indica medicamento é o farmacêutico. Já chamei ele aqui pra te atender pessoalmente — um minutinho, por favor 🙏'],
        ['Vocês medem pressão?', ['pressao','glicemia','teste','aferir'], 'Medimos pressão e fazemos teste de glicemia na loja (exemplo). É só chegar no balcão, não precisa agendar.'],
        ['Aceita Pix e cartão?', ['pix','cartao','pagamento','parcel'], 'Aceitamos Pix, cartão e dinheiro (exemplo). Compras acima de um valor parcelamos sem juros.'],
        ['Que horas fecha hoje?', ['fecha','abre','horario','funciona','plantao'], 'Hoje ficamos abertos até às 22h (horário de exemplo). Precisando de algo, é só chamar aqui.'],
        ['Tem fralda e produtos de bebê?', ['fralda','bebe','leite','pomada','shampoo','protetor'], 'Temos a linha completa de bebê, higiene e beleza (exemplo). Quer que eu monte seu pedido pra entrega?']
      ]},
    manipulacao: { nome:'Farmácia de manipulação', ico:'🧪', loja:'Farmácia Vida Manipulados (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Farmácia Vida Manipulados 🧪 Posso ajudar com orçamento, prazos e envio de receita. Como posso ajudar?',
      qa:[
        ['Como faço um orçamento?', ['orcamento','quanto custa','preco','valor','cotacao'], 'É só me mandar uma foto da receita por aqui que eu retorno com o orçamento (demonstração). Sem compromisso!'],
        ['Qual o prazo pra ficar pronto?', ['prazo','pronto','demora','dias','quando'], 'O prazo comum é de 2 a 3 dias úteis após a aprovação (exemplo). Algumas fórmulas saem antes — confirmo no seu orçamento.'],
        ['Vocês manipulam cápsulas e cremes?', ['capsula','creme','xarope','pomada','sache','formula'], 'Manipulamos cápsulas, cremes, xaropes, sachês e outras formas, sempre seguindo a receita do profissional que prescreveu.'],
        ['Posso mandar a receita por foto?', ['receita','foto','enviar','mandar'], 'Pode sim! Manda a foto legível da receita aqui no WhatsApp que a farmacêutica confere e eu já te passo valor e prazo.'],
        ['Vocês entregam?', ['entrega','entregam','delivery','envio','correio'], 'Entregamos na região e enviamos pra outras cidades (exemplo). Me passa seu bairro ou CEP que eu confirmo.'],
        ['Precisa pagar adiantado?', ['adiantado','sinal','pagamento','pix','cartao'], 'Trabalhamos com sinal pra iniciar a manipulação e o restante na retirada (exemplo). Aceitamos Pix e cartão.'],
        ['Essa fórmula serve pra quê?', ['serve pra','pra que serve','efeito','dose','tomar'], 'Quem pode explicar a fórmula e a dose é a farmacêutica responsável, pra sua segurança. Já chamei ela pra te responder aqui 🙏'],
        ['Vocês fazem vitamina e suplemento?', ['vitamina','suplemento','colageno','magnesio','whey'], 'Fazemos fórmulas de vitaminas e suplementos conforme prescrição (exemplo). Manda sua receita ou me conta o que procura.'],
        ['Que horas vocês atendem?', ['horario','abre','fecha','funciona'], 'Atendemos de segunda a sexta, das 8h às 18h, e sábado até às 12h (horário de exemplo).']
      ]},
    ervas: { nome:'Casa de ervas e naturais', ico:'🌿', loja:'Casa de Ervas Raiz Viva (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Casa de Ervas Raiz Viva 🌿 Posso ajudar com chás, temperos, grãos e produtos naturais. O que você procura?',
      qa:[
        ['Vocês têm chá de camomila?', ['cha','camomila','erva','hibisco','boldo','capim'], 'Temos chás a granel e em caixinha (demonstração). Quer que eu separe uma quantidade pra você?'],
        ['Quanto custa o quilo?', ['quanto custa','preco','quilo','valor','gramas'], 'Vendemos a partir de 100g na maioria dos itens (exemplo). Me fala o produto e a quantidade que eu passo o valor.'],
        ['Tem castanha e grãos?', ['castanha','grao','quinoa','chia','linhaca','aveia','amendoim'], 'Temos castanhas, grãos, sementes e farinhas naturais (exemplo). Tudo fresquinho, girando toda semana.'],
        ['Vocês entregam?', ['entrega','entregam','delivery','casa'], 'Entregamos na região (exemplo). Me passa seu bairro e a listinha que eu já monto seu pedido.'],
        ['Esse chá serve pra emagrecer?', ['emagrecer','serve pra','cura','pressao','diabetes','doenca'], 'Produto natural não substitui tratamento médico, tá? Posso te mostrar as opções que o pessoal costuma procurar, mas pra saúde o certo é falar com um profissional. Já chamei a responsável pra te orientar melhor 🙏'],
        ['Tem tempero e especiaria?', ['tempero','especiaria','curcuma','paprica','canela','pimenta'], 'Temos uma parede inteira de temperos e especiarias a granel (exemplo). Quer alguma receita ou mistura pronta?'],
        ['Aceita Pix?', ['pix','cartao','pagamento'], 'Aceitamos Pix, cartão e dinheiro (exemplo).'],
        ['Tem mel e própolis?', ['mel','propolis','geleia','oleo','essencia'], 'Temos mel puro, própolis, óleos naturais e essências (exemplo). Quer que eu confirme os tamanhos disponíveis?'],
        ['Que horas abre?', ['horario','abre','fecha','funciona'], 'Abrimos de segunda a sábado, das 8h às 18h (horário de exemplo).']
      ]},
    restaurante: { nome:'Restaurante', ico:'🍽️', loja:'Restaurante Sabor de Casa (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente do Restaurante Sabor de Casa 🍽️ Posso ajudar com cardápio, reserva e delivery. Vai almoçar com a gente hoje?',
      qa:[
        ['Qual o cardápio de hoje?', ['cardapio','hoje','prato do dia','menu','almoco'], 'Hoje temos frango grelhado, bife acebolado e peixe, com arroz, feijão, salada e farofa (cardápio de exemplo). Quer que eu reserve seu prato?'],
        ['Quanto custa o prato feito?', ['quanto custa','preco','valor','pf','prato feito','marmitex'], 'O prato feito sai por R$ 24,90 e a marmitex a partir de R$ 19,90 (valores de exemplo).'],
        ['Vocês entregam?', ['entrega','entregam','delivery','marmitex em casa'], 'Entregamos no bairro e arredores (exemplo). Me passa o endereço que eu confirmo taxa e tempo.'],
        ['Posso reservar uma mesa?', ['reserva','mesa','reservar','aniversario'], 'Pode sim! Me fala o dia, horário e quantas pessoas que eu já deixo sua mesa reservada ✅'],
        ['Tem opção vegetariana?', ['vegetariano','vegano','sem carne','salada'], 'Temos prato vegetariano todo dia e saladas montadas na hora (exemplo).'],
        ['Que horas vocês abrem?', ['horario','abre','fecha','funciona'], 'Almoço das 11h às 15h e jantar das 18h às 22h, de segunda a sábado (horário de exemplo).'],
        ['Aceita Pix e vale-refeição?', ['pix','cartao','vale','pagamento','vr'], 'Aceitamos Pix, cartão e os principais vales-refeição (exemplo).'],
        ['Fazem encomenda pra festa?', ['festa','encomenda','evento','quantidade'], 'Fazemos encomendas pra eventos (exemplo). Me conta quantas pessoas e a data que eu monto um orçamento.'],
        ['Onde vocês ficam?', ['onde','endereco','localizacao','fica'], 'Ficamos na rua principal do bairro, com estacionamento na frente (endereço de exemplo). Quer que eu te mande a localização?']
      ]},
    hamburgueria: { nome:'Hamburgueria', ico:'🍔', loja:'Burger do Bairro (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente do Burger do Bairro 🍔 Bateu a fome? Posso te passar o cardápio e já anotar seu pedido.',
      qa:[
        ['Me manda o cardápio', ['cardapio','menu','lanche','opcoes'], 'Temos smash, artesanal de 180g, frango crocante e opção vegetariana (cardápio de exemplo). Quer que eu te mande os combos com batata e refri?'],
        ['Quanto custa o combo?', ['quanto custa','preco','combo','valor'], 'O combo smash com batata e refri sai por R$ 34,90 (valor de exemplo). Hoje tem promoção no segundo lanche!'],
        ['Vocês entregam aqui?', ['entrega','entregam','delivery','bairro'], 'Entregamos na região em cerca de 40 minutos (exemplo). Me passa seu endereço que eu confirmo.'],
        ['Posso tirar a cebola?', ['tirar','sem cebola','sem queijo','ponto da carne','mal passado','bem passado'], 'Pode montar do seu jeito: tiro o que você não gosta e faço a carne no ponto que pedir. É só me falar no pedido.'],
        ['Tem lanche vegetariano?', ['vegetariano','vegano','sem carne'], 'Temos burger de grão-de-bico e de cogumelos (exemplo), com maionese da casa.'],
        ['Que horas fecha?', ['fecha','abre','horario','funciona'], 'Funcionamos das 18h às 23h30, todos os dias (horário de exemplo).'],
        ['Aceita Pix?', ['pix','cartao','pagamento'], 'Aceitamos Pix, cartão na entrega e pagamento pelo link (exemplo).'],
        ['Quero fazer um pedido', ['pedido','quero pedir','pedir','encomendar'], 'Bora! Me fala qual lanche, o ponto da carne e seu endereço que eu já anoto e te passo o total ✅'],
        ['Tem milkshake e sobremesa?', ['milkshake','sobremesa','doce','acai','batata'], 'Temos milkshake, batata rústica, onion rings e brownie (exemplo). Quer incluir no pedido?']
      ]},
    roupa: { nome:'Loja de roupa', ico:'👕', loja:'Loja Estilo Livre (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Loja Estilo Livre 👕 Posso ajudar com tamanhos, preços e novidades. O que você procura?',
      qa:[
        ['Tem esse modelo no M?', ['tamanho','tem no','m','g','p','numero','estoque'], 'Me manda uma foto ou o nome da peça e seu tamanho que eu confiro no estoque na hora (demonstração).'],
        ['Quanto custa?', ['quanto custa','preco','valor'], 'Me fala qual peça você viu que eu te passo o valor. Essa semana tem peças selecionadas com desconto (exemplo).'],
        ['Vocês trocam?', ['troca','trocam','devolver','devolucao'], 'Trocamos em até 30 dias com a etiqueta e o cupom (exemplo), por tamanho ou outra peça.'],
        ['Parcelam no cartão?', ['parcela','parcelam','cartao','pix','pagamento'], 'Parcelamos em até 3x sem juros e no Pix tem desconto (exemplo).'],
        ['Chegou novidade?', ['novidade','colecao','lancamento','chegou'], 'Chegou coleção nova essa semana (exemplo)! Quer que eu te mande fotos das peças do seu tamanho?'],
        ['Vocês entregam ou enviam?', ['entrega','envio','correio','delivery'], 'Entregamos no bairro e enviamos pra todo o Brasil (exemplo). Me passa seu CEP que eu calculo o frete.'],
        ['Tem provador?', ['provador','experimentar','provar'], 'Temos provador na loja e, se preferir, separo as peças pra você provar sem fila (exemplo).'],
        ['Que horas abre?', ['horario','abre','fecha','funciona'], 'Abrimos de segunda a sábado, das 9h às 19h (horário de exemplo).'],
        ['Tem plus size?', ['plus','plus size','tamanho grande','infantil','masculino','feminino'], 'Trabalhamos com feminino, masculino e plus size (exemplo). Me fala o que procura que eu te mostro as opções.']
      ]},
    calcados: { nome:'Calçados', ico:'👟', loja:'Calçados Passo Certo (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Calçados Passo Certo 👟 Posso ajudar com numeração, modelos e preços. Qual calçado você procura?',
      qa:[
        ['Tem esse tênis no 40?', ['numero','numeracao','tem no','tamanho','estoque'], 'Me manda foto do modelo e sua numeração que eu confiro no estoque agora (demonstração).'],
        ['Quanto custa?', ['quanto custa','preco','valor'], 'Me fala o modelo que eu te passo o valor. Tem linha em promoção essa semana (exemplo).'],
        ['Vocês trocam número?', ['troca','trocam','numero errado','devolver'], 'Trocamos a numeração em até 30 dias, sem uso e com a caixa (exemplo).'],
        ['Parcelam?', ['parcela','cartao','pix','pagamento'], 'Parcelamos em até 4x sem juros e no Pix tem desconto (exemplo).'],
        ['Tem tênis pra corrida?', ['corrida','esporte','academia','caminhada','trabalho','bota','sandalia'], 'Temos linha de corrida, academia, trabalho e social (exemplo). Me conta o uso que eu indico os modelos certos.'],
        ['Vocês entregam?', ['entrega','envio','delivery','correio'], 'Entregamos no bairro e enviamos pra todo o Brasil (exemplo). Me passa seu CEP que eu calculo.'],
        ['Tem infantil?', ['infantil','crianca','bebe','escolar'], 'Temos infantil e escolar de várias numerações (exemplo). Qual idade e número você procura?'],
        ['Que horas abre?', ['horario','abre','fecha','funciona'], 'Abrimos de segunda a sábado, das 9h às 19h (horário de exemplo).'],
        ['Fazem encomenda de modelo?', ['encomenda','encomendar','modelo especifico'], 'Se não tiver seu número, encomendamos e te avisamos quando chegar (exemplo). Quer deixar seu nome na lista?']
      ]},
    adega: { nome:'Adega', ico:'🍷', loja:'Adega do Bairro (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Adega do Bairro 🍷 Atendimento só pra maiores de 18 anos, tá? Posso ajudar com cervejas, vinhos e entrega.',
      qa:[
        ['Quanto custa o engradado?', ['engradado','caixa','quanto custa','preco','cerveja'], 'Me fala a marca e a quantidade que eu te passo o valor. No engradado fechado tem preço especial (exemplo).'],
        ['Vocês entregam gelada?', ['entrega','gelada','delivery','entregam'], 'Entregamos gelada na região (exemplo), só pra maior de 18 com documento na entrega. Me passa seu endereço.'],
        ['Tem vinho bom e barato?', ['vinho','tinto','branco','espumante'], 'Temos vinhos a partir de R$ 29,90 (exemplo), do seco ao suave. É pra acompanhar comida ou presentear?'],
        ['Tem gelo e carvão?', ['gelo','carvao','churrasco','copo','descartavel'], 'Temos gelo, carvão, copos e tudo pro churrasco (exemplo). Quer montar o kit completo?'],
        ['Aceita Pix?', ['pix','cartao','pagamento'], 'Aceitamos Pix, cartão e dinheiro (exemplo).'],
        ['Que horas fecha?', ['fecha','abre','horario','funciona'], 'Funcionamos até às 23h de segunda a quinta e até 1h no fim de semana (horário de exemplo).'],
        ['Tem whisky e gin?', ['whisky','gin','vodka','cachaca','destilado'], 'Temos destilados nacionais e importados (exemplo). Me fala a marca que eu confirmo o valor.'],
        ['Fazem preço pra festa?', ['festa','quantidade','atacado','evento'], 'Pra festa montamos preço fechado por quantidade e consignamos o que não gelar (exemplo). Me conta quantas pessoas.'],
        ['Sou menor, pode vender?', ['menor','idade','16','17','documento'], 'Não posso, é lei: bebida alcoólica só pra maiores de 18 anos, com documento. Mas temos refrigerante, suco e energético pra você 👍']
      ]},
    celular: { nome:'Loja de celular', ico:'📱', loja:'Celular Center (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Celular Center 📱 Posso ajudar com aparelhos, acessórios e conserto. O que você precisa?',
      qa:[
        ['Quanto custa trocar a tela?', ['tela','trocar','quebrou','display','conserto','arrumar'], 'O valor depende do modelo e do tipo de tela. Me fala qual é seu aparelho que eu te passo uma estimativa — o orçamento fechado é só depois da avaliação na loja (demonstração).'],
        ['Vocês consertam na hora?', ['na hora','prazo','demora','pronto','quanto tempo'], 'Muitos serviços saem no mesmo dia (exemplo), mas o prazo certinho a gente confirma depois de avaliar o aparelho. Não quero te prometer e furar, tá?'],
        ['Tem capinha e película?', ['capinha','pelicula','capa','carregador','cabo','fone'], 'Temos capinhas, películas aplicadas na hora, carregadores e fones (exemplo). Qual é seu modelo?'],
        ['Vocês vendem aparelho novo?', ['aparelho','celular novo','iphone','samsung','motorola','xiaomi'], 'Vendemos aparelhos novos e seminovos com garantia (exemplo). Me fala quanto você quer investir que eu te mostro as opções.'],
        ['Parcelam no cartão?', ['parcela','cartao','pix','pagamento','boleto'], 'Parcelamos em até 12x no cartão e no Pix tem desconto (exemplo).'],
        ['Meu celular molhou, e agora?', ['molhou','agua','caiu','nao liga','bateria','inchada'], 'Desliga ele e não coloca pra carregar, tá? Traz aqui o quanto antes pra avaliação — quanto mais rápido, maior a chance de salvar. Já aviso o técnico.'],
        ['Vocês fazem backup e transferência?', ['backup','transferencia','passar','dados','formatar'], 'Fazemos transferência de dados e backup na troca de aparelho (exemplo).'],
        ['Que horas abre?', ['horario','abre','fecha','funciona'], 'Abrimos de segunda a sábado, das 9h às 19h (horário de exemplo).'],
        ['Compram celular usado?', ['compram','vender','usado','avaliacao','troca'], 'Avaliamos seu usado na troca por um novo (exemplo). Traz ele aqui que a gente avalia na hora.']
      ]}
  };

  var chipsEl = document.getElementById('testeChips');
  var chatEl = document.getElementById('testeChat');
  var lojaEl = document.getElementById('testeLoja');
  var formEl = document.getElementById('testeForm');
  var inputEl = document.getElementById('testeInput');
  var ctaEl = document.getElementById('testeCta');
  if (!chipsEl || !chatEl) return;

  var atual = 'pet';
  function norm(s){ return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  function bolha(texto, quem){
    var d = document.createElement('div');
    d.className = 'msg ' + quem;
    d.textContent = texto;
    chatEl.appendChild(d);
    chatEl.scrollTop = chatEl.scrollHeight;
    return d;
  }
  function responder(pergunta){
    bolha(pergunta, 'cliente');
    var dig = bolha('', 'vini digitando');
    dig.innerHTML = '<i></i><i></i><i></i>';
    chatEl.scrollTop = chatEl.scrollHeight;
    var p = norm(pergunta), melhor = null, pontos = 0;
    NICHOS[atual].qa.forEach(function(item){
      var pts = 0;
      item[1].forEach(function(k){ if (p.indexOf(norm(k)) >= 0) pts += k.length; });
      if (pts > pontos) { pontos = pts; melhor = item; }
    });
    setTimeout(function(){
      dig.remove();
      if (melhor) bolha(melhor[2], 'vini');
      else bolha('Boa pergunta! Essa eu não tenho na ponta da língua — já chamei o dono da loja pra te responder pessoalmente. É assim que eu trabalho: resolvo o repetitivo e chamo o humano quando precisa 😉', 'vini');
    }, 900);
  }
  function ativar(id){
    atual = id;
    var n = NICHOS[id];
    lojaEl.textContent = n.loja + ' · demonstração';
    chatEl.innerHTML = '';
    bolha(n.saudacao, 'vini');
    var sug = document.getElementById('testeSugestoes');
    sug.innerHTML = '';
    n.qa.slice(0, 6).forEach(function(item){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sugestao'; b.textContent = item[0];
      b.addEventListener('click', function(){ responder(item[0]); });
      sug.appendChild(b);
    });
    chipsEl.querySelectorAll('button').forEach(function(b){
      b.classList.toggle('on', b.dataset.nicho === id);
    });
    var msg = encodeURIComponent('🤖 Vim pelo site Meu Funcionário Virtual. Testei o Vini no nicho ' + n.nome + ' e quero ele na minha loja.');
    ctaEl.href = 'https://wa.me/5511992623051?text=' + msg;
  }
  Object.keys(NICHOS).forEach(function(id){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nicho'; b.dataset.nicho = id;
    b.textContent = NICHOS[id].ico + ' ' + NICHOS[id].nome;
    b.addEventListener('click', function(){ ativar(id); });
    chipsEl.appendChild(b);
  });
  formEl.addEventListener('submit', function(e){
    e.preventDefault();
    var v = inputEl.value.trim();
    if (!v) return;
    inputEl.value = '';
    responder(v);
  });
  ativar('pet');
})();
