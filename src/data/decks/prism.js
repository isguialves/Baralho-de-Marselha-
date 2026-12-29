// Manifesto, 9 famílias cromáticas e 45 cartas do Prism Oracle (Nicole Pivirotto)
// Artes SVG 3D em camadas em src/data/decks/prism/ + áudios 8D em public/sounds/cards/

export const PRISM_AUDIO_VERSION = '8d5';

export const PRISM_COLORS = [
  {
    "id": "red",
    "name": "Red",
    "pt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "O vermelho é a mais primal e chamativa de todas as cores. É uma cor pura, no sentido de que nenhuma outra cor pode ser combinada para criá-la. Está correlacionada com o Centro de Energia da Raiz do corpo, que está ligado ao aterramento e à sobrevivência. O vermelho é frequentemente associado à excitação, força, luxúria, raiva e agressividade. Alguns estudos mostraram que vestir vermelho pode aumentar suas chances de vitória ao praticar esportes. Como a cor do sangue, o vermelho carmesim profundo também é frequentemente associado à dor. Astrologicamente, o vermelho está associado a Marte, o \"planeta vermelho\", que deve seu nome ao deus romano da guerra. Onde Marte cai no seu mapa astral pode determinar como você reage durante conflitos.",
    "inReading": "Tirar cartas vermelhas deste baralho sinaliza uma energia quase primordial, tão ardente e forte que não pode ser ignorada. Quando a maioria das cartas tiradas em uma leitura for vermelha, significa que você está sendo convidado a pausar, registrar esses sentimentos poderosos e perguntar como lidar melhor com esse influxo de energia. Como você pode fazer essa energia trabalhar a seu favor de uma forma que seja ao mesmo tempo aterrada e produtiva? Como você pode aproveitar sua vibração sem se esgotar?",
    "shortPt": "Vermelho",
    "element": "Raiz · Marte",
    "shortArchetype": "Energia vital, força e ação"
  },
  {
    "id": "orange",
    "name": "Orange",
    "pt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "O laranja combina a energia ardente do vermelho com o otimismo do amarelo. Como um nascer do sol sinalizando um novo dia, ou uma explosão de frutas cítricas, ele pode evocar sentimentos de calor, felicidade e alta energia. Como um tom amigável e lúdico, o laranja pode transmitir uma sensação de alegria quando usado. Assim como o vermelho, o laranja é uma cor estimulante. De fato, às vezes é usado em restaurantes de fast-food como um artifício para manter as pessoas em movimento. Trabalhar com o laranja na magia das cores pode ajudar a conter a procrastinação, dando-lhe um impulso de energia para seguir em frente com seus objetivos.",
    "inReading": "Se a maioria das cartas que surgirem durante uma leitura for laranja, é um sinal para realmente aproveitar a alegria e a ludicidade durante este período da sua vida. O laranja é cheio de energia, o que pode ser revigorante, mas também superestimulante. Como essas energias estão surgindo em sua vida agora? Você está se sentindo animado ou a energia parece um pouco intensa demais? Se estiver muito intensa, reserve um momento para liberar essa energia com um senso de brincadeira. Agora é a hora de tirar um momento e celebrar toda a alegria que é aparente em sua vida, em todas as formas que ela assume.",
    "shortPt": "Laranja",
    "element": "Criatividade · Alegria",
    "shortArchetype": "Entusiasmo, movimento e conquista"
  },
  {
    "id": "yellow",
    "name": "Yellow",
    "pt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "O amarelo é talvez a mais polarizadora de todas as cores. Tem sido associado ao sol, ouro, divindade, positividade e autoestima e, ao mesmo tempo, correlaciona-se à doença e à covardia. O amarelo está conectado ao Centro de Energia do Plexo Solar. Este centro de energia fica sobre o estômago — que é frequentemente considerado o segundo cérebro — e ajuda a controlar nossos humores e necessidades emocionais além do que nosso primeiro cérebro (aquele em nossas cabeças) nos diz. Também está ligado às glândulas adrenais, que desencadeiam a resposta de luta ou fuga, resultando em ansiedade. O amarelo é uma cor primária e também uma cor de alta visibilidade. É uma das cores às quais o olho humano é mais sensível e, como resultado, é frequentemente usada para sinalizar segurança ou cautela.",
    "inReading": "Se você tirar a maioria das cartas amarelas em uma leitura, pode ser um convite para observar a dualidade de uma situação. O próprio amarelo tem muitos significados duplos e contraditórios, então como essa dualidade está surgindo em sua vida? Você talvez esteja em um estado de mente única e não consegue ver outras perspectivas? Reserve um momento para olhar a situação de todos os ângulos e, então, confie no que parece certo para você.",
    "shortPt": "Amarelo",
    "element": "Plexo Solar · Dualidade",
    "shortArchetype": "Clareza, alerta e determinação"
  },
  {
    "id": "green",
    "name": "Green",
    "pt": "Verde",
    "hex": "#138A36",
    "meaning": "O verde é a cor do relaxamento, da abundância e até do amor. Como a cor correlacionada com o Centro de Energia do Coração, pode representar o amor — e também o outro lado disso, o ciúme. Na magia das cores, o verde é frequentemente usado como uma cor de apoio, para aumentar sentimentos de calma e restauração. Também é literalmente fácil para os olhos, pois é a cor mais fácil de vermos no espectro visível. O verde também está ligado à natureza e ao crescimento. Afinal, o que torna as plantas verdes — a clorofila — é também o que lhes permite converter a energia do sol em nova vida.",
    "inReading": "Tirar a maioria das cartas verdes deste baralho significa uma oportunidade de renovação, seja através da gratidão pela abundância, movimento em um novo projeto ou descanso. Deixe que este momento seja leve e relaxado. Apenas deixe as coisas se desenrolarem e crescerem como precisam.",
    "shortPt": "Verde",
    "element": "Coração · Natureza",
    "shortArchetype": "Abundância, equilíbrio e renovação"
  },
  {
    "id": "blue",
    "name": "Blue",
    "pt": "Azul",
    "hex": "#1E78C8",
    "meaning": "O azul é uma cor primária e está associado à lógica, honestidade, confiança e comunicação. Os antigos egípcios celebravam a cor, criando o primeiro pigmento azul sintético. A cor também tem um significado religioso poderoso em todas as culturas. O azul também está conectado ao elemento água e, como resultado, às vezes é usado para simbolizar a transição e nossa profundidade emocional. Como a água, o azul pode ser purificador — tanto física quanto espiritualmente. A luz azul pode lavar sentimentos de tristeza e é usada como tratamento para o transtorno afetivo sazonal. O azul também está correlacionado com o Centro de Energia da Garganta, que governa a comunicação.",
    "inReading": "Quando a maioria das cartas azuis aparece em uma leitura, é um sinal para honrar a preciosidade deste momento de transição. Todas essas cartas têm a ver com cruzar algum tipo de limite. Elas pedem que você se renda ao fluxo da corrente, que cultive um senso mais profundo de confiança dentro de si mesmo, para aceitar que, como todas as coisas na vida, sua situação atual mudará. Deixe que essas cartas ajudem você a seguir em frente.",
    "shortPt": "Azul",
    "element": "Garganta · Água",
    "shortArchetype": "Fluxo, verdade e transição"
  },
  {
    "id": "purple",
    "name": "Purple",
    "pt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "O roxo é frequentemente associado à realeza e riqueza, bem como ao mistério, consciência espiritual e misticismo. Tem o comprimento de onda de luz mais curto e está ligado tanto ao Centro de Energia da Coroa quanto ao do Terceiro Olho. Localizado no topo da cabeça, o Centro de Energia da Coroa, que é representado pelo violeta, nos permite conectar a um nível mais elevado de consciência. Diz-se que o Terceiro Olho é onde se pode fazer \"downloads\" intuitivos ou psíquicos, pois ele vê o que não está presente a olho nu. Na bruxaria, o roxo é uma cor maravilhosa para se cercar quando você está trabalhando no cultivo de sua criatividade ou no aprimoramento da habilidade intuitiva.",
    "inReading": "Se a maioria das cartas roxas aparecer em uma leitura, é muito provável que seja um sinal de que você está no processo de criar um relacionamento mais profundo com sua intuição, seu eu superior ou uma fonte superior. Abrace essa energia e essa nova conexão, mas lembre-se de permanecer aterrado e em contato com seu corpo também, através de atos de criatividade ou reconexão com a terra.",
    "shortPt": "Roxo",
    "element": "Terceiro Olho · Coroa",
    "shortArchetype": "Intuição, fé e magia"
  },
  {
    "id": "pink",
    "name": "Pink",
    "pt": "Rosa",
    "hex": "#F42C80",
    "meaning": "O rosa é frequentemente associado ao amor, doçura, nutrição e compaixão. Rosas cor-de-rosa são frequentemente associadas ao afeto e gratidão e, na astrologia, o rosa está alinhado com o planeta Vênus, que rege a estética e o amor. O quartzo rosa, um cristal popular conhecido por seu tom rosa claro, é considerado útil para se conectar a assuntos do coração e aumentar os sentimentos de amor-próprio. Tons mais brilhantes de rosa, como magenta e fúcsia, transmitem uma sensação de excitação, enquanto tons mais claros de rosa são frequentemente usados para trazer sentimentos de relaxamento a um ambiente.",
    "inReading": "Um tema comum entre as cartas rosas neste baralho é a ternura e o amor, que são o que você está trabalhando se tirar a maioria das cartas rosas. Amor e ternura, seja por si mesmo ou por outra pessoa, tratam realmente de abordar as coisas com um senso de gentileza e sensibilidade. Como você pode ser mais gentil consigo mesmo e com os outros? Como você pode abordar a vida com compaixão e um coração aberto e suave?",
    "shortPt": "Rosa",
    "element": "Vênus · Afeto",
    "shortArchetype": "Amor, doçura e autocuidado"
  },
  {
    "id": "white",
    "name": "White",
    "pt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "Visto de uma forma, o branco pode parecer a ausência de cor, mas a luz branca é, na verdade, todas as cores misturadas. Pode ser visto como calmante ou, quando percebido como ausência, nada e vazio, muito branco pode parecer frio e estéril. O branco é frequentemente associado à paz e também é usado para simbolizar a rendição. Na Índia, o branco é frequentemente usado em serviços funerários e, na China, é considerado a cor do luto. Além disso, a cor branca é às vezes usada para ajudar a encontrar clareza em trabalhos mágicos e feitiços.",
    "inReading": "O que todas as cartas brancas neste baralho têm em comum é uma sensação de quietude. Se você acabar tendo a maioria das cartas brancas em uma leitura, mover-se em direção a um senso de calma pode ser algo em que você está trabalhando agora ou trabalhou no passado recente. O que você precisa saber para encontrar a tranquilidade?",
    "shortPt": "Branco",
    "element": "Luz · Quietude",
    "shortArchetype": "Paz, consciência e rendição"
  },
  {
    "id": "black",
    "name": "Black",
    "pt": "Preto",
    "hex": "#18181B",
    "meaning": "Como acontece com todas as cores, nossas associações com o preto são variadas e complexas. O vínculo entre o preto, a morte e o submundo remonta à cultura antiga. Muitos deuses e deusas do submundo são representados pela cor preta, incluindo o antigo deus egípcio da vida após a morte, Anúbis, e Kali, a deusa hindu da morte e do tempo, entre outras coisas. Essas associações com a morte podem evocar sentimentos de medo. Mas essa é apenas uma perspectiva: assim como o branco, o preto pode ser entendido como a ausência de toda luz (sem cor) ou todas as cores juntas em harmonia (ao misturar pigmentos). Para os antigos egípcios, o preto também representava a fertilidade. O preto é frequentemente usado em feitiços que têm a ver com proteção e pode ser útil para absorver energia negativa.",
    "inReading": "Neste baralho, o preto é um convite para entrar em uma nova fase da sua vida. Quando cartas pretas aparecem em uma leitura, pense na oportunidade intensa que elas trazem — seja para criar espaço para o novo ou para cultivar coragem.",
    "shortPt": "Preto",
    "element": "Proteção · Ciclo",
    "shortArchetype": "Coragem, encerramento e espaço"
  }
];

