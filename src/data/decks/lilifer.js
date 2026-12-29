// Manifesto + dados completos em pt-BR do The Lilifer Tarot (Marion Costentin / Little Darkness, 2023)
// Conteúdo traduzido e adaptado fielmente a partir do manual oficial (Le_tarot_Lilifer_.pdf).
import { CARDS } from '../deckData.js';

export const LILIFER_IMAGE_VERSION = 'lil6';

// Síntese dos 4 Elementos segundo o manual do The Lilifer Tarot (pp. 7–8)
const ELEMENT_NOTE = {
  fire: {
    liliferElement: 'Fogo',
    liliferAspect: 'O Eu de Cura (Vontade, Criatividade e Força Vital)',
    suitSymbol:
      'No manual Lilifer, Paus representam trabalho, paixão, ação, empreendimento, criatividade, progresso, vigor, força de vontade e inventividade. Elemento Fogo (O Eu de Cura): virtudes como vontade, criatividade, crescimento, paixão e expansão; sombras como orgulho, egoísmo, ciúme, raiva e inquietação; símbolos sagrados como chama, raio, sol, dragão, leão, salamandra e louro.',
  },
  water: {
    liliferElement: 'Água',
    liliferAspect: 'O Eu Psíquico (Emoção, Intuição e Vínculo)',
    suitSymbol:
      'No manual Lilifer, Copas representam O Eu Psíquico: felicidade, alegria, amizade, amor, paixão, sentimentos profundos, sensibilidade, bondade, receptividade e relacionamentos. Elemento Água: virtudes como emoção, sabedoria, imaginação, amor, conexão e harmonia; sombras como instabilidade, indiferença, melancolia e oscilação; símbolos sagrados como lágrima, peixe, alga, rã, caranguejo e maré.',
  },
  air: {
    liliferElement: 'Ar',
    liliferAspect: 'O Eu Criativo e Analítico (Intelecto, Verdade e Clareza)',
    suitSymbol:
      'No manual Lilifer, Espadas representam O Eu Criativo e Analítico: mudança, intelecto, pensamento, ideias, domínio da mente sobre a matéria, autoridade, força e bravura. Elemento Ar: virtudes como inteligência, integração, lógica, imaginação, justiça e equidade; sombras como impulsividade, crítica, julgamento e frivolidade; símbolos sagrados como espada, pássaro, nuvem, pena e borboleta.',
  },
  earth: {
    liliferElement: 'Terra',
    liliferAspect: 'O Eu Mágico (Matéria, Presença e Manifestação)',
    suitSymbol:
      'No manual Lilifer, Ouros representam O Eu Mágico: materialidade, plano físico, finanças, transição, manifestação e a 3ª dimensão. Elemento Terra: virtudes como praticidade, habilidade, resistência, perseverança, corpo físico, memória e proteção; sombras como teimosia, possessividade, ganância, ansiedade, preguiça e rigidez; símbolos sagrados como planta, flor, rocha, lobo, montanha e raiz.',
  },
};

