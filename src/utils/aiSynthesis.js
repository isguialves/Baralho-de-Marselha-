// Extrai automaticamente a seção de Conclusão / Síntese de uma análise em Markdown da IA
// Funciona tanto para novas leituras quanto para leituras antigas salvas no Diário.

const CONCLUSION_HEADING_RE =
  /s[ií]ntese|conclus[aã]o|conselho|resposta direta|a[cç][aã]o reflexiva|ritual|recado final|resumo|fechamento|orienta[cç][aã]o final/i;

export function stripInlineMarkdown(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*+•]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildQuickExcerpt(rawLines, maxChars = 220) {
  const joined = rawLines
    .map((l) => stripInlineMarkdown(l))
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!joined) return '';
  if (joined.length <= maxChars) return joined;

  // Tenta fechar na 1ª ou 2ª frase completa dentro do limite
  const sentenceMatches = joined.match(/[^.!?]+[.!?]+/g);
  if (sentenceMatches && sentenceMatches.length > 0) {
    let acc = '';
    for (const s of sentenceMatches) {
      const candidate = acc ? `${acc} ${s.trim()}` : s.trim();
      if (candidate.length <= maxChars) {
        acc = candidate;
      } else {
        break;
      }
    }
    if (acc.length >= 60) return acc;
  }

  const cut = joined.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function splitMarkdownSections(content) {
  const lines = String(content || '').split('\n');
  const sections = [];
  let current = { heading: '', lines: [] };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      if (current.heading || current.lines.some((l) => l.trim())) {
        sections.push(current);
      }
      current = {
        heading: trimmed.replace(/^#{2,3}\s+/, '').replace(/\*\*/g, '').trim(),
        lines: [],
      };
    } else {
      current.lines.push(rawLine);
    }
  }
  if (current.heading || current.lines.some((l) => l.trim())) {
    sections.push(current);
  }
  return sections;
}

export function extractAiSynthesis(content) {
  const text = String(content || '').trim();
  if (!text) {
    return {
      hasSynthesis: false,
      sections: [],
      synthesisIndex: -1,
      heading: '',
      fullPlainText: '',
      quickSummary: '',
      storyExcerpt: '',
    };
  }

  const sections = splitMarkdownSections(text);
  let synthesisIndex = -1;

  // 1. Procura de trás para frente por título explícito de síntese/conclusão/conselho
  for (let i = sections.length - 1; i >= 0; i -= 1) {
    if (sections[i].heading && CONCLUSION_HEADING_RE.test(sections[i].heading)) {
      synthesisIndex = i;
      break;
    }
  }

  // 2. Fallback: se há 2 ou mais seções com títulos, destaca a última seção
  if (synthesisIndex === -1 && sections.length >= 2) {
    const lastIdx = sections.length - 1;
    if (sections[lastIdx].heading && sections[lastIdx].lines.some((l) => l.trim())) {
      synthesisIndex = lastIdx;
    }
  }

  if (synthesisIndex === -1) {
    const nonEmptyParas = text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const lastPara = nonEmptyParas[nonEmptyParas.length - 1] || text;
    const plain = stripInlineMarkdown(lastPara);
    return {
      hasSynthesis: plain.length >= 40,
      sections,
      synthesisIndex: -1,
      heading: 'Conclusão & Síntese',
      fullPlainText: plain,
      quickSummary: buildQuickExcerpt([lastPara], 220),
      storyExcerpt: buildQuickExcerpt([lastPara], 195),
    };
  }

  const target = sections[synthesisIndex];
  const nonEmptyLines = target.lines.map((l) => l.trim()).filter(Boolean);
  const fullPlainText = [target.heading, ...nonEmptyLines.map((l) => stripInlineMarkdown(l))]
    .filter(Boolean)
    .join('\n')
    .trim();

  return {
    hasSynthesis: nonEmptyLines.length > 0,
    sections,
    synthesisIndex,
    heading: target.heading || 'Conclusão & Síntese',
    fullPlainText,
    quickSummary: buildQuickExcerpt(nonEmptyLines, 230),
    storyExcerpt: buildQuickExcerpt(nonEmptyLines, 195),
  };
}
