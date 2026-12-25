// Instagram Story (1080x1920) PNG exporter for Lâmina — Tarot de Marselha
// Renders restored CBD Tarot de Marseille (Conver 1760) WebP scans onto an editorial midnight-navy & antique-gold canvas.

const STORY_W = 1080;
const STORY_H = 1920;

function hexToRgb(hex) {
  const clean = (hex || '#C99B3B').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 201, g: 155, b: 59 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 12) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(' ');
    if (joined.length < text.trim().length - 4) {
      let last = lines[maxLines - 1];
      while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trim();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines;
}

function loadCardImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawEditorialBackground(ctx, accentHex) {
  const rgb = hexToRgb(accentHex);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, STORY_H);
  bgGrad.addColorStop(0, '#0D1426');
  bgGrad.addColorStop(0.5, '#090D16');
  bgGrad.addColorStop(1, '#070A12');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // Warm suit atmospheric glow
  const glow = ctx.createRadialGradient(STORY_W * 0.5, STORY_H * 0.36, 40, STORY_W * 0.5, STORY_H * 0.36, 700);
  glow.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`);
  glow.addColorStop(0.55, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.08)`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // Subtle gold perimeter hairline
  ctx.strokeStyle = 'rgba(214, 174, 82, 0.32)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, STORY_W - 88, STORY_H - 88, 28);
  ctx.stroke();
}

function drawTarotCardFrame(ctx, img, card, x, y, w, h, reversed = false) {
  ctx.save();
  // Drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = '#141926';
  ctx.fill();
  ctx.restore();

  // Gold border
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 20);
  ctx.strokeStyle = 'rgba(214, 174, 82, 0.72)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner image aperture
  const pad = Math.round(w * 0.036);
  const plaqueH = Math.round(h * 0.145);
  const artX = x + pad;
  const artY = y + pad;
  const artW = w - pad * 2;
  const artH = h - pad * 2 - plaqueH;

  drawRoundedRect(ctx, artX, artY, artW, artH, 12);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#EFE5CF';
  ctx.fillRect(artX, artY, artW, artH);
  if (img) {
    if (reversed) {
      ctx.translate(artX + artW / 2, artY + artH / 2);
      ctx.rotate(Math.PI);
      ctx.drawImage(img, -artW / 2, -artH / 2, artW, artH);
    } else {
      ctx.drawImage(img, artX, artY, artW, artH);
    }
  }
  ctx.restore();

  // Plaque
  ctx.fillStyle = '#F4EFE4';
  ctx.textAlign = 'center';
  const titleFontSize = Math.max(16, Math.round(w * 0.068));
  ctx.font = `700 ${titleFontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
  ctx.fillText(card.pt, x + w / 2, artY + artH + plaqueH * 0.48, w - pad * 2.4);

  const subFontSize = Math.max(11, Math.round(w * 0.042));
  ctx.fillStyle = reversed ? '#EF8A7F' : '#D6AE52';
  ctx.font = `600 ${subFontSize}px "JetBrains Mono", monospace`;
  ctx.fillText(
    reversed ? `${card.name.toUpperCase()} · INV.` : card.name.toUpperCase(),
    x + w / 2,
    artY + artH + plaqueH * 0.82,
    w - pad * 2.4
  );
  ctx.restore();
}

function canvasToBlobResult(canvas, filename) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Falha ao exportar imagem PNG.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      resolve({ blob, url, filename });
    }, 'image/png');
  });
}

export async function generateDailyCardStory(card, suit, dateLabel = '', reversed = false) {
  const canvas = document.createElement('canvas');
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext('2d');

  drawEditorialBackground(ctx, card.hex || suit?.hex || '#C99B3B');

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D6AE52';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(`LÂMINA  //  ${(dateLabel || 'HOJE').toUpperCase()}`, STORY_W / 2, 132);

  ctx.fillStyle = '#F4EFE4';
  ctx.font = '600 62px "Fraunces", Georgia, serif';
  ctx.fillText('Lâmina do Dia', STORY_W / 2, 212);

  // Card image
  const img = await loadCardImage(card.image);
  const cardW = 460;
  const cardH = Math.round(cardW * 1.76);
  const cardX = Math.round((STORY_W - cardW) / 2);
  const cardY = 278;
  drawTarotCardFrame(ctx, img, card, cardX, cardY, cardW, cardH, reversed);

  // Meaning card
  const boxX = 88;
  const boxY = cardY + cardH + 56;
  const boxW = STORY_W - 176;
  const boxH = 540;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 24);
  ctx.fillStyle = 'rgba(17, 24, 40, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(214, 174, 82, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = reversed ? '#EF8A7F' : '#D6AE52';
  ctx.font = '700 23px "JetBrains Mono", monospace';
  ctx.fillText(
    `${card.suitPt.toUpperCase()} · ${card.element.toUpperCase()}${reversed ? ' · INVERTIDA' : ''}`,
    STORY_W / 2,
    boxY + 64
  );

  ctx.fillStyle = '#F4EFE4';
  ctx.font = '700 44px "Fraunces", Georgia, serif';
  ctx.fillText(card.pt, STORY_W / 2, boxY + 122);

  const activeMeaning = reversed && card.reversedMeaning ? card.reversedMeaning : card.meaning;
  ctx.fillStyle = '#D5CCBA';
  ctx.font = '500 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  const lines = wrapTextLines(ctx, activeMeaning, boxW - 88, 7);
  lines.forEach((line, idx) => {
    ctx.fillText(line, STORY_W / 2, boxY + 188 + idx * 44);
  });

  // Footer
  ctx.fillStyle = 'rgba(244, 239, 228, 0.56)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('LÂMINA · TAROT DE MARSELHA (CBD · CONVER 1760)', STORY_W / 2, STORY_H - 96);

  return canvasToBlobResult(canvas, `lamina-dia-${card.id}.png`);
}