// Correspondências, significados (direita/invertida), simbolismo e afirmações oficiais do manual em pt-BR
export const LILIFER_META_BY_ID = {
  // ── ARCANOS MAIORES (0–XXI) ───────────────────────────────────────────
  m00: {
    liliferElement: 'Ar',
    planet: 'Urano',
    stones: 'Ágata, aventurina, turmalina',
    herbs: 'Cedro, gerânio, hortelã-pimenta',
    affirmation: 'A cada dia recebo novas escolhas.',
    keywords: ['Inocência', 'Novos começos', 'Espontaneidade', 'Salto de fé'],
    meaning:
      'O Louco encarna a inocência, os novos começos, a espontaneidade e a coragem de ser pouco convencional. É o salto de fé e a confiança no universo: o eu inventivo diante do campo do possível, da escolha, da oportunidade e do potencial puro.',
    reversedMeaning:
      'Invertido, aponta imprudência, exposição desnecessária ao risco, ingenuidade, desatenção aos sinais, extremos, sensação de punição, adiamento de escolhas, impulsividade e instabilidade emocional.',
    advice: 'Qual escolha nova bate à sua porta hoje se você suspender o medo de errar sem perder a lucidez?',
    symbolism:
      'Regido por Urano e pelo elemento Ar (O Eu Analítico), O Louco evoca o espírito em movimento livre — a espiral da evolução e o início do ciclo onde tudo ainda é aberto.',
  },
  m01: {
    liliferElement: 'Ar',
    planet: 'Mercúrio',
    stones: 'Citrino, olho-de-tigre, opala de fogo',
    herbs: 'Alecrim, baunilha, manjerona',
    affirmation: 'Sou um com as forças que me criaram.',
    keywords: ['Vontade', 'Manifestação', 'Criatividade', 'Habilidade'],
    meaning:
      'O Mago traz vontade, desejo, persuasão e poder de manifestação. Representa engenhosidade, força criativa, visão, inspiração, habilidade, originalidade, clareza mental e a força para superar momentos difíceis da mente.',
    reversedMeaning:
      'Invertido, sinaliza dons inexplorados, potencial não realizado, bloqueio criativo, falta de visão, insegurança, indecisão, pouca força de vontade ou desequilíbrio mental.',
    advice: 'Quais talentos e ferramentas já estão em suas mãos e pedem ação concreta agora?',
    symbolism:
      'Sob Mercúrio e o Ar, O Mago une mente e criação — associado à lemniscata (evolução constante, equilíbrio e possibilidades infinitas) e ao círculo protetor do Espírito.',
  },
  m02: {
    name: 'The High Priestess',
    pt: 'A Sacerdotisa',
    liliferElement: 'Água',
    planet: 'Lua',
    stones: 'Pedra-da-lua, pérola, labradorita',
    herbs: 'Acácia, sândalo, almíscar, amêndoa, lunária',
    affirmation: 'Entrego-me ao saber sagrado que habita em mim.',
    keywords: ['Intuição', 'Saber interior', 'Sabedoria esotérica', 'Discrição'],
    meaning:
      'A Sacerdotisa guarda a intuição, o saber interior, a sabedoria esotérica e o talento silencioso. Fala do corpo emocional, da sensibilidade espiritual, da reserva, da discrição, da liderança sensata e da amizade leal.',
    reversedMeaning:
      'Invertida, indica segredos guardados, retraimento, influência feminina oculta, passividade, intolerância, peso do subconsciente, fraqueza momentânea ou tendência a ignorar a própria intuição.',
    advice: 'O que você já sabe em silêncio, mas ainda evita ouvir?',
    symbolism:
      'Elemento Água (O Eu Psíquico) e Lua: a crescente lunar evoca a alma e o princípio feminino, enquanto o Olho sagrado simboliza percepção, clarividência e bússola moral interior.',
  },
  m03: {
    liliferElement: 'Terra',
    planet: 'Vênus',
    stones: 'Peridoto, esmeralda, quartzo rosa',
    herbs: 'Rosa, milho, morango, trevo',
    affirmation: 'Eu dou e recebo em perfeita confiança e harmonia.',
    keywords: ['Beleza', 'Abundância', 'Fertilidade', 'Harmonia'],
    meaning:
      'A Imperatriz expressa beleza, natureza, abundância e harmonia. É o artista interior, a fertilidade, a energia feminina, o amor, a criação, a sensualidade e a maternidade — unindo bom senso, inteligência, empatia, lealdade e a capacidade de receber.',
    reversedMeaning:
      'Invertida, revela bloqueio criativo, dependência, vaidade, presunção, falta de interesse ou vigor, superficialidade, resistência à abundância, feminilidade ferida e dificuldade em permitir-se receber.',
    advice: 'Como você pode nutrir sua criatividade e se abrir para receber com mais leveza?',
    symbolism:
      'Terra (O Eu Mágico) e Vênus: o círculo representa o princípio feminino, o ventre que nutre, proteção e plenitude; as plantas e flores celebram a colheita viva.',
  },
  m04: {
    liliferElement: 'Fogo',
    planet: 'Marte',
    zodiac: 'Áries',
    stones: 'Safira, rubi',
    herbs: 'Mogno, carvalho, louro, gengibre',
    affirmation: 'Sou a mente soberana e a mão firme.',
    keywords: ['Autoridade', 'Estrutura', 'Liderança', 'Autocontrole'],
    meaning:
      'O Imperador representa autoridade, liderança, o masculino divino, paternidade, ordem e estrutura. Traz autocontrole, poder pessoal, iniciativa, ação, confiança, força de vontade, ambição, firmeza e o senso de lei.',
    reversedMeaning:
      'Invertido, alerta para dominação, excesso de controle, falta de disciplina, inflexibilidade, abuso de poder, imaturidade, truculência, misoginia e masculinidade ferida.',
    advice: 'Onde sua firmeza traz segurança verdadeira — e onde ela pode estar virando rigidez?',
    symbolism:
      'Fogo, Marte e Áries: o quadrado evoca o princípio masculino, ordem, lógica, estrutura e permanência; o louro e o carvalho reforçam soberania e proteção.',
  },
  m05: {
    name: 'The Hierophant',
    pt: 'O Hierofante',
    liliferElement: 'Terra',
    planet: 'Vênus',
    zodiac: 'Touro',
    stones: 'Diamante, topázio, lápis-lazúli',
    herbs: 'Maçã, lavanda, sálvia',
    affirmation: 'Honro tanto o aprendiz quanto o mestre dentro de mim.',
    keywords: ['Sabedoria espiritual', 'Clareza', 'Tradição', 'Orientação'],
    meaning:
      'O Hierofante simboliza sabedoria espiritual, conhecimento, clareza e tradição. Remete à busca por orientação, às crenças herdadas, ao papel do mestre, aos valores morais, ao respeito, à benevolência, à fé e à tolerância.',
    reversedMeaning:
      'Invertido, destaca crenças pessoais, liberdade, independência, questionamento, a postura do aprendiz — mas também alerta para rigidez espiritual ou política, inflexibilidade, ansiedade e tensão.',
    advice: 'Quais ensinamentos herdados ainda fortalecem sua verdade — e quais pedem revisão?',
    symbolism:
      'Terra, Vênus e Touro: a cruz ancora os quatro elementos e as quatro direções, ligando o saber ancestral ao corpo e à prática cotidiana.',
  },
  m06: {
    liliferElement: 'Ar',
    planet: 'Mercúrio',
    zodiac: 'Gêmeos',
    stones: 'Ágata, crisocola',
    herbs: 'Rosa, alho, ginseng, orquídea',
    affirmation: 'Sou senhor da minha mente e escolho em harmonia com minha verdade.',
    keywords: ['Harmonia', 'Amor', 'Alinhamento', 'Liberdade de escolha'],
    meaning:
      'Os Enamorados falam de harmonia, comunicação, amor, relacionamentos e alinhamento. Celebram a liberdade de escolha, a busca por inteireza, a realização de aspirações, afeto, liberdade emocional, sentimentos profundos e atração verdadeira.',
    reversedMeaning:
      'Invertidos, apontam desalinhamento, desarmonia, indecisão, resistência ao compromisso, tentação perigosa, desilusão, separação e sofrimento afetivo.',
    advice: 'Que escolha hoje honra ao mesmo tempo o seu coração e a sua verdade mental?',
    symbolism:
      'Ar, Mercúrio e Gêmeos: o triângulo sagrado convoca opostos complementares e a síntese entre mente, corpo e espírito no ato de escolher.',
  },
  m07: {
    liliferElement: 'Água',
    planet: 'Lua',
    zodiac: 'Câncer',
    stones: 'Âmbar, pirita, calcedônia',
    herbs: 'Íris, erva-de-são-joão, oliveira',
    affirmation: 'Conquisto com amor e coração confiante.',
    keywords: ['Triunfo', 'Diligência', 'Determinação', 'Progresso'],
    meaning:
      'O Carro traz força, diligência, triunfo e sucesso. Representa seguir em frente, atravessar obstáculos com determinação, ação, honestidade, autocontrole, preparação e o equilíbrio entre força e ética.',
    reversedMeaning:
      'Invertido, aponta teimosia, oposição, falta de direção, paralisia, obsessão por controle, fracasso, conquistas por vias indevidas ou intrigas contra o seu avanço.',
    advice: 'Para onde você precisa direcionar sua força emocional com foco e ética agora?',
    symbolism:
      'Água, Lua e Câncer: a flecha traduz movimento, direção e poder de avançar, unindo a sensibilidade lunar à firmeza do condutor.',
  },
  m08: {
    liliferElement: 'Terra',
    planet: 'Vênus',
    zodiac: 'Libra',
    stones: 'Cornalina, olho-de-gato, esmeralda',
    herbs: 'Violeta, babosa, alho, madressilva',
    affirmation: 'Sou justo com os outros e justo comigo mesmo.',
    keywords: ['Equidade', 'Verdade', 'Equilíbrio', 'Responsabilidade'],
    meaning:
      'A Justiça encarna equidade, verdade, bondade, equilíbrio e lógica. Lembra as leis de consequência, responsabilidade e carma: moralidade, julgamento imparcial, bom senso para decidir bem e consideração pelo outro.',
    reversedMeaning:
      'Invertida, indica desonestidade, pagar o preço por escolhas passadas, falta de responsabilidade, acusações injustas, traição, crítica nociva e intolerância.',
    advice: 'Onde é hora de assumir responsabilidade com imparcialidade — inclusive consigo mesmo?',
    symbolism:
      'Terra, Vênus e Libra: no Lilifer Tarot, A Justiça ocupa o Arcano VIII; o Olho e o quadrado evocam discernimento claro, igualdade e equilíbrio material e ético.',
  },
  m09: {
    liliferElement: 'Terra',
    planet: 'Terra',
    zodiac: 'Virgem',
    stones: 'Quartzo fumê, peridoto',
    herbs: 'Sálvia, camomila, angélica',
    affirmation: 'Coragem é caminhar em direção ao desconhecido.',
    keywords: ['Retiro', 'Sabedoria interior', 'Prudência', 'Discernimento'],
    meaning:
      'O Eremita fala de recolhimento, discrição, sabedoria interior, prudência e introspecção. Valoriza a solitude escolhida, a observação silenciosa, o pensamento profundo, o trabalho espiritual, a clareza e o discernimento.',
    reversedMeaning:
      'Invertido, alerta para isolamento involuntário, solidão, distanciamento emocional, imprudência, imaturidade e dificuldade de convívio.',
    advice: 'Que resposta fica mais nítida quando você reduz o ruído externo por um instante?',
    symbolism:
      'Terra, planeta Terra e Virgem: a lanterna e a estrela interior iluminam o caminho no escuro, enquanto a solitude fértil refina a escuta.',
  },
  m10: {
    liliferElement: 'Fogo',
    planet: 'Júpiter',
    stones: 'Opala, aventurina, ametista',
    herbs: 'Margarida, trevo, jasmim, álamo',
    affirmation: 'Confio no fluxo da vida para me levar aonde preciso estar.',
    keywords: ['Ciclos', 'Destino', 'Sincronicidade', 'Virada'],
    meaning:
      'A Roda da Fortuna traz boa sorte, ciclos, destino e aceitação da mudança. Sinaliza um novo capítulo, sincronicidade, timing preciso, ponto de virada, empreendimentos frutíferos, vitória, progresso e oportunidades agarradas.',
    reversedMeaning:
      'Invertida, mostra resistência à mudança, desalinhamento, autolimitação, negligência, falta de critério, exposição impensada ao risco, hesitação e ansiedade.',
    advice: 'Qual ciclo está mudando de direção agora — e como você pode surfar esse movimento em vez de travá-lo?',
    symbolism:
      'Fogo e Júpiter: o círculo e a espiral lembram que a vida expande e retorna em ciclos, conectando sorte, aprendizado e evolução contínua.',
  },
  m11: {
    liliferElement: 'Fogo',
    planet: 'Sol',
    zodiac: 'Leão',
    stones: 'Olho-de-gato, crisólita, jaspe',
    herbs: 'Girassol, cacau, tomilho, pimenta caiena',
    affirmation: 'A verdadeira força mora na bondade do meu coração.',
    keywords: ['Coragem', 'Compaixão', 'Força interior', 'Disciplina'],
    meaning:
      'A Força expressa coragem, disciplina, coração, compaixão, influência serena e bravura interior. Ensina a escolher a inteligência em vez da impulsividade e a avançar com confiança gentil.',
    reversedMeaning:
      'Invertida, revela autodúvida, baixa energia, emoção em estado bruto, imposição pela força, insensibilidade, sensação de impotência ou escolha pela agressividade.',
    advice: 'Como a gentileza firme pode desarmar uma situação em que a força bruta só criaria atrito?',
    symbolism:
      'Fogo, Sol e Leão (Arcano XI no Lilifer): a lemniscata e o leão solar unem paixão vital e domínio compassivo, lembrando a força do Dragão aliada à vulnerabilidade.',
  },
  m12: {
    liliferElement: 'Água',
    planet: 'Netuno',
    stones: 'Cianita, lápis-lazúli, água-marinha',
    herbs: 'Uva, hera, lótus, algas',
    affirmation: 'Acolho novas perspectivas com a mente aberta.',
    keywords: ['Perspectiva', 'Entrega', 'Pausa', 'Renascimento'],
    meaning:
      'O Enforcado pede perspectiva e mudança de ponto de vista. Representa soltar, entregar o controle, pausa regeneradora, sacrifício consciente, renascimento e liberação de expectativas rígidas.',
    reversedMeaning:
      'Invertido, aponta atrasos, limbo, resistência, negação, dificuldade de enxergar a verdade, autossabotagem, martírio e sensação de perda de poder.',
    advice: 'O que muda completamente quando você aceita olhar essa situação de cabeça para baixo?',
    symbolism:
      'Água e Netuno: a pausa submersa dissolve certezas antigas e abre espaço para a visão intuitiva — o lótus que floresce acima da água turva.',
  },
  m13: {
    name: 'Death',
    pt: 'A Morte',
    liliferElement: 'Água',
    planet: 'Plutão, Marte',
    zodiac: 'Escorpião',
    stones: 'Lágrima-de-apache, obsidiana, pedra-sanguínea',
    herbs: 'Amora, cacto, choupo',
    affirmation: 'Despeço-me do que não me cabe mais e solto sem medo de me perder.',
    keywords: ['Transformação', 'Encerramento', 'Purga', 'Transição'],
    meaning:
      'A Morte marca mudança profunda, encerramentos, purga e transformação fundamental. Fala de transição, parcerias encerradas, conclusão de etapas, dons psíquicos, renúncia ao apego material e viradas súbitas que abrem nova vida.',
    reversedMeaning:
      'Invertida, sinaliza resistência à mudança, segredos, medo paralisante do desconhecido, pessimismo, depressão e dificuldade em manifestar novos desejos.',
    advice: 'O que já cumpriu seu papel na sua vida e pede uma despedida honesta hoje?',
    symbolism:
      'Água, Plutão, Marte e Escorpião: o Ouroboros sintetiza o ciclo perpétuo de morte e renascimento, regeneração e unificação dos opostos.',
  },
  m14: {
    liliferElement: 'Fogo',
    planet: 'Júpiter',
    zodiac: 'Sagitário',
    stones: 'Quartzo arco-íris, ametista, kunzita',
    herbs: 'Valeriana, dente-de-leão, dedaleira, equinácea',
    affirmation: 'Restauro a harmonia na minha mente e no meu corpo.',
    keywords: ['Moderação', 'Paciência', 'Equilíbrio', 'Cura'],
    meaning:
      'A Temperança traz paciência, moderação e equilíbrio entre coração e mente. Fala de propósito, calma, energia de cura, cuidado, adaptabilidade, autocuidado, cooperação e tranquilidade.',
    reversedMeaning:
      'Invertida, pede realinhamento após excessos e autocura, apontando inquietação, preocupação, desassossego ou desgaste mental.',
    advice: 'Que medida mais justa hoje devolve serenidade ao seu corpo e à sua mente?',
    symbolism:
      'Fogo, Júpiter e Sagitário: a alquimia tempera calor e serenidade no triângulo harmônico de corpo, mente e espírito.',
  },
  m15: {
    liliferElement: 'Terra',
    planet: 'Saturno',
    zodiac: 'Capricórnio',
    stones: 'Ônix negro, azeviche, hematita',
    herbs: 'Artemísia, cravo, alecrim, figo',
    affirmation: 'Liberto-me das ilusões e limites criados por um ego medroso.',
    keywords: ['Sombra', 'Apego', 'Ego', 'Confronto'],
    meaning:
      'O Diabo traz a sombra, o apego e o ego à luz. Aponta o confronto com medos, intenções tortas, restrições, emoções presas, inibição, pensamento desordenado, sede de poder sobre o outro e desalinhamento consigo mesmo — pedindo prudência.',
    reversedMeaning:
      'Invertido, anuncia libertação, trabalho de sombra, desapego, aceitação da dualidade, despertar espiritual, abertura para a cura e recuperação.',
    advice: 'Que corrente parece externa, mas pode estar sustentada por um medo antigo seu?',
    symbolism:
      'Terra, Saturno e Capricórnio: o Ouroboros e as raízes profundas convidam a reconhecer a sombra como parte do próprio poder a ser integrado com lucidez.',
  },
  m16: {
    name: 'The Tower',
    pt: 'A Torre',
    liliferElement: 'Fogo',
    planet: 'Marte',
    stones: 'Rubi, magnetita, granada',
    herbs: 'Urze, mil-folhas, tabaco',
    affirmation: 'Acolho as revelações e dou boas-vindas a um novo paradigma.',
    keywords: ['Ruptura', 'Revelação', 'Mudança súbita', 'Novo paradigma'],
    meaning:
      'A Torre traz o inesperado, a mudança súbita, o abalo e a iluminação. Mesmo em meio ao caos, à sobrecarga ou à desolação momentânea, confronta a verdade e convida a soltar crenças antigas sobre si mesmo para acolher o novo.',
    reversedMeaning:
      'Invertida, indica medo da mudança ou da verdade, tentativa de evitar o desastre, confusão, complicações e confronto com as consequências de escolhas equivocadas.',
    advice: 'Qual estrutura antiga já não sustenta a verdade do que você está se tornando?',
    symbolism:
      'Fogo e Marte: o raio é símbolo sagrado de revelação instantânea e poder do Fogo — derruba fachadas para expor o alicerce autêntico.',
  },
  m17: {
    liliferElement: 'Água',
    planet: 'Urano',
    zodiac: 'Aquário',
    stones: 'Turquesa, quartzo transparente',
    herbs: 'Jasmim, campânula, escutelária',
    affirmation: 'A esperança é o caminho para a realização dos meus sonhos.',
    keywords: ['Esperança', 'Renovação', 'Inspiração', 'Fé'],
    meaning:
      'A Estrela irradia esperança, fé, propósito, renovação e espiritualidade. Celebra o eu não convencional, liberdade, expressão, paz, otimismo, clareza, inspiração, idealismo saudável, bondade, beleza e sensibilidade.',
    reversedMeaning:
      'Invertida, aponta falta de fé, desconfiança, desconexão, desencanto, desejos não realizados e a necessidade de quebrar hábitos nocivos.',
    advice: 'Que sonho merece novamente a sua confiança serena e um gesto concreto de cuidado?',
    symbolism:
      'Água, Urano e Aquário: a Estrela de cinco pontas reúne os elementos — fogo, água, ar, terra e espírito — simbolizando esperança, proteção e bússola criativa.',
  },
  m18: {
    liliferElement: 'Água',
    planet: 'Netuno, Júpiter',
    zodiac: 'Peixes',
    stones: 'Pedra-da-lua, selenita, pérola',
    herbs: 'Sândalo, papoula-do-ópio, urtiga, eucalipto',
    affirmation: 'Reconheço meus medos e tenho coragem de encarar a escuridão.',
    keywords: ['Inconsciente', 'Intuição', 'Ilusão', 'Verdade oculta'],
    meaning:
      'A Lua ensina a enxergar através da ilusão. Governa o eu feminino, o inconsciente, a emoção, a intuição e a meditação, mas também ilumina verdades ocultas, enganos, escuridão, confusão e nostalgia.',
    reversedMeaning:
      'Invertida, indica emoções reprimidas, medo, sigilo, confusão mental, negação e resistência em acolher a própria sombra.',
    advice: 'O que seus sonhos ou pressentimentos estão tentando revelar além da neblina?',
    symbolism:
      'Água, Netuno, Júpiter e Peixes: a crescente lunar guia pela noite da alma; o Lobo (Terra) e o Peixe (Água) evocam instinto e águas profundas.',
  },
  m19: {
    liliferElement: 'Fogo',
    planet: 'Sol',
    stones: 'Pedra-do-sol, âmbar, olho-de-tigre',
    herbs: 'Girassol, camomila, calêndula, angélica',
    affirmation: 'A alegria transborda quando sigo meu coração e falo minha verdade.',
    keywords: ['Alegria', 'Vitalidade', 'Confiança', 'Verdade'],
    meaning:
      'O Sol derrama calor, alegria, vitalidade, diversão e confiança. Traz cura da criança interior, positividade, felicidade, sucesso, prazer, integração, conquistas artísticas, respeito, altruísmo e poder de inspirar os outros.',
    reversedMeaning:
      'Invertido, aponta dor da criança interior, desânimo, positividade excessiva ou negação, vaidade, ilusão, sensação de incompreensão, atrasos e obstáculos.',
    advice: 'Onde a sua verdade mais simples pede para brilhar sem pedir licença?',
    symbolism:
      'Fogo e Sol: o disco solar no manual Lilifer é símbolo de vida, força, coragem, clareza, poder pessoal e vontade acima do destino.',
  },
  m20: {
    liliferElement: 'Fogo',
    planet: 'Plutão',
    stones: 'Hematita, malaquita, opala de fogo',
    herbs: 'Violeta, papoula, calêndula',
    affirmation: 'Sou grato pelo caminho percorrido e pelas lições aprendidas.',
    keywords: ['Despertar', 'Renascimento', 'Chamado interior', 'Perdão'],
    meaning:
      'O Julgamento convoca transformação, despertar, reavaliação e responsabilidade. Fala de perdão, renascimento, chamado interior, libertação, ciclo da vida, renovação e um sentido renovado de propósito.',
    reversedMeaning:
      'Invertido, alerta para autodúvida, crítico interior severo, ignorar a intuição, indecisão e mente turva.',
    advice: 'O que você está pronto para perdoar e integrar para responder ao seu próximo chamado?',
    symbolism:
      'Fogo e Plutão: a estrela e o olho interior ecoam a chamada para avaliar o trajeto com gratidão e renascer em um ciclo mais consciente.',
  },
  m21: {
    liliferElement: 'Terra',
    planet: 'Saturno',
    stones: 'Lápis-lazúli, ônix',
    herbs: 'Rosa, louro, hera',
    affirmation: 'Eu volto para casa em mim mesmo.',
    keywords: ['Plenitude', 'Conclusão', 'Integração', 'Realização'],
    meaning:
      'O Mundo celebra plenitude, unidade, autorrealização, viagens e conclusão. Traz conquista, recompensa, integração, resultados bem-sucedidos, satisfação, força física e mental e boa saúde.',
    reversedMeaning:
      'Invertido, sinaliza atrasos, jornada interior necessária, sentimentos de rejeição, ambiente hostil ou assuntos inacabados.',
    advice: 'Qual ciclo se fecha agora com gratidão para que você volte para casa em si mesmo?',
    symbolism:
      'Terra e Saturno: o círculo completo e o Ouroboros selam a obra — integração entre os quatro elementos e o espírito.',
  },

  // ── ARCANOS MENORES · PAUS / FOGO (b01–b14) ───────────────────────────
  b01: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Criatividade', 'Vontade', 'Inspiração', 'Coragem'],
    meaning:
      'O Ás de Paus acende criatividade, força de vontade, desejo, inspiração, coragem e positividade. Anuncia um novo empreendimento, inteligência viva e produtividade.',
    reversedMeaning:
      'Invertido, aponta falta de energia ou paixão, tédio, oportunidade perdida, atraso, queda, falha de comunicação e esperança não concretizada.',
    advice: 'Qual centelha criativa pede um primeiro passo corajoso hoje?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b02: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Planejamento', 'Decisões', 'Movimento', 'Colaboração'],
    meaning:
      'O Dois de Paus trata de fazer planos ou decisões, deixar o conforto de casa, novas ideias e movimento. Fala de produtividade nascida da colaboração, sucesso após lutas e consciência da competição.',
    reversedMeaning:
      'Invertido, indica jogar seguro demais, medo da mudança, conflito interno, mau planejamento, indiferença, apatia e notícias inesperadas.',
    advice: 'Que plano já amadureceu o bastante para sair do papel?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b03: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Expansão', 'Gratidão', 'Crescimento', 'Cooperação'],
    meaning:
      'O Três de Paus traz felicidade, olhar adiante, expansão, gratidão e crescimento rápido. Celebra atividade, audácia, primeiros sinais de sucesso, cooperação positiva e reconciliação.',
    reversedMeaning:
      'Invertido, revela obstáculos, frustração, atrasos, egoísmo, resistência a cooperar e excesso de individualismo.',
    advice: 'Como você pode expandir sua visão mantendo parceria e gratidão?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b04: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Lar', 'Comunidade', 'Celebração', 'Harmonia'],
    meaning:
      'O Quatro de Paus celebra lar, comunidade, família, paz e harmonia. Fala de boas amizades, prosperidade, soluções e esforços devidamente recompensados.',
    reversedMeaning:
      'Invertido, sinaliza falta de apoio, atrasos, conflitos domésticos, instabilidade, desarmonia, insegurança, orgulho e luta.',
    advice: 'Que conquista merece ser celebrada com quem sustenta você?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b05: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Rivalidade', 'Competição', 'Conflito', 'Esforço'],
    meaning:
      'O Cinco de Paus expõe rivalidade, conflito, uso da força, competição, discussões, obstáculos e trabalho duro.',
    reversedMeaning:
      'Invertido, mostra evitação de conflito, competição amarga, ambições doentias, respeito às diferenças, irritação e orgulho.',
    advice: 'Essa disputa fortalece o seu propósito ou apenas dispersa o seu fogo?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b06: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Vitória', 'Reconhecimento', 'Sucesso', 'Progresso'],
    meaning:
      'O Seis de Paus anuncia vitória, reconhecimento público, boas notícias, sucesso, recompensa e progresso conquistado.',
    reversedMeaning:
      'Invertido, alerta para excesso de orgulho, queda de prestígio, falta de reconhecimento e punição.',
    advice: 'Você sabe receber reconhecimento com humildade e continuar avançando?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b07: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Perseverança', 'Vitória', 'Defesa', 'Produtividade'],
    meaning:
      'O Sete de Paus traz perseverança, vitória, esperança e manutenção do controle. Pede firmeza defensiva, mas promete bons resultados, produtividade e inventividade.',
    reversedMeaning:
      'Invertido, indica perda de confiança, desistência, sobrecarga, competição, ameaça, dúvida, ansiedade e vontade desafiada.',
    advice: 'Qual posição de princípio merece ser defendida com coragem agora?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b08: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Ação rápida', 'Movimento', 'Decisões', 'Comunicação'],
    meaning:
      'O Oito de Paus acelera ação rápida, movimento e remoção de bloqueios. Favorece decisões ágeis, viagens, comunicação, reflexão prática e prosperidade.',
    reversedMeaning:
      'Invertido, traz incerteza, pânico, dúvida, espera, desaceleração, frustração, contratempos, ruído de comunicação e desarmonia.',
    advice: 'Com o caminho livre, qual é o movimento mais consciente neste instante?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b09: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Resiliência', 'Força', 'Garra', 'Prudência'],
    meaning:
      'O Nove de Paus destaca resiliência, preservação das conquistas, reconhecimento, força, garra e limites claros. Sugere prudência pelas experiências passadas e atenção a oponentes à espreita.',
    reversedMeaning:
      'Invertido, revela resistência, exaustão, questionamento de motivações, relutância, mente fechada, perda de energia, contratempo e avanço lento.',
    advice: 'Que limite saudável protege sua energia sem fechar seu coração?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b10: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Conquista', 'Marco', 'Fardo', 'Responsabilidade'],
    meaning:
      'O Dez de Paus marca uma conquista importante ou marco alcançado, mas avisa sobre fardo, excesso de responsabilidade, assumir demais e perda de perspectiva.',
    reversedMeaning:
      'Invertido, sinaliza dificuldade em delegar, esgotamento (burnout), pressão, estresse e sobrecarga.',
    advice: 'Qual peso você pode soltar ou compartilhar sem comprometer o essencial?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b11: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Empolgação', 'Exploração', 'Aventura', 'Crescimento'],
    meaning:
      'O Valete de Paus traz empolgação, exploração, crescimento, aventura, liberdade e novas chances. Reflete a juventude ardente — e alerta contra o mau uso das faculdades por falta de experiência.',
    reversedMeaning:
      'Invertido, aponta confusão, falta de direção, procrastinação, falha de comunicação e criação de conflitos.',
    advice: 'Como canalizar sua curiosidade em prática consistente?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b12: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Ação', 'Paixão', 'Coragem', 'Autoconfiança'],
    meaning:
      'O Cavaleiro de Paus impulsiona ação, execução de planos, destemor, paixão e autoconfiança. É o espírito de aventura e a jornada rumo ao desconhecido.',
    reversedMeaning:
      'Invertido, alerta para impulsividade, raiva, início de discussões, imprudência e mudança inesperada.',
    advice: 'Seu impulso está guiado por propósito claro ou apenas por pressa?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b13: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Coragem', 'Confiança', 'Alegria', 'Determinação'],
    meaning:
      'A Rainha de Paus irradia coragem, confiança, orgulho saudável, determinação, alegria e altruísmo. Representa força gentil e uma personalidade charmosa, artística e ambiciosa.',
    reversedMeaning:
      'Invertida, mostra egoísmo, ciúme, insegurança, agressividade, inveja e infidelidade.',
    advice: 'Onde sua presença calorosa e autêntica pode inspirar sem competir?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },
  b14: {
    ...ELEMENT_NOTE.fire,
    keywords: ['Liderança', 'Visão', 'Sabedoria', 'Responsabilidade'],
    meaning:
      'O Rei de Paus encarna liderança, visão ampla, superação de desafios, segurança, calor humano e força. Representa uma pessoa talentosa, sábia, responsável e um amigo verdadeiro.',
    reversedMeaning:
      'Invertido, alerta para impulsividade, expectativas irreais, orgulho, arrogância, narcisismo ou postura hostil.',
    advice: 'Que decisão de liderança une visão de longo prazo e integridade?',
    symbolism: ELEMENT_NOTE.fire.suitSymbol,
  },

  // ── ARCANOS MENORES · COPAS / ÁGUA (c01–c14) ──────────────────────────
  c01: {
    ...ELEMENT_NOTE.water,
    keywords: ['Novos sentimentos', 'Intuição', 'Alegria', 'Renovação'],
    meaning:
      'O Ás de Copas desperta novos sentimentos, intuição, alegria, concepção e renovação nos relacionamentos. Traz celebração, faísca criativa, bondade, fertilidade e abundância emocional.',
    reversedMeaning:
      'Invertido, aponta vazio, bloqueio criativo, tristeza, dor emocional, sentimentos reprimidos, más notícias, amor não correspondido e instabilidade.',
    advice: 'A que novo vínculo ou emoção sincera você pode abrir o coração hoje?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c02: {
    ...ELEMENT_NOTE.water,
    keywords: ['União', 'Parceria', 'Atração mútua', 'Empatia'],
    meaning:
      'O Dois de Copas expressa união, amor, parceria, atração mútua e compatibilidade. Celebra equilíbrio, conexão, trocas harmoniosas, amizade, empatia e boas intenções.',
    reversedMeaning:
      'Invertido, mostra desequilíbrio, desconexão, separação, relações desarmônicas, falsos amigos e ciúme.',
    advice: 'Como nutrir reciprocidade verdadeira nas trocas que importam?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c03: {
    ...ELEMENT_NOTE.water,
    keywords: ['Celebração', 'Comunidade', 'Amizade', 'Alegria'],
    meaning:
      'O Três de Copas traz celebração, sociabilidade, comunidade, amizade, alegria, união, reencontros e sucesso compartilhado.',
    reversedMeaning:
      'Invertido, indica isolamento, solidão, excessos, cancelamentos, promessas quebradas, fofoca, contratempos e exagero nos prazeres.',
    advice: 'Quem traz leveza e presença verdadeira para a sua celebração?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c04: {
    ...ELEMENT_NOTE.water,
    keywords: ['Tédio', 'Estagnação', 'Melancolia', 'Desconexão'],
    meaning:
      'O Quatro de Copas reflete arrependimento, negatividade, tédio, remorso, estagnação e desilusão. Fala de sofrimento emocional, melancolia, dizer não e desconexão.',
    reversedMeaning:
      'Invertido, favorece desapego, entusiasmo renovado, interesse, retorno da clareza, aceitação, nova virada de acontecimentos e um ambiente agradável.',
    advice: 'O que já está sendo oferecido diante de você enquanto seu olhar fica preso à frustração?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c05: {
    ...ELEMENT_NOTE.water,
    keywords: ['Luto', 'Perda', 'Tristeza', 'Cura'],
    meaning:
      'O Cinco de Copas fala de luto, perda, tristeza, solidão, coração partido e abandono. Toca culpa, trauma, sofrimento emocional, companhias equivocadas e disputas.',
    reversedMeaning:
      'Invertido, anuncia seguir em frente, aceitação, cura, superação, liberação, perdão, paz e reconexão.',
    advice: 'Qual dor precisa ser acolhida com ternura para que você volte a enxergar o que permaneceu inteiro?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c06: {
    ...ELEMENT_NOTE.water,
    keywords: ['Memórias', 'Nostalgia', 'Cura familiar', 'Fechamento'],
    meaning:
      'O Seis de Copas desperta memórias, experiências e erros do passado, cura de feridas familiares, necessidade de fechamento, conforto, nostalgia e olhar para trás para encontrar paz.',
    reversedMeaning:
      'Invertido, alerta para ficar preso ao passado ou idealizá-lo, apontando necessidade de independência, foco no futuro, regeneração e partir de casa.',
    advice: 'Que lembrança do passado hoje pode trazer paz em vez de prender seu presente?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c07: {
    ...ELEMENT_NOTE.water,
    keywords: ['Oportunidade', 'Ilusão', 'Indecisão', 'Sonhos'],
    meaning:
      'O Sete de Copas equilibra oportunidade, ilusão, indecisão, devaneio e pensamento desejoso — convidando a separar sonho fértil de procrastinação.',
    reversedMeaning:
      'Invertido, alterna entre evitação, sensação de aprisionamento e oportunidade perdida — ou sobriedade, clareza, revelações, despertares e determinação.',
    advice: 'Qual dessas opções realmente ressoa com o seu coração e tem chão firme?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c08: {
    ...ELEMENT_NOTE.water,
    keywords: ['Transição', 'Desapego', 'Busca interior', 'Partida'],
    meaning:
      'O Oito de Copas marca transição, afastar-se, soltar, abandono consciente, busca da alma e recolhimento: saber quando é hora de ir embora.',
    reversedMeaning:
      'Invertido, mostra estagnação, evitação, medo da mudança ou do compromisso, baixa autoestima e permanência em uma situação desgastante.',
    advice: 'Você já reconhece quando é hora de agradecer o ciclo e seguir viagem?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c09: {
    ...ELEMENT_NOTE.water,
    keywords: ['Realização', 'Contentamento', 'Abundância', 'Prazer'],
    meaning:
      'O Nove de Copas traz realização de desejos, prazer, contentamento, abundância, satisfação, riqueza emocional, boa autoestima, celebração e sensualidade.',
    reversedMeaning:
      'Invertido, revela decepção, falta de realização, infelicidade, baixa autoestima, arrogância, pessimismo e senso instável de identidade.',
    advice: 'O que já floresce em sua vida e pede gratidão plena hoje?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c10: {
    ...ELEMENT_NOTE.water,
    keywords: ['Felicidade no lar', 'Harmonia', 'Família', 'Bênçãos'],
    meaning:
      'O Dez de Copas expressa felicidade no lar, plenitude nos relacionamentos, família, estabilidade, segurança, harmonia, bênçãos, bem-estar e reencontros alegres.',
    reversedMeaning:
      'Invertido, aponta desarmonia, dramas familiares, relações disfuncionais, separação, perda, segredos de família, negligência e conflito.',
    advice: 'Como cultivar vínculos seguros e presentes com quem você ama?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c11: {
    ...ELEMENT_NOTE.water,
    keywords: ['Boas notícias', 'Sensibilidade', 'Romance', 'Criança interior'],
    meaning:
      'O Valete de Copas traz boas notícias, crescimento emocional, jovialidade, novo romance, renovação ou propostas afetivas, mensagens da criança interior, sensibilidade e idealismo.',
    reversedMeaning:
      'Invertido, revela dores da infância, más notícias, imaturidade, feridas emocionais, infantilidade, ciúme e obsessão.',
    advice: 'Que mensagem gentil a sua criança interior quer entregar a você agora?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c12: {
    ...ELEMENT_NOTE.water,
    keywords: ['Coração', 'Criatividade', 'Imaginação', 'Dons psíquicos'],
    meaning:
      'O Cavaleiro de Copas convida a seguir o coração com ousadia, demonstrar afeto e gentileza, e cultivar criatividade, imaginação, paz e dons psíquicos.',
    reversedMeaning:
      'Invertido, alerta para engano, decepção, manipulação, instabilidade de humor, fuga do conflito, bloqueio criativo e intuição obstruída.',
    advice: 'Onde a escuta poética e a gentileza podem desatar o nó mais difícil?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c13: {
    ...ELEMENT_NOTE.water,
    keywords: ['Intuição', 'Empatia', 'Sensibilidade', 'Cura'],
    meaning:
      'A Rainha de Copas representa feminilidade equilibrada, calor, sensibilidade, intuição, fidelidade, beleza, dons psíquicos, empatia, criatividade, capacidade de cura, segurança e escuta acolhedora.',
    reversedMeaning:
      'Invertida, indica insegurança, frivolidade, egoísmo, presença sufocante, falta de confiança, bloqueio criativo e carência excessiva.',
    advice: 'Como cuidar profundamente dos outros sem perder suas próprias margens?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },
  c14: {
    ...ELEMENT_NOTE.water,
    keywords: ['Maturidade emocional', 'Compaixão', 'Diplomacia', 'Fidelidade'],
    meaning:
      'O Rei de Copas expressa maturidade emocional, compaixão, masculinidade equilibrada, fidelidade, tolerância, diplomacia, paternidade protetora e um coração bondoso.',
    reversedMeaning:
      'Invertido, aponta imaturidade emocional, mente ansiosa, frieza, depressão, personalidade controladora, manipulação e crueldade.',
    advice: 'Como atravessar emoções intensas mantendo serenidade e compaixão?',
    symbolism: ELEMENT_NOTE.water.suitSymbol,
  },

  // ── ARCANOS MENORES · ESPADAS / AR (e01–e14) ──────────────────────────
  e01: {
    ...ELEMENT_NOTE.air,
    keywords: ['Clareza mental', 'Novas ideias', 'Foco', 'Avanço'],
    meaning:
      'O Ás de Espadas traz novas ideias, clareza mental, foco, avanços decisivos, inteligência, justiça, novos projetos, assertividade, boas decisões, comunicação e visão.',
    reversedMeaning:
      'Invertido, revela confusão, injustiça, falta de confiança, más decisões, desinformação, ruído de comunicação e discussões.',
    advice: 'Qual verdade simples corta toda a névoa neste momento?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e02: {
    ...ELEMENT_NOTE.air,
    keywords: ['Decisão difícil', 'Impasse', 'Bloqueio', 'Tensão'],
    meaning:
      'O Dois de Espadas retrata decisões difíceis, impasse, sensação de estar dividido, negação, evitação, bloqueios emocionais, oposição, falta de clareza e estresse.',
    reversedMeaning:
      'Invertido, destaca indecisão, preocupação, apego ao medo, cautela excessiva, ressentimento e sobrecarga mental-emocional.',
    advice: 'Que medo está impedindo você de tirar a venda e escolher?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e03: {
    ...ELEMENT_NOTE.air,
    keywords: ['Luto', 'Tristeza', 'Traição', 'Dor'],
    meaning:
      'O Três de Espadas atravessa pesar, tristeza, traição, mágoa, solidão, depressão, coração partido, desilusão, trauma, ruptura e lágrimas.',
    reversedMeaning:
      'Invertido, anuncia recuperação, superação da dor, liberação do sofrimento emocional, necessidade de soltar e otimismo pela via do perdão.',
    advice: 'O que precisa ser chorado e dito com sinceridade para começar a cicatrizar?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e04: {
    ...ELEMENT_NOTE.air,
    keywords: ['Meditação', 'Recuperação', 'Solitude', 'Descanso'],
    meaning:
      'O Quatro de Espadas convida à meditação, recuperação, autoproteção, fé, planejamento, busca de solitude, introspecção e necessidade de descanso em meio à preocupação.',
    reversedMeaning:
      'Invertido, aponta retomada, quebra da solitude, inquietação, esgotamento (burnout), falta de fé em si, despertar mental e urgência de autocuidado.',
    advice: 'Qual pausa silenciosa restaura sua clareza antes da próxima decisão?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e05: {
    ...ELEMENT_NOTE.air,
    keywords: ['Autossabotagem', 'Derrota', 'Hostilidade', 'Estresse'],
    meaning:
      'O Cinco de Espadas alerta para autossacrifício, obstáculos mentais, autossabotagem, derrota, intimidação, hostilidade, engano, estresse e falta de comunicação.',
    reversedMeaning:
      'Invertido, aponta resolução, retorno à paz, fim de conflitos, rendição consciente, remorso, responsabilização e prestação de contas.',
    advice: 'Vale a pena vencer essa discussão se o preço for a sua própria paz?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e06: {
    ...ELEMENT_NOTE.air,
    keywords: ['Transição', 'Calma após tempestade', 'Alívio', 'Viagem'],
    meaning:
      'O Seis de Espadas anuncia avançar após uma luta, calmaria depois da tempestade, jornada, fuga saudável, alívio, seguir orientação e buscar estabilidade.',
    reversedMeaning:
      'Invertido, indica progresso lento, instabilidade, viagem interrompida, presságio de desafios à frente, atrasos e sensação de estagnação.',
    advice: 'Que tempestade você já pode deixar para trás ao atravessar para águas mais calmas?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e07: {
    ...ELEMENT_NOTE.air,
    keywords: ['Engano', 'Astúcia', 'Risco', 'Estratégia'],
    meaning:
      'O Sete de Espadas revela engano, tomada de risco, falsos amigos, adaptabilidade, astúcia, manipulação, trapaça, trama e ausência de consciência.',
    reversedMeaning:
      'Invertido, sinaliza retorno à consciência, malícia exposta, confissões, sinais ignorados, covardia e fuga das consequências.',
    advice: 'Onde a transparência total trará mais força do que qualquer atalho?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e08: {
    ...ELEMENT_NOTE.air,
    keywords: ['Restrição', 'Medo', 'Impotência', 'Paralisia'],
    meaning:
      'O Oito de Espadas retrata restrição, impotência, medo, lutas mentais, desesperança, ansiedade, vitimização e sensação de paralisia.',
    reversedMeaning:
      'Invertido, anuncia liberação do medo, retorno à liberdade, empoderamento pessoal, entrega, confronto com a verdade, mentalidade de sobrevivência e resiliência.',
    advice: 'Quais amarras existem apenas na narrativa do medo e já podem ser soltas?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e09: {
    ...ELEMENT_NOTE.air,
    keywords: ['Ansiedade', 'Culpa', 'Vergonha', 'Medo'],
    meaning:
      'O Nove de Espadas mostra rendição ao medo, ansiedade paralisante, culpa, vergonha, dificuldade em lidar com o momento, remorso e profecias autorrealizáveis.',
    reversedMeaning:
      'Invertido, abre chance de melhora e recuperação, encarar a realidade e acolher ajuda — alertando para culpa excessiva ou autodepreciação.',
    advice: 'O que perde força quando você compartilha sua preocupação à luz do dia?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e10: {
    ...ELEMENT_NOTE.air,
    keywords: ['Exaustão', 'Traição', 'Colapso', 'Fim de ciclo'],
    meaning:
      'O Dez de Espadas marca traição, exaustão, colapso, sensação de fracasso, martírio, violência contra si mesmo e atitudes traiçoeiras.',
    reversedMeaning:
      'Invertido, traz soerguimento, superação das lutas e aprendizado valioso a partir do passado.',
    advice: 'O ponto mais baixo também encerra a queda — que lição acompanha o seu recomeço?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e11: {
    ...ELEMENT_NOTE.air,
    keywords: ['Curiosidade', 'Cuidado', 'Verdade', 'Comunicação'],
    meaning:
      'O Valete de Espadas pede paciência e cuidado, celebrando curiosidade, sinceridade na comunicação, coragem de falar e restauração da justiça.',
    reversedMeaning:
      'Invertido, aponta postura defensiva, falta de clareza, sarcasmo, negatividade, distração e agitação mental.',
    advice: 'Como comunicar sua verdade com nitidez, escuta e sem ironia defensiva?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e12: {
    ...ELEMENT_NOTE.air,
    keywords: ['Assertividade', 'Coragem', 'Ambição', 'Liderança'],
    meaning:
      'O Cavaleiro de Espadas convoca a agarrar oportunidades com assertividade, coragem, rebeldia construtiva, ambição e liderança.',
    reversedMeaning:
      'Invertido, alerta para oportunidade perdida, arrogância, agressividade, imposição, impaciência e complexo de inferioridade.',
    advice: 'Sua velocidade mental está servindo a uma causa clara e justa?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e13: {
    ...ELEMENT_NOTE.air,
    keywords: ['Discernimento', 'Força mental', 'Independência', 'Honestidade'],
    meaning:
      'A Rainha de Espadas une proteção de si e dos outros, força mental, mente aberta, perspicácia, independência, discernimento, honestidade e liderança matriarcal.',
    reversedMeaning:
      'Invertida, indica falta de empatia, crítica dura, dificuldade de perdoar, rancor, trauma reprimido, pessimismo, amargura e crueldade.',
    advice: 'Como unir lucidez cortante e humanidade na conversa que precisa acontecer?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },
  e14: {
    ...ELEMENT_NOTE.air,
    keywords: ['Lógica', 'Integridade', 'Justiça', 'Autodisciplina'],
    meaning:
      'O Rei de Espadas expressa lógica, racionalidade, autodisciplina, força interior, honestidade, integridade, bom julgamento, justiça e inteligência.',
    reversedMeaning:
      'Invertido, alerta para irracionalidade, controle excessivo, cinismo, atitude julgadora, frieza, obsessão por poder e patriarcado rígido.',
    advice: 'Qual decisão imparcial respeita tanto a verdade dos fatos quanto a dignidade humana?',
    symbolism: ELEMENT_NOTE.air.suitSymbol,
  },

  // ── ARCANOS MENORES · OUROS / TERRA (d01–d14) ─────────────────────────
  d01: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Nova oportunidade', 'Estabilidade', 'Abundância', 'Manifestação'],
    meaning:
      'O Ás de Ouros oferece nova oportunidade, sensação de segurança e estabilidade, fé no eu abundante, dons de manifestação e reservas financeiras.',
    reversedMeaning:
      'Invertido, aponta oportunidades perdidas, escassez, finanças frágeis, insegurança, gastos excessivos ou medo de gastar e traumas com dinheiro.',
    advice: 'Qual semente material merece sua dedicação firme hoje?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d02: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Equilíbrio', 'Parcerias', 'Adaptabilidade', 'Decisões'],
    meaning:
      'O Dois de Ouros busca equilíbrio, parcerias, transações, engenhosidade, adaptabilidade e decisões financeiras conscientes.',
    reversedMeaning:
      'Invertido, alerta para desequilíbrio físico, falta de planejamento, sobrecarga, perda e confusão.',
    advice: 'Como reorganizar suas prioridades para manter ritmo sem exaustão?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d03: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Colaboração', 'Aprendizado', 'Compromisso', 'Esforço'],
    meaning:
      'O Três de Ouros destaca aprendizado de novas habilidades, colaboração, trabalho em equipe, compromisso, construção sólida, determinação e esforço.',
    reversedMeaning:
      'Invertido, indica apatia, falta de motivação ou compromisso, repetição de erros e recusa em aceitar ajuda.',
    advice: 'Com quem você pode somar talentos para construir algo mais duradouro?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d04: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Controle', 'Possessividade', 'Poupança', 'Escassez'],
    meaning:
      'O Quatro de Ouros expõe possessividade, controle, ganância, acúmulo, materialismo, sentimentos profundos de escassez e isolamento — mesmo ao falar de poupança.',
    reversedMeaning:
      'Invertido, favorece desapego, partilha, generosidade, abrir espaço para o novo e postura mais aberta.',
    advice: 'O que você segura com tanta força por medo de faltar?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d05: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Adversidade', 'Escassez', 'Perda', 'Saúde'],
    meaning:
      'O Cinco de Ouros retrata dificuldade, mentalidade de falta, lutas materiais, adversidade, saúde fragilizada, perda e sensação de isolamento.',
    reversedMeaning:
      'Invertido, anuncia retorno à segurança, melhora da saúde, perdão, abandono de hábitos nocivos e mudança positiva.',
    advice: 'Que apoio já está próximo, esperando apenas que você aceite pedir ajuda?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d06: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Generosidade', 'Prosperidade', 'Gratidão', 'Equidade'],
    meaning:
      'O Seis de Ouros irradia generosidade, caridade, apoio ao outro, prosperidade, controle consciente da realidade, gratidão, confiança, igualdade, recompensa e justiça.',
    reversedMeaning:
      'Invertido, alerta para abuso de poder, desigualdade e sensação de ser desvalorizado.',
    advice: 'Como equilibrar dar e receber com dignidade nas suas trocas atuais?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d07: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Colheita', 'Paciência', 'Recompensa', 'Manifestação'],
    meaning:
      'O Sete de Ouros mostra esforços dando frutos: colheita, recompensa, lucro, cultivo, paciência, manifestação e primeiras evidências de sucesso.',
    reversedMeaning:
      'Invertido, indica procrastinação, dúvida de si, má gestão, contratempos, impaciência, mudança de planos, preguiça e falta de rumo.',
    advice: 'O que pede paciência constante para amadurecer no tempo certo?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d08: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Dedicação', 'Produtividade', 'Ambição', 'Resultados'],
    meaning:
      'O Oito de Ouros representa construir sucesso, compromisso, levar projetos até o fim, alcançar segurança, produtividade, resultados, ambição e dedicação.',
    reversedMeaning:
      'Invertido, aponta dificuldade de concentração, tédio, materialismo, insegurança, fracasso e falta de ambição.',
    advice: 'Qual ofício ou hábito diário merece o seu melhor capricho hoje?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d09: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Estabilidade', 'Abundância', 'Independência', 'Maturidade'],
    meaning:
      'O Nove de Ouros celebra estabilidade, prosperidade, abundância, maturidade, independência, florescimento, liberdade, segurança e beleza.',
    reversedMeaning:
      'Invertido, revela autodúvida, imprudência, excesso de trabalho, insegurança, indulgência exagerada, superficialidade e desonestidade.',
    advice: 'Você está se permitindo desfrutar da autonomia que conquistou?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d10: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Segurança profunda', 'Lar', 'Herança', 'Valores'],
    meaning:
      'O Dez de Ouros fala de segurança profunda, bem-estar doméstico, herança, ancestralidade, responsabilidade em casa ou no trabalho e valores sólidos.',
    reversedMeaning:
      'Invertido, aponta base instável, questões familiares, conflitos financeiros e perdas.',
    advice: 'Que legado prático e afetivo você deseja fortalecer para o futuro?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d11: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Começo promissor', 'Ambição', 'Consistência', 'Curiosidade'],
    meaning:
      'O Valete de Ouros anuncia começos promissores, personalidade ambiciosa, aproveitamento de oportunidades, fé, entusiasmo, curiosidade, consistência e saúde.',
    reversedMeaning:
      'Invertido, alerta para incerteza, irresponsabilidade, imprudência, frustração e imaturidade.',
    advice: 'Que pequeno passo diário transforma entusiasmo em fundamento real?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d12: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Praticidade', 'Paciência', 'Persistência', 'Responsabilidade'],
    meaning:
      'O Cavaleiro de Ouros destaca praticidade, prazer no trabalho, paciência, persistência e responsabilidade.',
    reversedMeaning:
      'Invertido, mostra impaciência, falta de confiabilidade, ausência de bom senso, obsessão, teimosia, tédio e projetos inacabados.',
    advice: 'Onde a constância tranquila vence qualquer atalho apressado?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d13: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Generosidade', 'Praticidade', 'Acolhimento', 'Independência'],
    meaning:
      'A Rainha de Ouros expressa feminilidade ancorada, generosidade, lealdade, independência, praticidade, sensibilidade, bondade, maternagem e nutrição.',
    reversedMeaning:
      'Invertida, indica ciúme, inveja, superficialidade, falta de compromisso, negligência, mesquinhez, estagnação e pouca inventividade.',
    advice: 'Como cuidar da matéria e das pessoas ao seu redor sem se deixar por último?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
  d14: {
    ...ELEMENT_NOTE.earth,
    keywords: ['Maturidade', 'Segurança', 'Sucesso', 'Confiabilidade'],
    meaning:
      'O Rei de Ouros personifica maturidade, masculinidade ancorada, segurança, estabilidade, sucesso, realização de metas, confiabilidade e provisão serena.',
    reversedMeaning:
      'Invertido, alerta para imaturidade, materialismo, infidelidade, corrupção, ganância, deslealdade e falta de apoio.',
    advice: 'De que forma a sua estabilidade pode servir como abrigo confiável sem virar apego?',
    symbolism: ELEMENT_NOTE.earth.suitSymbol,
  },
};

