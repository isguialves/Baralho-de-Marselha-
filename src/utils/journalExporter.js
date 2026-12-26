// Lazy-loaded backup & export utilities for Lâmina (Tarot de Marselha) Journal (JSON + print-to-PDF)

function getTodayFileStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

function markdownToSafeHtml(md) {
  const lines = String(md || '').split(/\r?\n/);
  const parts = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      parts.push('</ul>');
      inList = false;
    }
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      closeList();
      continue;
    }
    const escaped = escapeHtml(line);
    if (line.startsWith('### ')) {
      closeList();
      parts.push(`<h4>${formatInlineMarkdown(escaped.slice(4))}</h4>`);
    } else if (line.startsWith('## ')) {
      closeList();
      parts.push(`<h3>${formatInlineMarkdown(escaped.slice(3))}</h3>`);
    } else if (line.startsWith('# ')) {
      closeList();
      parts.push(`<h3>${formatInlineMarkdown(escaped.slice(2))}</h3>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        parts.push('<ul>');
        inList = true;
      }
      parts.push(`<li>${formatInlineMarkdown(escaped.replace(/^[-*]\s+/, ''))}</li>`);
    } else {
      closeList();
      parts.push(`<p>${formatInlineMarkdown(escaped)}</p>`);
    }
  }
  closeList();
  return parts.join('\n');
}

function formatPrintDate(iso) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

export function exportJournalJson({
  readings = [],
  studyProgress = null,
  userEmail = '',
}) {
  const stamp = getTodayFileStamp();
  const payload = {
    app: 'Lâmina — Tarot de Marselha (CBD · Nicolas Conver 1760)',
    version: 1,
    exportedAt: new Date().toISOString(),
    account: userEmail || 'offline',
    readingsCount: readings.length,
    readings,
    studyProgress,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lamina-tarot-backup-${stamp}.json`;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

export async function parseJournalBackupJson(file) {
  if (!file) throw new Error('Nenhum arquivo selecionado.');
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Arquivo muito grande (limite de 10 MB).');
  }
  const rawText = await file.text();
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Arquivo JSON inválido. Selecione um backup exportado pelo Lâmina.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Estrutura de backup não reconhecida.');
  }

  const rawReadings = Array.isArray(parsed.readings) ? parsed.readings : [];
  const sanitizedReadings = rawReadings
    .filter((r) => r && typeof r === 'object' && Array.isArray(r.cards) && r.cards.length > 0)
    .map((r) => {
      const cleanCards = r.cards
        .filter((c) => c && typeof c === 'object' && typeof c.cardId === 'string' && c.cardId.trim())
        .slice(0, 12)
        .map((c) => ({
          positionTitle: String(c.positionTitle || 'Lâmina').slice(0, 120),
          cardId: String(c.cardId).trim().slice(0, 64),
          cardName: String(c.cardName || '').slice(0, 120),
          suitId: String(c.suitId || '').slice(0, 32),
          reversed: Boolean(c.reversed),
        }));
      if (cleanCards.length === 0) return null;
      return {
        mode: r.mode === 'physical' ? 'physical' : 'virtual',
        spreadId: String(r.spreadId || 'carta-do-dia').slice(0, 64),
        spreadName: String(r.spreadName || 'Tiragem').slice(0, 120),
        question: String(r.question || '').slice(0, 600),
        cards: cleanCards,
        dominantSuitId: String(r.dominantSuitId || '').slice(0, 32),
        aiAnalysis: String(r.aiAnalysis || '').slice(0, 12000),
        notes: String(r.notes || '').slice(0, 4000),
        createdAt:
          typeof r.createdAt === 'string' && r.createdAt.trim()
            ? r.createdAt.trim().slice(0, 64)
            : new Date().toISOString(),
      };
    })
    .filter(Boolean);

  const studyProgress =
    parsed.studyProgress && typeof parsed.studyProgress === 'object' && !Array.isArray(parsed.studyProgress)
      ? parsed.studyProgress
      : null;

  if (sanitizedReadings.length === 0 && !studyProgress) {
    throw new Error('Este arquivo não contém tiragens nem histórico de estudos do Lâmina.');
  }

  return {
    readings: sanitizedReadings,
    studyProgress,
  };
}

