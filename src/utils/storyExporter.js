// Instagram Story (1080x1920) PNG exporter for Lâmina
// Uses the starry deep-purple background (/bg-starry-purple.webp), antique-gold framing,
// large full-aspect cards (Marselha, Lilifer, Lenormand, and Prism Oracle SVG), and standardized card descriptions.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CARD_ARTWORKS } from '../data/decks/prism/cardArtworks.js';
import { extractAiSynthesis } from './aiSynthesis.js';

const STORY_W = 1080;
const STORY_H = 1920;
const STARRY_BG_URL = '/bg-starry-purple.webp';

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

function wrapTextLines(ctx, text, maxWidth, maxLines = 6) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          let last = lines[maxLines - 1];
          while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
            last = last.slice(0, -1).trim();
          }
          lines[maxLines - 1] = `${last}…`;
          return lines;
        }
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function loadImage(src) {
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

function escapeSvgText(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPrismCardSvgMarkup(card) {
  const art = CARD_ARTWORKS[card?.id];
  if (!art) return null;

  const uid = `ps${String(card.id || 'card').replace(/[^a-zA-Z0-9]/g, '')}`;
  const isLight = Boolean(art.darkText);
  const labelPrimary = isLight ? '#1A1A1C' : '#FFFFFF';
  const labelSecondary = isLight ? 'rgba(26,26,28,0.72)' : 'rgba(255,255,255,0.78)';
  const ptText = escapeSvgText(card.pt || '').toUpperCase();
  const enText = escapeSvgText(card.name || '').toUpperCase();

  const innerMarkup = renderToStaticMarkup(
    createElement(
      'g',
      { clipPath: `url(#artclip-${uid})` },
      art.backLayer ? art.backLayer(uid) : null,
      art.midLayer ? art.midLayer(uid) : null,
      art.heroLayer ? art.heroLayer(uid) : null
    )
  );

  const ptFontSize = ptText.length > 13 ? 12.5 : ptText.length > 10 ? 14 : 15.5;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="540" height="891" viewBox="0 0 200 330">` +
    `<defs>` +
    `<radialGradient id="bg-${uid}" cx="30%" cy="18%" r="92%">` +
    `<stop offset="0%" stop-color="${art.accent}" stop-opacity="0.34"/>` +
    `<stop offset="48%" stop-color="${art.bg}"/>` +
    `<stop offset="100%" stop-color="${art.bgDeep}"/>` +
    `</radialGradient>` +
    `<pattern id="dots-${uid}" width="4.6" height="4.6" patternUnits="userSpaceOnUse">` +
    `<circle cx="2.3" cy="2.3" r="0.92" fill="#FFFFFF" fill-opacity="0.62"/>` +
    `</pattern>` +
    `<clipPath id="artclip-${uid}"><rect x="14" y="14" width="172" height="252"/></clipPath>` +
    `</defs>` +
    `<rect x="0" y="0" width="200" height="330" fill="url(#bg-${uid})"/>` +
    innerMarkup +
    `<rect x="14" y="14" width="172" height="302" fill="none" stroke="#FFFFFF" stroke-width="1.9"/>` +
    `<line x1="14" y1="266" x2="186" y2="266" stroke="#FFFFFF" stroke-width="1.7"/>` +
    `<text x="100" y="290" text-anchor="middle" fill="${labelPrimary}" font-family="Plus Jakarta Sans, -apple-system, sans-serif" font-size="${ptFontSize}" font-weight="800" letter-spacing="1.1">${ptText}</text>` +
    `<text x="100" y="305" text-anchor="middle" fill="${labelSecondary}" font-family="JetBrains Mono, monospace" font-size="8.2" font-weight="600" letter-spacing="1.6">${enText}</text>` +
    `</svg>`
  );
}

async function loadCardImage(card) {
  if (!card) return null;
  if (card.deckId === 'prism' || card.renderMode === 'prism-svg' || (!card.image && CARD_ARTWORKS[card.id])) {
    try {
      const svg = renderPrismCardSvgMarkup(card);
      if (svg) {
        const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        const img = await loadImage(dataUrl);
        if (img) return img;
      }
    } catch (err) {
      console.warn('Prism Story SVG render fallback:', err);
    }
  }
  return loadImage(card.image);
}

async function drawStarryPurpleBackground(ctx) {
  const bgImg = await loadImage(STARRY_BG_URL);

  if (bgImg && bgImg.naturalWidth > 0) {
    // Cover canvas cleanly
    const scale = Math.max(STORY_W / bgImg.naturalWidth, STORY_H / bgImg.naturalHeight);
    const dw = bgImg.naturalWidth * scale;
    const dh = bgImg.naturalHeight * scale;
    const dx = (STORY_W - dw) / 2;
    const dy = (STORY_H - dh) / 2;
    ctx.drawImage(bgImg, dx, dy, dw, dh);
  } else {
    // Rich deep-purple starry fallback
    const bgGrad = ctx.createLinearGradient(0, 0, 0, STORY_H);
    bgGrad.addColorStop(0, '#220C32');
    bgGrad.addColorStop(0.5, '#2E1142');
    bgGrad.addColorStop(1, '#1A0826');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, STORY_W, STORY_H);
  }

  // Subtle dark cosmic vignette so cards & cream typography pop crisply
  const vignette = ctx.createRadialGradient(
    STORY_W * 0.5,
    STORY_H * 0.44,
    240,
    STORY_W * 0.5,
    STORY_H * 0.5,
    1180
  );
  vignette.addColorStop(0, 'rgba(30, 10, 46, 0.08)');
  vignette.addColorStop(0.65, 'rgba(20, 7, 32, 0.30)');
  vignette.addColorStop(1, 'rgba(12, 4, 20, 0.62)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // Subtle soft golden halo behind the hero card zone
  const halo = ctx.createRadialGradient(
    STORY_W * 0.5,
    STORY_H * 0.37,
    20,
    STORY_W * 0.5,
    STORY_H * 0.37,
    560
  );
  halo.addColorStop(0, 'rgba(222, 180, 92, 0.16)');
  halo.addColorStop(0.55, 'rgba(170, 118, 214, 0.06)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, STORY_W, STORY_H);

  // Elegant double antique-gold editorial border
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 189, 106, 0.42)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 38, 38, STORY_W - 76, STORY_H - 76, 30);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(226, 189, 106, 0.16)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 50, 50, STORY_W - 100, STORY_H - 100, 24);
  ctx.stroke();
  ctx.restore();
}

function drawTarotCardLarge(ctx, img, card, x, y, w, h, reversed = false, indexBadge = null) {
  ctx.save();
  // Deep shadow for floating 3D presence
  ctx.shadowColor = 'rgba(8, 2, 16, 0.72)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, x, y, w, h, Math.round(w * 0.045));
  ctx.fillStyle = '#1B1026';
  ctx.fill();
  ctx.restore();

  // Antique gold outer stroke
  ctx.save();
  const radius = Math.round(w * 0.045);
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = reversed ? 'rgba(239, 138, 127, 0.82)' : 'rgba(226, 189, 106, 0.85)';
  ctx.lineWidth = w > 300 ? 3.5 : 2.5;
  ctx.stroke();

  // Inner white full-card art window (preserves exact CBD Tarot proportions with object-fit: contain)
  const pad = Math.max(6, Math.round(w * 0.026));
  const artX = x + pad;
  const artY = y + pad;
  const artW = w - pad * 2;
  const artH = h - pad * 2;

  const isPrism = card?.deckId === 'prism' || card?.renderMode === 'prism-svg';
  const prismArt = isPrism ? CARD_ARTWORKS[card?.id] : null;
  drawRoundedRect(ctx, artX, artY, artW, artH, Math.max(8, radius - 4));
  ctx.save();
  ctx.clip();
  ctx.fillStyle = isPrism ? prismArt?.bgDeep || card?.hex || '#141221' : '#FFFFFF';
  ctx.fillRect(artX, artY, artW, artH);

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = artW / artH;
    let drawW = artW;
    let drawH = artH;
    if (imgRatio > boxRatio) {
      drawW = artW;
      drawH = artW / imgRatio;
    } else {
      drawH = artH;
      drawW = artH * imgRatio;
    }
    const drawX = artX + (artW - drawW) / 2;
    const drawY = artY + (artH - drawH) / 2;

    if (reversed) {
      ctx.translate(artX + artW / 2, artY + artH / 2);
      ctx.rotate(Math.PI);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }
  }
  ctx.restore();

  // Optional subtle numeric corner badge for multi-card spreads
  if (indexBadge !== null) {
    const badgeR = Math.max(16, Math.round(w * 0.082));
    const bx = x + badgeR + 8;
    const by = y + badgeR + 8;
    ctx.beginPath();
    ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(26, 10, 40, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 189, 106, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#F7F1E5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(badgeR * 0.95)}px "JetBrains Mono", monospace`;
    ctx.fillText(String(indexBadge), bx, by + 1);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
}

function drawGlassPanel(ctx, x, y, w, h, radius = 26) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = 'rgba(22, 9, 36, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 189, 106, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawAiSynthesisBanner(ctx, excerpt, x, y, w, h) {
  if (!excerpt) return;
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 22);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, 'rgba(54, 34, 14, 0.88)');
  grad.addColorStop(1, 'rgba(28, 13, 44, 0.90)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 189, 106, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C97A';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('✦  SÍNTESE & CONCLUSÃO DA IA', x + w / 2, y + 34);

  ctx.fillStyle = '#F7F1E5';
  ctx.font = '500 23px "Plus Jakarta Sans", -apple-system, sans-serif';
  const lines = wrapTextLines(ctx, excerpt, w - 64, 3);
  const startY = lines.length <= 2 ? y + 74 : y + 66;
  const lineStep = lines.length <= 2 ? 32 : 29;
  lines.forEach((line, idx) => {
    ctx.fillText(line, x + w / 2, startY + idx * lineStep);
  });
  ctx.restore();
}

