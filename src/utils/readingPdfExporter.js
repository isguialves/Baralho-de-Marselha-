// Client-side editorial PDF generator for sharing or saving a complete Lâmina reading
// Uses jsPDF (lazy-loaded on demand), embeds real CBD Tarot card thumbnails as JPEG,
// and uses the Web Share API on iOS/Android so users can send directly via WhatsApp/AirDrop/Files.

import { jsPDF } from 'jspdf';

const PAGE_W = 210; // A4 mm
const PAGE_H = 297;
const MARGIN = 16;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_Y = PAGE_H - 11;

const INK_DARK = [26, 22, 20];
const INK_MUTED = [96, 86, 76];
const ACCENT_PLUM = [34, 17, 54];
const ACCENT_GOLD = [176, 130, 42];
const ACCENT_GOLD_LIGHT = [226, 189, 106];
const ACCENT_CRIMSON = [164, 52, 44];
const PANEL_CREAM = [248, 244, 236];
const BORDER_SOFT = [220, 210, 192];

function sanitizePdfText(raw) {
  return String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/✦|★|✧/g, '*')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↓/g, '(Inv.)')
    .replace(/…/g, '...')
    .replace(/[•·]/g, '·')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    // Keep WinAnsi-safe Latin characters + line breaks
    .replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

function slugify(text) {
  return String(text || 'tiragem')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'tiragem';
}

