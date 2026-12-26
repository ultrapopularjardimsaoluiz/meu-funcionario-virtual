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
      ]},
    academia: { nome:'Academia e suplementos', ico:'🏋️', loja:'Academia Força Total (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Academia Força Total 🏋️ Posso ajudar com planos, aula experimental e suplementos como whey e creatina. Bora treinar?',
      qa:[
        ['Quanto custa o whey protein?', ['whey','whey protein','proteina em po','isolado','concentrado'], 'Temos whey concentrado, isolado e 3W a partir de R$ 129 o pote de 900g (valor de exemplo). Quer que eu te mostre as marcas e sabores?'],
        ['Vocês têm creatina?', ['creatina','creatine','monohidratada'], 'Temos creatina monohidratada pura de 300g e 500g (exemplo), com laudo da marca. Quer que eu separe uma pra você?'],
        ['Tem barra de proteína?', ['barra de proteina','barrinha','protein bar','snack proteico'], 'Temos barrinhas de proteína de vários sabores (exemplo), inclusive caixa fechada com desconto. Quer levar pra semana toda?'],
        ['Quanto é o plano mensal?', ['plano mensal','mensalidade','plano anual','quanto custa treinar','preco da academia'], 'O plano mensal sai R$ 119 e o anual sai bem mais em conta por mês (valores de exemplo), sem taxa escondida. Quer que eu calcule o melhor pra você?'],
        ['Posso fazer aula experimental?', ['aula experimental','experimentar','conhecer','teste gratis','primeira aula'], 'Pode sim! A primeira aula é experimental e gratuita (exemplo). Me fala seu nome e o melhor horário que já deixo agendado ✅'],
        ['Vocês têm personal trainer?', ['personal','personal trainer','treino personalizado','acompanhamento'], 'Temos personais parceiros com pacotes de 8 e 12 aulas (exemplo). Quer que eu te passe os valores e horários livres?'],
        ['Que horas a academia abre?', ['abre','fecha','horario','funciona','horario de pico','lotada'], 'Abrimos de segunda a sexta das 5h às 23h e sábado até às 14h (horário de exemplo). O pico é das 18h às 20h — de manhã é bem mais tranquilo.'],
        ['Como faço a matrícula?', ['matricula','inscricao','comecar','cadastrar','documentos'], 'A matrícula é rapidinha: documento com foto e a primeira mensalidade (exemplo). Dá pra começar hoje mesmo. Quer que eu já deixe seu cadastro pronto?'],
        ['Tem pré-treino?', ['pre-treino','pre treino','pre workout','cafeina','energia pra treinar'], 'Temos pré-treino com e sem cafeína (exemplo). Atenção: quem tem pressão alta ou problema no coração precisa de liberação médica antes, tá? Quer ver as opções?']
      ]},
    acougue: { nome:'Açougue', ico:'🥩', loja:'Açougue Boi na Brasa (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente do Açougue Boi na Brasa 🥩 Posso ajudar com cortes, kit churrasco, encomenda e entrega. Vai sair um churrasco hoje?',
      qa:[
        ['Quanto tá a picanha?', ['picanha','preco da picanha','quilo da picanha'], 'A picanha tá R$ 69,90 o quilo (valor de exemplo), peça inteira ou fatiada do jeito que você gosta. Quer que eu separe uma?'],
        ['Vocês têm kit churrasco?', ['kit churrasco','kit','churrasco pra','combo churrasco'], 'Temos kit churrasco pra 5, 10 e 20 pessoas (exemplo), com carne, linguiça, frango e carvão. Pra quantas pessoas é o seu?'],
        ['Vocês entregam em casa?', ['entrega','entregam','delivery','motoboy'], 'Entregamos na região no mesmo dia (exemplo), carne embalada e refrigerada. Me passa seu bairro e a lista que eu já monto.'],
        ['Posso encomendar pra sábado?', ['encomenda','encomendar','reservar','sabado','fim de semana'], 'Pode encomendar sim! Deixo seu corte separado e fresquinho pro horário que você passar (exemplo). O que vai ser?'],
        ['Vocês cortam na hora?', ['cortam na hora','corte','fatiar','bife','pedaco'], 'Cortamos na hora, do tamanho que você pedir: bife, cubos pra espetinho, tiras pra strogonoff (exemplo). É só falar o corte.'],
        ['Tem frango inteiro e coxa?', ['frango','coxa','sobrecoxa','peito de frango','file de frango'], 'Temos frango inteiro, coxa, sobrecoxa e filé de peito fresquinhos (exemplo). Quer temperado também?'],
        ['Tem linguiça e espetinho?', ['linguica','espetinho','espeto','toscana','calabresa'], 'Temos linguiça toscana, calabresa e espetinhos montados de carne, frango e queijo coalho (exemplo). Quantos você precisa?'],
        ['Vocês têm carne temperada?', ['temperada','temperado','marinada','pronta pra assar'], 'Temos cortes temperados e marinados prontos pra brasa ou forno (exemplo). Quer que eu te passe as opções do dia?'],
        ['Que horas vocês abrem?', ['abre','fecha','horario','funciona','domingo'], 'Abrimos de segunda a sábado das 7h às 20h e domingo até às 13h (horário de exemplo), pra garantir o churrasco do almoço.']
      ]},
    padaria: { nome:'Padaria e confeitaria', ico:'🥐', loja:'Padaria Pão Dourado (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Padaria Pão Dourado 🥐 Posso ajudar com pão quentinho, bolo de encomenda e kit festa. O que vai ser hoje?',
      qa:[
        ['Que horas sai pão francês quentinho?', ['pao frances','quentinho','fornada','paozinho','sai o pao'], 'Tem fornada de pão francês às 6h, 11h e 16h (horário de exemplo) — sai quentinho e crocante. Quer que eu separe os seus?'],
        ['Vocês fazem bolo de encomenda?', ['bolo de encomenda','encomendar bolo','bolo de aniversario','bolo'], 'Fazemos bolo de aniversário sob encomenda (exemplo), vários recheios e tamanhos. Pra quantas pessoas e pra quando é?'],
        ['Tem salgado pra festa?', ['salgado','coxinha','bolinha de queijo','salgadinho','cento'], 'Temos salgadinhos por cento: coxinha, bolinha de queijo, risoles e empadinha (exemplo). Quer frito na hora ou congelado?'],
        ['Vocês servem café da manhã?', ['cafe da manha','cafe','cappuccino','lanche','misto quente'], 'Servimos café, cappuccino, misto quente e pão na chapa o dia todo (exemplo). Quer montar seu café da manhã aqui?'],
        ['Tem pão de queijo?', ['pao de queijo','queijo'], 'Tem pão de queijo quentinho saindo do forno várias vezes ao dia (exemplo), e também o pacote congelado pra assar em casa.'],
        ['Vocês fazem torta?', ['torta','torta doce','torta salgada','cheesecake'], 'Temos tortas doces e salgadas na vitrine e por encomenda (exemplo): limão, morango, frango e palmito. Qual você procura?'],
        ['Tem kit festa?', ['kit festa','kit','festa completa','combo festa'], 'Montamos kit festa com bolo, salgadinhos, docinhos e refrigerante (exemplo), do tamanho da sua festa. Pra quantas pessoas?'],
        ['Vocês entregam?', ['entrega','entregam','delivery'], 'Entregamos na região (exemplo), inclusive encomenda de bolo com cuidado redobrado. Me passa seu bairro que confirmo.'],
        ['Que horas abre?', ['abre','fecha','horario','funciona'], 'Abrimos todo dia das 6h às 21h (horário de exemplo), inclusive feriado.']
      ]},
    salao: { nome:'Salão e barbearia', ico:'💇', loja:'Salão Bela Forma (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente do Salão Bela Forma 💇 Posso ajudar com corte, coloração, unha, barba e agendamento. Quer marcar um horário?',
      qa:[
        ['Quanto custa o corte?', ['corte','cortar o cabelo','quanto custa cortar'], 'O corte feminino sai a partir de R$ 60 e o masculino a partir de R$ 35 (valores de exemplo), com lavagem inclusa. Quer agendar?'],
        ['Vocês fazem escova e hidratação?', ['escova','hidratacao','progressiva','selagem','botox capilar'], 'Fazemos escova, hidratação profunda e reconstrução (exemplo). O resultado varia com o tipo do cabelo — na avaliação a gente te fala certinho o que ele precisa.'],
        ['Vocês fazem coloração?', ['coloracao','tinta','pintar','luzes','mechas','loiro'], 'Fazemos coloração, luzes e mechas (exemplo). Antes de química fazemos teste de mecha pra segurança do seu cabelo, tá? Quer agendar a avaliação?'],
        ['Tem manicure e pedicure?', ['unha','manicure','pedicure','esmalte','gel','alongamento'], 'Temos manicure, pedicure, esmaltação em gel e alongamento (exemplo). Quer marcar pé e mão juntos?'],
        ['Fazem barba?', ['barba','barbearia','navalha'], 'Fazemos barba na navalha com toalha quente (exemplo), e combo corte + barba sai mais em conta. Quer um horário hoje?'],
        ['Como agendo um horário?', ['agendar','marcar','horario','agenda','vaga'], 'É só me falar o serviço e o melhor dia e horário que eu já deixo reservado e confirmo aqui ✅ (demonstração)'],
        ['Vocês têm pacote pra noiva?', ['noiva','pacote noiva','madrinha','formatura','debutante'], 'Temos pacote noiva com penteado, maquiagem e prova antes do grande dia (exemplo). Qual é a data? A gente monta tudo com calma.'],
        ['Aceita Pix e cartão?', ['pix','cartao','pagamento','parcel'], 'Aceitamos Pix, cartão e dinheiro (exemplo). Pacotes maiores parcelamos.'],
        ['Que horas vocês atendem?', ['abre','fecha','funciona','atende ate'], 'Atendemos de terça a sábado, das 9h às 19h (horário de exemplo). Sábado lota rápido — melhor agendar antes!']
      ]},
    oficina: { nome:'Oficina mecânica', ico:'🔧', loja:'Oficina Auto Center Silva (loja de exemplo)',
      saudacao:'Oi! Sou o Vini, atendente da Oficina Auto Center Silva 🔧 Posso ajudar com revisão, orçamento e agendamento. O que seu carro precisa?',
      qa:[
        ['Quanto custa a revisão?', ['revisao','revisar','manutencao preventiva'], 'A revisão completa sai a partir de R$ 299 mais as peças (valor de exemplo). O preço fechado a gente confirma depois de avaliar o carro, sem surpresa. Quer agendar?'],
        ['Vocês trocam óleo?', ['troca de oleo','oleo','filtro de oleo'], 'Trocamos óleo e filtro na hora, com óleo da especificação do seu carro (exemplo). Me fala o modelo e ano que passo o valor.'],
        ['Meu freio tá fazendo barulho', ['freio','pastilha','disco','barulho ao frear','pedal'], 'Barulho no freio não dá pra deixar pra depois 😟 Traz o carro pra gente avaliar pastilha e disco — o orçamento é sem compromisso e só fechamos depois do diagnóstico.'],
        ['Vocês mexem com suspensão?', ['suspensao','amortecedor','mola','batendo','barulho na suspensao'], 'Mexemos com suspensão completa: amortecedor, bucha, pivô e bandeja (exemplo). Primeiro avaliamos e te mostramos o que realmente precisa trocar.'],
        ['Como faço um orçamento?', ['orcamento','quanto custa','preco','valor'], 'Me conta o problema e o modelo do carro que já te passo uma estimativa. O orçamento fechado é só depois da avaliação na oficina (demonstração), pra não te prometer errado.'],
        ['Qual o prazo do serviço?', ['prazo','demora','pronto','quanto tempo'], 'Serviço simples sai no mesmo dia (exemplo). O prazo certinho confirmamos depois do diagnóstico e da chegada das peças.'],
        ['Vocês têm guincho?', ['guincho','reboque','carro quebrou','nao pega','pane'], 'Temos guincho parceiro 24h na região (exemplo). Me passa sua localização que já aciono e aviso a oficina.'],
        ['Fazem alinhamento e balanceamento?', ['alinhamento','balanceamento','geometria','puxando'], 'Fazemos alinhamento, balanceamento e rodízio de pneus (exemplo), com relatório impresso do antes e depois.'],
        ['Que horas a oficina abre?', ['abre','fecha','horario','funciona','sabado'], 'Abrimos de segunda a sexta das 8h às 18h e sábado até às 12h (horário de exemplo).']
      ]},
    cosmeticos: { nome:'Cosméticos e perfumes', ico:'💄', loja:'Inspired Fragrâncias (loja de teste)',
      saudacao:'Oi! Sou o Vini, da Inspired Fragrâncias 💙 Me conta: é pra você ou pra presente? E quais perfumes você já usou e gostou? Cruzando com nosso catálogo, eu te indico o perfume certo pro seu gosto.',
      qa:[
        ['Quero um perfume parecido com um que já uso', ['parecido','ja uso','ja usou','gosto do','gostava'], 'Me fala quais perfumes você já usou e gostou que eu cruzo com nosso catálogo e te indico os mais parecidos — pode ser importado ou nacional.'],
        ['Não sei qual perfume escolher', ['nao sei','escolher','sugestao','indica','recomenda','qual combina'], 'Sem problema! Me conta 2 coisas: é pra você ou presente? E você prefere cheiro doce, fresco ou marcante? Com isso eu já te indico.'],
        ['Vocês têm perfume importado?', ['perfume','importado','fragrancia','colonia'], 'Temos perfumes importados e nacionais (exemplo), com tester na loja pra você sentir na pele antes de levar. É pra você ou pra presente?'],
        ['Tem produto pra skincare?', ['skincare','pele','serum','vitamina c','protetor solar','hidratante facial'], 'Temos linha completa de skincare: limpeza, sérum, hidratante e protetor solar (exemplo). Me conta seu tipo de pele que mostro as opções.'],
        ['Vocês vendem maquiagem?', ['maquiagem','batom','base','rimel','mascara','sombra','blush'], 'Temos maquiagem completa, do básico ao profissional (exemplo), com provador na loja. Quer ajuda pra montar um kit?'],
        ['Tem produto pra cabelo?', ['cabelo','shampoo','mascara capilar','oleo capilar','leave-in'], 'Temos shampoo, máscara, óleo e leave-in pra cada tipo de cabelo (exemplo): cacheado, liso, com química. Qual é o seu?'],
        ['Vocês montam kit presente?', ['kit presente','presente','kit','cesta','lembrancinha'], 'Montamos kit presente na caixa decorada (exemplo), do tamanho do seu bolso, com cartãozinho. Pra quem é o presente?'],
        ['Posso testar antes de comprar?', ['tester','testar','provar','amostra'], 'Pode! Temos tester de perfume e maquiagem na loja (exemplo) pra você experimentar sem compromisso.'],
        ['Vocês trocam produto lacrado?', ['troca','trocar','lacrado','devolver'], 'Produto lacrado, com nota, trocamos em até 7 dias (exemplo). Produto aberto por higiene não conseguimos trocar, tá?'],
        ['Vocês entregam?', ['entrega','entregam','delivery'], 'Entregamos na região no mesmo dia (exemplo), embalagem discreta e protegida. Me passa seu bairro.'],
        ['Aceita Pix e parcela?', ['pix','cartao','parcela','pagamento'], 'Aceitamos Pix com desconto e parcelamos no cartão (exemplo).']
      ]}

  };


  // Banco expandido: perguntas específicas + comuns a todo comércio
  var EXTRAS = {
    pet:[
      ['Tem táxi dog?', ['taxi dog','buscar','levar','transporte'], 'Temos táxi dog na região (exemplo): buscamos e levamos seu pet com segurança. Me passa seu bairro que confirmo o valor.'],
      ['Vocês têm hospedagem?', ['hospedagem','hotel','dormir','viagem','creche'], 'Temos hospedagem e creche com monitoramento (exemplo). Quer agendar uma visita pra conhecer o espaço?'],
      ['Fazem tosa higiênica?', ['tosa higienica','unha','ouvido','dente'], 'Fazemos tosa higiênica, corte de unha e limpeza de ouvido (exemplo). Posso encaixar junto com o banho.'],
      ['Tem ração pra gato castrado?', ['castrado','gato castrado','obeso','light'], 'Temos linhas pra castrados e controle de peso (exemplo). Me fala idade e peso do seu gato que mostro as opções.'],
      ['Vocês vendem aquário e peixe?', ['aquario','peixe','passaro','hamster','coelho'], 'Trabalhamos também com peixes, aves e pequenos mamíferos (exemplo). O que você procura?'],
      ['Meu pet tá com pulga, o que faço?', ['pulga','carrapato','coceira','antipulgas'], 'Temos antipulgas em pipeta, coleira e comprimido (exemplo) — a escolha depende do peso e da idade. Se tiver ferida ou muita coceira, o certo é o veterinário olhar. Me fala o peso dele?'],
      ['Tem desconto em pacote de banho?', ['pacote','desconto','promocao','fidelidade'], 'No pacote mensal de banhos sai mais barato que avulso (exemplo). Quer que eu monte as contas pro porte do seu pet?']
    ],
    drogaria:[
      ['Tem genérico mais barato?', ['generico','mais barato','similar','referencia'], 'Na maioria dos itens temos o genérico, que costuma sair bem mais em conta (exemplo). Me manda o nome ou foto da receita que comparo pra você.'],
      ['Vocês aplicam injeção?', ['injecao','injetavel','aplicar','ampola'], 'Aplicação de injetável é feita pelo farmacêutico, com a receita quando exigida (exemplo). Traz a receita que ele avalia na hora.'],
      ['Tem dermocosmético e protetor?', ['dermo','protetor solar','creme','skincare','vitamina c'], 'Temos a linha de dermocosméticos e proteção solar (exemplo). Quer ajuda pra escolher pro seu tipo de pele?'],
      ['Vocês fazem entrega de madrugada?', ['madrugada','24 horas','urgente','noite'], 'Nosso horário vai até às 22h (exemplo). Me fala o que precisa que vejo a entrega mais rápida pra você agora.'],
      ['Tem aparelho de pressão pra vender?', ['aparelho de pressao','glicosimetro','termometro','oximetro'], 'Temos aparelhos de pressão, glicosímetro e termômetro (exemplo), e ensinamos a usar na loja.'],
      ['Meu remédio acabou, consigo sem receita?', ['acabou','sem receita','renovar','uso continuo'], 'Depende do medicamento: alguns só com receita nova, por lei. Me manda o nome que o farmacêutico confere e te orienta o caminho certo.'],
      ['Tem desconto pra idoso?', ['idoso','desconto','cadastro','fidelidade','promocao'], 'Temos desconto no cadastro e condições especiais em uso contínuo (exemplo). Quer que eu cadastre seu CPF pra já valer hoje?']
    ],
    manipulacao:[
      ['Qual a validade da fórmula?', ['validade','vence','duracao','conservar','geladeira'], 'A validade vem no rótulo e varia por fórmula (exemplo). Na entrega explicamos como conservar certinho.'],
      ['Posso repetir a fórmula?', ['repetir','renovar','mesma formula','refazer'], 'Se a receita ainda estiver válida, repetimos sem você precisar vir aqui (exemplo). Me confirma seu nome que localizo a última fórmula.'],
      ['Vocês manipulam pra pet?', ['pet','cachorro','gato','veterinario'], 'Manipulamos fórmulas veterinárias com receita do veterinário (exemplo), inclusive com sabor pra facilitar.'],
      ['Tem desconto em fórmula contínua?', ['desconto','continuo','promocao','fidelidade'], 'Em tratamento contínuo temos condição especial na repetição (exemplo). Quer que eu calcule pra 60 e 90 dias?'],
      ['Vocês fazem cosmético personalizado?', ['cosmetico','serum','creme facial','shampoo'], 'Fazemos dermocosméticos personalizados conforme prescrição (exemplo). Manda a receita que orçamos.'],
      ['Posso retirar na loja?', ['retirar','retirada','buscar'], 'Pode retirar aqui ou receber em casa (exemplo). Avisamos no WhatsApp assim que ficar pronto ✅'],
      ['Aceitam receita de outro estado?', ['outro estado','receita digital','assinatura digital'], 'Aceitamos receita digital com assinatura válida (exemplo). Manda a foto/PDF que a farmacêutica confere.']
    ],
    ervas:[
      ['Tem produto a granel?', ['granel','solta','peso','100g'], 'Quase tudo é a granel: você leva a quantidade que quiser, a partir de 100g (exemplo), sem desperdício.'],
      ['Vocês têm farinha sem glúten?', ['sem gluten','farinha','tapioca','amendoas','coco'], 'Temos farinhas sem glúten e low carb (exemplo): amêndoas, coco, aveia sem glúten e outras.'],
      ['Tem suplemento natural?', ['suplemento','colageno','maca','spirulina','clorella'], 'Temos suplementos naturais em cápsula e a granel (exemplo). Lembro: não substitui orientação de profissional de saúde, tá?'],
      ['Vocês montam kit de chás?', ['kit','presente','cesta'], 'Montamos kits de chás e temperos pra presente (exemplo), do tamanho do seu bolso.'],
      ['Tem produto pra vegano?', ['vegano','vegetariano','proteina vegetal'], 'Temos linha vegana completa: proteínas, grãos, leites vegetais e temperos (exemplo).'],
      ['O produto é fresco?', ['fresco','validade','qualidade','procedencia'], 'Giramos o estoque toda semana e cada lote tem validade na etiqueta (exemplo). Quer que eu separe do lote mais novo?'],
      ['Tem desconto comprando mais?', ['desconto','promocao','quantidade','atacado'], 'Em quantidades maiores o preço por quilo cai (exemplo). Me fala quanto precisa que monto a melhor conta.']
    ],
    restaurante:[
      ['Tem marmita mensal?', ['marmita mensal','plano','mensal','todo dia'], 'Temos plano de marmita mensal com preço fechado (exemplo), entrega no horário combinado. Quer os valores?'],
      ['Vocês têm rodízio?', ['rodizio','buffet','quilo','self service'], 'Temos buffet por quilo no almoço (exemplo), com saladas e sobremesa inclusas no prato feito.'],
      ['Tem prato kids?', ['kids','crianca','infantil'], 'Temos prato kids com porção menor e suco (exemplo). Traz a família que a gente capricha!'],
      ['Vocês fazem marmitex pra empresa?', ['empresa','funcionario','corporativo','quantidade'], 'Atendemos empresas com entrega programada e faturamento (exemplo). Quantas refeições por dia vocês precisam?'],
      ['Tem sobremesa?', ['sobremesa','doce','pudim'], 'Todo dia tem sobremesa caseira (exemplo): pudim, mousse ou fruta da estação.'],
      ['Posso pedir pelo WhatsApp?', ['pedir','pedido','encomendar'], 'Pode! Me fala o prato, o endereço e a forma de pagamento que já deixo seu pedido na cozinha ✅'],
      ['Tem estacionamento?', ['estacionamento','carro','parar'], 'Temos estacionamento próprio na frente (exemplo), sem custo pra cliente.']
    ],
    hamburgueria:[
      ['Quanto tempo demora a entrega?', ['tempo','demora','quanto tempo','chega'], 'O tempo médio é de 40 minutos (exemplo). Em horário de pico confirmo certinho antes de fechar seu pedido.'],
      ['Tem adicional de bacon e cheddar?', ['adicional','bacon','cheddar','extra','ovo'], 'Temos adicionais de bacon, cheddar, ovo, onion rings e maionese extra (exemplo). Quer turbinar o seu?'],
      ['Tem promoção hoje?', ['promocao','desconto','cupom','oferta'], 'Hoje tem promoção no segundo lanche (exemplo). Quer que eu já monte seu pedido com o desconto?'],
      ['O pão é brioche?', ['pao','brioche','artesanal','blend','carne'], 'Usamos pão brioche e blend artesanal de 180g (exemplo), carne fresca moída todo dia.'],
      ['Vocês têm combo família?', ['familia','combo grande','4 pessoas'], 'Temos combo família com 4 lanches, batata grande e refri 2L (exemplo). Sai bem mais em conta que separado.'],
      ['Posso retirar no balcão?', ['retirar','balcao','buscar'], 'Pode retirar sem taxa (exemplo) — fica pronto em cerca de 20 minutos. Me fala seu nome que deixo separado.'],
      ['Tem lanche sem glúten?', ['sem gluten','celiaco','alergia','lactose'], 'Temos opção com pão sem glúten e montagem sem queijo (exemplo). Me avisa da restrição no pedido que a cozinha capricha no cuidado.']
    ],
    roupa:[
      ['Vocês fazem encomenda?', ['encomenda','encomendar','pedir modelo'], 'Se não tiver seu tamanho, encomendamos e avisamos quando chegar (exemplo), sem compromisso.'],
      ['Tem roupa de festa?', ['festa','vestido','social','formatura'], 'Temos linha festa e social (exemplo), com ajuste de barra na loja. É pra qual ocasião?'],
      ['Vocês ajustam a barra?', ['ajuste','barra','costura','conserto'], 'Fazemos ajuste de barra e pequenos reparos (exemplo), geralmente pronto em 3 dias.'],
      ['Tem tamanho infantil?', ['infantil','crianca','bebe'], 'Temos infantil do bebê ao teen (exemplo). Qual idade e tamanho você procura?'],
      ['Posso reservar uma peça?', ['reservar','separar','guardar'], 'Reservo por 24h sem custo (exemplo). Me manda a foto e o tamanho que deixo separada no seu nome.'],
      ['Tem promoção?', ['promocao','desconto','liquidacao','oferta'], 'Temos arara de promoção com peças selecionadas (exemplo). Quer fotos do seu tamanho?'],
      ['Vocês vendem pelo Instagram?', ['instagram','online','catalogo','foto'], 'Mandamos fotos e fechamos tudo por aqui mesmo (exemplo), com entrega ou retirada.']
    ],
    calcados:[
      ['Tem calçado confortável pra trabalhar em pé?', ['confortavel','trabalhar em pe','ortopedico','sola','macio'], 'Temos linha conforto com sola macia e palmilha anatômica (exemplo), feita pra quem fica em pé o dia todo.'],
      ['Vocês têm bota e sandália?', ['bota','sandalia','chinelo','sapatilha','social'], 'Temos botas, sandálias, chinelos e social (exemplo). Qual estilo você procura?'],
      ['Tem meia e palmilha?', ['meia','palmilha','cadarco','impermeabilizante'], 'Temos meias, palmilhas e produtos de cuidado com o calçado (exemplo).'],
      ['Posso reservar um par?', ['reservar','separar','guardar'], 'Reservo por 24h (exemplo). Me manda modelo e número que deixo separado.'],
      ['Tem promoção?', ['promocao','desconto','liquidacao','oferta'], 'Temos pares selecionados em promoção (exemplo), inclusive marcas conhecidas. Quer ver do seu número?'],
      ['O tênis é original?', ['original','marca','garantia','nota'], 'Trabalhamos só com produto original, com nota e garantia da marca (exemplo).'],
      ['Tem numeração especial?', ['numeracao especial','pe grande','45','46','pequeno'], 'Temos numerações até o 46 em modelos selecionados (exemplo). Qual seu número?']
    ],
    adega:[
      ['Tem combo com gelo e energético?', ['combo','energetico','kit'], 'Montamos combo com gelo e energético com preço fechado (exemplo), só pra maior de 18. Quer pra quantas pessoas?'],
      ['Entregam rápido?', ['rapido','urgente','tempo','demora'], 'Na região entregamos em cerca de 30 minutos (exemplo), gelada e com documento na entrega.'],
      ['Tem cerveja artesanal?', ['artesanal','ipa','pilsen','long neck'], 'Temos linha artesanal e long necks geladas (exemplo). Prefere mais leve ou mais encorpada?'],
      ['Tem refrigerante e suco?', ['refrigerante','suco','agua','sem alcool'], 'Temos refrigerante, suco, água e cerveja sem álcool (exemplo) pra todo mundo da festa.'],
      ['Posso deixar encomendado?', ['encomenda','reservar','separar'], 'Deixo separado e gelando pro horário que você passar (exemplo). Me fala a lista.'],
      ['Tem promoção no engradado?', ['promocao','desconto','oferta'], 'No engradado fechado tem preço especial (exemplo). Quer que eu calcule pra sua festa?'],
      ['Vocês vendem cigarro?', ['cigarro','tabaco','isqueiro'], 'Trabalhamos com tabacaria apenas pra maiores de 18 com documento (exemplo).']
    ],
    celular:[
      ['Troca de bateria quanto custa?', ['bateria','viciada','descarregando','inchada'], 'Depende do modelo — me fala qual é que passo a estimativa. Se a bateria estiver inchada, não usa o aparelho e traz logo, por segurança. Orçamento fechado só após avaliação (demonstração).'],
      ['Vocês dão garantia no conserto?', ['garantia','conserto garantia'], 'Serviço com garantia da loja (exemplo) e peça testada na sua frente na entrega.'],
      ['Tem seminovo com garantia?', ['seminovo','usado com garantia','revisado'], 'Seminovos revisados, com bateria testada e garantia (exemplo). Quer ver os modelos dentro do seu orçamento?'],
      ['Vocês desbloqueiam?', ['desbloquear','senha','formatar','conta google'], 'Trabalhamos com desbloqueio e formatação com comprovação de propriedade do aparelho (exemplo), por segurança.'],
      ['Tem fone e smartwatch?', ['fone','smartwatch','relogio','caixa de som'], 'Temos fones, smartwatches e caixas de som (exemplo). Quer que eu te mostre as opções?'],
      ['Vocês entregam acessório?', ['entrega','entregam','delivery'], 'Entregamos acessórios na região (exemplo). Me passa seu bairro e o modelo do aparelho.'],
      ['Consertam placa?', ['placa','nao liga','curto','molhou placa'], 'Fazemos reparo de placa com avaliação prévia (exemplo) — o valor e prazo só fechamos depois do diagnóstico, sem promessa furada.']
    ],
    academia:[
      ['Tem BCAA e glutamina?', ['bcaa','glutamina','aminoacido','eaa'], 'Temos BCAA, glutamina e EAA em pó e cápsula (exemplo). Quer que eu monte um combo com o whey? Sai mais em conta junto.'],
      ['Vocês fazem avaliação física?', ['avaliacao fisica','bioimpedancia','medidas','percentual de gordura'], 'Fazemos avaliação física com bioimpedância (exemplo), inclusa no plano anual. Ela mostra onde você está pra montar o treino certo.'],
      ['Vocês vendem roupa e acessório de treino?', ['roupa de treino','legging','camiseta','luva','coqueteleira','garrafa','cinto'], 'Temos roupa de treino, luvas, coqueteleira, garrafa e cinturão (exemplo) na lojinha da academia.'],
      ['Vocês entregam suplemento?', ['entrega','entregam','delivery','entregar suplemento'], 'Entregamos suplemento na região no mesmo dia (exemplo). Me passa seu bairro e a lista que já monto seu pedido.'],
      ['Posso parcelar o plano anual?', ['parcelar','parcela','cartao','recorrente'], 'O plano anual parcelamos no cartão e o mensal pode ser recorrente sem ocupar seu limite (exemplo). Quer que eu calcule?'],
      ['Quero emagrecer rápido, o que tomo?', ['emagrecer','perder peso','queimar gordura','termogenico','resultado rapido'], 'Resultado vem de treino, alimentação e constância — suplemento sozinho não faz milagre, tá? Posso te mostrar as opções e agendar uma conversa com nosso professor pra montar seu plano.'],
      ['Posso congelar meu plano?', ['congelar','pausar','trancar','viagem','atestado'], 'Dá pra congelar o plano em caso de viagem ou atestado (exemplo), sem perder os dias. Me fala o período que já deixo registrado.']
    ],
    acougue:[
      ['Quanto tá a fraldinha e a alcatra?', ['fraldinha','alcatra','contrafile','contra file'], 'Fraldinha e alcatra estão com preço de exemplo na vitrine do dia — me fala quantos quilos que confirmo o valor e já separo o corte mais bonito.'],
      ['Tem costela pra assar?', ['costela','costelao','janela','minga'], 'Temos costela janela e minga pra assar devagar (exemplo), cortada no tamanho da sua churrasqueira ou forno.'],
      ['Vocês moem carne na hora?', ['moida','moer','patinho','acem','carne moida'], 'Moemos na hora o corte que você escolher — patinho, acém, coxão mole (exemplo) — pra você ver a qualidade.'],
      ['Tem promoção do dia?', ['promocao do dia','oferta','desconto','promocao'], 'Todo dia tem um corte em promoção (exemplo). Quer que eu te mande a oferta de hoje?'],
      ['Aceita Pix e cartão?', ['pix','cartao','pagamento','vale alimentacao'], 'Aceitamos Pix, cartão e vale-alimentação das principais bandeiras (exemplo).'],
      ['A carne é fresca?', ['fresca','qualidade','procedencia','validade'], 'Trabalhamos com carne fresca, reposição diária e câmara fria controlada (exemplo). Cada corte tem etiqueta com data.'],
      ['Tem osso e miúdo?', ['osso','miudo','figado','mocoto','rabada'], 'Temos osso pra caldo, rabada, mocotó e miúdos fresquinhos (exemplo), conforme o dia. Quer que eu reserve?']
    ],
    padaria:[
      ['Tem bolo de pote e docinho?', ['bolo de pote','docinho','brigadeiro','beijinho','doce'], 'Temos bolo de pote, brigadeiro, beijinho e docinhos por cento pra festa (exemplo). Quer montar uma caixinha?'],
      ['Vocês fazem pão de fermentação natural?', ['fermentacao natural','levain','pao artesanal','integral'], 'Temos pão de fermentação natural e integrais artesanais (exemplo), fornada limitada — melhor reservar.'],
      ['Tem lanche natural e sanduíche?', ['lanche natural','sanduiche','baguete','croissant'], 'Temos lanche natural, baguete recheada e croissant (exemplo), montados na hora.'],
      ['Aceita encomenda pelo WhatsApp?', ['encomenda','encomendar','pedido','reservar'], 'Aceita sim! Me fala o que precisa, o dia e horário que já deixo anotado e confirmo aqui ✅ (demonstração)'],
      ['Tem produto sem glúten e diet?', ['sem gluten','diet','sem acucar','diabetico'], 'Temos linha diet e opções sem glúten (exemplo), preparadas com cuidado. Me conta sua restrição que mostro o que temos hoje.'],
      ['Aceita Pix e cartão?', ['pix','cartao','pagamento','vale refeicao'], 'Aceitamos Pix, cartão e vale-refeição (exemplo).'],
      ['Vocês fazem café colonial?', ['cafe colonial','buffet de cafe','cafe da tarde'], 'Temos buffet de café da manhã nos fins de semana (exemplo), com pães, bolos, frios e suco. Quer reservar mesa?']
    ],
    salao:[
      ['Vocês fazem penteado?', ['penteado','coque','tranca','escova modelada'], 'Fazemos penteado pra festa, formatura e casamento (exemplo). Me manda uma foto de referência que a gente combina o estilo.'],
      ['Tem maquiagem profissional?', ['maquiagem','make','maquiadora'], 'Temos maquiagem social e pra noiva (exemplo), com produtos profissionais. É pra qual ocasião?'],
      ['Posso remarcar meu horário?', ['remarcar','cancelar','desmarcar','atrasar'], 'Pode remarcar sem custo avisando com antecedência (exemplo). Me fala seu nome e o novo horário que eu ajusto aqui.'],
      ['Vocês atendem criança?', ['crianca','infantil','kids','meu filho'], 'Atendemos criança com todo cuidado e paciência (exemplo), corte infantil com cadeira especial.'],
      ['Tem pacote mensal?', ['pacote mensal','plano','assinatura','clube'], 'Temos clube com escova e unha toda semana por preço fechado no mês (exemplo). Quer que eu calcule sua economia?'],
      ['Vocês vendem produto pra cabelo?', ['produto','shampoo','mascara','oleo','home care'], 'Vendemos a linha profissional pra você manter o resultado em casa (exemplo), e indicamos o certo pro seu cabelo.'],
      ['Precisa agendar ou pode chegar?', ['sem agendar','encaixe','chegar','ordem de chegada'], 'Trabalhamos com agendamento pra você não esperar (exemplo), mas sempre tentamos encaixe no dia. Quer que eu veja o próximo horário livre?']
    ],
    oficina:[
      ['Vocês dão garantia do serviço?', ['garantia','garantia do servico'], 'Serviço com garantia da oficina e peça com garantia do fabricante (exemplo), tudo registrado na ordem de serviço.'],
      ['Posso parcelar o conserto?', ['parcelar','parcela','cartao','pix'], 'Parcelamos no cartão e no Pix tem condição especial (exemplo). O valor a gente fecha depois do diagnóstico, sem surpresa.'],
      ['Meu carro tá esquentando', ['esquentando','fervendo','temperatura','radiador','agua baixando'], 'Carro esquentando não pode rodar, pode fundir o motor 😟 Para num lugar seguro e me passa sua localização que acionamos o guincho parceiro.'],
      ['Vocês mexem com injeção eletrônica?', ['injecao','scanner','luz da injecao','falhando','engasgando'], 'Temos scanner pra diagnóstico de injeção eletrônica (exemplo). A luz acesa a gente lê o erro e te mostra antes de trocar qualquer peça.'],
      ['Trocam correia dentada?', ['correia dentada','correia','tensor'], 'Trocamos correia dentada e tensor (exemplo) — item que não pode atrasar, porque se arrebentar o prejuízo é grande. Me fala a quilometragem do seu carro.'],
      ['Vocês buscam o carro em casa?', ['buscar','leva e traz','retirar o carro','entregar o carro'], 'Temos leva-e-traz na região (exemplo): buscamos, fazemos o serviço e devolvemos lavado. Quer agendar?'],
      ['Atendem carro importado?', ['importado','automatico','cambio automatico'], 'Atendemos nacionais e importados (exemplo), inclusive troca de óleo de câmbio automático com equipamento próprio.']
    ],
    cosmeticos:[
      ['Tem perfume pra presente masculino?', ['perfume masculino','presente pra ele','homem'], 'Temos linha masculina completa (exemplo), do amadeirado ao cítrico, já na caixa de presente. Ele gosta de perfume forte ou suave?'],
      ['Vocês têm produto vegano e cruelty free?', ['vegano','cruelty free','natural','organico'], 'Temos linha vegana e cruelty free (exemplo) de skincare, cabelo e maquiagem.'],
      ['Tem protetor solar com cor?', ['protetor com cor','protetor solar','fps'], 'Temos protetor solar com e sem cor, vários FPS e acabamentos (exemplo). Quer ajuda pra escolher pro seu tom de pele?'],
      ['Vocês fazem lista de presente?', ['lista de presente','cha de panela','aniversario lista'], 'Montamos sua lista de presente e compartilhamos o link com os convidados (exemplo), sem repetir presente.'],
      ['Tem promoção em kit?', ['promocao','desconto','oferta','kit promocional'], 'Temos kits promocionais toda semana (exemplo). Me fala o que você procura que vejo a melhor condição.'],
      ['Vocês têm esmalte e unha?', ['esmalte','unha','acetona','lixa'], 'Temos esmaltes, base, top coat e tudo pra unha (exemplo), inclusive as cores do momento.'],
      ['O produto é original?', ['original','autentico','nota','garantia'], 'Trabalhamos só com produto original, de distribuidor oficial, com nota (exemplo).']
    ]

  };
  function comuns(){
    return [
      ['Onde vocês ficam?', ['onde','endereco','localizacao','como chegar','fica'], 'Ficamos na rua principal do bairro (endereço de exemplo). Quer que eu te mande a localização pra chegar fácil?'],
      ['Tem estacionamento?', ['estacionamento','parar o carro','vaga'], 'Temos estacionamento na frente da loja (exemplo), sem custo pra cliente.'],
      ['A loja é acessível?', ['acessivel','cadeirante','rampa','acessibilidade'], 'Temos entrada acessível e atendimento prioritário (exemplo). Se precisar de ajuda ao chegar, é só chamar aqui.'],
      ['Qual o pedido mínimo?', ['pedido minimo','minimo','taxa de entrega'], 'O pedido mínimo pra entrega é de R$ 30 (exemplo) e a taxa varia pelo bairro — me passa o seu que confirmo.'],
      ['Quero falar com uma pessoa', ['humano','pessoa','atendente','dono','responsavel','gerente'], 'Claro! Já chamei o responsável da loja pra te atender pessoalmente. Um minutinho que ele já entra aqui 🙏'],
      ['Meu pedido atrasou', ['atrasou','atraso','reclamacao','problema','errado','veio errado','demorando'], 'Sinto muito pelo transtorno 😟 Já chamei o responsável pra resolver agora e te dar uma posição. Obrigado por avisar.'],
      ['Vocês têm promoção?', ['promocao','desconto','oferta','cupom'], 'Temos ofertas da semana (exemplo). Me fala o que você procura que vejo a melhor condição pra você.'],
      ['Quero agendar', ['agendar','marcar','reservar','quero horario'], 'Perfeito! Me fala seu nome e o melhor dia e horário que eu já deixo anotado e confirmo aqui ✅']
    ];
  }
  Object.keys(NICHOS).forEach(function(id){
    NICHOS[id].qa = NICHOS[id].qa.concat(EXTRAS[id] || [], comuns());
  });

  var chipsEl = document.getElementById('testeChips');
  var ramoBtn = document.getElementById('testeRamoBtn');
  var ramoAtualEl = document.getElementById('testeRamoAtual');
  function fecharRamos(){
    if (chipsEl) chipsEl.hidden = true;
    if (ramoBtn) { ramoBtn.setAttribute('aria-expanded', 'false'); ramoBtn.classList.remove('aberto'); }
  }
  function alternarRamos(){
    if (!chipsEl) return;
    var abrir = chipsEl.hidden;
    chipsEl.hidden = !abrir;
    if (ramoBtn) { ramoBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false'); ramoBtn.classList.toggle('aberto', abrir); }
  }
  if (ramoBtn) ramoBtn.addEventListener('click', alternarRamos);
  var sugEl = document.getElementById('testeSugestoes');
  var pergBtn = document.getElementById('testePerguntasBtn');
  function fecharPerguntas(){
    if (sugEl) sugEl.hidden = true;
    if (pergBtn) { pergBtn.setAttribute('aria-expanded', 'false'); pergBtn.classList.remove('aberto'); }
  }
  function alternarPerguntas(){
    if (!sugEl) return;
    var abrir = sugEl.hidden;
    sugEl.hidden = !abrir;
    if (pergBtn) { pergBtn.setAttribute('aria-expanded', abrir ? 'true' : 'false'); pergBtn.classList.toggle('aberto', abrir); }
  }
  if (pergBtn) pergBtn.addEventListener('click', alternarPerguntas);
  var chatEl = document.getElementById('testeChat');
  var lojaEl = document.getElementById('testeLoja');
  var formEl = document.getElementById('testeForm');
  var inputEl = document.getElementById('testeInput');
  var ctaEl = document.getElementById('testeCta');
  if (!chipsEl || !chatEl) return;

  var VINI_API_URL = 'https://meu-funcionario-virtual-api-vini.vercel.app'; // preencher com URL da Vercel quando ligar a IA
  var atual = 'pet';
  function norm(s){ return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  // Leitura em voz alta (acessibilidade — pedido do Luis 23/12 14:37): mesmo
  // botao e mesma preferencia salva do mini-chat da home (chave
  // 'viniAudioRespostas'). Voz do navegador (speechSynthesis, pt-BR, gratis).
  // Desligado por padrao; sem suporte, o botao some; tocar enquanto fala para.
  var audioBtn = document.getElementById('testeAudio');
  var audioSuporte = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  var audioLigado = audioSuporte && localStorage.getItem('viniAudioRespostas') === '1';
  function limparPraFalar(t){
    return String(t || '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{2190}-\u{21FF}]/gu, '')
      .replace(/[*_#`~>|]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  // Voz do Vini (pedido do Luis 23/12 14:49): mais natural e de HOMEM.
  // So usa as vozes do proprio aparelho (sem servico externo/custo). Ordem:
  // 1) pt-BR masculina conhecida (Daniel, Felipe, Ricardo, Antonio, Humberto
  //    — Google/Microsoft/Apple); 2) masculina em qualquer pt; 3) pt-BR sem
  //    nome feminino conhecido; 4) melhor pt-BR; 5) qualquer pt.
  // Evitar femininas conhecidas: Luciana, Francisca, Maria, Fernanda etc.
  var VOZ_MASC = /daniel|felipe|ricardo|antonio|antônio|humberto|masculin|\bmale\b/i;
  var VOZ_FEM = /luciana|francisca|maria|fernanda|vit[oó]ria|camila|let[ií]cia|helena|feminin|\bfemale\b/i;
  function vozPtBr(){
    try {
      var vs = window.speechSynthesis.getVoices(), pts = [], i, n;
      for (i = 0; i < vs.length; i++) { if (/^pt[-_]/i.test(vs[i].lang)) pts.push(vs[i]); }
      if (!pts.length) return null;
      for (i = 0; i < pts.length; i++) { n = pts[i].name || ''; if (/[-_]BR$/i.test(pts[i].lang) && VOZ_MASC.test(n)) return pts[i]; }
      for (i = 0; i < pts.length; i++) { n = pts[i].name || ''; if (VOZ_MASC.test(n)) return pts[i]; }
      for (i = 0; i < pts.length; i++) { n = pts[i].name || ''; if (/[-_]BR$/i.test(pts[i].lang) && !VOZ_FEM.test(n)) return pts[i]; }
      for (i = 0; i < pts.length; i++) { if (/[-_]BR$/i.test(pts[i].lang)) return pts[i]; }
      return pts[0];
    } catch (e) {}
    return null;
  }
  // As vozes do aparelho podem carregar depois da pagina: aquece a lista.
  if (audioSuporte) { try { window.speechSynthesis.getVoices(); if ('onvoiceschanged' in window.speechSynthesis) { window.speechSynthesis.addEventListener('voiceschanged', function(){ window.speechSynthesis.getVoices(); }); } } catch (e) {} }
  function falarResposta(texto){
    if (!audioLigado || !audioSuporte) return;
    var limpo = limparPraFalar(texto);
    if (!limpo) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(limpo);
      u.lang = 'pt-BR';
      var v = vozPtBr(); if (v) u.voice = v;
      u.rate = 1.0; u.pitch = 0.9; // tom natural de atendente, sem acelerar
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function pintarAudioBtn(){
    if (!audioBtn) return;
    audioBtn.textContent = audioLigado ? '🔊' : '🔇';
    audioBtn.classList.toggle('ligado', audioLigado);
    audioBtn.setAttribute('aria-pressed', audioLigado ? 'true' : 'false');
  }
  if (audioBtn) {
    if (!audioSuporte) { audioBtn.style.display = 'none'; }
    else {
      pintarAudioBtn();
      audioBtn.addEventListener('click', function(){
        if (audioLigado) { audioLigado = false; localStorage.setItem('viniAudioRespostas', '0'); try { window.speechSynthesis.cancel(); } catch (e) {} pintarAudioBtn(); }
        else { audioLigado = true; localStorage.setItem('viniAudioRespostas', '1'); pintarAudioBtn(); falarResposta('Leitura em voz alta ativada.'); }
      });
    }
  }
  function bolha(texto, quem){
    var d = document.createElement('div');
    d.className = 'msg ' + quem;
    d.textContent = texto;
    chatEl.appendChild(d);
    chatEl.scrollTop = chatEl.scrollHeight;
    if (quem === 'vini' && texto) falarResposta(texto); // audio ligado: le a resposta do Vini (a bolha "digitando" tem quem='vini digitando', nao entra)
    return d;
  }

  var GERAIS = [
    [/^(oi|ola|opa|e ai|bom dia|boa tarde|boa noite)\b/, 'Olá! Tudo bem? Sou o Vini 😊 Me fala o que você precisa que eu já te ajudo.'],
    [/(fazer|quero|preciso).{0,12}pedido|quero pedir|fazer uma compra|quero comprar/, 'Claro, pode fazer! Qual seria o seu pedido? Me fala o produto e a quantidade que eu já anoto aqui pra você 📝'],
    [/^(obrigad|valeu|agradec)/, 'Imagina, eu que agradeço! Precisando de mais alguma coisa, é só chamar 😊'],
    [/^(tchau|ate mais|ate logo|fui)\b/, 'Até mais! Obrigado pela preferência 👋 Qualquer coisa, tô por aqui.'],
    [/^(sim|pode|quero|isso|beleza|ok|ta bom)\b/, 'Perfeito! Me passa seu nome e o que você precisa que eu já deixo tudo anotado ✅'],
    [/^(nao|agora nao|depois)\b/, 'Sem problema! Fico por aqui quando precisar 😊'],
    [/quanto tempo|demora quanto/, null],
    [/^(voce|vc) (e|eh) (um )?(robo|humano|pessoa)/, 'Sou o Vini, atendente virtual da loja 🤖 Resolvo o dia a dia e chamo o dono quando precisa de um humano.'],
    [/tudo bem|como vai|como voce esta/, 'Tudo ótimo por aqui, obrigado! E você? Me fala o que procura que eu te ajudo 😊']
  ];
  function geral(p){
    for (var i=0;i<GERAIS.length;i++){ if (GERAIS[i][1] && GERAIS[i][0].test(p)) return GERAIS[i][1]; }
    return null;
  }
  var ultimoTema = null;
  // encerra o estado "Vini trabalhando": com celebTxt, o personagem comemora visível no chat antes de sair
  function encerrarEstado(wrap, celebTxt){
    if (wrap && wrap.classList && wrap.classList.contains('estado-vini') && celebTxt) {
      var im = wrap.querySelector('img'), bb = wrap.querySelector('.digitando');
      if (im) im.src = 'poses/vini-comemorando.webp';
      if (bb) bb.innerHTML = '<span class="dig-txt">' + celebTxt + '</span>';
      wrap.classList.add('celebra');
      chatEl.scrollTop = chatEl.scrollHeight;
      setTimeout(function(){ wrap.remove(); }, 1300);
    } else if (wrap) { wrap.remove(); }
  }
  function responder(pergunta){
    bolha(pergunta, 'cliente');
    var p = norm(pergunta);
    // pergunta de consulta (preço/estoque/horário...) = "pesquisando"; conversa comum = "digitando"
    var consulta = /preco|valor|quanto|tem |estoque|vende|cardapio|horario|funciona|entrega|onde|endereco|pagamento|pix|tamanho|sabor|promocao|desconto|agenda|reserva/.test(p);
    var digBolha = bolha('', 'vini digitando');
    digBolha.innerHTML = '<i></i><i></i><i></i><span class="dig-txt">' + (consulta ? 'Vini está pesquisando… 🔎' : 'Vini está digitando…') + '</span>';
    // Vini VISÍVEL trabalhando dentro do chat: personagem ao lado da bolha de estado
    var dig = document.createElement('div');
    dig.className = 'estado-vini';
    var av = document.createElement('img');
    av.alt = 'Vini'; av.src = consulta ? 'poses/vini-pensando.webp' : 'poses/vini-falando.webp';
    dig.appendChild(av); dig.appendChild(digBolha); chatEl.appendChild(dig);
    chatEl.scrollTop = chatEl.scrollHeight;
    var t0 = Date.now(); // tempo mínimo visível do indicador: ~900ms
    if (window.viniEstado) window.viniEstado('pensando', consulta ? 'Vini · Pesquisando...' : 'Vini · Digitando...');
    if (VINI_API_URL) {
      var n = NICHOS[atual];
      fetch(VINI_API_URL + '/api/chat', {method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({pergunta: pergunta, nicho: n.nome, loja: n.loja, catalogoInspired: atual === 'cosmeticos', historico: Array.prototype.slice.call(chatEl.querySelectorAll('.msg')).filter(function(m){return !m.classList.contains('digitando');}).slice(-9,-1).map(function(m){return {role: m.classList.contains('cliente') ? 'user' : 'assistant', content: m.textContent};}), base: n.qa.map(function(q){return q[0]+' -> '+q[2];}).join('\n')})})
      .then(function(r){ return r.json(); })
      .then(function(d){ var espera=Math.max(0,(consulta?1900:1200)-(Date.now()-t0)); setTimeout(function(){ if (d && d.resposta) { encerrarEstado(dig, /pedido|pedir|comprar|agendar|marcar|reservar/.test(p) ? 'Venda fechada! 🎉' : null); bolha(d.resposta,'vini'); if(window.viniEstado) window.viniEstado('acenando','Vini · Testar agora'); } else { responderBanco(pergunta,p,dig); } }, espera); })
      .catch(function(){ var espera=Math.max(0,(consulta?1900:1200)-(Date.now()-t0)); setTimeout(function(){ responderBanco(pergunta,p,dig); }, espera); });
      return;
    }
    responderBanco(pergunta,p,dig);
  }
  function responderBanco(pergunta,p,dig){
    if (/resumo|perfil|fechamento/.test(p)) {
      setTimeout(function(){
        encerrarEstado(dig, null);
        if (window.viniEstado) window.viniEstado('acenando','Vini · Testar agora');
        bolha('Quando fecho uma recomendação, eu monto o Resumo pro lojista: os perfumes que o cliente já usou e gosta, o estilo dele (doce, fresco ou marcante) e o que eu indiquei. Assim o dono já sabe o perfil olfativo do cliente antes de falar com ele 😉', 'vini');
      }, 900);
      return;
    }
    var ranque = [];
    NICHOS[atual].qa.forEach(function(item){
      var pts = 0;
      item[1].forEach(function(k){ if (p.indexOf(norm(k)) >= 0) pts += k.length; });
      if (pts > 0) ranque.push({item:item, pts:pts});
    });
    ranque.sort(function(a,b){ return b.pts - a.pts; });
    // contexto: pergunta curta de continuação ("e pra entregar?", "e o preço?")
    var curta = p.split(/\s+/).length <= 5;
    setTimeout(function(){
      encerrarEstado(dig, /pedido|pedir|comprar|agendar|marcar|reservar/.test(p) ? 'Venda fechada! 🎉' : null);
      if (window.viniEstado) {
        if (/pedido|pedir|comprar|agendar|marcar|reservar/.test(p)) window.viniEstado('comemorando','Venda fechada! ✓');
        else if (/entrega|entregam|delivery/.test(p)) window.viniEstado('celular','Atendendo cliente...');
        else if (/horario|agenda|amanha/.test(p)) window.viniEstado('calendario','Agendando horário...');
        else window.viniEstado('acenando','Vini · Testar agora');
      }
      var g = geral(p);
      if (g && (!ranque.length || /pedido|pedir|comprar|^(oi|ola|bom dia|boa tarde|boa noite|obrigad|tchau)/.test(p))) { bolha(g, 'vini'); return; }
      if (!ranque.length) {
        bolha('Boa pergunta! Essa eu não tenho na ponta da língua — já chamei o dono da loja pra te responder pessoalmente. É assim que eu trabalho: resolvo o repetitivo e chamo o humano quando precisa 😉', 'vini');
        return;
      }
      var top = ranque[0];
      // cruzamento: segundo assunto forte e diferente entra na mesma bolha
      var segundo = null;
      for (var i = 1; i < ranque.length; i++) {
        if (ranque[i].pts >= 5 && ranque[i].item[2] !== top.item[2]) { segundo = ranque[i]; break; }
      }
      var texto = top.item[2];
      if (segundo && p.length > 18) texto += '\n\nE sobre o outro ponto: ' + segundo.item[2];
      else if (curta && ultimoTema && top.item[0] !== ultimoTema) texto = 'Sobre isso: ' + texto;
      ultimoTema = top.item[0];
      bolha(texto, 'vini');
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
    fecharPerguntas();
    n.qa.slice(0, 6).forEach(function(item){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sugestao'; b.textContent = item[0];
      b.addEventListener('click', function(){ responder(item[0]); fecharPerguntas(); });
      sug.appendChild(b);
    });
    chipsEl.querySelectorAll('button').forEach(function(b){
      b.classList.toggle('on', b.dataset.nicho === id);
    });
    if (ramoAtualEl) ramoAtualEl.textContent = n.ico + ' ' + n.nome;
    var msg = encodeURIComponent('🤖 Vim pelo site Meu Funcionário Virtual. Testei o Vini no nicho ' + n.nome + ' e quero ele na minha loja.');
    ctaEl.href = 'https://wa.me/5511992623051?text=' + msg;
  }
  Object.keys(NICHOS).forEach(function(id){
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nicho'; b.dataset.nicho = id;
    b.textContent = NICHOS[id].ico + ' ' + NICHOS[id].nome;
    b.addEventListener('click', function(){ ativar(id); fecharRamos(); });
    chipsEl.appendChild(b);
  });
  var pararMicAoEnviar = null; // preenchido pelo bloco do microfone: enviar com o mic aberto para a escuta antes de mandar
  formEl.addEventListener('submit', function(e){
    e.preventDefault();
    if (pararMicAoEnviar) pararMicAoEnviar();
    var v = inputEl.value.trim();
    if (!v) return;
    inputEl.value = '';
    responder(v);
  });
  // Microfone: transcreve a voz (Web Speech API do navegador, pt-BR, grátis)
  // Modelo WhatsApp (mesma logica do chat da Inspired): a fala ACUMULA
  // no campo e quem envia e a pessoa — pausa nao envia nada sozinha.
  var micBtn = document.getElementById('testeMic');
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (micBtn) {
    if (!SR) {
      micBtn.style.display = 'none';
    } else {
      /* O Chrome fecha um trecho "final" a cada PAUSA de quem fala,
         entao NADA pode ser enviado sozinho. A fala vai ACUMULANDO no
         campo (continuous) e quem envia e a pessoa: toca no mic de
         novo pra parar (o texto fica no campo pra revisar) ou toca no
         botao enviar. Se o Chrome/Android encerrar a escuta sozinho,
         ela recomeca sozinha sem perder o que ja foi dito. */
      var rec = null, ouvindo = false, intencaoParar = true, erroPerm = false, restarts = 0;
      var bufferVoz = '', sessaoVoz = '';
      var placeholderOrig = inputEl.getAttribute('placeholder') || '';
      var LIMITE_VOZ = 500;
      function juntarVoz(partes){
        var out = [];
        for (var i = 0; i < partes.length; i++) {
          var p = (partes[i] || '').replace(/\s+/g, ' ').trim();
          if (p) out.push(p);
        }
        return out.join(' ');
      }
      function encerrarEscuta(){
        ouvindo = false;
        micBtn.classList.remove('ouvindo');
        if (!erroPerm) inputEl.setAttribute('placeholder', placeholderOrig); // com erro de permissao, quem manda no placeholder e o aviso do onerror
      }
      function pararMic(){
        intencaoParar = true;
        if (rec) { try { rec.stop(); } catch(e){} }
        encerrarEscuta();
      }
      pararMicAoEnviar = pararMic;
      function criarRec(){
        var r = new SR();
        r.lang = 'pt-BR';
        r.continuous = true;
        r.interimResults = true;
        r.maxAlternatives = 1;
        sessaoVoz = '';
        r.onresult = function(ev){
          if (!ouvindo) return;
          restarts = 0;
          var finais = '', parcial = '';
          for (var i = 0; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) finais += ev.results[i][0].transcript;
            else parcial += ev.results[i][0].transcript;
          }
          sessaoVoz = finais.replace(/\s+/g, ' ').trim();
          inputEl.value = juntarVoz([bufferVoz, sessaoVoz, parcial]);
          if (inputEl.value.length >= LIMITE_VOZ) pararMic();
        };
        r.onerror = function(ev){
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            erroPerm = true; intencaoParar = true; encerrarEscuta();
            inputEl.setAttribute('placeholder', 'Permite o microfone pra falar 🎙️');
            setTimeout(function(){ if (!ouvindo) inputEl.setAttribute('placeholder', placeholderOrig); }, 3000);
          }
          // outros erros: quem decide e o onend (reinicia se a pessoa nao pediu pra parar)
        };
        r.onend = function(){
          if (intencaoParar || erroPerm) { encerrarEscuta(); return; }
          bufferVoz = juntarVoz([bufferVoz, sessaoVoz]); sessaoVoz = '';
          if (restarts >= 5) { encerrarEscuta(); return; }
          restarts++;
          setTimeout(function(){
            if (intencaoParar || erroPerm || !ouvindo) return;
            rec = criarRec();
            try { rec.start(); } catch(e){ encerrarEscuta(); }
          }, 300);
        };
        return r;
      }
      micBtn.addEventListener('click', function(){
        if (ouvindo) { pararMic(); return; }
        bufferVoz = inputEl.value || ''; sessaoVoz = ''; restarts = 0; erroPerm = false; intencaoParar = false;
        ouvindo = true;
        micBtn.classList.add('ouvindo');
        inputEl.setAttribute('placeholder', 'Ouvindo... pode falar com calma, sem pressa 🎙️');
        inputEl.focus();
        rec = criarRec();
        try { rec.start(); } catch(e){ intencaoParar = true; encerrarEscuta(); }
      });
    }
  }
  ativar('pet');
})();