function drawFooter(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(247, 241, 229, 0.68)';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.fillText('LÂMINA  ·  TAROT DE MARSELHA (CONVER 1760)', STORY_W / 2, STORY_H - 78);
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

function getShortMeaning(card, reversed = false) {
  const raw = reversed && card?.reversedMeaning ? card.reversedMeaning : card?.meaning || '';
  return raw.trim();
}

export async function generateDailyCardStory(card, suit, dateLabel = '', reversed = false) {
  const canvas = document.createElement('canvas');
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext('2d');

  await drawStarryPurpleBackground(ctx);

  // Compact editorial header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E2BD6A';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`LÂMINA  ·  ${(dateLabel || 'HOJE').toUpperCase()}`, STORY_W / 2, 118);

  ctx.fillStyle = '#F7F1E5';
  ctx.font = '700 62px "Fraunces", Georgia, serif';
  ctx.fillText('Lâmina do Dia', STORY_W / 2, 196);

  // Giant hero card (exact CBD proportion ~1:1.88 inside frame)
  const img = await loadImage(card.image);
  const cardW = 524;
  const cardH = 984;
  const cardX = Math.round((STORY_W - cardW) / 2);
  const cardY = 236;
  drawTarotCardLarge(ctx, img, card, cardX, cardY, cardW, cardH, reversed);

  // Standardized description panel directly below (tight vertical rhythm)
  const boxX = 76;
  const boxY = cardY + cardH + 38;
  const boxW = STORY_W - 152;
  const boxH = 522;
  drawGlassPanel(ctx, boxX, boxY, boxW, boxH, 26);

  ctx.textAlign = 'center';
  ctx.fillStyle = reversed ? '#F49D94' : '#E2BD6A';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  const suitMeta = `${(card.suitPt || suit?.pt || '').toUpperCase()}  ·  ${(card.element || suit?.element || '').toUpperCase()}${reversed ? '  ·  INVERTIDA' : ''}`;
  ctx.fillText(suitMeta, STORY_W / 2, boxY + 58);

  ctx.fillStyle = '#F7F1E5';
  ctx.font = '700 50px "Fraunces", Georgia, serif';
  const cardTitle = card.arcana === 'major' && card.numeral ? `${card.numeral} · ${card.pt}` : card.pt;
  ctx.fillText(cardTitle, STORY_W / 2, boxY + 122, boxW - 72);

  // Subtle divider line
  ctx.strokeStyle = 'rgba(226, 189, 106, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(STORY_W / 2 - 90, boxY + 148);
  ctx.lineTo(STORY_W / 2 + 90, boxY + 148);
  ctx.stroke();

  const meaning = getShortMeaning(card, reversed);
  ctx.fillStyle = '#E8DFCF';
  ctx.font = '500 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  const lines = wrapTextLines(ctx, meaning, boxW - 88, 6);
  lines.forEach((line, idx) => {
    ctx.fillText(line, STORY_W / 2, boxY + 206 + idx * 44);
  });

  if (card.advice && lines.length <= 5) {
    ctx.fillStyle = '#E2BD6A';
    ctx.font = '600 24px "Plus Jakarta Sans", -apple-system, sans-serif';
    const adviceLines = wrapTextLines(ctx, `“${card.advice}”`, boxW - 96, 2);
    const startAdviceY = boxY + 206 + lines.length * 44 + 14;
    adviceLines.forEach((line, idx) => {
      if (startAdviceY + idx * 34 < boxY + boxH - 22) {
        ctx.fillText(line, STORY_W / 2, startAdviceY + idx * 34);
      }
    });
  }

  drawFooter(ctx, card?.deckId);
  return canvasToBlobResult(canvas, `lamina-dia-${card.id}.png`);
}

export async function generateReadingStory({
  spread,
  question = '',
  slots = [],
  dominantSuit = null,
  dateLabel = '',
  aiAnalysis = '',
}) {
  const validSlots = slots.filter((s) => s && s.card);
  const aiSynthesisExcerpt = extractAiSynthesis(aiAnalysis).storyExcerpt || '';

  if (validSlots.length === 1 && !question.trim() && !aiSynthesisExcerpt) {
    return generateDailyCardStory(
      validSlots[0].card,
      dominantSuit,
      dateLabel,
      Boolean(validSlots[0].reversed)
    );
  }

  const canvas = document.createElement('canvas');
  canvas.width = STORY_W;
  canvas.height = STORY_H;
  const ctx = canvas.getContext('2d');

  await drawStarryPurpleBackground(ctx);

  const count = validSlots.length;
  const deckId = validSlots[0]?.card?.deckId || spread?.deckTag || 'marselha';
  const images = await Promise.all(validSlots.map((s) => loadCardImage(s.card)));
  const synthH = aiSynthesisExcerpt ? 156 : 0;
  const synthGap = aiSynthesisExcerpt ? 18 : 0;
  const synthY = STORY_H - 114 - synthH;
  const contentBottomY = aiSynthesisExcerpt ? synthY - synthGap : STORY_H - 118;

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E2BD6A';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(
    `LÂMINA  ·  ${(dateLabel || 'HOJE').toUpperCase()}  ·  ${count} ${count === 1 ? 'LÂMINA' : 'LÂMINAS'}`,
    STORY_W / 2,
    112
  );

  ctx.fillStyle = '#F7F1E5';
  ctx.font = `700 ${count > 5 ? 48 : 54}px "Fraunces", Georgia, serif`;
  ctx.fillText(spread?.pt || 'Tiragem de Marselha', STORY_W / 2, 178, STORY_W - 140);

  let cursorY = 208;
  const trimmedQ = (question || '').trim();
  if (trimmedQ) {
    ctx.fillStyle = '#DCD1E6';
    ctx.font = 'italic 500 25px "Fraunces", Georgia, serif';
    const qLines = wrapTextLines(ctx, `“${trimmedQ}”`, STORY_W - 160, 2);
    qLines.forEach((line, i) => {
      ctx.fillText(line, STORY_W / 2, cursorY + 14 + i * 34);
    });
    cursorY += qLines.length * 34 + 26;
  } else {
    cursorY += 16;
  }

  // LAYOUT M: Mandala dos Doze Meses (12 months in clock ring + large 13th Year card in center)
  if ((spread?.layout === 'mandala-clock' || spread?.id === 'mandala-doze-meses') && count >= 13) {
    const monthLabels = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
    const wheelCenterX = STORY_W / 2;
    const wheelRadius = 382;
    const outerW = 94;
    const outerH = Math.round(outerW * 1.82); // 171px
    const wheelCenterY = cursorY + wheelRadius + Math.round(outerH / 2) + 8;

    // Decorative golden sun-clock ring behind the cards
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 189, 106, 0.26)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(wheelCenterX, wheelCenterY, wheelRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(226, 189, 106, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wheelCenterX, wheelCenterY, 212, 0, Math.PI * 2);
    ctx.stroke();

    for (let rIdx = 0; rIdx < 24; rIdx += 1) {
      const a = (rIdx * 15 * Math.PI) / 180;
      const rIn = 212;
      const rOut = rIdx % 2 === 0 ? 276 : 244;
      ctx.strokeStyle = rIdx % 2 === 0 ? 'rgba(226, 189, 106, 0.42)' : 'rgba(226, 189, 106, 0.2)';
      ctx.lineWidth = rIdx % 2 === 0 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.moveTo(wheelCenterX + rIn * Math.cos(a), wheelCenterY + rIn * Math.sin(a));
      ctx.lineTo(wheelCenterX + rOut * Math.cos(a), wheelCenterY + rOut * Math.sin(a));
      ctx.stroke();
    }
    ctx.restore();

    // 12 outer month cards (JAN at 1h ... DEZ at 12h)
    for (let i = 0; i < 12; i += 1) {
      const hour = i + 1;
      const angleRad = ((hour * 30 - 90) * Math.PI) / 180;
      const cx = wheelCenterX + wheelRadius * Math.cos(angleRad);
      const cy = wheelCenterY + wheelRadius * Math.sin(angleRad);
      const cardX = Math.round(cx - outerW / 2);
      const cardY = Math.round(cy - outerH / 2);
      const slot = validSlots[i];
      drawTarotCardLarge(ctx, images[i], slot.card, cardX, cardY, outerW, outerH, Boolean(slot.reversed));

      // Crisp month label pill directly beneath each month card
      const pillW = 64;
      const pillH = 26;
      const pillX = Math.round(cx - pillW / 2);
      const pillY = cardY + outerH - 12;
      ctx.save();
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 13);
      ctx.fillStyle = 'rgba(24, 9, 38, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 189, 106, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#F7F1E5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText(monthLabels[i], cx, pillY + pillH / 2 + 1);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    }

    // 13th Center Card (Carta do Ano)
    const centerSlot = validSlots[12];
    const centerW = 200;
    const centerH = Math.round(centerW * 1.84); // 368px
    const centerX = Math.round(wheelCenterX - centerW / 2);
    const centerY = Math.round(wheelCenterY - centerH / 2);
    drawTarotCardLarge(
      ctx,
      images[12],
      centerSlot.card,
      centerX,
      centerY,
      centerW,
      centerH,
      Boolean(centerSlot.reversed)
    );

    // Golden "CARTA DO ANO" badge anchored at bottom of central card
    const yearPillW = 148;
    const yearPillH = 30;
    const yearPillX = Math.round(wheelCenterX - yearPillW / 2);
    const yearPillY = centerY + centerH - 14;
    ctx.save();
    drawRoundedRect(ctx, yearPillX, yearPillY, yearPillW, yearPillH, 15);
    ctx.fillStyle = '#E2BD6A';
    ctx.fill();
    ctx.fillStyle = '#18100A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 15px "JetBrains Mono", monospace';
    ctx.fillText('✦ CARTA DO ANO', wheelCenterX, yearPillY + yearPillH / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();

    // Bottom glass panel: Year Card summary + 3x4 compact month legend
    const panelX = 68;
    const panelY = wheelCenterY + wheelRadius + Math.round(outerH / 2) + 34;
    const panelW = STORY_W - 136;
    const panelH = Math.max(240, contentBottomY - panelY);
    drawGlassPanel(ctx, panelX, panelY, panelW, panelH, 24);

    // Year Card header & brief meaning
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E2BD6A';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText(
      `13ª CARTA · CENTRO DO ANO${centerSlot.reversed ? ' · INVERTIDA' : ''}`,
      STORY_W / 2,
      panelY + 38
    );

    ctx.fillStyle = '#F7F1E5';
    ctx.font = '700 32px "Fraunces", Georgia, serif';
    ctx.fillText(centerSlot.card.pt, STORY_W / 2, panelY + 78, panelW - 60);

    ctx.fillStyle = '#E2D8C8';
    ctx.font = '500 21px "Plus Jakarta Sans", -apple-system, sans-serif';
    const yearLines = wrapTextLines(ctx, getShortMeaning(centerSlot.card, centerSlot.reversed), panelW - 76, 2);
    yearLines.forEach((line, lIdx) => {
      ctx.fillText(line, STORY_W / 2, panelY + 112 + lIdx * 28);
    });

    // Divider line
    const gridTopY = panelY + 124 + yearLines.length * 28;
    ctx.strokeStyle = 'rgba(226, 189, 106, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(panelX + 34, gridTopY);
    ctx.lineTo(panelX + panelW - 34, gridTopY);
    ctx.stroke();

    // 3 columns x 4 rows compact month legend
    const colsM = 3;
    const rowsM = 4;
    const gridPadX = 32;
    const gridColGap = 18;
    const gridColW = (panelW - gridPadX * 2 - gridColGap * (colsM - 1)) / colsM;
    const gridAvailH = panelY + panelH - 18 - (gridTopY + 14);
    const gridRowH = Math.max(44, gridAvailH / rowsM);

    for (let i = 0; i < 12; i += 1) {
      const col = Math.floor(i / rowsM);
      const row = i % rowsM;
      const gx = panelX + gridPadX + col * (gridColW + gridColGap);
      const gy = gridTopY + 18 + row * gridRowH;
      const slot = validSlots[i];

      ctx.textAlign = 'left';
      ctx.fillStyle = '#E2BD6A';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText(monthLabels[i], gx, gy + 24);

      ctx.fillStyle = '#F7F1E5';
      ctx.font = '600 20px "Plus Jakarta Sans", -apple-system, sans-serif';
      const cardName = `${slot.card.pt}${slot.reversed ? ' ↓' : ''}`;
      ctx.fillText(cardName, gx + 54, gy + 24, gridColW - 56);
    }

    if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
    return canvasToBlobResult(canvas, 'lamina-mandala-doze-meses.png');
  }

  // LAYOUT F: Leitura em Funil (3 big cards + 5-layer inverted funnel summary)
  if ((spread?.layout === 'funnel' || spread?.id === 'leitura-em-funil') && count >= 3) {
    const gap = 24;
    const cardW = 294;
    const cardH = Math.round(cardW * 1.84); // 541px
    const topCards = validSlots.slice(0, 3);
    const totalW = 3 * cardW + 2 * gap;
    const startX = Math.round((STORY_W - totalW) / 2);

    topCards.forEach((slot, idx) => {
      drawTarotCardLarge(
        ctx,
        images[idx],
        slot.card,
        startX + idx * (cardW + gap),
        cursorY,
        cardW,
        cardH,
        Boolean(slot.reversed),
        idx + 1
      );
    });

    // Build 5 concise funnel layer summaries from the drawn cards
    const storyArc = topCards
      .map((s) => s.card.keywords?.[0] || s.card.pt)
      .join('  →  ');
    const majorCount = topCards.filter((s) => s.card.suitId === 'major').length;
    const weightText =
      majorCount === 3
        ? '3 Arcanos Maiores · Grande fase da vida'
        : majorCount >= 1
        ? `${majorCount} Maior${majorCount > 1 ? 'es' : ''} · ${3 - majorCount} Menor${3 - majorCount > 1 ? 'es' : ''}`
        : '3 Arcanos Menores · Ação prática imediata';
    const cardNamesLine = topCards
      .map((s) => `${s.card.pt}${s.reversed ? ' ↓' : ''}`)
      .join('  ·  ');
    const detailText =
      topCards[0].card.symbolism ||
      getShortMeaning(topCards[0].card, topCards[0].reversed);

    const funnelTopY = cursorY + cardH + 40;
    const funnelBottomY = contentBottomY;
    const funnelH = funnelBottomY - funnelTopY;
    const bandCount = 5;
    const bandGap = 10;
    const bandH = (funnelH - bandGap * (bandCount - 1)) / bandCount;
    const maxW = STORY_W - 132;
    const minW = 420;

    const layers = [
      { num: '1', label: 'CLIMA', body: cardNamesLine },
      { num: '2', label: 'HISTÓRIA', body: storyArc },
      { num: '3', label: 'PAPÉIS', body: 'Quem age e quem só fica? Qual é você agora?' },
      { num: '4', label: 'PESO', body: weightText },
      { num: '5', label: 'DETALHE', body: detailText },
    ];

    layers.forEach((layer, idx) => {
      const yTop = funnelTopY + idx * (bandH + bandGap);
      const yBot = yTop + bandH;
      const tTop = idx / bandCount;
      const tBot = (idx + 1) / bandCount;
      const wTop = maxW - (maxW - minW) * tTop;
      const wBot = maxW - (maxW - minW) * tBot;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(STORY_W / 2 - wTop / 2, yTop);
      ctx.lineTo(STORY_W / 2 + wTop / 2, yTop);
      ctx.lineTo(STORY_W / 2 + wBot / 2, yBot);
      ctx.lineTo(STORY_W / 2 - wBot / 2, yBot);
      ctx.closePath();
      ctx.fillStyle = idx === 4 ? 'rgba(184, 51, 42, 0.36)' : 'rgba(22, 9, 36, 0.80)';
      ctx.fill();
      ctx.strokeStyle = idx === 4 ? 'rgba(232, 130, 120, 0.72)' : 'rgba(226, 189, 106, 0.42)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const usableW = Math.max(260, wBot - 44);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E2BD6A';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(`0${layer.num} · ${layer.label}`, STORY_W / 2, yTop + 34);

      ctx.fillStyle = '#F7F1E5';
      ctx.font = idx <= 1 ? '700 26px "Fraunces", Georgia, serif' : '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      const lines = wrapTextLines(ctx, layer.body, usableW, 2);
      lines.forEach((line, lIdx) => {
        ctx.fillText(line, STORY_W / 2, yTop + 72 + lIdx * 30);
      });
      ctx.restore();
    });

    if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
    return canvasToBlobResult(canvas, 'lamina-leitura-em-funil.png');
  }

  // LAYOUT A: 1 Card Spread with Question
  if (count === 1) {
    const slot = validSlots[0];
    const cardW = 500;
    const cardH = 938;
    const cardX = Math.round((STORY_W - cardW) / 2);
    drawTarotCardLarge(ctx, images[0], slot.card, cardX, cursorY, cardW, cardH, Boolean(slot.reversed));

    const boxX = 76;
    const boxY = cursorY + cardH + 34;
    const boxW = STORY_W - 152;
    const boxH = Math.max(260, contentBottomY - boxY);
    drawGlassPanel(ctx, boxX, boxY, boxW, boxH, 26);

    ctx.textAlign = 'center';
    ctx.fillStyle = slot.reversed ? '#F49D94' : '#E2BD6A';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(
      `${(slot.positionTitle || 'LÂMINA').toUpperCase()}${slot.reversed ? ' · INVERTIDA' : ''}`,
      STORY_W / 2,
      boxY + 54,
      boxW - 64
    );

    ctx.fillStyle = '#F7F1E5';
    ctx.font = '700 46px "Fraunces", Georgia, serif';
    ctx.fillText(slot.card.pt, STORY_W / 2, boxY + 112, boxW - 64);

    ctx.fillStyle = '#E8DFCF';
    ctx.font = '500 28px "Plus Jakarta Sans", -apple-system, sans-serif';
    const maxSingleLines = boxH >= 360 ? 5 : boxH >= 300 ? 3 : 2;
    const mLines = wrapTextLines(ctx, getShortMeaning(slot.card, slot.reversed), boxW - 84, maxSingleLines);
    mLines.forEach((line, idx) => {
      ctx.fillText(line, STORY_W / 2, boxY + 168 + idx * 42);
    });

    if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
    return canvasToBlobResult(canvas, `lamina-${spread?.id || 'tiragem'}.png`);
  }

  // LAYOUT B: 2–3 Cards (Big Side-by-Side Cards + Rich 3-Row Descriptions)
  if (count <= 3) {
    const gap = 26;
    const cardW = count === 2 ? 360 : 296;
    const cardH = Math.round(cardW * 1.88);
    const totalW = count * cardW + (count - 1) * gap;
    const startX = Math.round((STORY_W - totalW) / 2);

    validSlots.forEach((slot, idx) => {
      const cx = startX + idx * (cardW + gap);
      drawTarotCardLarge(ctx, images[idx], slot.card, cx, cursorY, cardW, cardH, Boolean(slot.reversed), idx + 1);
    });

    const listX = 72;
    const listY = cursorY + cardH + 36;
    const listW = STORY_W - 144;
    const availH = contentBottomY - listY;
    const rowGap = 16;
    const rowH = Math.floor((availH - rowGap * (count - 1)) / count);

    validSlots.forEach((slot, idx) => {
      const ry = listY + idx * (rowH + rowGap);
      drawGlassPanel(ctx, listX, ry, listW, rowH, 22);

      const innerX = listX + 34;
      const textW = listW - 68;
      ctx.textAlign = 'left';

      ctx.fillStyle = slot.reversed ? '#F49D94' : '#E2BD6A';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(
        `0${idx + 1}  ·  ${(slot.positionTitle || '').toUpperCase()}${slot.reversed ? '  ·  INVERTIDA' : ''}`,
        innerX,
        ry + 40,
        textW
      );

      ctx.fillStyle = '#F7F1E5';
      ctx.font = '700 32px "Fraunces", Georgia, serif';
      ctx.fillText(slot.card.pt, innerX, ry + 84, textW);

      ctx.fillStyle = '#E8DFCF';
      ctx.font = '500 24px "Plus Jakarta Sans", -apple-system, sans-serif';
      const maxDescLines = rowH > 235 ? 4 : rowH > 190 ? 3 : 2;
      const lines = wrapTextLines(ctx, getShortMeaning(slot.card, slot.reversed), textW, maxDescLines);
      lines.forEach((line, lIdx) => {
        ctx.fillText(line, innerX, ry + 124 + lIdx * 33);
      });
    });

    if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
    return canvasToBlobResult(canvas, `lamina-${spread?.id || 'tiragem'}.png`);
  }

  // LAYOUT C: 4–5 Cards (2 top + 2/3 bottom Large Cards + Clean 5-Row Summary Panel)
  if (count <= 5) {
    const topCount = 2;
    const botCount = count - topCount;
    const cardW = 216;
    const cardH = Math.round(cardW * 1.86);
    const gapX = 28;
    const gapY = 20;

    const topTotalW = topCount * cardW + (topCount - 1) * gapX;
    const topStartX = Math.round((STORY_W - topTotalW) / 2);
    for (let i = 0; i < topCount; i += 1) {
      drawTarotCardLarge(
        ctx,
        images[i],
        validSlots[i].card,
        topStartX + i * (cardW + gapX),
        cursorY,
        cardW,
        cardH,
        Boolean(validSlots[i].reversed),
        i + 1
      );
    }

    const botY = cursorY + cardH + gapY;
    const botTotalW = botCount * cardW + (botCount - 1) * gapX;
    const botStartX = Math.round((STORY_W - botTotalW) / 2);
    for (let i = 0; i < botCount; i += 1) {
      const slotIdx = topCount + i;
      drawTarotCardLarge(
        ctx,
        images[slotIdx],
        validSlots[slotIdx].card,
        botStartX + i * (cardW + gapX),
        botY,
        cardW,
        cardH,
        Boolean(validSlots[slotIdx].reversed),
        slotIdx + 1
      );
    }

    const panelX = 72;
    const panelY = botY + cardH + 30;
    const panelW = STORY_W - 144;
    const panelH = contentBottomY - panelY;
    drawGlassPanel(ctx, panelX, panelY, panelW, panelH, 24);

    const padY = 24;
    const innerH = panelH - padY * 2;
    const rowH = innerH / count;

    validSlots.forEach((slot, idx) => {
      const ry = panelY + padY + idx * rowH;
      if (idx > 0) {
        ctx.strokeStyle = 'rgba(226, 189, 106, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(panelX + 28, ry);
        ctx.lineTo(panelX + panelW - 28, ry);
        ctx.stroke();
      }

      const innerX = panelX + 30;
      const textW = panelW - 60;
      ctx.textAlign = 'left';

      ctx.fillStyle = slot.reversed ? '#F49D94' : '#E2BD6A';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      const headLabel = `0${idx + 1} · ${slot.positionTitle}${slot.reversed ? ' (INV.)' : ''}`;
      ctx.fillText(headLabel.toUpperCase(), innerX, ry + 30, textW);

      ctx.fillStyle = '#F7F1E5';
      ctx.font = '700 26px "Fraunces", Georgia, serif';
      ctx.fillText(slot.card.pt, innerX, ry + 62, textW);

      ctx.fillStyle = '#DFD5C4';
      ctx.font = '500 21px "Plus Jakarta Sans", -apple-system, sans-serif';
      const maxL = rowH >= 122 ? 2 : 1;
      const lines = wrapTextLines(ctx, getShortMeaning(slot.card, slot.reversed), textW, maxL);
      lines.forEach((line, lIdx) => {
        ctx.fillText(line, innerX, ry + 92 + lIdx * 27);
      });
    });

    if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
    return canvasToBlobResult(canvas, `lamina-${spread?.id || 'tiragem'}.png`);
  }

  // LAYOUT D: 6–12 Cards (e.g. Cruz Celta: 2 rows x 5 crisp cards + 2-column summary)
  const cols = 5;
  const rows = Math.ceil(count / cols);
  const gapX = 18;
  const gapY = 18;
  const cardW = 174;
  const cardH = Math.round(cardW * 1.86);
  const gridTotalW = cols * cardW + (cols - 1) * gapX;
  const gridStartX = Math.round((STORY_W - gridTotalW) / 2);

  validSlots.slice(0, 10).forEach((slot, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const cx = gridStartX + c * (cardW + gapX);
    const cy = cursorY + r * (cardH + gapY);
    drawTarotCardLarge(ctx, images[idx], slot.card, cx, cy, cardW, cardH, Boolean(slot.reversed), idx + 1);
  });

  const gridBottomY = cursorY + Math.min(rows, 2) * (cardH + gapY) - gapY;
  const panelX = 68;
  const panelY = gridBottomY + 28;
  const panelW = STORY_W - 136;
  const panelH = contentBottomY - panelY;
  drawGlassPanel(ctx, panelX, panelY, panelW, panelH, 24);

  const displaySlots = validSlots.slice(0, 10);
  const half = Math.ceil(displaySlots.length / 2);
  const colGap = 28;
  const colW = (panelW - 60 - colGap) / 2;
  const padY = 24;
  const cellH = (panelH - padY * 2) / half;

  displaySlots.forEach((slot, idx) => {
    const colIdx = idx < half ? 0 : 1;
    const rowIdx = colIdx === 0 ? idx : idx - half;
    const cx = panelX + 30 + colIdx * (colW + colGap);
    const cy = panelY + padY + rowIdx * cellH;

    if (rowIdx > 0) {
      ctx.strokeStyle = 'rgba(226, 189, 106, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + colW, cy);
      ctx.stroke();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = slot.reversed ? '#F49D94' : '#E2BD6A';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText(
      `${String(idx + 1).padStart(2, '0')} · ${(slot.positionTitle || '').toUpperCase()}`,
      cx,
      cy + 26,
      colW
    );

    ctx.fillStyle = '#F7F1E5';
    ctx.font = '700 24px "Fraunces", Georgia, serif';
    ctx.fillText(
      `${slot.card.pt}${slot.reversed ? ' (Inv.)' : ''}`,
      cx,
      cy + 56,
      colW
    );

    ctx.fillStyle = '#DFD5C4';
    ctx.font = '500 19px "Plus Jakarta Sans", -apple-system, sans-serif';
    const lines = wrapTextLines(ctx, getShortMeaning(slot.card, slot.reversed), colW, 2);
    lines.forEach((line, lIdx) => {
      ctx.fillText(line, cx, cy + 84 + lIdx * 24);
    });
  });

  if (aiSynthesisExcerpt) {
    drawAiSynthesisBanner(ctx, aiSynthesisExcerpt, 72, synthY, STORY_W - 144, synthH);
  }
  drawFooter(ctx, deckId);
  return canvasToBlobResult(canvas, `lamina-${spread?.id || 'tiragem'}.png`);
}