function formatFullDatePt(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function loadCardJpegDataUrl(src, reversed = false) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const targetW = 240;
        const ratio = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1.84;
        const targetH = Math.round(targetW * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        if (reversed) {
          ctx.translate(targetW / 2, targetH / 2);
          ctx.rotate(Math.PI);
          ctx.drawImage(img, -targetW / 2, -targetH / 2, targetW, targetH);
        } else {
          ctx.drawImage(img, 0, 0, targetW, targetH);
        }
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', 0.86),
          ratio,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function parseMarkdownBlocks(md) {
  const lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let para = [];

  const flushPara = () => {
    if (para.length > 0) {
      blocks.push({ type: 'p', text: para.join(' ').trim() });
      para = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      continue;
    }
    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    if (headingMatch) {
      flushPara();
      blocks.push({
        type: 'h',
        text: headingMatch[1].replace(/\*\*/g, '').replace(/__/g, '').trim(),
      });
      continue;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/) || line.match(/^\d+[.)]\s+(.*)$/);
    if (bulletMatch) {
      flushPara();
      blocks.push({
        type: 'li',
        text: bulletMatch[1].replace(/\*\*/g, '').replace(/__/g, '').trim(),
      });
      continue;
    }
    para.push(line.replace(/\*\*/g, '').replace(/__/g, ''));
  }
  flushPara();
  return blocks;
}

export async function exportSingleReadingPdf({
  spread,
  question = '',
  slots = [],
  dominantSuit = null,
  suitsById = {},
  mode = 'virtual',
  reversalsEnabled = false,
  aiAnalysis = '',
  notes = '',
}) {
  const validSlots = slots.filter((s) => s && s.card);
  if (validSlots.length === 0) {
    throw new Error('Nenhuma lâmina revelada para exportar.');
  }

  // Preload card images as crisp JPEGs in parallel
  const cardImages = await Promise.all(
    validSlots.map((s) => loadCardJpegDataUrl(s.card.image, Boolean(s.reversed)))
  );

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 0;

  const ensureSpace = (neededMm) => {
    if (y + neededMm > PAGE_H - 18) {
      doc.addPage();
      y = MARGIN + 4;
    }
  };

  // ---------------------------------------------------------------------------
  // 1. Editorial Header Banner
  // ---------------------------------------------------------------------------
  const headerH = question.trim() ? 46 : 36;
  doc.setFillColor(...ACCENT_PLUM);
  doc.rect(0, 0, PAGE_W, headerH, 'F');

  // Gold accent line at bottom of header
  doc.setDrawColor(...ACCENT_GOLD_LIGHT);
  doc.setLineWidth(0.6);
  doc.line(0, headerH, PAGE_W, headerH);

  doc.setTextColor(...ACCENT_GOLD_LIGHT);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LAMINA  ·  TAROT DE MARSELHA (CONVER 1760)', MARGIN, 12);

  doc.setTextColor(247, 241, 229);
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.text(sanitizePdfText(spread?.pt || 'Tiragem de Marselha'), MARGIN, 22);

  doc.setTextColor(214, 204, 226);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const metaLine = sanitizePdfText(
    `${formatFullDatePt()}  ·  ${validSlots.length} ${validSlots.length === 1 ? 'lâmina' : 'lâminas'}  ·  ${
      mode === 'physical' ? 'Baralho físico' : 'Tiragem virtual'
    }${reversalsEnabled ? '  ·  Invertidas ativas' : ''}`
  );
  doc.text(metaLine, MARGIN, 29);

  if (question.trim()) {
    doc.setTextColor(245, 236, 214);
    doc.setFont('times', 'italic');
    doc.setFontSize(10.5);
    const qLines = doc.splitTextToSize(sanitizePdfText(`"${question.trim()}"`), CONTENT_W).slice(0, 2);
    doc.text(qLines, MARGIN, 37);
  }

  y = headerH + 9;

  // ---------------------------------------------------------------------------
  // 2. Visual Card Gallery (drawn cards at a glance)
  // ---------------------------------------------------------------------------
  doc.setTextColor(...ACCENT_GOLD);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LAMINAS NA MESA', MARGIN, y);
  y += 4;

  const count = validSlots.length;
  const cols = count === 1 ? 1 : count <= 3 ? count : count <= 5 ? count : 5;
  const gapX = count <= 3 ? 8 : 4;
  const cardW = count === 1 ? 36 : count <= 3 ? 34 : count <= 5 ? 31 : 31.5;
  const cardH = Math.round(cardW * 1.78);
  const rows = Math.ceil(count / cols);

  for (let r = 0; r < rows; r += 1) {
    const rowItems = validSlots.slice(r * cols, (r + 1) * cols);
    const rowTotalW = rowItems.length * cardW + (rowItems.length - 1) * gapX;
    const startX = MARGIN + (CONTENT_W - rowTotalW) / 2;

    ensureSpace(cardH + 16);

    rowItems.forEach((slot, cIdx) => {
      const globalIdx = r * cols + cIdx;
      const cx = startX + cIdx * (cardW + gapX);
      const cy = y;
      const imgObj = cardImages[globalIdx];

      // Card frame
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...(slot.reversed ? ACCENT_CRIMSON : ACCENT_GOLD));
      doc.setLineWidth(0.4);
      doc.roundedRect(cx, cy, cardW, cardH, 1.5, 1.5, 'FD');

      if (imgObj?.dataUrl) {
        const pad = 1.2;
        const boxW = cardW - pad * 2;
        const boxH = cardH - pad * 2;
        const imgRatio = imgObj.ratio || 1.84;
        let dw = boxW;
        let dh = boxW * imgRatio;
        if (dh > boxH) {
          dh = boxH;
          dw = boxH / imgRatio;
        }
        const dx = cx + pad + (boxW - dw) / 2;
        const dy = cy + pad + (boxH - dh) / 2;
        doc.addImage(imgObj.dataUrl, 'JPEG', dx, dy, dw, dh, undefined, 'FAST');
      }

      // Position & card title underneath
      doc.setTextColor(...ACCENT_GOLD);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      const posShort = sanitizePdfText(
        `${String(globalIdx + 1).padStart(2, '0')} · ${slot.positionTitle || ''}`
      );
      const posClipped = doc.splitTextToSize(posShort, cardW + 2)[0] || posShort;
      doc.text(posClipped, cx + cardW / 2, cy + cardH + 4, { align: 'center' });

      doc.setTextColor(...INK_DARK);
      doc.setFont('times', 'bold');
      doc.setFontSize(7.5);
      const nameTxt = sanitizePdfText(`${slot.card.pt}${slot.reversed ? ' (Inv.)' : ''}`);
      const nameClipped = doc.splitTextToSize(nameTxt, cardW + 2)[0] || nameTxt;
      doc.text(nameClipped, cx + cardW / 2, cy + cardH + 8, { align: 'center' });
    });

    y += cardH + 14;
  }

  // ---------------------------------------------------------------------------
  // 3. Dominant Suit Banner (if present)
  // ---------------------------------------------------------------------------
  if (dominantSuit) {
    const domDescLines = doc.splitTextToSize(sanitizePdfText(dominantSuit.inReading || ''), CONTENT_W - 10);
    const boxH = 14 + domDescLines.length * 4.4;
    ensureSpace(boxH + 4);

    doc.setFillColor(...PANEL_CREAM);
    doc.setDrawColor(...BORDER_SOFT);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 2.5, 2.5, 'FD');

    doc.setTextColor(...ACCENT_GOLD);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(
      sanitizePdfText(
        `PREDOMINANCIA · ${dominantSuit.pt.toUpperCase()} (${dominantSuit.count} LAMINAS · ${dominantSuit.element.toUpperCase()})`
      ),
      MARGIN + 5,
      y + 6.5
    );

    doc.setTextColor(...INK_DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(domDescLines, MARGIN + 5, y + 12);
    y += boxH + 7;
  }

  // ---------------------------------------------------------------------------
  // 4. AI Analysis Section (if generated)
  // ---------------------------------------------------------------------------
  if (aiAnalysis && aiAnalysis.trim()) {
    ensureSpace(18);
    doc.setTextColor(...ACCENT_GOLD);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('ANALISE PERSONALIZADA COM IA', MARGIN, y);
    y += 2.5;
    doc.setDrawColor(...ACCENT_GOLD);
    doc.setLineWidth(0.35);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
    y += 6;

    const blocks = parseMarkdownBlocks(aiAnalysis);
    for (const block of blocks) {
      const clean = sanitizePdfText(block.text);
      if (!clean) continue;

      if (block.type === 'h') {
        ensureSpace(11);
        y += 2;
        doc.setTextColor(...ACCENT_PLUM);
        doc.setFont('times', 'bold');
        doc.setFontSize(12);
        const hLines = doc.splitTextToSize(clean, CONTENT_W);
        doc.text(hLines, MARGIN, y);
        y += hLines.length * 5.2 + 2;
      } else if (block.type === 'li') {
        doc.setTextColor(...INK_DARK);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        const liLines = doc.splitTextToSize(clean, CONTENT_W - 6);
        ensureSpace(liLines.length * 4.5 + 3);
        doc.text('·', MARGIN + 1.5, y);
        doc.text(liLines, MARGIN + 5.5, y);
        y += liLines.length * 4.5 + 2;
      } else {
        doc.setTextColor(...INK_DARK);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        const pLines = doc.splitTextToSize(clean, CONTENT_W);
        ensureSpace(pLines.length * 4.5 + 3.5);
        doc.text(pLines, MARGIN, y);
        y += pLines.length * 4.5 + 3;
      }
    }
    y += 4;
  }

  // ---------------------------------------------------------------------------
  // 5. Detailed Card-by-Card Breakdown
  // ---------------------------------------------------------------------------
  ensureSpace(24);
  doc.setTextColor(...ACCENT_GOLD);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LEITURA DETALHADA POR POSICAO', MARGIN, y);
  y += 2.5;
  doc.setDrawColor(...BORDER_SOFT);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  y += 6;

  validSlots.forEach((slot, idx) => {
    const c = slot.card;
    const suit = suitsById[c.suitId];
    const isRev = Boolean(slot.reversed);
    const activeMeaning = sanitizePdfText(
      isRev && c.reversedMeaning ? c.reversedMeaning : c.meaning || ''
    );
    const adviceTxt = c.advice ? sanitizePdfText(`Reflexão: ${c.advice}`) : '';
    const symbolTxt = c.symbolism ? sanitizePdfText(`Iconografia de Marselha: ${c.symbolism}`) : '';

    const thumbW = 16;
    const thumbH = 28.5;
    const textX = MARGIN + thumbW + 6;
    const textW = CONTENT_W - thumbW - 9;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const mLines = doc.splitTextToSize(activeMeaning, textW);
    const aLines = adviceTxt ? doc.splitTextToSize(adviceTxt, textW) : [];
    const sLines = symbolTxt ? doc.splitTextToSize(symbolTxt, textW) : [];

    const textBlockH =
      11 +
      mLines.length * 4.2 +
      (aLines.length ? aLines.length * 4.1 + 2.5 : 0) +
      (sLines.length ? sLines.length * 4.0 + 2.5 : 0);
    const itemH = Math.max(thumbH + 6, textBlockH + 6);

    ensureSpace(itemH + 4);

    // Subtle card container
    doc.setFillColor(253, 251, 247);
    doc.setDrawColor(...BORDER_SOFT);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, CONTENT_W, itemH, 2, 2, 'FD');

    // Miniature card thumbnail
    const imgObj = cardImages[idx];
    const tx = MARGIN + 3;
    const ty = y + 3;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(...(isRev ? ACCENT_CRIMSON : ACCENT_GOLD));
    doc.setLineWidth(0.25);
    doc.roundedRect(tx, ty, thumbW, thumbH, 1, 1, 'FD');
    if (imgObj?.dataUrl) {
      const pad = 0.8;
      const bw = thumbW - pad * 2;
      const bh = thumbH - pad * 2;
      const ratio = imgObj.ratio || 1.84;
      let dw = bw;
      let dh = bw * ratio;
      if (dh > bh) {
        dh = bh;
        dw = bh / ratio;
      }
      doc.addImage(
        imgObj.dataUrl,
        'JPEG',
        tx + pad + (bw - dw) / 2,
        ty + pad + (bh - dh) / 2,
        dw,
        dh,
        undefined,
        'FAST'
      );
    }

    // Position eyebrow + Card title
    let ly = y + 6.5;
    doc.setTextColor(...(isRev ? ACCENT_CRIMSON : ACCENT_GOLD));
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(
      sanitizePdfText(
        `POS ${String(idx + 1).padStart(2, '0')} · ${(slot.positionTitle || '').toUpperCase()}${
          isRev ? ' · INVERTIDA' : ''
        }`
      ),
      textX,
      ly
    );

    ly += 5;
    doc.setTextColor(...INK_DARK);
    doc.setFont('times', 'bold');
    doc.setFontSize(11.5);
    const suitLabel = suit ? `${suit.pt} · ${suit.element}` : c.suitPt || '';
    doc.text(
      sanitizePdfText(`${c.pt} (${c.name})`),
      textX,
      ly
    );

    doc.setTextColor(...INK_MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(sanitizePdfText(suitLabel), MARGIN + CONTENT_W - 3, ly, { align: 'right' });

    ly += 4.6;
    doc.setTextColor(...INK_DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(mLines, textX, ly);
    ly += mLines.length * 4.2;

    if (aLines.length > 0) {
      ly += 2;
      doc.setTextColor(...ACCENT_PLUM);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.text(aLines, textX, ly);
      ly += aLines.length * 4.1;
    }

    if (sLines.length > 0) {
      ly += 2;
      doc.setTextColor(...INK_MUTED);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.text(sLines, textX, ly);
    }

    y += itemH + 4;
  });

  // ---------------------------------------------------------------------------
  // 6. Personal Notes (if filled)
  // ---------------------------------------------------------------------------
  if (notes && notes.trim()) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const noteLines = doc.splitTextToSize(sanitizePdfText(notes.trim()), CONTENT_W - 10);
    const boxH = 14 + noteLines.length * 4.6;
    ensureSpace(boxH + 4);

    doc.setFillColor(...PANEL_CREAM);
    doc.setDrawColor(...ACCENT_GOLD);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN, y, CONTENT_W, boxH, 2.5, 2.5, 'FD');

    doc.setTextColor(...ACCENT_GOLD);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('ANOTACOES PESSOAIS', MARGIN + 5, y + 6.5);

    doc.setTextColor(...INK_DARK);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(noteLines, MARGIN + 5, y + 12);
    y += boxH + 6;
  }

  // ---------------------------------------------------------------------------
  // 7. Page Footers & Attribution on every page
  // ---------------------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...BORDER_SOFT);
    doc.setLineWidth(0.25);
    doc.line(MARGIN, FOOTER_Y - 4, PAGE_W - MARGIN, FOOTER_Y - 4);
    doc.setTextColor(...INK_MUTED);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      'Lamina · Tarot de Marselha (CBD Tarot por Yoav Ben-Dov · Conver 1760 · CC BY 3.0)',
      MARGIN,
      FOOTER_Y
    );
    doc.text(`Pagina ${p} de ${totalPages}`, PAGE_W - MARGIN, FOOTER_Y, { align: 'right' });
  }

  // ---------------------------------------------------------------------------
  // 8. Share natively (iOS/Android) or download directly
  // ---------------------------------------------------------------------------
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `lamina-${slugify(spread?.id || spread?.pt)}-${dateStamp}.pdf`;
  const pdfBlob = doc.output('blob');

  const isMobileShareDevice =
    typeof navigator !== 'undefined' &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');

  if (
    isMobileShareDevice &&
    typeof navigator.share === 'function' &&
    typeof File === 'function'
  ) {
    try {
      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
      if (!navigator.canShare || navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          files: [pdfFile],
          title: `Lâmina · ${spread?.pt || 'Tiragem de Marselha'}`,
          text: question.trim()
            ? `Tiragem "${spread?.pt}" — ${question.trim()}`
            : `Tiragem completa "${spread?.pt}" gerada no Lâmina.`,
        });
        return { shared: true, filename };
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { shared: false, canceled: true, filename };
      }
      // Fallback to direct download below
    }
  }

  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { shared: false, canceled: false, filename };
}
