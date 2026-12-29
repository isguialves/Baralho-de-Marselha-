// Tiragens clássicas do Tarot de Marselha — Lâmina
// Textos originais em português do Brasil voltados para iniciantes e prática reflexiva.

export const SPREADS = [
  {
    id: 'carta-do-dia',
    name: 'Tirage du Jour',
    pt: 'Carta do Dia',
    cardCount: 1,
    allowExtraOptions: false,
    accentHex: '#C99B3B',
    badgePt: 'Comece aqui · 1 min',
    badgeTone: 'recommended',
    whenToUsePt: 'Prática diária ou pergunta direta',
    idealForPt: 'Ideal para sua primeira leitura, foco do dia ou uma orientação objetiva.',
    descriptionPt:
      'Uma única lâmina para iluminar o tema central do seu dia ou responder de forma direta a uma dúvida específica.',
    fullGuidePt:
      'A Carta do Dia é a porta de entrada clássica para criar intimidade com o Tarot de Marselha. Puxar uma única lâmina sem pressa permite observar os símbolos clássicos de Marselha (Conver 1760), perceber qual naipe ou Arcano Maior se apresenta e levar uma pergunta prática para o seu cotidiano.',
    ritualTipPt:
      'Respire fundo, mentalize como deseja atravessar o dia e observe tanto a imagem quanto a pergunta reflexiva da lâmina.',
    diagram: {
      aspectHeight: 150,
      cards: [{ index: 1, x: 50, y: 50 }],
    },
    positions: [
      {
        index: 1,
        title: 'Energia e orientação do momento',
        en: 'Tema central e conselho do dia',
      },
    ],
  },
  {
    id: 'passado-presente-futuro',
    name: 'Passé, Présent, Futur',
    pt: 'Passado, Presente & Futuro',
    cardCount: 3,
    allowExtraOptions: false,
    accentHex: '#22577A',
    badgePt: 'Mais popular · 3 cartas',
    badgeTone: 'popular',
    whenToUsePt: 'Linha do tempo de uma situação',
    idealForPt: 'Ideal para enxergar de onde você veio, onde está agora e para onde a situação tende a ir.',
    descriptionPt:
      'A tríade mais tradicional do tarot: conecta as raízes recentes, o momento atual e a tendência natural dos próximos passos.',
    fullGuidePt:
      'Dispostas em linha horizontal da esquerda para a direita, as três lâminas contam uma história em movimento. O futuro no Tarot de Marselha não é uma sentença fixa — ele mostra a tendência mais provável se você mantiver o rumo atual, dando clareza para confirmar ou ajustar suas escolhas.',
    ritualTipPt:
      'Observe para que direção os personagens olham nas cartas: na tradição de Marselha, os olhares revelam onde está o foco da energia.',
    diagram: {
      aspectHeight: 155,
      cards: [
        { index: 1, x: 24, y: 50 },
        { index: 2, x: 50, y: 50 },
        { index: 3, x: 76, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Passado recente', en: 'Raízes e influências que trouxeram você até aqui' },
      { index: 2, title: 'Presente', en: 'O coração da situação agora' },
      { index: 3, title: 'Futuro próximo', en: 'Tendência natural se o ritmo atual continuar' },
    ],
  },
  {
    id: 'conselho-rapido',
    name: 'Conseil Rapide',
    pt: 'Conselho Rápido',
    cardCount: 3,
    allowExtraOptions: false,
    accentHex: '#2B6E4F',
    badgePt: 'Prático · 3 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Quando precisa destravar um problema',
    idealForPt: 'Ideal para identificar o obstáculo real e receber uma orientação prática de ação.',
    descriptionPt:
      'Leitura direta em três posições: revela o cenário atual, o que está travando o avanço e o conselho mais sábio agora.',
    fullGuidePt:
      'Quando uma situação parece confusa ou repetitiva, o Conselho Rápido vai direto ao ponto. Em vez de prever datas, ele separa o fato (Situação), o ruído ou bloqueio (Obstáculo) e a atitude concreta que abre caminho (Conselho).',
    ritualTipPt:
      'Compare os elementos das três cartas: se o obstáculo for mental (Espadas) e o conselho for prático (Ouros), a saída está em agir no concreto.',
    diagram: {
      aspectHeight: 168,
      cards: [
        { index: 1, x: 24, y: 58 },
        { index: 2, x: 50, y: 34 },
        { index: 3, x: 76, y: 58 },
      ],
    },
    positions: [
      { index: 1, title: 'A situação atual', en: 'O que está realmente acontecendo' },
      { index: 2, title: 'O obstáculo ou desafio', en: 'O que pede atenção ou está travando o fluxo' },
      { index: 3, title: 'O conselho', en: 'A atitude mais produtiva agora' },
    ],
  },
  {
    id: 'decisao-a-b',
    name: 'Le Choix · A ou B',
    pt: 'Decisão A vs B',
    cardCount: 5,
    allowExtraOptions: false,
    accentHex: '#B8332A',
    badgePt: 'Comparativa · 5 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Entre duas propostas ou caminhos',
    idealForPt: 'Ideal para comparar duas opções concretas antes de tomar uma decisão importante.',
    descriptionPt:
      'Coloca dois caminhos lado a lado a partir da essência da escolha, revelando o processo e a tendência de cada alternativa.',
    fullGuidePt:
      'Sempre que estiver em uma encruzilhada — dois projetos, duas conversas, mudar ou permanecer — defina mentalmente qual é a Opção A e qual é a Opção B antes de embaralhar. A carta 1 mostra o que está em jogo por trás da dúvida; as duas colunas revelam a jornada e o desfecho provável de cada escolha.',
    ritualTipPt:
      'Anote na sua pergunta o que representa A e o que representa B antes de sortear, para ler a resposta sem confundir os lados.',
    diagram: {
      aspectHeight: 205,
      cards: [
        { index: 1, x: 50, y: 24 },
        { index: 2, x: 28, y: 56 },
        { index: 3, x: 28, y: 82 },
        { index: 4, x: 72, y: 56 },
        { index: 5, x: 72, y: 82 },
      ],
    },
    positions: [
      { index: 1, title: 'Essência da escolha', en: 'O que realmente está em jogo para você' },
      { index: 2, title: 'Caminho A — Processo', en: 'Como tende a ser a jornada na opção A' },
      { index: 3, title: 'Caminho A — Tendência', en: 'Possível resultado ao escolher A' },
      { index: 4, title: 'Caminho B — Processo', en: 'Como tende a ser a jornada na opção B' },
      { index: 5, title: 'Caminho B — Tendência', en: 'Possível resultado ao escolher B' },
    ],
  },
  {
    id: 'cruz-simples',
    name: 'Tirage en Croix',
    pt: 'Cruz Simples',
    cardCount: 5,
    allowExtraOptions: false,
    accentHex: '#4A6278',
    badgePt: 'Clássica de Marselha',
    badgeTone: 'default',
    whenToUsePt: 'Análise equilibrada de uma questão',
    idealForPt: 'A tiragem assinatura do Tarot de Marselha: prós, contras, conselho, desfecho e síntese.',
    descriptionPt:
      'O clássico Tirage en Croix francês: examina forças favoráveis, bloqueios, direção prática, resultado e a síntese central.',
    fullGuidePt:
      'A Cruz Simples (Tirage en Croix) é a tiragem mais emblemática da escola francesa de Marselha. Em apenas 5 cartas, ela cria um diálogo preciso entre o que joga a seu favor (esquerda), o que desafia (direita), a visão mais elevada que aconselha (topo), a resposta concreta (base) e a lâmina central que sintetiza toda a leitura.',
    ritualTipPt:
      'Leia primeiro a carta 5 (Síntese) em diálogo com as cartas 1 e 2 para sentir o equilíbrio central da pergunta.',
    diagram: {
      aspectHeight: 210,
      cards: [
        { index: 1, x: 22, y: 50 },
        { index: 2, x: 78, y: 50 },
        { index: 3, x: 50, y: 20 },
        { index: 4, x: 50, y: 80 },
        { index: 5, x: 50, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'A favor (Forças)', en: 'Recursos, apoios e pontos positivos' },
      { index: 2, title: 'Contra (Desafio)', en: 'Obstáculos, resistências ou alertas' },
      { index: 3, title: 'Conselho (Eixo superior)', en: 'Direção sábia e perspectiva elevada' },
      { index: 4, title: 'Desfecho (Resposta)', en: 'Tendência concreta no plano prático' },
      { index: 5, title: 'Síntese (Coração da cruz)', en: 'A chave que integra toda a leitura' },
    ],
  },
  {
    id: 'cruz-celta',
    name: 'La Croix Celtique',
    pt: 'Cruz Celta',
    cardCount: 10,
    allowExtraOptions: false,
    accentHex: '#8E443D',
    badgePt: 'Completa · 10 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Panorama profundo de um ciclo',
    idealForPt: 'Ideal para grandes transições de vida que pedem visão completa de passado, contexto e futuro.',
    descriptionPt:
      'A grande tiragem panorâmica de 10 cartas: mapeia núcleo, desafio, inconsciente, entorno, receios e desfecho de um ciclo.',
    fullGuidePt:
      'A Cruz Celta combina uma cruz interna de 6 lâminas (que disseca o núcleo da questão e sua linha do tempo) com uma coluna vertical de 4 lâminas à direita (que revela sua postura interna, influências externas, esperanças/receios e a síntese final). Reserve alguns minutos calmos para explorar cada posição.',
    ritualTipPt:
      'Não tenha pressa: observe primeiro quantos Arcanos Maiores apareceram e qual naipe (Fogo, Água, Ar ou Terra) mais se repete.',
    diagram: {
      aspectHeight: 245,
      cards: [
        { index: 1, x: 30, y: 50 },
        { index: 2, x: 37, y: 54 },
        { index: 3, x: 30, y: 82 },
        { index: 4, x: 14, y: 50 },
        { index: 5, x: 30, y: 18 },
        { index: 6, x: 50, y: 50 },
        { index: 7, x: 78, y: 84 },
        { index: 8, x: 78, y: 62 },
        { index: 9, x: 78, y: 40 },
        { index: 10, x: 78, y: 18 },
      ],
    },
    positions: [
      { index: 1, title: 'O presente (Núcleo)', en: 'A essência do momento atual' },
      { index: 2, title: 'O que cruza (Desafio)', en: 'O fator imediato que desafia ou catalisa' },
      { index: 3, title: 'Base inconsciente', en: 'Raiz profunda, crença ou motivação oculta' },
      { index: 4, title: 'Passado recente', en: 'O que acabou de acontecer e ainda ecoa' },
      { index: 5, title: 'Coroa (Objetivo)', en: 'O melhor cenário possível ou sua meta consciente' },
      { index: 6, title: 'Futuro próximo', en: 'O próximo capítulo que já se aproxima' },
      { index: 7, title: 'Sua postura', en: 'Como você se enxerga e age diante disso' },
      { index: 8, title: 'Ambiente externo', en: 'Pessoas, contexto e forças ao redor' },
      { index: 9, title: 'Esperanças e receios', en: 'O que você deseja ou teme em segredo' },
      { index: 10, title: 'Desfecho do ciclo', en: 'Síntese e resultado para onde tudo converge' },
    ],
  },
  {
    id: 'mandala-doze-meses',
    name: 'La Roue des Douze Mois',
    pt: 'Mandala dos Doze Meses',
    cardCount: 13,
    layout: 'mandala-clock',
    defaultDeckScope: 'major',
    allowExtraOptions: false,
    accentHex: '#8A5AD6',
    badgePt: 'Anual · 13 cartas',
    badgeTone: 'recommended',
    whenToUsePt: 'Virada do ano ou novo ciclo de 12 meses',
    idealForPt:
      'Mapeia os 12 meses em relógio (JAN à 1h até DEZ às 12h) e a 13ª carta central que dá o tom do ano.',
    descriptionPt:
      'Treze lâminas em formato de relógio: 12 meses em roda e a 13ª carta no centro revelando o tema que atravessa o ano inteiro.',
    fullGuidePt:
      'Tradicionalmente tirada com 13 Arcanos Maiores na virada do ano ou no início de um novo ciclo pessoal. Monte como um relógio: Janeiro ocupa a posição de 1 hora e segue no sentido horário até Dezembro às 12 horas, enquanto a 13ª carta vai no centro. Leia seguindo 4 passos: (1) comece pela carta do centro, que dá o tom de todos os meses; (2) observe padrões que se repetem no círculo; (3) identifique os meses de ruptura ou maior atenção; e (4) nunca leia um mês isolado — leia sempre em diálogo com as cartas vizinhas e revisite a carta de cada mês no dia 1º.',
    ritualTipPt:
      'Não comece por Janeiro: vire primeiro a 13ª carta no centro (Carta do Ano) e depois leia cada mês junto às suas cartas vizinhas.',
    diagram: {
      aspectHeight: 256,
      isCircular: true,
      cards: [
        { index: 1, label: 'JAN', x: 70, y: 16 },
        { index: 2, label: 'FEV', x: 84, y: 30 },
        { index: 3, label: 'MAR', x: 89, y: 50 },
        { index: 4, label: 'ABR', x: 84, y: 70 },
        { index: 5, label: 'MAI', x: 70, y: 84 },
        { index: 6, label: 'JUN', x: 50, y: 89 },
        { index: 7, label: 'JUL', x: 30, y: 84 },
        { index: 8, label: 'AGO', x: 16, y: 70 },
        { index: 9, label: 'SET', x: 11, y: 50 },
        { index: 10, label: 'OUT', x: 16, y: 30 },
        { index: 11, label: 'NOV', x: 30, y: 16 },
        { index: 12, label: 'DEZ', x: 50, y: 11 },
        { index: 13, label: 'ANO', x: 50, y: 50, isCenter: true },
      ],
    },
    positions: [
      { index: 1, shortLabel: 'JAN', clockHour: 1, title: 'Janeiro (1h)', en: 'Primeiro impulso e abertura do ano' },
      { index: 2, shortLabel: 'FEV', clockHour: 2, title: 'Fevereiro (2h)', en: 'Ajuste de ritmo e aprofundamento' },
      { index: 3, shortLabel: 'MAR', clockHour: 3, title: 'Março (3h)', en: 'Movimento, iniciativa e direção' },
      { index: 4, shortLabel: 'ABR', clockHour: 4, title: 'Abril (4h)', en: 'Consolidação, foco ou ponto de atenção' },
      { index: 5, shortLabel: 'MAI', clockHour: 5, title: 'Maio (5h)', en: 'Vitalidade e primeiros frutos do ciclo' },
      { index: 6, shortLabel: 'JUN', clockHour: 6, title: 'Junho (6h)', en: 'Meio do ano e balanço de rota' },
      { index: 7, shortLabel: 'JUL', clockHour: 7, title: 'Julho (7h)', en: 'Pausa, perspectiva e reavaliação' },
      { index: 8, shortLabel: 'AGO', clockHour: 8, title: 'Agosto (8h)', en: 'Força, virada e definição' },
      { index: 9, shortLabel: 'SET', clockHour: 9, title: 'Setembro (9h)', en: 'Renovação e organização prática' },
      { index: 10, shortLabel: 'OUT', clockHour: 10, title: 'Outubro (10h)', en: 'Expansão e amadurecimento' },
      { index: 11, shortLabel: 'NOV', clockHour: 11, title: 'Novembro (11h)', en: 'Síntese interna e fechamento de pendências' },
      { index: 12, shortLabel: 'DEZ', clockHour: 12, title: 'Dezembro (12h)', en: 'Conclusão do ano e semente do próximo ciclo' },
      { index: 13, shortLabel: 'ANO', isCenter: true, title: 'Carta do Ano (Centro)', en: 'Tom central que rege e ilumina todos os 12 meses' },
    ],
  },
  {
    id: 'leitura-em-funil',
    name: 'Lecture en Entonnoir',
    pt: 'Leitura em Funil',
    cardCount: 3,
    layout: 'funnel',
    allowExtraOptions: false,
    accentHex: '#B8332A',
    badgePt: '5 Camadas · 3 cartas',
    badgeTone: 'popular',
    whenToUsePt: 'Ler o conjunto sem decorar significados',
    idealForPt:
      'Transforma 3 lâminas em uma resposta clara através de 5 camadas: Clima, História, Papéis, Peso e Detalhe.',
    descriptionPt:
      'Em vez de somar três significados soltos, atravessa 5 camadas em funil — do clima visual até o detalhe simbólico decisivo.',
    fullGuidePt:
      'A Leitura em Funil serve tanto para quem está começando quanto para quem já lê há anos. Em vez de decorar o livro carta por carta, você lê as 3 lâminas em conjunto descendo por 5 camadas: (1) O Clima — olhe o conjunto sem texto: pesa ou clareia?; (2) A História — leia as cenas em sequência como um filme; (3) Os Papéis — quem age e quem fica parado? Qual é você agora?; (4) O Peso — quantos Arcanos Maiores e quais Naipes apareceram?; (5) O Detalhe — no fundo do funil, repare no símbolo discreto da gravura de Marselha que revela a chave da pergunta.',
    ritualTipPt:
      'Antes de ler os textos, ative o modo "Só Clima" para perceber se a sequência começa densa e abre para luz, ou pede pausa.',
    diagram: {
      aspectHeight: 165,
      cards: [
        { index: 1, x: 24, y: 36 },
        { index: 2, x: 50, y: 36 },
        { index: 3, x: 76, y: 36 },
      ],
    },
    positions: [
      { index: 1, title: 'Abertura da cena', en: 'Ponto de partida e clima inicial da questão' },
      { index: 2, title: 'Movimento central', en: 'Virada, escolha ou personagem em ação' },
      { index: 3, title: 'Desfecho da cena', en: 'Para onde a história caminha e o que se revela' },
    ],
  },
  {
    id: 'sim-ou-nao',
    name: 'Oui ou Non',
    pt: 'Sim ou Não',
    cardCount: 1,
    layout: 'yes-no',
    supportsYesNoCount: true,
    allowExtraOptions: false,
    accentHex: '#22577A',
    badgePt: '1 ou 3 cartas · Direta',
    badgeTone: 'popular',
    whenToUsePt: 'Pergunta fechada e afirmativa',
    idealForPt:
      'Formule uma pergunta direta no positivo e tire 1 carta (rápida) ou 3 cartas (confirmação por maioria).',
    descriptionPt:
      'Leitura objetiva para perguntas fechadas: avalia a tendência de Sim, Talvez ou Não pelo significado, contexto e energia do naipe.',
    fullGuidePt:
      'Formule uma pergunta fechada e afirmativa (ex.: "Devo aceitar esta proposta?"). Evite negações duplas, alternativas ("fico ou vou?") ou prazos vagos. Retire 1 carta para resposta rápida ou 3 cartas para confirmar a tendência por maioria. Não existe uma tabela rígida: cartas de abertura e movimento tendem a Sim; bloqueio ou ruptura tendem a Não; pausa ou reflexão pedem Talvez. Como atalho rápido por naipe: Copas sugere sim fluido, Ouros sim condicionado a esforço, Paus talvez (depende de ação), Espadas não ou resistência, e Arcanos Maiores apontam fatores fora do seu controle. Na variação clássica com baralho físico, também se usa a Contagem de Ases (4 pilhas de até 13 cartas: 4 Ases = sim, 3 = talvez/sim, 2 = difícil, 0–1 = não). Evite repetir a tiragem logo em seguida por ansiedade.',
    ritualTipPt:
      'Escreva sua pergunta no positivo ("Devo...", "Vale a pena...") e evite repetir a mesma tiragem logo em seguida se o resultado não agradar.',
    diagram: {
      aspectHeight: 155,
      cards: [
        { index: 1, x: 26, y: 50 },
        { index: 2, x: 50, y: 50, dashed: true },
        { index: 3, x: 74, y: 50, dashed: true },
      ],
    },
    positions: [
      { index: 1, title: 'Resposta direta', en: 'Tendência principal para a sua pergunta fechada' },
    ],
  },
  {
    id: 'mandala-astrologica',
    name: 'Mandala Astrologique',
    pt: 'Mandala Astrológica',
    cardCount: 13,
    layout: 'mandala-astro',
    defaultDeckScope: 'major',
    allowExtraOptions: false,
    accentHex: '#22577A',
    badgePt: '12 Casas · 13 cartas',
    badgeTone: 'recommended',
    whenToUsePt: 'Panorama completo das 12 áreas da vida',
    idealForPt:
      'Mapeia as 12 Casas Astrológicas em sentido anti-horário (Casa 1 às 9h até Casa 12) + 13ª carta central de síntese.',
    descriptionPt:
      'Treze lâminas inspiradas no mapa astral clássico: 12 áreas fundamentais da vida em círculo e a 13ª carta no centro como síntese.',
    fullGuidePt:
      'Tradicionalmente difundida no Brasil pelo Clube do Tarô e por leituras de ciclo anual, a Mandala Astrológica projeta o baralho sobre as 12 Casas do mapa astral em sentido anti-horário, começando pela Casa 1 (Ascendente, à esquerda / 9h) até a Casa 12, com a 13ª carta no centro como síntese ou conselho geral. Para uma leitura clara: (1) comece pela Síntese no centro; (2) observe primeiro as 4 Casas Angulares — Casa 1 (Identidade), Casa 4 (Lar), Casa 7 (Relações) e Casa 10 (Carreira) — que sustentam o mapa; (3) leia as casas opostas em diálogo (1↔7, 2↔8, 3↔9, 4↔10, 5↔11, 6↔12); e (4) só então percorra cada área de 1 a 12.',
    ritualTipPt:
      'Revele primeiro a 13ª carta (Síntese) no centro e depois explore cada Casa junto à sua Casa oposta no círculo.',
    diagram: {
      aspectHeight: 256,
      isCircular: true,
      cards: [
        { index: 1, label: 'C1', x: 11, y: 50 },
        { index: 2, label: 'C2', x: 16, y: 70 },
        { index: 3, label: 'C3', x: 30, y: 84 },
        { index: 4, label: 'C4', x: 50, y: 89 },
        { index: 5, label: 'C5', x: 70, y: 84 },
        { index: 6, label: 'C6', x: 84, y: 70 },
        { index: 7, label: 'C7', x: 89, y: 50 },
        { index: 8, label: 'C8', x: 84, y: 30 },
        { index: 9, label: 'C9', x: 70, y: 16 },
        { index: 10, label: 'C10', x: 50, y: 11 },
        { index: 11, label: 'C11', x: 30, y: 16 },
        { index: 12, label: 'C12', x: 16, y: 30 },
        { index: 13, label: 'XIII', x: 50, y: 50, isCenter: true },
      ],
    },
    positions: [
      { index: 1, shortLabel: 'C1', title: 'Casa 1 · Identidade', en: 'Personalidade, postura, aparência e vitalidade (Ascendente)' },
      { index: 2, shortLabel: 'C2', title: 'Casa 2 · Finanças & Valores', en: 'Recursos materiais, ganhos, autoestima e prioridades' },
      { index: 3, shortLabel: 'C3', title: 'Casa 3 · Comunicação & Mente', en: 'Estudos, diálogo, ideias, rotina intelectual e viagens curtas' },
      { index: 4, shortLabel: 'C4', title: 'Casa 4 · Lar & Raízes', en: 'Casa, família, base emocional, passado e segurança íntima' },
      { index: 5, shortLabel: 'C5', title: 'Casa 5 · Amor & Criação', en: 'Prazer, criatividade, romances, lazer e autoexpressão' },
      { index: 6, shortLabel: 'C6', title: 'Casa 6 · Rotina, Trabalho & Saúde', en: 'Hábitos diários, ofício, organização e bem-estar físico' },
      { index: 7, shortLabel: 'C7', title: 'Casa 7 · Parcerias & Relações', en: 'Vínculos afetivos, sociedades, acordos e o outro' },
      { index: 8, shortLabel: 'C8', title: 'Casa 8 · Transformação & Profundidade', en: 'Crises regeneradoras, desapego, intimidade e recursos compartilhados' },
      { index: 9, shortLabel: 'C9', title: 'Casa 9 · Expansão & Sabedoria', en: 'Filosofia de vida, propósitos elevados, ensino e longas jornadas' },
      { index: 10, shortLabel: 'C10', title: 'Casa 10 · Carreira & Vocação', en: 'Realizações, imagem pública, metas e direção profissional' },
      { index: 11, shortLabel: 'C11', title: 'Casa 11 · Amigos & Futuro', en: 'Comunidade, redes de apoio, ideais coletivos e projetos futuros' },
      { index: 12, shortLabel: 'C12', title: 'Casa 12 · Inconsciente & Espiritualidade', en: 'Recolhimento, fechamentos, intuição e o que amadurece em silêncio' },
      { index: 13, shortLabel: 'XIII', isCenter: true, title: 'Síntese da Mandala (Centro)', en: 'Eixo central que integra todas as 12 Casas do ciclo' },
    ],
  },
  {
    id: 'lilifer-do-or-dont',
    name: "Do or Don't",
    pt: 'Fazer ou Não Fazer',
    cardCount: 2,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#8A5AD6',
    badgePt: 'Lilifer · 2 cartas',
    badgeTone: 'popular',
    whenToUsePt: 'Decisão rápida e leve do dia a dia',
    idealForPt:
      'Tiragem rápida do manual Lilifer: coloca lado a lado o que tende a acontecer se você fizer vs. se não fizer.',
    descriptionPt:
      'Duas lâminas diretas para comparar com leveza e discernimento os desdobramentos de agir ou não agir.',
    fullGuidePt:
      'Criada no manual do The Lilifer Tarot para decisões rápidas com espírito de curiosidade e discernimento. A carta 1 mostra o cenário provável se você seguir adiante e fizer; a carta 2 revela o que tende a acontecer se você recuar ou não fizer.',
    ritualTipPt:
      'Use com leveza e clareza: defina exatamente qual ação está avaliando antes de virar as duas cartas.',
    diagram: {
      aspectHeight: 150,
      cards: [
        { index: 1, x: 34, y: 50 },
        { index: 2, x: 66, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Se eu fizer', en: 'O que tende a acontecer se você agir' },
      { index: 2, title: 'Se eu não fizer', en: 'O que tende a acontecer se você não agir' },
    ],
  },
  {
    id: 'lilifer-inner-witch',
    name: 'Inner Witch Spread',
    pt: 'Bruxa Interior',
    cardCount: 4,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#B8332A',
    badgePt: 'Lilifer · 4 cartas',
    badgeTone: 'recommended',
    whenToUsePt: 'Reconectar com seu fogo e propósito interior',
    idealForPt:
      'Mapa de 4 cartas do manual Lilifer para despertar sua força única: Paixão, Visão, Expressão e Missão.',
    descriptionPt:
      'Quatro lâminas em losango para manter o centro e iluminar o fogo criativo e espiritual que anima você.',
    fullGuidePt:
      'No manual do The Lilifer Tarot, a palavra "bruxa" representa o fogo interior que anima sua autenticidade. Em 4 posições, a tiragem revela o traço que torna você único (Paixão), como assumir sua sensibilidade como poder (Visão), como expressar sua individualidade no mundo (Expressão) e o seu chamado interior (Missão).',
    ritualTipPt:
      'Leia a Paixão (topo) e a Missão (base) juntas como um eixo vertical de propósito.',
    diagram: {
      aspectHeight: 205,
      cards: [
        { index: 1, x: 50, y: 20 },
        { index: 2, x: 24, y: 50 },
        { index: 3, x: 76, y: 50 },
        { index: 4, x: 50, y: 80 },
      ],
    },
    positions: [
      { index: 1, title: 'Paixão', en: 'O que torna você único; a força ou traço que diferencia você' },
      { index: 2, title: 'Visão', en: 'Como assumir seu poder como ser sensível' },
      { index: 3, title: 'Expressão', en: 'Como expressar sua individualidade no mundo' },
      { index: 4, title: 'Missão', en: 'Seu propósito espiritual e chamado interior' },
    ],
  },
  {
    id: 'lilifer-ancestors',
    name: 'Light of the Ancestors',
    pt: 'Luz dos Ancestrais',
    cardCount: 5,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#C99B3B',
    badgePt: 'Lilifer · 5 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Curar padrões herdados e honrar dons familiares',
    idealForPt:
      'Tiragem de 5 cartas do Lilifer sobre raízes: ilumina dores herdadas, como curá-las e os talentos que vieram antes de você.',
    descriptionPt:
      'Cinco lâminas em cálice que conectam fardos herdados, cura, talentos de linhagem e uma mensagem sábia ancestral.',
    fullGuidePt:
      'Inspirada na linhagem que veio antes de nós, esta tiragem do Lilifer Tarot separa o Fardo Herdado (cartas 1 e 2: o padrão/dor trazido pela família e como curá-lo) do Dom Herdado (cartas 3 e 4: o talento recebido de berço e como canalizá-lo em ação significativa), fechando com a carta 5 como mensagem sábia de quem veio antes.',
    ritualTipPt:
      'Compare a carta 2 (cura) com a carta 4 (ação): muitas vezes o talento herdado é a chave para transformar a dor antiga.',
    diagram: {
      aspectHeight: 210,
      cards: [
        { index: 1, x: 18, y: 26 },
        { index: 2, x: 38, y: 40 },
        { index: 3, x: 82, y: 26 },
        { index: 4, x: 62, y: 40 },
        { index: 5, x: 50, y: 78 },
      ],
    },
    positions: [
      { index: 1, title: 'Fardo herdado', en: 'Qual dor ou padrão familiar foi transmitido até você' },
      { index: 2, title: 'Cura no sangue', en: 'Como curar e ressignificar essa dor herdada' },
      { index: 3, title: 'Dom herdado', en: 'Qual talento ou força você recebeu da sua linhagem' },
      { index: 4, title: 'Canalizar o dom', en: 'Como transformar esse dom em ação significativa' },
      { index: 5, title: 'Mensagem ancestral', en: 'Um conselho sábio daqueles que vieram antes' },
    ],
  },
  {
    id: 'lilifer-guardians',
    name: 'Channelling the Guardians',
    pt: 'Canalizando os Guardiões',
    cardCount: 5,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#2B6E4F',
    badgePt: 'Lilifer · 5 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Ouvir sua intuição superior e proteção',
    idealForPt:
      'Ritual seguro de 5 cartas do Lilifer: Aterramento, Escudo, Chamado, Escuta e Gratidão.',
    descriptionPt:
      'Cinco lâminas em arco para se aterrar, reconhecer sua proteção ativa e receber uma orientação clara.',
    fullGuidePt:
      'No manual do Lilifer Tarot, esta tiragem funciona como um ritual seguro para dialogar com seu eu superior, guias ou intuição profunda. Ela começa pelo seu estado presente (Aterramento), mapeia sua proteção (Escudo), esclarece o pedido (Chamado), traz a mensagem central (Escuta) e mostra como honrar essa orientação na prática (Gratidão).',
    ritualTipPt:
      'Respire fundo antes de virar a carta 4 (Escuta) e leve a carta 5 (Gratidão) como um gesto concreto para o seu dia.',
    diagram: {
      aspectHeight: 205,
      cards: [
        { index: 1, x: 50, y: 22 },
        { index: 2, x: 24, y: 44 },
        { index: 3, x: 76, y: 44 },
        { index: 4, x: 35, y: 78 },
        { index: 5, x: 65, y: 78 },
      ],
    },
    positions: [
      { index: 1, title: 'Aterramento', en: 'Como você está se sentindo exatamente agora' },
      { index: 2, title: 'Escudo', en: 'Energias protetoras ativas em você neste momento' },
      { index: 3, title: 'Chamado', en: 'Sua verdadeira intenção ao pedir orientação' },
      { index: 4, title: 'Escuta', en: 'A mensagem central que você precisa ouvir agora' },
      { index: 5, title: 'Gratidão', en: 'A melhor forma de aplicar e honrar esta mensagem' },
    ],
  },
  {
    id: 'lilifer-halloween',
    name: 'Halloween Year’s End',
    pt: 'Fim de Ciclo (Halloween)',
    cardCount: 7,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#8E443D',
    badgePt: 'Lilifer · 7 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Encerramento de fase, ano ou equinócio',
    idealForPt:
      'Tiragem de 7 cartas do Lilifer para revisar o que termina, o que ainda assombra e o novo caminho que você está tecendo.',
    descriptionPt:
      'Sete arquétipos simbólicos (Morte, Travessura, Gostosura, Gato, Fantasma, Aranha e Morcego) para encerrar um ciclo.',
    fullGuidePt:
      'Criada no espírito do Halloween, mas perfeita para o fim de qualquer ciclo de vida ou virada de estação. As 7 posições mapeiam o que se encerra (Morte), o que atrapalha (Travessura), as bênçãos disfarçadas (Gostosura), sua maior lição do ano (Gato), os pensamentos insistentes (Fantasma), o futuro que você tece (Aranha) e o medo que resta superar (Morcego).',
    ritualTipPt:
      'Observe especialmente a carta 4 (Gato — sua maior sabedoria do ciclo) como âncora para soltar a carta 5 (Fantasma).',
    diagram: {
      aspectHeight: 235,
      cards: [
        { index: 1, x: 50, y: 18 },
        { index: 2, x: 26, y: 34 },
        { index: 3, x: 74, y: 34 },
        { index: 4, x: 50, y: 50 },
        { index: 5, x: 26, y: 66 },
        { index: 6, x: 74, y: 66 },
        { index: 7, x: 50, y: 84 },
      ],
    },
    positions: [
      { index: 1, title: 'Morte', en: 'O que está chegando ao fim; um aspecto que não combina mais com você' },
      { index: 2, title: 'Travessura', en: 'Influências negativas que continuam atravessando seu caminho' },
      { index: 3, title: 'Gostosura', en: 'Influências positivas e bênçãos disfarçadas' },
      { index: 4, title: 'Gato', en: 'Sua sabedoria interior e a maior lição aprendida neste ciclo' },
      { index: 5, title: 'Fantasma', en: 'O que ainda assombra ou volta em pensamentos insistentes' },
      { index: 6, title: 'Aranha', en: 'O caminho à frente e a vida que você está tecendo' },
      { index: 7, title: 'Morcego', en: 'O medo que ainda permanece e pede luz' },
    ],
  },
  {
    id: 'lilifer-fem-masc',
    name: 'Feminine & Masculine Self',
    pt: 'Feminino & Masculino',
    cardCount: 7,
    deckTag: 'lilifer',
    allowExtraOptions: false,
    accentHex: '#4A6278',
    badgePt: 'Lilifer · 7 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Restaurar equilíbrio interno (receptividade e ação)',
    idealForPt:
      'Tiragem assinatura do Lilifer (7 cartas) para integrar suas polaridades internas — o que flui e o que está escondido.',
    descriptionPt:
      'Sete lâminas que colocam à mesa suas forças receptivas e ativas para restaurar o equilíbrio interior.',
    fullGuidePt:
      'O próprio nome Lilifer (união de Lilith e Lúcifer) convida ao equilíbrio entre polaridades. A primeira linha (1 a 3) investiga seu lado feminino/receptivo (expresso, oculto e o reflexo desse desequilíbrio); a segunda linha (4 a 6) investiga seu lado masculino/ativo; e a carta 7 mostra qual área da vida mais se beneficia ao abraçar essas partes ocultas.',
    ritualTipPt:
      'Leia a linha 1–3 e a linha 4–6 em paralelo, e veja como a carta 7 integra os dois polos.',
    diagram: {
      aspectHeight: 235,
      cards: [
        { index: 1, x: 24, y: 22 },
        { index: 2, x: 50, y: 22 },
        { index: 3, x: 76, y: 22 },
        { index: 4, x: 24, y: 52 },
        { index: 5, x: 50, y: 52 },
        { index: 6, x: 76, y: 52 },
        { index: 7, x: 50, y: 84 },
      ],
    },
    positions: [
      { index: 1, title: 'Feminino expresso', en: 'Qual parte do seu lado feminino você expressa com facilidade' },
      { index: 2, title: 'Feminino oculto', en: 'Qual parte do seu lado feminino você tem escondido' },
      { index: 3, title: 'Reflexo (Feminino)', en: 'Como esse desequilíbrio aparece na sua vida' },
      { index: 4, title: 'Masculino expresso', en: 'Qual parte do seu lado masculino você expressa com facilidade' },
      { index: 5, title: 'Masculino oculto', en: 'Qual parte do seu lado masculino você tem escondido' },
      { index: 6, title: 'Reflexo (Masculino)', en: 'Como esse desequilíbrio aparece na sua vida' },
      { index: 7, title: 'Área beneficiada', en: 'Qual área da sua vida mais ganha ao acolher suas partes ocultas' },
    ],
  },
  // ── Tiragens exclusivas do Baralho Cigano · Petit Lenormand ──
  {
    id: 'lenormand-carta-do-dia',
    name: 'Carte du Jour · Lenormand',
    pt: 'Carta do Dia Cigana',
    cardCount: 1,
    deckTag: 'lenormand',
    allowExtraOptions: false,
    accentHex: '#2B6E4F',
    badgePt: 'Comece aqui · 1 carta',
    badgeTone: 'recommended',
    whenToUsePt: 'Foco prático e clima objetivo do dia',
    idealForPt: 'Ideal para uma mensagem direta do Baralho Cigano sobre o evento ou tema central do dia.',
    descriptionPt:
      'Uma única carta do Petit Lenormand para apontar de forma literal e concreta a tônica do seu dia.',
    fullGuidePt:
      'Diferente do Tarô, o Baralho Cigano (Petit Lenormand) fala a língua dos fatos cotidianos: mensagens, encontros, decisões, trabalho e movimento. A Carta do Dia Cigana aponta o símbolo prático que merece sua atenção hoje.',
    ritualTipPt:
      'Observe tanto a imagem principal quanto a polaridade (Positiva, Neutra ou Desafio) para ler o recado sem rodeios.',
    diagram: {
      aspectHeight: 150,
      cards: [{ index: 1, x: 50, y: 50 }],
    },
    positions: [
      { index: 1, title: 'Tema concreto do dia', en: 'Evento, energia ou foco prático de hoje' },
    ],
  },
  {
    id: 'lenormand-par',
    name: 'Paire Lenormand',
    pt: 'Par Cigano · Combinação',
    cardCount: 2,
    deckTag: 'lenormand',
    allowExtraOptions: false,
    accentHex: '#22577A',
    badgePt: 'Clássica · 2 cartas',
    badgeTone: 'popular',
    whenToUsePt: 'Pergunta objetiva em frase direta (Assunto + Qualificador)',
    idealForPt: 'A base da gramática Lenormand: a 1ª carta é o substantivo (o quê) e a 2ª qualifica (como).',
    descriptionPt:
      'Duas cartas lidas juntas como uma frase curta: o tema principal e o detalhe que define o seu rumo.',
    fullGuidePt:
      'No Baralho Cigano, nenhuma carta costuma falar sozinha — o coração do método está nos pares. A primeira carta traz o tema (substantivo) e a segunda modifica ou descreve como ele se manifesta (adjetivo/verbo).',
    ritualTipPt:
      'Forme uma frase simples unindo as duas cartas da esquerda para a direita (ex.: Carta + Anel = contrato escrito).',
    diagram: {
      aspectHeight: 155,
      cards: [
        { index: 1, x: 34, y: 50 },
        { index: 2, x: 66, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Assunto (Substantivo)', en: 'O fato, tema ou pessoa central da pergunta' },
      { index: 2, title: 'Qualificador (Como)', en: 'O que descreve, modifica ou conclui o assunto' },
    ],
  },
  {
    id: 'lenormand-linha-3',
    name: 'Ligne de Trois',
    pt: 'Linha de 3 Cartas',
    cardCount: 3,
    deckTag: 'lenormand',
    allowExtraOptions: false,
    accentHex: '#C99B3B',
    badgePt: 'Mais popular · 3 cartas',
    badgeTone: 'popular',
    whenToUsePt: 'Narrativa curta, evolução de fatos ou resposta direta',
    idealForPt: 'Ideal para ver o desenrolar objetivo de uma situação em três passos claros.',
    descriptionPt:
      'Três lâminas em linha horizontal lidas como frase contínua — passado recente, coração do tema e desdobramento.',
    fullGuidePt:
      'A Linha de 3 é a tiragem mais versátil do Petit Lenormand. Você pode lê-la tanto em ordem cronológica (antes, agora, depois) quanto como frase centrada na carta 2, observando como a carta 1 alimenta o centro e a carta 3 mostra o desfecho.',
    ritualTipPt:
      'Leia em pares encadeados (1+2 e 2+3) e confira se a carta 1 espelha a carta 3.',
    diagram: {
      aspectHeight: 155,
      cards: [
        { index: 1, x: 24, y: 50 },
        { index: 2, x: 50, y: 50 },
        { index: 3, x: 76, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Origem / Movimento inicial', en: 'O que inicia ou impulsiona a questão' },
      { index: 2, title: 'Coração da questão', en: 'O ponto focal e o tema central agora' },
      { index: 3, title: 'Desdobramento', en: 'Para onde a situação caminha a seguir' },
    ],
  },
  {
    id: 'lenormand-linha-5',
    name: 'Ligne de Cinq',
    pt: 'Linha de 5 Cartas',
    cardCount: 5,
    deckTag: 'lenormand',
    allowExtraOptions: false,
    accentHex: '#4A6278',
    badgePt: 'Narrativa · 5 cartas',
    badgeTone: 'default',
    whenToUsePt: 'História detalhada com espelhamentos e carta central',
    idealForPt: 'Ideal para acompanhar o passo a passo de um projeto, conversa ou relação com mais nuance.',
    descriptionPt:
      'Cinco cartas em linha com foco na 3ª lâmina ao centro, permitindo leitura sequencial e espelhamento das pontas.',
    fullGuidePt:
      'Na Linha de 5 do Baralho Cigano, a carta 3 é o eixo central da resposta. Além da leitura linear (1→2→3→4→5), o método tradicional combina os espelhos (1+5 e 2+4) para revelar causas ocultas e confirmações.',
    ritualTipPt:
      'Comece pela carta 3 (centro), depois leia os pares 1+2 (o que vem antes), 4+5 (o que vem depois) e o espelho 1+5.',
    diagram: {
      aspectHeight: 155,
      cards: [
        { index: 1, x: 12, y: 50 },
        { index: 2, x: 31, y: 50 },
        { index: 3, x: 50, y: 50 },
        { index: 4, x: 69, y: 50 },
        { index: 5, x: 88, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Contexto inicial', en: 'Base recente ou gatilho do assunto' },
      { index: 2, title: 'Influência próxima', en: 'O que se aproxima e molda o centro' },
      { index: 3, title: 'Carta Central (Eixo)', en: 'O núcleo principal da questão' },
      { index: 4, title: 'Ação / Desenvolver', en: 'O passo imediato a partir do centro' },
      { index: 5, title: 'Resultado / Fecho', en: 'Desfecho prático da sequência' },
    ],
  },
  {
    id: 'lenormand-cruz-cigana',
    name: 'Croix Lenormand',
    pt: 'Cruz Cigana',
    cardCount: 5,
    deckTag: 'lenormand',
    allowExtraOptions: false,
    accentHex: '#B8332A',
    badgePt: 'Clássica · 5 cartas',
    badgeTone: 'default',
    whenToUsePt: 'Diagnóstico completo de uma situação em cinco eixos',
    idealForPt: 'Cruza linha do tempo (esquerda-direita) com mente e realidade prática (topo-base) em torno do tema central.',
    descriptionPt:
      'Disposição em cruz tradicional: tema central cercado por passado, tendência futura, pensamentos e base concreta.',
    fullGuidePt:
      'A Cruz Cigana organiza 5 cartas em dois eixos que se cruzam no centro: o eixo horizontal mostra a linha do tempo (Passado à esquerda → Centro → Futuro à direita) e o eixo vertical mostra o que está na mente/acima (topo) e o que sustenta a realidade prática (base).',
    ritualTipPt:
      'Leia primeiro a carta 5 (Centro), depois a linha horizontal (1→5→2) e o eixo vertical (3→5→4).',
    diagram: {
      aspectHeight: 210,
      cards: [
        { index: 1, x: 22, y: 50 },
        { index: 2, x: 78, y: 50 },
        { index: 3, x: 50, y: 20 },
        { index: 4, x: 50, y: 80 },
        { index: 5, x: 50, y: 50 },
      ],
    },
    positions: [
      { index: 1, title: 'Passado / Origem', en: 'Fatos recentes que conduziram ao momento atual' },
      { index: 2, title: 'Futuro / Tendência', en: 'Desdobramento mais provável à frente' },
      { index: 3, title: 'Mente / Conselho', en: 'Pensamentos, expectativas e clareza superior' },
      { index: 4, title: 'Base concreta', en: 'O que sustenta ou influencia no plano prático' },
      { index: 5, title: 'Tema central', en: 'O coração exato da situação consultada' },
    ],
  },
  {
    id: 'lenormand-bloco-9',
    name: 'Carré de Neuf (3×3)',
    pt: 'Bloco de 9 · Quadrado 3×3',
    cardCount: 9,
    deckTag: 'lenormand',
    layout: 'grid-3x3',
    allowExtraOptions: false,
    accentHex: '#8E3B46',
    badgePt: 'Completa · 3×3',
    badgeTone: 'default',
    whenToUsePt: 'Panorama aprofundado em linhas, colunas e diagonais',
    idealForPt: 'O famoso quadrado 3×3 do Petit Lenormand: revela mente, presente, base, passado, futuro e síntese central.',
    descriptionPt:
      'Nove cartas dispostas em quadrado 3×3: a carta 5 ancora o tema central enquanto linhas, colunas e diagonais tecem o cenário completo.',
    fullGuidePt:
      'O Bloco de 9 (ou Retrato 3×3) é uma das leituras mais ricas do Baralho Cigano. A carta 5 no centro define o coração da pergunta; as 3 linhas horizontais mostram Mente/Pensamentos (1–3), Presente/Realidade (4–6) e Base/Subconsciente (7–9); as 3 colunas mostram Passado (1-4-7), Presente (2-5-8) e Futuro (3-6-9); e os cantos (1-3-7-9) enquadram a síntese.',
    ritualTipPt:
      'Comece pela carta 5 (centro), depois leia a coluna do futuro (3, 6, 9) e a linha do presente (4, 5, 6).',
    diagram: {
      aspectHeight: 225,
      cards: [
        { index: 1, x: 24, y: 20 },
        { index: 2, x: 50, y: 20 },
        { index: 3, x: 76, y: 20 },
        { index: 4, x: 24, y: 50 },
        { index: 5, x: 50, y: 50 },
        { index: 6, x: 76, y: 50 },
        { index: 7, x: 24, y: 80 },
        { index: 8, x: 50, y: 80 },
        { index: 9, x: 76, y: 80 },
      ],
    },
    positions: [
      { index: 1, title: 'Mente · Passado', en: 'Ideias ou memórias vindas de trás' },
      { index: 2, title: 'Mente · Presente', en: 'O que domina seus pensamentos agora' },
      { index: 3, title: 'Mente · Futuro', en: 'Planos e expectativas à frente' },
      { index: 4, title: 'Realidade · Passado', en: 'Fatos recentes que moldam o agora' },
      { index: 5, title: 'Centro (Coração)', en: 'O eixo principal e tema central da mesa' },
      { index: 6, title: 'Realidade · Futuro', en: 'Acontecimentos que se aproximam' },
      { index: 7, title: 'Base · Passado', en: 'Raízes profundas ou questões antigas' },
      { index: 8, title: 'Base · Presente', en: 'O que sustenta ou corre nos bastidores' },
      { index: 9, title: 'Base · Futuro', en: 'Resultado concreto e consolidação' },
    ],
  },
  // ── Tiragens exclusivas do Prism Oracle (7 oficiais) ──
  {
    "id": "prism-single-card",
    "name": "Single Card Reading",
    "pt": "Carta Única",
    "cardCount": 1,
    "allowExtraOptions": false,
    "accentHex": "#F25C88",
    "badgePt": "Comece aqui · 1 min",
    "badgeTone": "recommended",
    "whenToUsePt": "Prática diária ou pergunta rápida",
    "idealForPt": "Ideal para sua primeira leitura ou uma resposta rápida do dia.",
    "descriptionPt": "Ideal para se conectar com o baralho, obter uma resposta rápida para uma pergunta direta ou descobrir a energia do seu dia.",
    "fullGuidePt": "A tiragem de Carta Única é uma excelente maneira de criar intimidade com o Prism Oracle, obter um insight rápido para uma questão urgente ou enriquecer sua prática diária. Você pode usá-la para entender que energia está se aproximando ou se despedindo, sobre o que vale a pena meditar hoje ou qual orientação acompanhará o seu dia.",
    "ritualTipPt": "Medite sobre a sua pergunta ou intenção, embaralhe as cartas, corte o baralho como preferir e retire a carta do topo (ou deixe que o modo virtual faça o corte intuitivo).",
    "diagram": {
      "aspectHeight": 155,
      "cards": [
        {
          "index": 1,
          "x": 50,
          "y": 50
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "Energia ou orientação do momento",
        "en": "Energy or guidance for right now"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-aura-reading",
    "name": "Aura Reading",
    "pt": "Leitura da Aura",
    "cardCount": 3,
    "allowExtraOptions": false,
    "accentHex": "#6842F4",
    "badgePt": "Mais popular · 3 cartas",
    "badgeTone": "popular",
    "whenToUsePt": "Retrato energético do momento",
    "idealForPt": "Ideal para entender o que está passando, o momento atual e o que vem a seguir.",
    "descriptionPt": "Um retrato energético do seu campo áurico: o que está se despedindo, o que vibra agora e o que está chegando.",
    "fullGuidePt": "O campo áurico é a energia colorida e invisível que envolve o nosso corpo — cada cor se alinha a uma emoção ou estado de espírito. Sua aura guarda tanto o que você está sentindo agora quanto a energia que acabou de passar e aquela que está prestes a entrar. Esta tiragem de 3 cartas oferece um retrato claro desse fluxo energético em linha reta.",
    "ritualTipPt": "Observe as três cores lado a lado: a transição cromática da esquerda para a direita mostra como o seu estado emocional está se transformando.",
    "diagram": {
      "aspectHeight": 155,
      "cards": [
        {
          "index": 1,
          "x": 24,
          "y": 50
        },
        {
          "index": 2,
          "x": 50,
          "y": 50
        },
        {
          "index": 3,
          "x": 76,
          "y": 50
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "Energia que está saindo",
        "en": "Energy that is leaving"
      },
      {
        "index": 2,
        "title": "Energia atual",
        "en": "Current energy"
      },
      {
        "index": 3,
        "title": "Energia que está chegando",
        "en": "Energy that is coming in"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-general-check-in",
    "name": "General Check-in",
    "pt": "Check-in Geral",
    "cardCount": 5,
    "allowExtraOptions": false,
    "accentHex": "#2F867D",
    "badgePt": "Visão geral",
    "badgeTone": "default",
    "whenToUsePt": "Visão panorâmica ou área específica",
    "idealForPt": "Ideal para olhar sua vida ou uma área específica (amor, trabalho, projetos).",
    "descriptionPt": "Visão panorâmica da sua vida no momento ou de uma área específica (carreira, amor, projetos), trazendo aprendizado e perspectiva.",
    "fullGuidePt": "O Check-in Geral funciona muito bem tanto para uma pergunta aberta sobre o seu momento de vida quanto para investigar uma área específica — como carreira, relacionamentos ou criatividade. Dispostas em arco, as 5 cartas oferecem uma perspectiva abrangente que estimula o autoconhecimento, a reflexão e o acolhimento da lição central desta fase.",
    "ritualTipPt": "A carta 3 ocupa o topo do arco por representar o coração da leitura: a lição principal que conecta o que está saindo ao que está por vir.",
    "diagram": {
      "aspectHeight": 190,
      "cards": [
        {
          "index": 1,
          "x": 14,
          "y": 70
        },
        {
          "index": 2,
          "x": 32,
          "y": 49
        },
        {
          "index": 3,
          "x": 50,
          "y": 28
        },
        {
          "index": 4,
          "x": 68,
          "y": 49
        },
        {
          "index": 5,
          "x": 86,
          "y": 70
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "Energia que está saindo",
        "en": "Energy on its way out"
      },
      {
        "index": 2,
        "title": "Energia que está entrando",
        "en": "Energy coming in"
      },
      {
        "index": 3,
        "title": "A lição que você está aprendendo agora",
        "en": "The lesson that you're learning right now"
      },
      {
        "index": 4,
        "title": "Conselho do seu eu superior",
        "en": "Advice from your higher self"
      },
      {
        "index": 5,
        "title": "O desfecho deste período",
        "en": "The outcome of this period in your life"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-new-moon",
    "name": "New Moon Intentions",
    "pt": "Intenções da Lua Nova",
    "cardCount": 4,
    "allowExtraOptions": false,
    "accentHex": "#F9AD2B",
    "badgePt": "Ciclo lunar",
    "badgeTone": "default",
    "whenToUsePt": "Na Lua Nova ou 1 dia antes/depois",
    "idealForPt": "Ideal para definir metas e intenções no início de um ciclo.",
    "descriptionPt": "Perfeita para plantar intenções e metas na Lua Nova (ou um dia antes/depois), alinhando sua prática ao ciclo lunar.",
    "fullGuidePt": "Trabalhar com as fases da lua é uma forma poderosa de conectar sua prática intuitiva aos ciclos da natureza. A Lua Nova (lua escura) é o momento ideal para semear novas intenções e metas: assim como a lua cresce em luminosidade ao longo do ciclo, a sua intenção ganha força e forma. As 4 cartas sobem em diagonal crescente, simbolizando esse florescimento.",
    "ritualTipPt": "Faça esta tiragem na noite da Lua Nova, um dia antes ou um dia depois, e salve no Diário para revisitar na Lua Cheia.",
    "diagram": {
      "aspectHeight": 210,
      "cards": [
        {
          "index": 1,
          "x": 20,
          "y": 76
        },
        {
          "index": 2,
          "x": 40,
          "y": 58
        },
        {
          "index": 3,
          "x": 60,
          "y": 40
        },
        {
          "index": 4,
          "x": 80,
          "y": 22
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "Qual deve ser sua intenção nesta Lua Nova?",
        "en": "What should your new moon intention be?"
      },
      {
        "index": 2,
        "title": "Por que essa é a sua intenção?",
        "en": "Why is this your intention?"
      },
      {
        "index": 3,
        "title": "Como incorporar essa intenção na prática?",
        "en": "How can you best incorporate this intention into your life?"
      },
      {
        "index": 4,
        "title": "Resultado ou lição deste ciclo",
        "en": "The outcome or lesson for this new moon phase"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-full-moon",
    "name": "Full Moon Release",
    "pt": "Liberação da Lua Cheia",
    "cardCount": 4,
    "allowExtraOptions": false,
    "accentHex": "#2A94E6",
    "badgePt": "Ciclo lunar",
    "badgeTone": "default",
    "whenToUsePt": "Na Lua Cheia ou 1 dia antes/depois",
    "idealForPt": "Ideal para identificar o que deixar para trás e encerrar ciclos.",
    "descriptionPt": "Para identificar o que precisa ser solto e encerrado na Lua Cheia de maneira saudável, abrindo espaço para o novo.",
    "fullGuidePt": "A Lua Cheia marca uma fase potente de transição da luz plena para o recolhimento, sendo o momento perfeito para liberar hábitos, padrões, medos ou situações que não servem mais ao seu bem-estar. Dispostas em formato de taça aberta, as 4 cartas iluminam o que precisa ir embora e como fazer esse desapego de maneira gentil e saudável.",
    "ritualTipPt": "Ideal para fazer na Lua Cheia, um dia antes ou um dia depois. Anote o que deseja soltar nas notas do Diário ao concluir.",
    "diagram": {
      "aspectHeight": 175,
      "cards": [
        {
          "index": 1,
          "x": 18,
          "y": 36
        },
        {
          "index": 2,
          "x": 39,
          "y": 63
        },
        {
          "index": 3,
          "x": 61,
          "y": 63
        },
        {
          "index": 4,
          "x": 82,
          "y": 36
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "O que precisa ser liberado nesta Lua Cheia?",
        "en": "What should be released during this full moon?"
      },
      {
        "index": 2,
        "title": "Como liberar isso de forma saudável?",
        "en": "How can you release this in a way that is healthy for you?"
      },
      {
        "index": 3,
        "title": "O que você está aprendendo ao soltar isso?",
        "en": "What are you learning by releasing this?"
      },
      {
        "index": 4,
        "title": "Qual é o resultado dessa liberação?",
        "en": "What is the outcome from this release?"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-choices",
    "name": "Choices",
    "pt": "Escolhas",
    "cardCount": 4,
    "allowExtraOptions": true,
    "accentHex": "#D6280E",
    "badgePt": "Para decisões",
    "badgeTone": "default",
    "whenToUsePt": "Decisões difíceis (suporta + opções)",
    "idealForPt": "Ideal para comparar caminhos quando você precisa tomar uma decisão.",
    "descriptionPt": "Revela clareza diante de uma decisão difícil, comparando o potencial de cada caminho e trazendo orientação superior.",
    "fullGuidePt": "A tiragem de Escolhas traz clareza quando você está diante de uma encruzilhada e precisa enxergar o melhor caminho a seguir. A carta do topo revela a visão holística do momento, as cartas centrais comparam os possíveis desfechos das suas opções e a carta da base traz um recado direto do seu eu superior.",
    "ritualTipPt": "Se você tiver mais de duas opções (Opção C, Opção D...), o manual permite tirar cartas extras na linha central — o app já oferece o botão \"+ Opção\" durante esta tiragem.",
    "diagram": {
      "aspectHeight": 228,
      "cards": [
        {
          "index": 1,
          "x": 50,
          "y": 19
        },
        {
          "index": 2,
          "x": 34,
          "y": 50
        },
        {
          "index": 3,
          "x": 66,
          "y": 50
        },
        {
          "index": "+C",
          "x": 85,
          "y": 50,
          "dashed": true
        },
        {
          "index": 4,
          "x": 50,
          "y": 81
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "Situação atual e visão holística do momento",
        "en": "The current situation, or a holistic view of the present moment"
      },
      {
        "index": 2,
        "title": "Possível resultado da Opção A",
        "en": "Insight about the potential outcome of option A"
      },
      {
        "index": 3,
        "title": "Possível resultado da Opção B",
        "en": "Insight about the potential outcome of option B"
      },
      {
        "index": 4,
        "title": "Mensagem do eu superior sobre a decisão",
        "en": "A message from your higher self about these options"
      }
    ],
    "deckTag": "prism"
  },
  {
    "id": "prism-what-is-going-on",
    "name": "What Is Going On?!",
    "pt": "O Que Está Acontecendo?!",
    "cardCount": 5,
    "allowExtraOptions": false,
    "accentHex": "#17171A",
    "badgePt": "Para clareza",
    "badgeTone": "default",
    "whenToUsePt": "Momentos intensos ou confusos",
    "idealForPt": "Ideal para momentos confusos em que você quer enxergar o que realmente importa.",
    "descriptionPt": "Quando tudo parece intenso ou confuso: contrasta a sua percepção com a realidade e mostra como atravessar essa fase.",
    "fullGuidePt": "Há momentos na vida em que os acontecimentos ficam tão intensos que a nossa percepção pode não corresponder totalmente à realidade. Esta tiragem de 5 cartas coloca lado a lado o que você acredita estar acontecendo e o que de fato está em jogo, oferecendo na base um guia prático de como se conduzir, o que aprender e qual será o desfecho.",
    "ritualTipPt": "Compare com atenção as duas cartas do topo (1 e 2): a diferença entre as cores e emoções delas costuma revelar o ponto cego da situação.",
    "diagram": {
      "aspectHeight": 196,
      "cards": [
        {
          "index": 1,
          "x": 38,
          "y": 29
        },
        {
          "index": 2,
          "x": 62,
          "y": 29
        },
        {
          "index": 3,
          "x": 26,
          "y": 71
        },
        {
          "index": 4,
          "x": 50,
          "y": 71
        },
        {
          "index": 5,
          "x": 74,
          "y": 71
        }
      ]
    },
    "positions": [
      {
        "index": 1,
        "title": "O que você acha que está acontecendo",
        "en": "What you think is happening"
      },
      {
        "index": 2,
        "title": "O que realmente está acontecendo",
        "en": "What is really happening"
      },
      {
        "index": 3,
        "title": "Como você pode se guiar melhor agora?",
        "en": "How can you best guide yourself through this time?"
      },
      {
        "index": 4,
        "title": "O que esta situação está te ensinando?",
        "en": "What is this situation teaching you?"
      },
      {
        "index": 5,
        "title": "O desfecho",
        "en": "The outcome"
      }
    ],
    "deckTag": "prism"
  },
];

export const MANUAL_NOTES = {
  reversals:
    'Cartas invertidas são opcionais no Lâmina (desativadas por padrão para facilitar o aprendizado). Quando ativadas, uma lâmina de ponta-cabeça não indica "azar", mas energia bloqueada, internalizada, em excesso ou em fase de ajuste.',
  dominantSuit:
    'Observe qual família predomina na mesa: muitos Arcanos Maiores indicam grandes viradas de ciclo; Paus fala de ação/fogo; Copas de afeto/água; Espadas de mente/ar; e Ouros de matéria/terra.',
  questionTip:
    'Perguntas abertas ("Como lidar melhor com...", "O que preciso enxergar sobre...") geram leituras muito mais ricas do que perguntas rígidas de sim ou não.',
};
