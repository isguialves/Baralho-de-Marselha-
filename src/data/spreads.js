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
];

export const MANUAL_NOTES = {
  reversals:
    'Cartas invertidas são opcionais no Lâmina (desativadas por padrão para facilitar o aprendizado). Quando ativadas, uma lâmina de ponta-cabeça não indica "azar", mas energia bloqueada, internalizada, em excesso ou em fase de ajuste.',
  dominantSuit:
    'Observe qual família predomina na mesa: muitos Arcanos Maiores indicam grandes viradas de ciclo; Paus fala de ação/fogo; Copas de afeto/água; Espadas de mente/ar; e Ouros de matéria/terra.',
  questionTip:
    'Perguntas abertas ("Como lidar melhor com...", "O que preciso enxergar sobre...") geram leituras muito mais ricas do que perguntas rígidas de sim ou não.',
};
