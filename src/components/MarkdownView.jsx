import React, { useMemo, useRef, useState } from 'react';
import { ArrowDown, Check, Copy, Sparkles } from 'lucide-react';
import { extractAiSynthesis } from '../utils/aiSynthesis.js';

function renderInline(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function renderLines(lines, keyPrefix = 'sec') {
  const blocks = [];
  let listItems = [];

  const flushList = (suffix) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul-${suffix}`}>
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s+/.test(line)) {
      const cleaned = line.replace(/^([-*]|\d+\.)\s+/, '');
      listItems.push(cleaned);
      return;
    }
    flushList(idx);
    blocks.push(<p key={`${keyPrefix}-p-${idx}`}>{renderInline(line)}</p>);
  });
  flushList('end');
  return blocks;
}

export default function MarkdownView({ content, highlightSynthesis = true }) {
  const [copied, setCopied] = useState(false);
  const conclusionRef = useRef(null);

  const parsed = useMemo(() => extractAiSynthesis(content), [content]);

  if (!content) return null;

  const handleCopySynthesis = async () => {
    if (!parsed.fullPlainText) return;
    try {
      await navigator.clipboard.writeText(parsed.fullPlainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const scrollToConclusion = () => {
    conclusionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const showHighlight = highlightSynthesis && parsed.hasSynthesis && parsed.sections.length > 0;

  return (
    <div className="ai-markdown">
      {showHighlight && parsed.quickSummary && (
        <div className="ai-synthesis-top" role="note" aria-label="Resumo rápido da síntese">
          <div className="ai-synthesis-top-head">
            <span className="ai-synthesis-eyebrow">
              <Sparkles size={12} aria-hidden="true" />
              RESUMO DA SÍNTESE
            </span>
            <div className="ai-synthesis-actions">
              {parsed.synthesisIndex >= 0 && (
                <button
                  type="button"
                  className="ai-synthesis-copy-btn"
                  onClick={scrollToConclusion}
                  aria-label="Ir para a conclusão completa"
                >
                  <ArrowDown size={12} aria-hidden="true" />
                  <span>Ver completa</span>
                </button>
              )}
              <button
                type="button"
                className="ai-synthesis-copy-btn"
                onClick={handleCopySynthesis}
                aria-label="Copiar síntese"
              >
                {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                <span>{copied ? 'Copiada!' : 'Copiar'}</span>
              </button>
            </div>
          </div>
          <p className="ai-synthesis-top-text">{parsed.quickSummary}</p>
        </div>
      )}

      {parsed.sections.map((sec, sIdx) => {
        const isConclusion = showHighlight && sIdx === parsed.synthesisIndex;
        if (isConclusion) {
          return (
            <section
              key={`sec-${sIdx}`}
              ref={conclusionRef}
              className="ai-synthesis-card"
              aria-label="Conclusão e Síntese da leitura"
            >
              <div className="ai-synthesis-card-head">
                <span className="ai-synthesis-eyebrow">
                  <Sparkles size={12} aria-hidden="true" />
                  CONCLUSÃO &amp; SÍNTESE
                </span>
                <button
                  type="button"
                  className="ai-synthesis-copy-btn"
                  onClick={handleCopySynthesis}
                  aria-label="Copiar síntese completa"
                >
                  {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                  <span>{copied ? 'Copiada!' : 'Copiar síntese'}</span>
                </button>
              </div>
              {sec.heading && <h3 className="ai-synthesis-card-title">{sec.heading}</h3>}
              <div className="ai-synthesis-card-body">{renderLines(sec.lines, `syn-${sIdx}`)}</div>
            </section>
          );
        }

        return (
          <React.Fragment key={`sec-${sIdx}`}>
            {sec.heading && <h3>{sec.heading}</h3>}
            {renderLines(sec.lines, `sec-${sIdx}`)}
          </React.Fragment>
        );
      })}
    </div>
  );
}