export function exportJournalPdf({
  readings = [],
  cardsById = {},
  suitsById = {},
  studyProgress = null,
  userEmail = '',
}) {
  const existing = document.getElementById('prism-print-sheet');
  if (existing) existing.remove();

  const exportedAt = formatPrintDate(new Date().toISOString());
  const studySessions = studyProgress?.history?.length || 0;
  const bestStreak = studyProgress?.bestStreak || 0;

  const entriesHtml = readings
    .map((entry, idx) => {
      const domSuit = entry.dominantSuitId ? suitsById[entry.dominantSuitId] : null;
      const cardsHtml = (entry.cards || [])
        .map((item, cIdx) => {
          const card = cardsById[item.cardId];
          const suit = card ? suitsById[card.suitId] : suitsById[item.suitId];
          const isRev = Boolean(item.reversed);
          const cardTitle = card ? `${card.pt} (${card.name})` : item.cardName || item.cardId;
          const suitHex = suit?.hex || '#1D1813';
          const suitName = card?.suitPt || suit?.pt || '';
          const meaning =
            isRev && card?.reversedMeaning ? card.reversedMeaning : card?.meaning || '';
          return `
            <div class="ps-card">
              <div class="ps-card-head">
                <span class="ps-card-dot" style="background:${escapeHtml(suitHex)}"></span>
                <strong>${cIdx + 1}. ${escapeHtml(cardTitle)}${isRev ? ' [Invertida]' : ''}</strong>
                ${suitName ? `<span class="ps-card-color">${escapeHtml(suitName)}</span>` : ''}
                ${item.positionTitle ? `<span class="ps-card-pos">· ${escapeHtml(item.positionTitle)}</span>` : ''}
              </div>
              ${meaning ? `<p class="ps-card-meaning">${escapeHtml(meaning)}</p>` : ''}
            </div>
          `;
        })
        .join('');

      const aiHtml = entry.aiAnalysis
        ? `<div class="ps-section">
             <div class="ps-eyebrow">Síntese com IA</div>
             <div class="ps-ai-body">${markdownToSafeHtml(entry.aiAnalysis)}</div>
           </div>`
        : '';

      const notesHtml = entry.notes
        ? `<div class="ps-section ps-notes">
             <div class="ps-eyebrow">Anotações Pessoais</div>
             <p>${escapeHtml(entry.notes).replace(/\n/g, '<br />')}</p>
           </div>`
        : '';

      return `
        <article class="ps-entry">
          <div class="ps-entry-head">
            <span class="ps-entry-idx">${String(idx + 1).padStart(2, '0')}</span>
            <div>
              <h2>${escapeHtml(entry.spreadName || 'Tiragem')}</h2>
              <div class="ps-entry-meta">
                ${escapeHtml(formatPrintDate(entry.createdAt))}
                · ${entry.mode === 'physical' ? 'Baralho físico' : 'Virtual'}
                ${domSuit ? ` · Família predominante: ${escapeHtml(domSuit.pt)}` : ''}
              </div>
            </div>
          </div>
          ${entry.question ? `<p class="ps-question">“${escapeHtml(entry.question)}”</p>` : ''}
          <div class="ps-cards-list">${cardsHtml}</div>
          ${aiHtml}
          ${notesHtml}
        </article>
      `;
    })
    .join('');

  const sheet = document.createElement('div');
  sheet.id = 'prism-print-sheet';
  sheet.className = 'prism-print-sheet';
  sheet.innerHTML = `
    <header class="ps-header">
      <div class="ps-brand">LÂMINA // TAROT DE MARSELHA · DIÁRIO</div>
      <h1>Backup Pessoal de Leituras</h1>
      <div class="ps-summary">
        <span>Exportado em ${escapeHtml(exportedAt)}</span>
        ${userEmail ? `<span>Conta: ${escapeHtml(userEmail)}</span>` : '<span>Modo local</span>'}
        <span>${readings.length} ${readings.length === 1 ? 'tiragem' : 'tiragens'}</span>
        ${studySessions > 0 ? `<span>Estudos: ${studySessions} sessões (recorde ${bestStreak}d)</span>` : ''}
      </div>
    </header>
    <main class="ps-body">
      ${entriesHtml || '<p class="ps-empty">Nenhuma tiragem salva até o momento.</p>'}
    </main>
  `;

  document.body.appendChild(sheet);
  document.documentElement.classList.add('is-printing-journal');

  let cleaned = false;
  let fallbackTimer = null;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
    window.removeEventListener('afterprint', cleanup);
    document.documentElement.classList.remove('is-printing-journal');
    const el = document.getElementById('prism-print-sheet');
    if (el) el.remove();
  };

  window.addEventListener('afterprint', cleanup, { once: true });
  fallbackTimer = window.setTimeout(cleanup, 60000);

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      try {
        window.print();
      } catch {
        cleanup();
      }
    });
  });
}