export async function generateReadingStory({
  spread,
  question = '',
  slots = [],
  dominantSuit = null,
  dateLabel = '',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext('2d');

  const accent = dominantSuit?.hex || spread?.accentHex || '#C99B3B';
  drawEditorialBackground(ctx, accent);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D6AE52';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`LÂMINA  //  ${(dateLabel || 'HOJE').toUpperCase()}`, STORY_W / 2, 124);

  ctx.fillStyle = '#F4EFE4';
  ctx.font = '600 58px "Fraunces", Georgia, serif';
  ctx.fillText(spread?.pt || 'Tiragem de Marselha', STORY_W / 2, 198);

  if (question && question.trim()) {
    ctx.fillStyle = '#C8BFA9';
    ctx.font = 'italic 500 28px "Plus Jakarta Sans", sans-serif';
    const qLines = wrapTextLines(ctx, `“${question.trim()}”`, STORY_W - 180, 2);
    qLines.forEach((ln, i) => ctx.fillText(ln, STORY_W / 2, 254 + i * 38));
  }

  const revealed = slots.filter((s) => s.card);
  const imgs = await Promise.all(revealed.map((s) => loadCardImage(s.card.image)));

  const count = revealed.length;
  const cols = count <= 1 ? 1 : count <= 3 ? count : count <= 6 ? 3 : 5;
  const rows = Math.ceil(count / cols);
  const gap = count >= 6 ? 20 : 28;
  const maxGridW = STORY_W - 140;
  const cardW = Math.min(count === 1 ? 420 : count <= 3 ? 280 : count <= 6 ? 250 : 176, Math.floor((maxGridW - gap * (cols - 1)) / cols));
  const cardH = Math.round(cardW * 1.76);
  const totalGridH = rows * cardH + (rows - 1) * (gap + 18);
  const startY = Math.max(330, Math.round((STORY_H - 360 - totalGridH) / 2) + 190);

  revealed.forEach((slot, idx) => {
    const r = Math.floor(idx / cols);
    const itemsInRow = r === rows - 1 ? count - r * cols : cols;
    const rowW = itemsInRow * cardW + (itemsInRow - 1) * gap;
    const startX = Math.round((STORY_W - rowW) / 2);
    const c = idx % cols;
    const x = startX + c * (cardW + gap);
    const y = startY + r * (cardH + gap + 18);
    drawTarotCardFrame(ctx, imgs[idx], slot.card, x, y, cardW, cardH, Boolean(slot.reversed));
  });

  if (dominantSuit) {
    const pillY = STORY_H - 210;
    drawRoundedRect(ctx, 160, pillY, STORY_W - 320, 74, 37);
    ctx.fillStyle = 'rgba(17, 24, 40, 0.9)';
    ctx.fill();
    ctx.strokeStyle = dominantSuit.hex;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#F4EFE4';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Predominância: ${dominantSuit.pt} (${dominantSuit.element})`,
      STORY_W / 2,
      pillY + 46
    );
  }

  ctx.fillStyle = 'rgba(244, 239, 228, 0.56)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('LÂMINA · TAROT DE MARSELHA (CBD · CONVER 1760)', STORY_W / 2, STORY_H - 86);

  return canvasToBlobResult(canvas, `lamina-${spread?.id || 'tiragem'}.png`);
}
