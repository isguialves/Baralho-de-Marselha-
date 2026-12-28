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
];

export const MANUAL_NOTES = {
  reversals:
    'Cartas invertidas são opcionais no Lâmina (desativadas por padrão para facilitar o aprendizado). Quando ativadas, uma lâmina de ponta-cabeça não indica "azar", mas energia bloqueada, internalizada, em excesso ou em fase de ajuste.',
  dominantSuit:
    'Observe qual família predomina na mesa: muitos Arcanos Maiores indicam grandes viradas de ciclo; Paus fala de ação/fogo; Copas de afeto/água; Espadas de mente/ar; e Ouros de matéria/terra.',
  questionTip:
    'Perguntas abertas ("Como lidar melhor com...", "O que preciso enxergar sobre...") geram leituras muito mais ricas do que perguntas rígidas de sim ou não.',
};
