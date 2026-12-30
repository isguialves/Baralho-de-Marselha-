import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let firebaseAppletConfig = {};
try {
  const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    firebaseAppletConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
} catch {
  firebaseAppletConfig = {};
}

const FIREBASE_PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId || 'reliable-particle-5g33w';
const FIRESTORE_DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID || firebaseAppletConfig.firestoreDatabaseId || 'lamina-tarot-db';
const DAILY_AI_LIMIT = Math.max(1, Number(process.env.DAILY_AI_LIMIT || 10));

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedCerts = { map: null, expiresAt: 0 };

async function getGooglePublicCerts() {
  if (cachedCerts.map && Date.now() < cachedCerts.expiresAt) {
    return cachedCerts.map;
  }
  const res = await fetch(GOOGLE_CERTS_URL, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Certs fetch HTTP ${res.status}`);
  const cc = res.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cc);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  const map = await res.json();
  cachedCerts = {
    map,
    expiresAt: Date.now() + Math.max(300, maxAgeSec - 60) * 1000,
  };
  return map;
}

function decodeBase64UrlJson(segment) {
  const raw = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(raw);
}

async function verifyFirebaseIdToken(idToken) {
  if (!idToken || typeof idToken !== 'string') return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = decodeBase64UrlJson(headerB64);
    payload = decodeBase64UrlJson(payloadB64);
  } catch {
    return null;
  }

  if (header?.alg !== 'RS256' || !header?.kid) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload?.exp !== 'number' || payload.exp <= nowSec) return null;
  if (typeof payload?.iat !== 'number' || payload.iat > nowSec + 300) return null;
  if (payload?.aud !== FIREBASE_PROJECT_ID) return null;
  if (payload?.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
  if (typeof payload?.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 128) return null;

  let certs = await getGooglePublicCerts();
  let cert = certs?.[header.kid];
  if (!cert) {
    cachedCerts = { map: null, expiresAt: 0 };
    certs = await getGooglePublicCerts();
    cert = certs?.[header.kid];
  }
  if (!cert) return null;

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const sigBuf = Buffer.from(sigB64, 'base64url');
  if (!verifier.verify(cert, sigBuf)) return null;

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : '',
  };
}

function getBrazilDateKey() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

let cachedMetadataToken = { token: '', expiresAt: 0 };

async function getCloudRunAccessToken() {
  if (!process.env.K_SERVICE) return '';
  if (cachedMetadataToken.token && Date.now() < cachedMetadataToken.expiresAt) {
    return cachedMetadataToken.token;
  }
  try {
    const res = await fetch(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      {
        headers: { 'Metadata-Flavor': 'Google' },
        signal: AbortSignal.timeout(2500),
      }
    );
    if (!res.ok) return '';
    const data = await res.json();
    if (data?.access_token) {
      cachedMetadataToken = {
        token: data.access_token,
        expiresAt: Date.now() + Math.max(60, Number(data.expires_in || 300) - 60) * 1000,
      };
      return data.access_token;
    }
  } catch {
    // Not on GCP metadata server
  }
  return '';
}

const memoryAiUsage = new Map();
const inFlightAiByKey = new Map();

function buildQuotaResult(used, dateKey) {
  const safeUsed = Math.max(0, Number(used) || 0);
  return {
    used: safeUsed,
    limit: DAILY_AI_LIMIT,
    remaining: Math.max(0, DAILY_AI_LIMIT - safeUsed),
    dateKey,
  };
}

async function readDailyAiUsage(uid) {
  const dateKey = getBrazilDateKey();
  const docKey = `${uid}_${dateKey}`;
  const memCount = memoryAiUsage.get(docKey);

  const accessToken = await getCloudRunAccessToken();
  if (accessToken) {
    try {
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FIREBASE_PROJECT_ID)}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents/tarotAiUsage/${encodeURIComponent(docKey)}`;
      const res = await fetch(docUrl, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const doc = await res.json();
        const remoteUsed = Number(doc?.fields?.count?.integerValue || 0);
        const merged = Math.max(remoteUsed, memCount || 0);
        memoryAiUsage.set(docKey, merged);
        return buildQuotaResult(merged, dateKey);
      }
      if (res.status === 404) {
        const localVal = memCount || 0;
        memoryAiUsage.set(docKey, localVal);
        return buildQuotaResult(localVal, dateKey);
      }
    } catch (err) {
      console.warn('[ai-quota] Firestore read fallback:', err instanceof Error ? err.message : String(err));
    }
  }

  return buildQuotaResult(memCount || 0, dateKey);
}