export const PRISM_COLORS_BY_ID = Object.fromEntries(PRISM_COLORS.map((c) => [c.id, c]));

const RAW_PRISM_CARDS = [
  {
    "id": "anger",
    "name": "Anger",
    "pt": "Raiva",
    "colorId": "red",
    "colorName": "Red",
    "colorPt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "Esta carta representa o reconhecimento de que a raiva é uma parte natural da vida. Tudo bem sentir raiva. Mas o que você pode fazer com a imensa quantidade de energia que vem com ela? Como você pode transformar a raiva em algo útil para si mesmo e para os outros?"
  },
  {
    "id": "pain",
    "name": "Pain",
    "pt": "Dor",
    "colorId": "red",
    "colorName": "Red",
    "colorPt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "A dor pode parecer maior do que nós e pode surgir de várias formas. Pode ser uma manifestação física, emocional ou psicológica. Lembre-se de que, após a dor, vem a cura. Como você pode encontrar a cura e ser gentil consigo mesmo neste momento?"
  },
  {
    "id": "passion",
    "name": "Passion",
    "pt": "Paixão",
    "colorId": "red",
    "colorName": "Red",
    "colorPt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "A forma como você percebe a paixão depende das lentes através das quais você a vê: a paixão pode estar associada ao desejo e à tentação, ou pode sugerir uma ação otimista, como um fogo em seu ventre. Esta carta incentiva a celebração de suas paixões, qualquer que seja a forma que elas tomem. Ela pede que você reconheça a chama que existe dentro de você — seja uma convicção profunda, um interesse ou um amor. Encontre o que alimenta seu fogo interior e abrace o entusiasmo que vem com isso."
  },
  {
    "id": "stop",
    "name": "Stop",
    "pt": "Pare",
    "colorId": "red",
    "colorName": "Red",
    "colorPt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "Esta carta pede que você pare e reflita, organize seus pensamentos ou talvez apenas faça uma pausa. Também pode ser um bom momento para pensar sobre o que parar significa para você. É uma parada definitiva? É apenas um intervalo? É hora de seguir em frente ou simplesmente mudar de direção?"
  },
  {
    "id": "strength",
    "name": "Strength",
    "pt": "Força",
    "colorId": "red",
    "colorName": "Red",
    "colorPt": "Vermelho",
    "hex": "#E31B12",
    "meaning": "Esta carta refere-se à força mental e emocional, não apenas à força física. Trata-se de encontrar a força interior para enfrentar seus medos, superar obstáculos e atravessar momentos difíceis. Esta carta é um chamado para mergulhar fundo em si mesmo e acessar as partes que são fortes e corajosas, mesmo quando você não se sente assim. Você descobrirá que possui a força necessária para superar o que quer que esteja enfrentando agora."
  },
  {
    "id": "energy",
    "name": "Energy",
    "pt": "Energia",
    "colorId": "orange",
    "colorName": "Orange",
    "colorPt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "Quando esta carta aparece, ela pede que você preste atenção à energia que você cultivou recentemente ou que gostaria de cultivar. Conecte-se com o impulso de algo em que você tem trabalhado. Anime-se com um novo projeto ou até mesmo com uma tarefa aparentemente mundana, como limpar sua casa. Agora é o momento de buscar o que quer que esteja chamando por você."
  },
  {
    "id": "frustration",
    "name": "Frustration",
    "pt": "Frustração",
    "colorId": "orange",
    "colorName": "Orange",
    "colorPt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "Por algum motivo, apesar de todos os seus melhores esforços, você não está conseguindo alcançar o que deseja, e isso é frustrante. Em vez de ficar com raiva ou desapontado, dê um passo atrás ou faça uma pausa no que está acontecendo. Quais são algumas abordagens alternativas para esta situação? Existe uma solução que você ainda não tentou? Uma nova perspectiva ajudaria você a encontrar uma solução?"
  },
  {
    "id": "happiness",
    "name": "Happiness",
    "pt": "Felicidade",
    "colorId": "orange",
    "colorName": "Orange",
    "colorPt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "A felicidade é um dos sentimentos mais bonitos, como se o mundo estivesse brilhando ao seu redor. Mas raramente reconhecemos quando estamos nos sentindo bem, focando, em vez disso, em quando nos sentimos mal. Então, aproveite este momento para valorizar sua felicidade. Experimente-a de verdade e sinta seu calor."
  },
  {
    "id": "rejection",
    "name": "Rejection",
    "pt": "Rejeição",
    "colorId": "orange",
    "colorName": "Orange",
    "colorPt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "Tente ressignificar a dor da rejeição e considere que o que quer que o tenha rejeitado não deveria fazer parte da sua vida neste momento (seja uma pessoa, um emprego ou outra coisa). Alguns até dizem que “rejeição é proteção”. Portanto, embora possa doer muito agora, saiba que algo melhor está esperando por você. Confie que o que é para ser seu está a caminho."
  },
  {
    "id": "success",
    "name": "Success",
    "pt": "Sucesso",
    "colorId": "orange",
    "colorName": "Orange",
    "colorPt": "Laranja",
    "hex": "#FF6A13",
    "meaning": "Esta carta sinaliza que é hora de aproveitar a sensação calorosa de realização após trabalhar incrivelmente duro e se esforçar em direção ao seu objetivo. Aprecie sua conquista e o crescimento que você experimentou ao longo do caminho."
  },
  {
    "id": "anxiety",
    "name": "Anxiety",
    "pt": "Ansiedade",
    "colorId": "yellow",
    "colorName": "Yellow",
    "colorPt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "Quando você se sente ansioso, geralmente é porque está muito preocupado com algo que tem um resultado incerto. Quando isso acontece, criamos um roteiro em nossas cabeças, imaginando um desfecho que provavelmente é muito pior do que o resultado real. Tente ao máximo permanecer no presente e não focar em eventos que ainda não ocorreram."
  },
  {
    "id": "caution",
    "name": "Caution",
    "pt": "Cautela",
    "colorId": "yellow",
    "colorName": "Yellow",
    "colorPt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "Esta carta é um sinal para não apressar as coisas. Ela pede que você diminua o ritmo e ouça sua voz interior. Se algo não parece certo na situação em que você está, faça perguntas, honre sua intuição e prossiga com cuidado."
  },
  {
    "id": "determination",
    "name": "Determination",
    "pt": "Determinação",
    "colorId": "yellow",
    "colorName": "Yellow",
    "colorPt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "A determinação pode lhe dar a energia necessária para alcançar seus objetivos. Esta carta mostra que o topo da montanha está ao seu alcance. Reserve um momento para se conectar com esse sentimento e com essa energia extra. Além disso, se você estiver se sentindo cansado, não tenha medo de pedir ajuda às pessoas ou de olhar para o obstáculo de uma nova maneira para renovar seu espírito."
  },
  {
    "id": "hunger",
    "name": "Hunger",
    "pt": "Fome",
    "colorId": "yellow",
    "colorName": "Yellow",
    "colorPt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "Esta carta não fala sobre a fome física por comida, mas sobre uma fome por algo a mais: um desejo por algo que nutra sua alma. Ela sinaliza uma necessidade profunda de algo que o preencha mental, emocional e espiritualmente. Pergunte a si mesmo: do que você tem fome?"
  },
  {
    "id": "illumination",
    "name": "Illumination",
    "pt": "Iluminação",
    "colorId": "yellow",
    "colorName": "Yellow",
    "colorPt": "Amarelo",
    "hex": "#FFB800",
    "meaning": "Tirar esta carta é como acender uma luz em um quarto totalmente escuro. Quando o quarto está escuro, ele pode parecer estranho, assustador e misterioso. No entanto, uma vez que as luzes estão acesas, você pode ver e sentir a verdade da sua situação e abordar o que você iluminou com um conhecimento mais profundo e tranquilidade."
  },
  {
    "id": "abundance",
    "name": "Abundance",
    "pt": "Abundância",
    "colorId": "green",
    "colorName": "Green",
    "colorPt": "Verde",
    "hex": "#138A36",
    "meaning": "Embora esta carta mostre moedas, é importante lembrar que a abundância pode vir de muitas formas, como amor, amizade, carreira e família, não apenas como riqueza material. Esta carta pede que você reconheça e celebre a abundância que já existe em sua vida, junto com o profundo sentimento de gratidão que a acompanha."
  },
  {
    "id": "balance",
    "name": "Balance",
    "pt": "Equilíbrio",
    "colorId": "green",
    "colorName": "Green",
    "colorPt": "Verde",
    "hex": "#138A36",
    "meaning": "Esta carta refere-se à necessidade de observar áreas da sua vida que podem precisar de um pouco mais de equilíbrio. Por exemplo: às vezes, fontes externas exigem toda a nossa atenção, deixando pouco tempo para nós mesmos. Como você pode permitir mais equilíbrio em sua vida e o que precisa fazer para alcançá-lo?"
  },
  {
    "id": "growth",
    "name": "Growth",
    "pt": "Crescimento",
    "colorId": "green",
    "colorName": "Green",
    "colorPt": "Verde",
    "hex": "#138A36",
    "meaning": "Esta carta fala sobre as qualidades transformadoras da natureza e sua capacidade de crescer e mudar suavemente ao longo do tempo. Estamos constantemente crescendo e mudando em nossas vidas. O verdadeiro crescimento significa que você está caminhando em direção à sua verdade absoluta e à versão mais elevada de si mesmo. Às vezes, o crescimento pode ser doloroso e você precisa podar o que é antigo para abrir caminho para novos florescimentos. Lembre-se de que isso é apenas parte do processo e você está trilhando o caminho em direção à sua própria verdade sagrada."
  },
  {
    "id": "movement",
    "name": "Movement",
    "pt": "Movimento",
    "colorId": "green",
    "colorName": "Green",
    "colorPt": "Verde",
    "hex": "#138A36",
    "meaning": "Quando esta carta aparece em uma leitura, ela simboliza que pode ser hora de agir e seguir em frente com sua jornada ou seus planos. Agir pode ser assustador ou gerar ansiedade, mas às vezes você precisa parar de pensar tanto nas coisas e simplesmente fazê-las. Esta carta significa que o momento é agora e todos os sinais indicam que você deve seguir em frente!"
  },
  {
    "id": "rest",
    "name": "Rest",
    "pt": "Descanso",
    "colorId": "green",
    "colorName": "Green",
    "colorPt": "Verde",
    "hex": "#138A36",
    "meaning": "O descanso é essencial para todos os seres. Esta carta simboliza a necessidade de um pouco mais de tempo para recarregar as energias. Ao dar a si mesmo e ao seu corpo o descanso de que você precisa, você conservará a energia necessária para alcançar seus objetivos com clareza e propósito."
  },
  {
    "id": "cleanse",
    "name": "Cleanse",
    "pt": "Limpeza",
    "colorId": "blue",
    "colorName": "Blue",
    "colorPt": "Azul",
    "hex": "#1E78C8",
    "meaning": "A limpeza é uma maneira linda de demonstrar amor e apreço por si mesmo, por seus pertences e pelo seu espaço. É como remover a poeira e a sujeira para revelar o brilho que existe por baixo, trazendo uma sensação de calma, leveza e clareza. Quando esta carta aparecer, pergunte-se: o que poderia se beneficiar de uma limpeza extra? Como você pode oferecer a si mesmo ou ao seu espaço um pouco mais de carinho?"
  },
  {
    "id": "flow",
    "name": "Flow",
    "pt": "Fluxo",
    "colorId": "blue",
    "colorName": "Blue",
    "colorPt": "Azul",
    "hex": "#1E78C8",
    "meaning": "O nome água-marinha deriva das palavras latinas 'aqua' e 'marina', que significam água do mar. Esta carta trata de seguir o fluxo: mudar e adaptar-se a uma situação, em vez de lutar contra ela. É importante ter em mente que as correntes podem ser muito fortes, e a água sempre chega onde precisa ir, esculpindo lentamente a pedra à medida que flui. Deixe que esse pensamento guie sua jornada e permita que a água o leve para onde você precisa estar."
  },
  {
    "id": "reflection",
    "name": "Reflection",
    "pt": "Reflexão",
    "colorId": "blue",
    "colorName": "Blue",
    "colorPt": "Azul",
    "hex": "#1E78C8",
    "meaning": "Alguns dizem que certas pessoas ou situações em sua vida agem como espelhos que refletem quem você é e o ensinam. O que esse espelho revela pode servir como fonte de inspiração, encorajando-o a seguir em frente. Você pode não gostar do que vê, o que lhe dá a oportunidade de fazer mudanças importantes em sua vida. Esta carta é um lembrete da importância de reservar um tempo para refletir e praticar um profundo autoconhecimento. O que os espelhos da sua vida estão tentando lhe mostrar e o que você pode aprender com eles?"
  },
  {
    "id": "sadness",
    "name": "Sadness",
    "pt": "Tristeza",
    "colorId": "blue",
    "colorName": "Blue",
    "colorPt": "Azul",
    "hex": "#1E78C8",
    "meaning": "A tristeza pode ser demonizada como uma emoção indesejada, mas ela faz parte da experiência humana. Sem a tristeza, não podemos apreciar verdadeiramente os outros sentimentos que virão depois e nos elevarão. Esta carta é um lembrete de que, às vezes, você precisa sentir a tristeza para curar e retornar à normalidade. Como todas as coisas, ela passa."
  },
  {
    "id": "trust",
    "name": "Trust",
    "pt": "Confiança",
    "colorId": "blue",
    "colorName": "Blue",
    "colorPt": "Azul",
    "hex": "#1E78C8",
    "meaning": "Quando esta carta aparece em uma leitura, é um sinal para começar a confiar em si mesmo. Frequentemente buscamos conselhos de fontes externas e de pessoas em quem confiamos. A realidade, no entanto, é que na maioria das vezes, lá no fundo, você já sabe o que precisa fazer. Tenha a confiança necessária para acreditar em si mesmo e em seu próprio senso de autogoverno. No final das contas, você é capaz de tomar suas próprias decisões."
  },
  {
    "id": "creativity",
    "name": "Creativity",
    "pt": "Criatividade",
    "colorId": "purple",
    "colorName": "Purple",
    "colorPt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "Todos nós temos a capacidade de ser criativos e nos expressar. Não evite se envolver em atos e buscas criativas. Quando você se sentir inspirado, é importante abraçar essa magia, essa centelha e esse entusiasmo, e aproveitar o processo criativo."
  },
  {
    "id": "faith",
    "name": "Faith",
    "pt": "Fé",
    "colorId": "purple",
    "colorName": "Purple",
    "colorPt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "Esta carta não trata exatamente de acreditar em um poder superior (embora, se isso fizer parte da sua prática, você seja bem-vindo a incluí-lo aqui); trata-se mais de confiar que, não importa o que aconteça, as coisas ficarão bem. Esta é uma ideia muito maior do que você ou qualquer outra pessoa. As coisas estão se movendo e mudando o tempo todo, então continue trabalhando em direção ao seu objetivo, seja ele qual for, e saiba que o resultado o levará exatamente para onde você precisa estar."
  },
  {
    "id": "intuition",
    "name": "Intuition",
    "pt": "Intuição",
    "colorId": "purple",
    "colorName": "Purple",
    "colorPt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "A intuição é um saber interior que todos possuímos. A sociedade nos encoraja a ignorar esse conhecimento profundo que reside dentro de nós e nos pede para usar apenas o intelecto. Mas, às vezes, o intelecto sozinho não consegue guiá-lo para onde você precisa ir. Quanto mais você presta atenção à sua intuição, mais forte ela se torna. O que sua intuição está tentando lhe dizer? Para onde ela está guiando você?"
  },
  {
    "id": "magic",
    "name": "Magic",
    "pt": "Magia",
    "colorId": "purple",
    "colorName": "Purple",
    "colorPt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "A magia é real. É a centelha e o entusiasmo que surgem do nada, o ato de manifestação ou a sensação de criar algo a partir do vazio. É tudo isso e muito mais! Esta carta representa a necessidade de reconhecer a magia e o senso de maravilha em sua vida. Ela está acontecendo ao seu redor o tempo todo — você só precisa estar atento para vê-la."
  },
  {
    "id": "mystery",
    "name": "Mystery",
    "pt": "Mistério",
    "colorId": "purple",
    "colorName": "Purple",
    "colorPt": "Roxo",
    "hex": "#5E2B97",
    "meaning": "A carta do Mistério representa a ideia de que não há problema em não ter todas as respostas o tempo todo. Abrace os vários mistérios da vida e deixe que as coisas aconteçam e se desenrolem como precisam. Renda-se ao desconhecido."
  },
  {
    "id": "comfort",
    "name": "Comfort",
    "pt": "Conforto",
    "colorId": "pink",
    "colorName": "Pink",
    "colorPt": "Rosa",
    "hex": "#F42C80",
    "meaning": "Quando a carta Conforto aparece em uma leitura, ela sinaliza que talvez você precise convidar mais autocuidado e conforto para sua vida. Uma ótima maneira de fazer isso é nutrindo seu espírito ou seu eu superior. Pode ser algo tão simples quanto organizar sua casa e rearranjar seu espaço para atrair uma energia clara e reconfortante. Também pode significar tirar um tempo para preparar uma refeição que seu corpo está desejando. Seja o que for, faça com leveza e dê ao seu sistema nervoso o descanso gentil de que ele precisa."
  },
  {
    "id": "disruption",
    "name": "Disruption",
    "pt": "Ruptura",
    "colorId": "pink",
    "colorName": "Pink",
    "colorPt": "Rosa",
    "hex": "#F42C80",
    "meaning": "Assim como essa cor rosa choque, esta carta exige atenção. Ela representa intensidade, inovação e não conformidade. É um catalisador para liberar o medo a fim de tomar decisões ousadas e corajosas. O que está estagnado em sua vida que precisa mudar? Como você pode agitar um pouco as coisas? Como você pode inovar continuamente sua vida de maneiras inesperadas e produtivas?"
  },
  {
    "id": "ideation",
    "name": "Ideation",
    "pt": "Ideação",
    "colorId": "pink",
    "colorName": "Pink",
    "colorPt": "Rosa",
    "hex": "#F42C80",
    "meaning": "Esta carta trata do crescimento de ideias e novos projetos em sua vida. Agora é o momento de focar em criar um espaço seguro para seus empreendimentos criativos. Este momento é apenas para você e seu projeto. Deixe suas ideias crescerem enquanto você as nutre e cuida delas. Aproveite este tempo especial."
  },
  {
    "id": "love",
    "name": "Love",
    "pt": "Amor",
    "colorId": "pink",
    "colorName": "Pink",
    "colorPt": "Rosa",
    "hex": "#F42C80",
    "meaning": "Quando esta carta surge, é um sinal para notar o amor que existe em sua vida, seja ele romântico, platônico, familiar ou até mesmo um interesse intenso. Onde e como o amor está se manifestando em sua vida? Como você pode acolhê-lo?"
  },
  {
    "id": "sweetness",
    "name": "Sweetness",
    "pt": "Doçura",
    "colorId": "pink",
    "colorName": "Pink",
    "colorPt": "Rosa",
    "hex": "#F42C80",
    "meaning": "Esta carta é um sinal para saborear os momentos doces da vida e lembrá-los quando as coisas ficarem difíceis. As pequenas coisas da vida são frequentemente as mais doces, mas passam despercebidas facilmente. A doçura está sempre lá, se você a procurar."
  },
  {
    "id": "consciousness",
    "name": "Consciousness",
    "pt": "Consciência",
    "colorId": "white",
    "colorName": "White",
    "colorPt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "É nossa capacidade de sentir e perceber o que está ao nosso redor e dentro de nós — e de nos conectarmos a uma conexão universal mais profunda. Permita-se ir além de si mesmo e do seu ego. Sintonize-se profundamente com essa consciência à medida que avança em sua jornada."
  },
  {
    "id": "ghost",
    "name": "Ghost",
    "pt": "Fantasma",
    "colorId": "white",
    "colorName": "White",
    "colorPt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "Quando esta carta aparece em uma leitura, pode ser porque um “fantasma” do seu passado veio lhe fazer uma visita. Seu fantasma pode ser algo não resolvido ou reprimido, ou uma pessoa ou situação do seu passado. Preste atenção ao que está surgindo emocionalmente durante este período. Por que você acha que este “fantasma” está vindo até você agora? O que ele está aqui para lhe ensinar?"
  },
  {
    "id": "isolation",
    "name": "Isolation",
    "pt": "Isolamento",
    "colorId": "white",
    "colorName": "White",
    "colorPt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "Estar isolado pode parecer solitário, mas também pode ser tremendamente curativo. Quando você se sente recluso, pode ser um momento para aprender mais sobre si mesmo — para mergulhar fundo nas partes de si que você não consegue alcançar quando está perto de outras pessoas, e aprender a importância de um tempo a sós. Dê a si mesmo a chance de curar e se redescobrir."
  },
  {
    "id": "peace",
    "name": "Peace",
    "pt": "Paz",
    "colorId": "white",
    "colorName": "White",
    "colorPt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "Ao brilhar a luz através de um prisma, todas as cores são reveladas em um arco-íris. A luz branca é a combinação de todas as cores dentro do espectro visível trabalhando harmoniosamente juntas. Quando esta carta é sorteada, é um convite para trazer uma sensação de paz para sua vida. Isso pode vir até você após um período de turbulência como um sinal de cura. Ou você pode encontrá-la quando a mente se acalma durante uma meditação simples, ou quando você tira um momento apenas para parar e refletir. Abra seu coração e deixe a paz vir até você. Aceite esta oferta gentil de cura e quietude."
  },
  {
    "id": "surrender",
    "name": "Surrender",
    "pt": "Rendição",
    "colorId": "white",
    "colorName": "White",
    "colorPt": "Branco",
    "hex": "#E8E4DC",
    "meaning": "Ao parar de resistir, você pode criar paz para si mesmo. O ato pode ser desconfortável no início porque fere o ego, mas quando nos rendemos e deixamos ir, libertamos as partes de nós mesmos que lutaram tanto. Agora que você está livre, o que pode fazer? Por quais novos caminhos você pode seguir?"
  },
  {
    "id": "confidence",
    "name": "Confidence",
    "pt": "Autoconfiança",
    "colorId": "black",
    "colorName": "Black",
    "colorPt": "Preto",
    "hex": "#18181B",
    "meaning": "Não é um atributo fixo. É algo que trabalhamos continuamente para construir ao longo de nossas vidas. Em uma leitura, esta carta significa que é o momento certo para começar a trabalhar e aprimorar seu senso de autoconfiança. Como você pode construir mais confiança em sua vida de uma maneira significativa?"
  },
  {
    "id": "death",
    "name": "Death",
    "pt": "Morte",
    "colorId": "black",
    "colorName": "Black",
    "colorPt": "Preto",
    "hex": "#18181B",
    "meaning": "A carta da Morte em uma leitura não trata da morte literal, mas sim de uma fase ou ciclo de sua vida que está se encerrando. Como as folhas caindo dos galhos no outono, essa parte da sua vida precisa morrer para criar espaço para que novas folhas surjam na primavera. Isso pode ser difícil às vezes, e é natural lamentar se você sentir que precisa. Apenas saiba que uma fase totalmente nova da sua vida está pronta para começar."
  },
  {
    "id": "fear",
    "name": "Fear",
    "pt": "Medo",
    "colorId": "black",
    "colorName": "Black",
    "colorPt": "Preto",
    "hex": "#18181B",
    "meaning": "Esta carta é um chamado para reunir a coragem de enfrentar seus medos, enquanto os honra ao mesmo tempo. Momentos como estes são frequentemente os mais definitivos na vida e agem como os maiores professores e catalisadores para mudanças positivas. O que está te segurando? Por que você está com medo? Sentar-se com essas perguntas o ajudará a acessar seu poder e seu maior potencial; reconhecer e superar seus medos pode trazer um maior senso de alinhamento consigo mesmo e com o mundo ao seu redor."
  },
  {
    "id": "protection",
    "name": "Protection",
    "pt": "Proteção",
    "colorId": "black",
    "colorName": "Black",
    "colorPt": "Preto",
    "hex": "#18181B",
    "meaning": "A essência desta carta é sobre sentir-se pessoalmente seguro e protegido enquanto você navega pela vida. Ela pede que você encontre o equilíbrio delicado entre se forçar a passar por situações de medo e ansiedade, enquanto também se sente seguro. Esta carta pergunta como você pode se sentir protegido durante essas situações assustadoras. Significa buscar apoio em outras pessoas ou apenas garantir que você esteja ancorado no presente? Como você pode seguir em frente sentindo-se seguro?"
  },
  {
    "id": "space",
    "name": "Space",
    "pt": "Espaço",
    "colorId": "black",
    "colorName": "Black",
    "colorPt": "Preto",
    "hex": "#18181B",
    "meaning": "Você pode se sentir sozinho e como se pudesse se perder aqui. Mas é importante lembrar que você pode preencher este espaço. Com o que você deseja preencher sua vida? São certos tipos de pessoas? Um novo projeto? Como você pode agir em direção ao seu objetivo? O vazio é apenas um espaço temporário, e está pronto para ser preenchido."
  }
];