// As 2 cartas exclusivas do The Lilifer Tarot (mantêm a mesma energia direita ou invertida)
export const LILIFER_EXTRA_CARDS = [
  {
    id: 'm22',
    number: 22,
    roman: '✦',
    numeral: '✦',
    arcana: 'major',
    suitId: 'major',
    suitPt: 'Arcanos Maiores',
    element: 'Princípio Feminino',
    hex: '#C99B3B',
    name: 'Lilith',
    pt: 'Lilith',
    image: `/cards/lilifer/m22.webp?v=${LILIFER_IMAGE_VERSION}`,
    keywords: ['Independência', 'Paixão', 'Amor-próprio', 'Coragem'],
    meaning:
      'Lilith pertence ao Princípio Feminino e traz os dons da paixão, independência, amor-próprio e bravura. Aliada do fogo interior, ensina que toda transformação verdadeira pede sacrifício e que mudanças positivas raramente acontecem sem dor. Quando surge em uma leitura, convida você a se libertar das expectativas alheias e dançar no ritmo do próprio tambor.',
    reversedMeaning:
      'No The Lilifer Tarot, Lilith mantém exatamente a mesma energia tanto na posição normal quanto invertida: uma influência inspiradora que chama à autonomia, coragem e fidelidade à própria voz.',
    advice:
      'Onde você tem se moldado demais para caber nas expectativas dos outros? Resgate hoje sua autonomia com firmeza e paixão.',
    symbolism:
      'No traço em aquarela do Lilifer Tarot, Lilith abraça o Lobo (criatura sagrada da Terra, aliada da lealdade à própria natureza) sob a Lua Negra, estrelas e a serpente flamejante — união entre instinto, soberania e proteção interior.',
    affirmation: 'Eu honro minha autonomia, meu fogo interior e sigo o ritmo da minha própria verdade.',
    liliferElement: 'Fogo · Princípio Feminino',
    liliferAspect: 'Princípio Feminino (Paixão, Independência e Bravura)',
    planet: 'Lua Negra (Lilith)',
    noReversalEnergy: true,
    isLiliferExclusive: true,
  },
  {
    id: 'm23',
    number: 23,
    roman: '✦',
    numeral: '✦',
    arcana: 'major',
    suitId: 'major',
    suitPt: 'Arcanos Maiores',
    element: 'Princípio Masculino',
    hex: '#C99B3B',
    name: 'Lucifer',
    pt: 'Lúcifer',
    image: `/cards/lilifer/m23.webp?v=${LILIFER_IMAGE_VERSION}`,
    keywords: ['Vitalidade', 'Desejo', 'Autorrealização', 'Ação'],
    meaning:
      'Lúcifer pertence ao Princípio Masculino (o Portador da Luz) e traz os dons do desejo, vitalidade, autorrealização e orgulho saudável. Aliado do homem iluminado interior, ensina que buscar realizar os próprios desejos não é egoísmo e que todo tempo gasto julgando os outros é desperdiçado. Em leitura, é uma influência empoderadora para se afirmar e agir rumo aos seus objetivos.',
    reversedMeaning:
      'No The Lilifer Tarot, Lúcifer mantém exatamente a mesma energia tanto na posição normal quanto invertida: uma influência empoderadora para afirmar seu valor e agir com clareza rumo às suas metas.',
    advice:
      'Assuma sem culpa o que você realmente deseja construir agora e dê um passo concreto na direção das suas metas.',
    symbolism:
      'Na aquarela do Lilifer Tarot, a figura dourada alada carrega a Estrela luminosa acima da cabeça cercada por serpente, flechas (movimento, direção e poder) e chamas — símbolo de clareza mental, impulso criativo e protagonismo.',
    affirmation: 'Eu afirmo meu valor sem culpa e ajo com clareza em direção aos meus objetivos.',
    liliferElement: 'Luz · Princípio Masculino',
    liliferAspect: 'Princípio Masculino (Desejo, Vitalidade e Autorrealização)',
    planet: 'Estrela da Manhã (Vênus)',
    noReversalEnergy: true,
    isLiliferExclusive: true,
  },
];