async function recordDailyAiUsage(uid, previousUsed, cost = 1) {
  const safeCost = Math.max(1, Number(cost) || 1);
  const dateKey = getBrazilDateKey();
  const docKey = `${uid}_${dateKey}`;
  const nextUsed = Math.max((memoryAiUsage.get(docKey) || 0) + safeCost, (previousUsed || 0) + safeCost);
  memoryAiUsage.set(docKey, nextUsed);

  // Prune old date keys from memory map occasionally
  if (memoryAiUsage.size > 500) {
    for (const k of memoryAiUsage.keys()) {
      if (!k.endsWith(`_${dateKey}`)) memoryAiUsage.delete(k);
    }
  }

  const accessToken = await getCloudRunAccessToken();
  if (accessToken) {
    try {
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(FIREBASE_PROJECT_ID)}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents/tarotAiUsage/${encodeURIComponent(docKey)}`;
      await fetch(docUrl, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          fields: {
            uid: { stringValue: uid },
            dateKey: { stringValue: dateKey },
            count: { integerValue: String(nextUsed) },
            updatedAt: { stringValue: new Date().toISOString() },
          },
        }),
      });
    } catch (err) {
      console.warn('[ai-quota] Firestore write fallback:', err instanceof Error ? err.message : String(err));
    }
  }

  return buildQuotaResult(nextUsed, dateKey);
}

async function resolveAiRequestAuth(req, { cost = 1 } = {}) {
  const safeCost = Math.max(1, Number(cost) || 1);
  const headerKey =
    typeof req.headers['x-gemini-api-key'] === 'string'
      ? req.headers['x-gemini-api-key'].trim()
      : '';
  if (headerKey) {
    return {
      ok: true,
      apiKey: headerKey,
      usingServerKey: false,
      user: null,
      quota: null,
      releaseQuota: () => {},
    };
  }

  const serverKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!serverKey) {
    return {
      ok: false,
      status: 400,
      body: {
        error:
          'Chave da API do Gemini não configurada. Adicione sua chave gratuita do Google AI Studio em Conta & Ajustes.',
        code: 'MISSING_API_KEY',
      },
    };
  }

  const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const verified = await verifyFirebaseIdToken(bearerToken).catch(() => null);
  if (!verified) {
    return {
      ok: false,
      status: 401,
      body: {
        error: 'Entre com sua conta Google e autorize o uso da IA integrada para continuar.',
        code: 'AUTH_REQUIRED',
      },
    };
  }

  const quota = await readDailyAiUsage(verified.uid);
  const docKey = `${verified.uid}_${quota.dateKey}`;
  const inFlight = inFlightAiByKey.get(docKey) || 0;
  const effectiveUsed = quota.used + inFlight;
  if (effectiveUsed + safeCost > quota.limit) {
    const remaining = Math.max(0, quota.limit - effectiveUsed);
    return {
      ok: false,
      status: 429,
      body: {
        error:
          safeCost > 1 && remaining > 0
            ? `A Análise Visual Avançada consome ${safeCost} usos da cota gratuita, mas restam apenas ${remaining} hoje. Use a leitura padrão ou adicione sua chave em Conta & Ajustes.`
            : `Você atingiu o limite de ${quota.limit} usos gratuitos de IA por hoje. O limite renova à meia-noite ou você pode usar sua própria chave em Conta & Ajustes.`,
        code: 'DAILY_QUOTA_EXCEEDED',
        quota: buildQuotaResult(Math.min(quota.limit, effectiveUsed), quota.dateKey),
      },
    };
  }

  // Reserve slot(s) synchronously before yielding to upstream Gemini/TTS call
  inFlightAiByKey.set(docKey, inFlight + safeCost);
  let released = false;
  const releaseQuota = () => {
    if (released) return;
    released = true;
    const cur = inFlightAiByKey.get(docKey) || 0;
    if (cur <= safeCost) inFlightAiByKey.delete(docKey);
    else inFlightAiByKey.set(docKey, cur - safeCost);
  };

  return { ok: true, apiKey: serverKey, usingServerKey: true, user: verified, quota, releaseQuota };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      index: false,
      setHeaders(res, filePath) {
        const base = path.basename(filePath);
        if (base === 'sw.js' || base === 'manifest.json' || base === 'index.html') {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (
          filePath.includes(`${path.sep}cards${path.sep}`) ||
          filePath.includes(`${path.sep}sounds${path.sep}`)
        ) {
          res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    })
  );
}

app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    app: 'Lâmina',
    serverAiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    dailyAiLimit: DAILY_AI_LIMIT,
  });
});

app.get('/api/ai-quota', async (req, res) => {
  try {
    const serverAiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = await verifyFirebaseIdToken(bearerToken).catch(() => null);
    if (!verified) {
      return res.status(401).json({ error: 'Sessão inválida.', code: 'AUTH_REQUIRED' });
    }
    const quota = await readDailyAiUsage(verified.uid);
    return res.json({ ...quota, serverAiConfigured });
  } catch (err) {
    console.error('AI quota route error:', err instanceof Error ? err.message : String(err));
    return res.status(500).json({ error: 'Erro ao consultar cota de IA.' });
  }
});

function loadCardImagePart(card, deckId) {
  const id = typeof card?.id === 'string' ? card.id.trim() : '';
  if (!/^[a-z0-9_-]{1,32}$/i.test(id)) return null;
  if (deckId === 'prism') return null;
  const relPath =
    deckId === 'lilifer'
      ? path.join('cards', 'lilifer', `${id}.webp`)
      : deckId === 'lenormand'
      ? path.join('cards', 'lenormand', `${id}.webp`)
      : path.join('cards', `${id}.webp`);
  const absPath = path.join(distDir, relPath);
  try {
    if (!fs.existsSync(absPath)) return null;
    const buf = fs.readFileSync(absPath);
    if (!buf || buf.length < 100) return null;
    return {
      inlineData: {
        mimeType: 'image/webp',
        data: buf.toString('base64'),
      },
    };
  } catch {
    return null;
  }
}

app.post('/api/analyze', async (req, res) => {
  let releaseQuota = () => {};
  try {
    const visualAnalysis = Boolean(req.body?.visualAnalysis);
    const quotaCost = visualAnalysis ? 2 : 1;
    const authCheck = await resolveAiRequestAuth(req, { cost: quotaCost });
    if (!authCheck.ok) {
      return res.status(authCheck.status).json(authCheck.body);
    }
    const { apiKey, usingServerKey, user, quota } = authCheck;
    releaseQuota = authCheck.releaseQuota || releaseQuota;

    const { spread, question, cards, dominantSuit, mode, reversalsEnabled } = req.body || {};
    if (
      !spread ||
      typeof spread !== 'object' ||
      !Array.isArray(cards) ||
      cards.length === 0 ||
      cards.length > 16 ||
      !cards.every((item) => item && item.card && typeof item.card.pt === 'string')
    ) {
      return res.status(400).json({ error: 'Dados da tiragem inválidos ou incompletos.' });
    }

    const isLilifer = req.body?.deckId === 'lilifer';
    const isLenormand = req.body?.deckId === 'lenormand';
    const isPrism = req.body?.deckId === 'prism';
    const deckLabel =
      req.body?.deckName ||
      (isPrism
        ? 'Prism Oracle (Nicole Pivirotto · 45 cartas cromáticas em 9 famílias de cores)'
        : isLenormand
        ? 'Baralho Cigano · Petit Lenormand (36 cartas · BnF)'
        : isLilifer
        ? 'The Lilifer Tarot (Marion Costentin · 80 cartas, incluindo Lilith e Lúcifer)'
        : 'Tarot de Marselha (CBD de Yoav Ben-Dov · Nicolas Conver 1760)');

    const cardsBlock = cards
      .map((item, idx) => {
        const posTitle = item.positionTitle || `Posição ${idx + 1}`;
        const c = item.card;

        if (isPrism) {
          const colorFamily = c.colorPt || c.suitPt || c.colorName || 'Cor';
          return [
            `Posição ${idx + 1} (${posTitle}): ${c.pt}${c.name && c.name !== c.pt ? ` (${c.name})` : ''} — Família de Cor: ${colorFamily}`,
            `Significado cromático/emocional: ${c.meaning}`,
            c.advice ? `Reflexão: ${c.advice}` : '',
          ]
            .filter(Boolean)
            .join('\n');
        }

        if (isLenormand) {
          const numPrefix = c.numeral ? `${c.numeral} · ` : '';
          return [
            `Posição ${idx + 1} (${posTitle}): ${numPrefix}${c.pt}${c.name && c.name !== c.pt ? ` (${c.name})` : ''}${c.playingCard ? ` · Naipe: ${c.playingCard}` : ''}${c.polarityLabel ? ` · Polaridade: ${c.polarityLabel}` : ''}`,
            c.keywords?.length ? `Palavras-chave: ${c.keywords.join(', ')}` : '',
            `Significado: ${c.meaning}`,
            c.symbolism ? `Simbolismo cigano: ${c.symbolism}` : '',
            c.advice ? `Conselho: ${c.advice}` : '',
          ]
            .filter(Boolean)
            .join('\n');
        }

        if (isLilifer) {
          const isPolarityCard = c.id === 'm22' || c.id === 'm23' || c.isLiliferExclusive;
          const orientation = isPolarityCard
            ? 'Carta de polaridade Lilifer (mesma energia direita ou invertida)'
            : item.reversed
            ? 'INVERTIDA (de ponta-cabeça)'
            : 'Posição normal (direita)';
          const activeMeaning =
            !isPolarityCard && item.reversed && c.reversedMeaning ? c.reversedMeaning : c.meaning;
          const elem = c.liliferElement || c.element || 'Éter';
          const correspondences = [
            c.planet ? `Astrologia/Planeta: ${c.planet}` : '',
            c.stones ? `Pedras: ${c.stones}` : '',
            c.herbs ? `Ervas: ${c.herbs}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          return [
            `Posição ${idx + 1} (${posTitle}): ${c.pt}${c.name && c.name !== c.pt ? ` (${c.name})` : ''} — ${c.suitPt} · Elemento: ${elem} · Orientação: ${orientation}`,
            c.keywords?.length ? `Palavras-chave: ${c.keywords.join(', ')}` : '',
            `Significado (${!isPolarityCard && item.reversed ? 'invertido' : 'direito'}): ${activeMeaning}`,
            correspondences ? `Correspondências Lilifer: ${correspondences}` : '',
            c.affirmation ? `Afirmação do manual: "${c.affirmation}"` : '',
            c.symbolism ? `Simbolismo da carta: ${c.symbolism}` : '',
          ]
            .filter(Boolean)
            .join('\n');
        }

        const orientation = item.reversed ? 'INVERTIDA (de ponta-cabeça)' : 'Posição normal (direita)';
        const activeMeaning = item.reversed && c.reversedMeaning ? c.reversedMeaning : c.meaning;
        return [
          `Posição ${idx + 1} (${posTitle}): ${c.pt} (${c.name}) — ${c.suitPt} · Elemento: ${c.element || 'Éter'} · Orientação: ${orientation}`,
          c.keywords?.length ? `Palavras-chave: ${c.keywords.join(', ')}` : '',
          `Significado-base (${item.reversed ? 'invertido' : 'direito'}): ${activeMeaning}`,
          c.symbolism ? `Nota iconográfica de Marselha: ${c.symbolism}` : '',
          c.advice ? `Reflexão: ${c.advice}` : '',
        ]
          .filter(Boolean)
          .join('\n');
      })
      .join('\n\n');

    const dominantBlock = dominantSuit
      ? isPrism
        ? `\nCor dominante na mesa: ${dominantSuit.pt}${dominantSuit.inReading ? ` — ${dominantSuit.inReading}` : ''}\n`
        : isLenormand
        ? `\nTendência predominante na mesa: ${dominantSuit.pt}${dominantSuit.inReading ? ` — ${dominantSuit.inReading}` : ''}\n`
        : `\nFamília predominante na mesa: ${dominantSuit.pt} (${dominantSuit.element})\nContexto de predominância: ${dominantSuit.inReading}\n`
      : isPrism
      ? '\nAs cores se distribuem de forma equilibrada pela mesa; observe o contraste entre tons quentes, frios e neutros.\n'
      : isLenormand
      ? '\nAs cartas se distribuem entre diferentes polaridades; observe o equilíbrio entre cartas de fluxo e de alerta.\n'
      : '\nAs cartas se distribuem entre diferentes famílias/elementos; observe a conversa entre Arcanos Maiores e Menores.\n';

    const isMandala = spread.id === 'mandala-doze-meses';
    const isAstroMandala = spread.id === 'mandala-astrologica';
    const isFunnel = spread.id === 'leitura-em-funil';
    const isYesNo = spread.id === 'sim-ou-nao';
    const artTraditionLabel = isLilifer
      ? 'das ilustrações e correspondências do The Lilifer Tarot'
      : 'das xilogravuras do Tarot de Marselha';

    const analysisInstructions = isMandala
      ? `INSTRUÇÕES ESPECÍFICAS PARA A MANDALA DOS DOZE MESES:
Esta tiragem segue um método clássico em relógio (12 meses de JAN à 1h até DEZ às 12h + a 13ª carta no centro como Carta do Ano). Estruture a resposta exatamente nestas 5 seções em Markdown (###):
1. **### 1. A Carta do Ano (Centro) — O Tom de Todos os Meses** — comece obrigatoriamente pela 13ª carta central. Explique qual é a tônica que ela imprime sobre todos os 12 meses em volta.
2. **### 2. Padrões que se Repetem no Círculo** — antes de ler mês a mês, identifique padrões recorrentes entre os 12 meses (por exemplo: várias cartas de luz e clareza, arquétipos de movimento, pausa/introspecção, estrutura ou recomeço) e diga o que o ciclo pede como tema coletivo.
3. **### 3. Meses de Atenção e Virada** — destaque quais meses trazem arcanos de ruptura, transformação profunda ou decisões decisivas (sem fatalismo — mostre o convite construtivo e como atravessá-los).
4. **### 4. A História dos 12 Meses em Tríades (Com Cartas Vizinhas)** — NUNCA leia um mês isoladamente. Percorra o ano inteiro (de Janeiro a Dezembro) conectando cada mês às suas cartas vizinhas (o mês anterior que prepara e o seguinte que colhe ou resolve), sempre relacionando com a carta central do ano.
5. **### 5. Ritual do Dia 1º & Conselho Prático** — encerre com 2 a 3 orientações práticas para o consulente revisitar a carta de cada mês no dia 1º ao longo do ano.`
      : isAstroMandala
      ? `INSTRUÇÕES ESPECÍFICAS PARA A MANDALA ASTROLÓGICA (12 CASAS + SÍNTESE):
Esta tiragem segue a tradição das 12 Casas Astrológicas em sentido anti-horário (Casa 1 à esquerda / 9h até Casa 12) com a 13ª carta no centro como Síntese. Estruture a resposta exatamente nestas 5 seções em Markdown (###):
1. **### 1. Síntese Central (13ª Carta) — O Eixo do Ciclo** — comece obrigatoriamente pela carta do centro, explicando o tema maior que integra todas as 12 áreas da vida.
2. **### 2. Os 4 Pilares Angulares (Casas 1, 4, 7 e 10)** — analise a estrutura central do mapa: Identidade (C1), Lar & Raízes (C4), Parcerias & Relações (C7) e Carreira & Vocação (C10).
3. **### 3. Eixos Opostos & Padrões do Mapa** — leia os diálogos entre casas opostas que mais chamam atenção (1↔7, 2↔8, 3↔9, 4↔10, 5↔11, 6↔12) e destaque repetições de luz, introspecção ou mudança/ruptura.
4. **### 4. Panorama Casa por Casa (Casas 1 a 12)** — percorra objetivamente todas as 12 Casas (de C1 a C12) conectando cada lâmina ao tema exato da sua Casa e à Síntese central.
5. **### 5. Conselho Prático do Ciclo** — encerre com 2 a 3 ações concretas e equilibradas para viver o potencial desta Mandala ao longo do ciclo.`
      : isFunnel
      ? `INSTRUÇÕES ESPECÍFICAS PARA A LEITURA EM FUNIL (5 CAMADAS):
Em vez de entregar significados soltos de livro, leia o conjunto das lâminas descendo exatamente pelas 5 camadas do funil em Markdown (###):
1. **### 1. O Clima (Pesa ou Clareia?)** — descreva a impressão visual e energética imediata das cartas juntas (ex.: começa densa/tensa e caminha para luz, ou começa acelerada e pede recolhimento).
2. **### 2. A História (O Que Acontece?)** — traduza as cartas em sequência como cenas conectadas de uma única narrativa (em 3 a 4 palavras-síntese + explicação fluida).
3. **### 3. Os Papéis (Quem Age, Quem Fica?)** — compare quem está parado/preso e quem está em movimento nas cartas, convidando o consulente a reconhecer qual papel está vivendo agora.
4. **### 4. O Peso (Arcanos Maiores vs. Naipes)** — analise a proporção exata entre Arcanos Maiores e Naipes (Paus, Copas, Espadas, Ouros): mostre se é um ajuste pontual/cotidiano ou uma grande fase inteira da vida.
5. **### 5. O Detalhe Escondido & Resposta Direta** — destaque um detalhe simbólico sutil ${artTraditionLabel} e feche com a resposta direta e prática para a pergunta do consulente.`
      : isYesNo
      ? `INSTRUÇÕES ESPECÍFICAS PARA A TIRAGEM SIM OU NÃO:
O consulente fez uma pergunta fechada e puxou ${cards.length === 1 ? '1 carta (resposta rápida)' : '3 cartas (confirmação por maioria)'}. Leia a tendência pelo contexto real da pergunta — nunca como sentença rígida ou fatalista. Estruture em 3 seções curtas em Markdown (###):
1. **### 1. Tendência Direta (Sim, Talvez ou Não)** — responda com clareza qual é a tendência predominante (Sim / Talvez / Não) explicando em 2 a 3 frases diretas o porquê diante da pergunta.
2. **### 2. Contexto da Lâmina & Energia do Naipe** — explique como o significado de cada lâmina e a energia do naipe/Arcano Maior (Copas = fluxo, Ouros = esforço concreto, Paus = depende de ação, Espadas = resistência/corte, Maiores = fatores maiores) moldam essa resposta.
3. **### 3. Condição & Conselho Prático** — indique qual atitude ou cuidado faz diferença agora, lembrando que a resposta mostra a tendência atual e não um destino imutável.`
      : `INSTRUÇÕES PARA A ANÁLISE:
Estruture a resposta em seções limpas com títulos em Markdown (###):
1. **Panorama da Mesa & Clima Elemental** — destaque a proporção entre Arcanos Maiores e Menores, a família predominante (se houver) e a atmosfera geral da tiragem diante da pergunta.
2. **Leitura Posição por Posição** — interprete cada lâmina exatamente dentro do papel da sua posição na tiragem, respeitando sua orientação (normal ou invertida) e trazendo sutis conexões ${artTraditionLabel} quando enriquecer a compreensão.
3. **Diálogo entre as Lâminas & Conselho Prático** — conecte as cartas entre si como uma narrativa coerente e encerre com 2 a 3 ações concretas ou perguntas reflexivas para o consulente levar consigo.`;

    const effectiveInstructions = isPrism
      ? `INSTRUÇÕES PARA A ANÁLISE (PRISM ORACLE):
Use estritamente a linguagem de psicologia e magia das cores do Prism Oracle. NÃO mencione Arcanos, naipes de Tarô nem cartas invertidas. Estruture em 3 seções claras em Markdown (###):
1. **### 1. Panorama Cromático & Cor Dominante** — identifique as cores presentes na mesa, a cor predominante (se houver) e o que essa vibração revela sobre o estado emocional atual do consulente.
2. **### 2. Leitura Posição por Posição** — interprete cada carta dentro da sua posição na tiragem, unindo o significado da emoção/conceito à energia da sua família de cor.
3. **### 3. Síntese & Ação Reflexiva** — conecte a jornada cromática da tiragem e encerre com 2 a 3 perguntas ou pequenos rituais práticos de autocuidado.`
      : isLenormand
      ? `INSTRUÇÕES PARA A ANÁLISE (PETIT LENORMAND / BARALHO CIGANO):
Use estritamente o método clássico do Baralho Cigano (Petit Lenormand): leitura objetiva, concreta e combinatória (substantivo + qualificador em pares, linhas, colunas, diagonais, espelhamentos e carta central), considerando também a polaridade e o naipe de baralho comum quando enriquecer. NÃO use terminologia de Tarô (não fale em Arcanos Maiores, Menores ou cartas invertidas). Estruture em 3 seções claras em Markdown (###):
1. **### 1. Panorama & Polaridade da Mesa** — aponte o clima geral entre cartas positivas, neutras e de desafio, destacando a carta central/eixo quando houver.
2. **### 2. Combinações, Pares & Posições** — leia as cartas em diálogo direto (pares adjacentes, linhas/colunas/diagonais no Bloco de 9, ou eixos na Cruz Cigana), traduzindo os símbolos para fatos concretos do cotidiano diante da pergunta.
3. **### 3. Síntese Direta & Conselho Prático** — resuma a resposta em linguagem clara e encerre com 2 a 3 passos práticos para o consulente.`
      : analysisInstructions;

    const synthesisClosingRule =
      '\nIMPORTANTE: Na última seção (de síntese, conclusão ou conselho final), comece o primeiro parágrafo com 1 a 2 frases diretas, claras e memoráveis que resumam a mensagem central da tiragem (este trecho será destacado no topo do app e nos Stories).';

    const prompt = isPrism
      ? `Você é um orientador sensível, acolhedor e claro especializado no Prism Oracle (45 cartas cromáticas em 9 famílias de cores: Vermelho, Laranja, Amarelo, Verde, Azul, Roxo, Rosa, Branco e Preto), escrevendo para o aplicativo "Lâmina".
Responda em Português do Brasil com linguagem leve, empática e reflexiva — sem fatalismo, sem previsões rígidas e sem usar termos de Tarô.

DADOS DA TIRAGEM:
- Baralho ativo: ${deckLabel}
- Método: ${spread.pt} (${spread.name})
- Descrição do método: ${spread.descriptionPt}
- Modo: ${mode === 'physical' ? 'Baralho físico registrado no app' : 'Tiragem virtual'}
- Pergunta ou intenção do consulente: ${question && question.trim() ? question.trim() : 'Leitura aberta / sintonização emocional do momento'}

CARTAS TIRADAS:
${cardsBlock}
${dominantBlock}

${effectiveInstructions}${synthesisClosingRule}`
      : isLenormand
      ? `Você é um cartomante especialista em Baralho Cigano (Petit Lenormand tradicional de 36 cartas), escrevendo para o aplicativo "Lâmina" com base no baralho ${deckLabel}.
Responda em Português do Brasil com clareza, objetividade e acolhimento — sem fatalismo, sem clichês místicos vazios e sem misturar simbolismo de Tarô.

DADOS DA TIRAGEM:
- Baralho ativo: ${deckLabel}
- Método: ${spread.pt} (${spread.name})
- Descrição do método: ${spread.descriptionPt}
- Modo: ${mode === 'physical' ? 'Baralho físico registrado no app' : 'Tiragem virtual'}
- Pergunta ou intenção do consulente: ${question && question.trim() ? question.trim() : 'Leitura aberta / orientação prática do momento'}

CARTAS TIRADAS:
${cardsBlock}
${dominantBlock}

${effectiveInstructions}${synthesisClosingRule}`
      : `Você é um estudioso sensível, claro e acolhedor de tarologia, escrevendo para o aplicativo "Lâmina" com base no baralho ${deckLabel}.
${
  isLilifer
    ? 'Nesta sessão o consulente está usando o The Lilifer Tarot (80 lâminas em aquarela com simbolismo próprio, elementos, planetas, signos, pedras, ervas, afirmações e as duas cartas de polaridade Lilith e Lúcifer, que mantêm a mesma energia direitas ou invertidas). Integre naturalmente os símbolos, correspondências (planeta, pedras, ervas) ou afirmações fornecidas nas cartas abaixo quando enriquecerem a leitura — NÃO fale em xilogravuras de Marselha.'
    : 'Nesta sessão o consulente está usando a tradição clássica do Tarot de Marselha.'
}
Responda em Português do Brasil com linguagem elegante, acessível para iniciantes, direta e reflexiva — sem fatalismo, sem previsões rígidas de destino e sem clichês místicos vazios. Quando houver cartas invertidas, trate-as de forma construtiva (energia bloqueada, internalizada, em excesso ou em maturação, nunca "azar").

DADOS DA TIRAGEM:
- Baralho ativo: ${deckLabel}
- Método: ${spread.pt} (${spread.name})
- Descrição do método: ${spread.descriptionPt}
- Modo: ${mode === 'physical' ? 'Baralho físico registrado no app' : 'Tiragem virtual'}
- Cartas invertidas na sessão: ${reversalsEnabled ? 'Ativadas' : 'Desativadas (todas na posição normal)'}
- Pergunta ou intenção do consulente: ${question && question.trim() ? question.trim() : 'Leitura aberta / orientação reflexiva do momento'}

LÂMINAS TIRADAS:
${cardsBlock}
${dominantBlock}

${effectiveInstructions}${synthesisClosingRule}`;

    const visualExtraRule = visualAnalysis
      ? `\n\nMODO ANÁLISE VISUAL AVANÇADA (IMAGENS ANEXADAS):
Além da interpretação tradicional, examine atentamente as imagens reais anexadas de cada carta (na ordem das posições) e inclua uma seção dedicada **### Análise Visual Profunda** antes da conclusão, destacando:
- Direção dos olhares, rostos e corpos (quem olha para quem, quem dá as costas, continuidade visual entre cartas vizinhas);
- Gestos, posturas, expressões e contraste entre movimento e pausa;
- Cores, iluminação, luz e sombra ao longo da mesa (se a paleta escurece, clareia ou se repete);
- Objetos, animais, elementos naturais ou símbolos visuais recorrentes que criam conexões extras para a resposta.`
      : '';

    const fullPrompt = `${prompt}${visualExtraRule}`;
    const contentParts = [{ text: fullPrompt }];
    let attachedImagesCount = 0;

    if (visualAnalysis) {
      const activeDeck = req.body?.deckId || 'marselha';
      cards.forEach((item, idx) => {
        const imgPart = loadCardImagePart(item.card, activeDeck);
        if (imgPart) {
          attachedImagesCount += 1;
          contentParts.push({
            text: `[Imagem da Posição ${idx + 1} (${item.positionTitle || `Posição ${idx + 1}`}): ${item.card.pt}${item.reversed ? ' — INVERTIDA 180°' : ''}]`,
          });
          contentParts.push(imgPart);
        }
      });
    }

    const modelsToTry = visualAnalysis
      ? [
          { id: 'gemini-3.5-flash', timeoutMs: 32000 },
          { id: 'gemini-flash-latest', timeoutMs: 28000 },
          { id: 'gemini-3.5-flash-lite', timeoutMs: 28000 },
          { id: 'gemini-flash-lite-latest', timeoutMs: 26000 },
        ]
      : [
          { id: 'gemini-3.5-flash-lite', timeoutMs: 18000 },
          { id: 'gemini-flash-lite-latest', timeoutMs: 16000 },
          { id: 'gemini-flash-latest', timeoutMs: 15000 },
          { id: 'gemini-3.5-flash', timeoutMs: 18000 },
        ];
    let lastErr = 'Não foi possível conectar ao Gemini.';
    let lastStatus = 502;
    const startedAt = Date.now();

    for (const model of modelsToTry) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig = {
        temperature: 0.72,
        maxOutputTokens:
          isMandala || isAstroMandala || cards.length >= 10
            ? visualAnalysis
              ? 3800
              : 3200
            : visualAnalysis
            ? 2400
            : 1800,
      };

      const maxAttempts = model.id === 'gemini-flash-lite-latest' ? 2 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        let response;
        try {
          response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: AbortSignal.timeout(model.timeoutMs),
            body: JSON.stringify({
              contents: [{ role: 'user', parts: contentParts }],
              generationConfig,
            }),
          });
        } catch (fetchErr) {
          const isTimeout = fetchErr?.name === 'TimeoutError' || fetchErr?.name === 'AbortError';
          lastErr = isTimeout
            ? `Tempo esgotado ao consultar ${model.id}.`
            : fetchErr?.message || 'Falha de rede ao consultar Gemini.';
          console.warn(`[analyze] ${model.id} (try ${attempt}) failed after ${Date.now() - startedAt}ms: ${lastErr}`);
          break;
        }

        const data = await response.json().catch(() => ({}));
        if (response.ok) {
          const text = data?.candidates?.[0]?.content?.parts
            ?.filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .join('')
            .trim();
          if (text) {
            const nextQuota = usingServerKey && user
              ? await recordDailyAiUsage(user.uid, quota?.used || 0, quotaCost)
              : null;
            console.log(
              `[analyze] ok model=${model.id} visual=${visualAnalysis} imgs=${attachedImagesCount} cards=${cards.length} ms=${Date.now() - startedAt}${nextQuota ? ` quota=${nextQuota.used}/${nextQuota.limit}` : ''}`
            );
            return res.json({ analysis: text, model: model.id, visualAnalysis, quota: nextQuota });
          }
          lastErr = 'O modelo retornou uma resposta vazia.';
          break;
        } else {
          const msg = data?.error?.message || `HTTP ${response.status}`;
          lastErr = msg;
          lastStatus = response.status;
          console.warn(`[analyze] ${model.id} (try ${attempt}) HTTP ${response.status}: ${msg}`);
          if (response.status === 402 || /prepayment credits|billing/i.test(msg)) {
            return res.status(402).json({
              error:
                'Os créditos pré-pagos da sua chave Gemini no Google AI Studio acabaram. Adicione saldo ou use uma chave no plano gratuito em aistudio.google.com/billing.',
              code: 'API_KEY_ERROR',
            });
          }
          if (response.status === 401 || response.status === 403 || (response.status === 400 && /API key/i.test(msg))) {
            return res.status(response.status).json({
              error: `Erro de autenticação na Gemini API: ${msg}`,
              code: 'API_KEY_ERROR',
            });
          }
          if ((response.status === 503 || response.status === 429) && attempt < maxAttempts) {
            await new Promise((resolve) => setTimeout(resolve, 900));
            continue;
          }
          break;
        }
      }
    }

    const friendlyError =
      lastStatus === 503 || /high demand|overloaded|unavailable/i.test(lastErr)
        ? 'O serviço de IA está temporariamente com alta demanda. Aguarde alguns segundos e toque em "Tentar novamente".'
        : lastStatus === 429 || /quota|rate limit/i.test(lastErr)
        ? 'Limite temporário de uso da IA atingido. Aguarde um minuto e tente novamente.'
        : lastErr;

    return res.status(lastStatus === 429 ? 429 : 502).json({ error: friendlyError });
  } catch (err) {
    console.error('Analyze route error:', err instanceof Error ? err.message : String(err));
    return res.status(500).json({ error: 'Erro interno ao gerar a análise.' });
  } finally {
    releaseQuota();
  }
});

