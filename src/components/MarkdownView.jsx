import React from 'react';

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function MarkdownView({ content }) {
  if (!content) return null;

  const lines = content.split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${keyPrefix}`}>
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
    if (line.startsWith('### ') || line.startsWith('## ')) {
      flushList(idx);
      const heading = line.replace(/^#{2,3}\s+/, '').replace(/\*\*/g, '');
      blocks.push(<h3 key={`h-${idx}`}>{heading}</h3>);
      return;
    }
    if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s+/.test(line)) {
      const cleaned = line.replace(/^([-*]|\d+\.)\s+/, '');
      listItems.push(cleaned);
      return;
    }
    flushList(idx);
    blocks.push(<p key={`p-${idx}`}>{renderInline(line)}</p>);
  });
  flushList('end');

  return <div className="ai-markdown">{blocks}</div>;
}