export const LILIFER_DECK = {
  id: 'lilifer',
  shortName: 'Lilifer',
  name: 'The Lilifer Tarot',
  tradition: 'Autoral · Aquarela',
  cardCount: 80,
  majorCount: 24,
  backImage: '/cards/lilifer/back.webp?v=lil4',
  accentHex: '#C99B3B',
  author: 'Marion Costentin / Little Darkness (2023)',
  subtitle: '80 lâminas autorais em aquarela (+ Lilith & Lúcifer)',
  hasCardAudio: false,
  hasExclusiveSpreads: true,
  hasExtraCards: true,
  features: ['80 cartas', 'Manual completo', 'Lilith & Lúcifer', '6 tiragens exclusivas'],
  aiPersona:
    'Você é um tarólogo especializado no The Lilifer Tarot (Marion Costentin / Little Darkness, 2023), um baralho de 80 lâminas que inclui correspondências de elementos (Eu Analítico/Criativo, Eu de Cura, Eu Psíquico, Eu Mágico), planetas, signos, pedras, ervas, afirmações, símbolos sagrados e os Arcanos extras Lilith (Princípio Feminino) e Lúcifer (Princípio Masculino), cuja energia permanece inalterada tanto na posição direita quanto invertida.',
  buildCards: () => {
    const mapped = CARDS.map((card) => {
      const meta = LILIFER_META_BY_ID[card.id] || {};
      const imgVer = card.arcana === 'major' ? LILIFER_IMAGE_VERSION : 'lil1';
      return {
        ...card,
        ...meta,
        image: `/cards/lilifer/${card.id}.webp?v=${imgVer}`,
        deckId: 'lilifer',
      };
    });
    const worldIdx = mapped.findIndex((c) => c.id === 'm21');
    const extras = LILIFER_EXTRA_CARDS.map((c) => ({ ...c, deckId: 'lilifer' }));
    if (worldIdx >= 0) {
      mapped.splice(worldIdx + 1, 0, ...extras);
    } else {
      mapped.push(...extras);
    }
    return mapped;
  },
};