const TTS_VOICES = {
  female: 'Aoede',
  male: 'Charon',
};

function stripMarkdownForSpeech(raw) {
  return String(raw || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s*(.+)$/gm, '$1.')
    .replace(/^\s*[-*+•]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^>{1,}\s*/gm, '')
    .replace(/(\*\*|__|\*|_)/g, '')
    .replace(/[-—–]{3,}/g, ' ')
    .replace(/↔/g, ' e ')
    .replace(/→/g, ' para ')
    .replace(/[✦★☆◆◇▸►•]/g, ' ')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/\.\s*\./g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function truncateAtSentence(text, maxChars = 6000) {
  if (text.length <= maxChars) return text;
  const sliced = text.slice(0, maxChars);
  const lastStop = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf('!'), sliced.lastIndexOf('?'));
  if (lastStop > maxChars * 0.6) {
    return sliced.slice(0, lastStop + 1).trim();
  }
  return sliced.trim();
}

function parseSampleRate(mimeType) {
  const m = /rate=(\d+)/i.exec(mimeType || '');
  const parsed = m ? Number(m[1]) : 24000;
  return Number.isFinite(parsed) && parsed >= 8000 && parsed <= 48000 ? parsed : 24000;
}

function wrapPcmAsWav(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // Linear PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

app.post('/api/tts', async (req, res) => {
  let releaseQuota = () => {};
  try {
    const authCheck = await resolveAiRequestAuth(req);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json(authCheck.body);
    }
    const { apiKey, usingServerKey, user, quota } = authCheck;
    releaseQuota = authCheck.releaseQuota || releaseQuota;

    const { text, voice = 'female' } = req.body || {};
    const voiceKey = voice === 'male' ? 'male' : 'female';
    const voiceName = TTS_VOICES[voiceKey];

    const cleaned = truncateAtSentence(stripMarkdownForSpeech(text), 6000);
    if (!cleaned || cleaned.length < 2) {
      return res.status(400).json({ error: 'Texto vazio para leitura em voz alta.' });
    }

    const modelsToTry = [
      { id: 'gemini-3.8-flash-lite-tts', timeoutMs: 35000 },
      { id: 'gemini-3.8-flash-tts', timeoutMs: 40000 },
      { id: 'gemini-2.5-flash-preview-tts', timeoutMs: 35000 },
      { id: 'gemini-3.1-flash-tts-preview', timeoutMs: 35000 },
    ];

    let lastErr = 'Não foi possível gerar o áudio agora.';
    let lastStatus = 502;
    const startedAt = Date.now();

    for (const model of modelsToTry) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const is38Model = model.id.startsWith('gemini-3.8-');
      const promptText = is38Model
        ? cleaned
        : `Leia em voz alta em português do Brasil, com tom sereno, acolhedor, natural e boa dicção:\n\n${cleaned}`;

      let response;
      try {
        response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(model.timeoutMs),
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
        });
      } catch (fetchErr) {
        const isTimeout = fetchErr?.name === 'TimeoutError' || fetchErr?.name === 'AbortError';
        lastErr = isTimeout
          ? `Tempo esgotado ao gerar áudio em ${model.id}.`
          : fetchErr?.message || 'Falha de rede ao consultar Gemini TTS.';
        console.warn(`[tts] ${model.id} failed after ${Date.now() - startedAt}ms: ${lastErr}`);
        continue;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const msg = data?.error?.message || `HTTP ${response.status}`;
        lastErr = msg;
        lastStatus = response.status;
        console.warn(`[tts] ${model.id} HTTP ${response.status}: ${msg}`);
        if (response.status === 402 || /prepayment credits|billing/i.test(msg)) {
          return res.status(402).json({
            error:
              'Os créditos pré-pagos da sua chave Gemini no Google AI Studio acabaram. Adicione saldo ou use uma chave no plano gratuito em aistudio.google.com/billing.',
            code: 'API_KEY_ERROR',
          });
        }
        if (
          response.status === 401 ||
          response.status === 403 ||
          (response.status === 400 && /API key/i.test(msg))
        ) {
          return res.status(response.status).json({
            error: `Erro de autenticação na Gemini API: ${msg}`,
            code: 'API_KEY_ERROR',
          });
        }
        continue;
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioParts = parts.filter((p) => p?.inlineData?.data);
      if (audioParts.length === 0) {
        lastErr = 'O modelo de voz não retornou áudio.';
        console.warn(`[tts] ${model.id} returned no inlineData audio.`);
        continue;
      }

      const firstMime = String(audioParts[0].inlineData.mimeType || '').toLowerCase();
      const rawBuffers = audioParts.map((p) => Buffer.from(p.inlineData.data, 'base64'));
      const combined = rawBuffers.length === 1 ? rawBuffers[0] : Buffer.concat(rawBuffers);

      if (combined.length < 44) {
        lastErr = 'Áudio retornado incompleto.';
        continue;
      }

      const hasRiffHeader =
        combined.length >= 12 &&
        combined.subarray(0, 4).toString('ascii') === 'RIFF' &&
        combined.subarray(8, 12).toString('ascii') === 'WAVE';

      let outputBuf = combined;
      let contentType = 'audio/wav';

      if (hasRiffHeader || firstMime.includes('wav')) {
        outputBuf = hasRiffHeader ? combined : wrapPcmAsWav(combined, parseSampleRate(firstMime));
        contentType = 'audio/wav';
      } else if (firstMime.includes('mpeg') || firstMime.includes('mp3')) {
        contentType = 'audio/mpeg';
      } else if (firstMime.includes('ogg')) {
        contentType = 'audio/ogg';
      } else if (firstMime.includes('mp4') || firstMime.includes('m4a') || firstMime.includes('aac')) {
        contentType = 'audio/mp4';
      } else {
        // Default: raw linear PCM (audio/L16;codec=pcm;rate=24000)
        outputBuf = wrapPcmAsWav(combined, parseSampleRate(firstMime));
        contentType = 'audio/wav';
      }

      const nextQuota = usingServerKey && user
        ? await recordDailyAiUsage(user.uid, quota?.used || 0)
        : null;
      console.log(
        `[tts] ok model=${model.id} voice=${voiceKey}(${voiceName}) mime=${contentType} chars=${cleaned.length} bytes=${outputBuf.length} ms=${Date.now() - startedAt}${nextQuota ? ` quota=${nextQuota.used}/${nextQuota.limit}` : ''}`
      );
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(outputBuf.length));
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Tts-Model', model.id);
      res.setHeader('X-Tts-Voice', voiceName);
      if (nextQuota) {
        res.setHeader('X-Ai-Quota-Used', String(nextQuota.used));
        res.setHeader('X-Ai-Quota-Limit', String(nextQuota.limit));
        res.setHeader('X-Ai-Quota-Remaining', String(nextQuota.remaining));
      }
      return res.send(outputBuf);
    }

    const friendlyError =
      lastStatus === 429 || /quota|rate limit/i.test(lastErr)
        ? 'Limite temporário de uso do Gemini TTS atingido. Aguarde um minuto e tente novamente.'
        : lastStatus === 503 || /high demand|overloaded|unavailable/i.test(lastErr)
        ? 'O serviço de voz está temporariamente com alta demanda. Tente novamente em instantes.'
        : lastErr;

    return res.status(lastStatus === 429 ? 429 : 502).json({ error: friendlyError });
  } catch (err) {
    console.error('TTS route error:', err instanceof Error ? err.message : String(err));
    return res.status(500).json({ error: 'Erro interno ao gerar o áudio.' });
  } finally {
    releaseQuota();
  }
});

app.use((_req, res) => {
  const indexFile = path.join(distDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.sendFile(indexFile);
  }
  return res.status(503).send('Build not found. Run npm run build first.');
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
app.listen(port, host, () => {
  console.log(`Lâmina (Tarot de Marselha) server listening on http://localhost:${port}`);
});