export const PRISM_CARDS = RAW_PRISM_CARDS.map((card) => {
  const color = PRISM_COLORS_BY_ID[card.colorId] || {};
  return {
    ...card,
    arcana: 'prism',
    suitId: card.colorId,
    suitPt: card.colorPt || color.pt || card.colorName,
    suitName: card.colorName || color.name || card.colorId,
    element: color.element || card.colorName,
    keywords: [card.colorPt || color.pt, color.shortArchetype?.split(',')[0]?.trim()].filter(Boolean),
    reversedMeaning:
      'O Prism Oracle não utiliza cartas invertidas. Independentemente da orientação em que a carta sair, utilize sempre a interpretação regular.',
    advice: color.shortArchetype
      ? `Observe como a vibração de ${card.pt} (${card.colorPt}) ressoa no seu corpo e nas suas escolhas de hoje.`
      : undefined,
    deckId: 'prism',
    renderMode: 'prism-svg',
    audioVersion: PRISM_AUDIO_VERSION,
  };
});

export const PRISM_CARD_IDS = new Set(PRISM_CARDS.map((c) => c.id));

export const PRISM_DECK = {
  id: 'prism',
  shortName: 'Prism',
  name: 'Prism Oracle',
  tradition: 'Oráculo das Cores · 45 Cartas',
  cardCount: 45,
  majorCount: 45,
  backImage: '/cards/prism-back.webp?v=prism2',
  accentHex: '#7B4CE2',
  author: 'Nicole Pivirotto · Prism Oracle',
  subtitle: '45 cartas cromáticas em 3D holográfico + som 8D',
  hasCardAudio: true,
  hasExclusiveSpreads: true,
  exclusiveSpreadsOnly: true,
  supportsReversals: false,
  hasExtraCards: false,
  features: ['Áudio 8D', '45 cartas', '9 cores'],
  aiPersona:
    'Você é um orientador sensível especializado no Prism Oracle (Nicole Pivirotto), um oráculo de 45 cartas organizadas em 9 famílias cromáticas (Vermelho, Laranja, Amarelo, Verde, Azul, Roxo, Rosa, Branco e Preto). Leia pela energia das cores, cor dominante e reflexão emocional — sem usar termos de Tarô ou cartas invertidas.',
  buildCards: () => PRISM_CARDS,
};
