import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, MotionConfig, m } from 'motion/react';
import {
  Sparkles,
  Layers,
  BookOpen,
  Hand,
  Plus,
  RotateCcw,
  RotateCw,
  BookmarkCheck,
  Bookmark,
  Copy,
  Check,
  Loader2,
  Eye,
  ExternalLink,
  ArrowUpRight,
  Compass,
  RefreshCw,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Instagram,
  GraduationCap,
  User,
  WifiOff,
  FileDown,
  Pin,
  X,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError,
  signInWithGoogle,
  signOutUser,
  deleteCurrentUserAccount,
  isEmbeddedPreview,
  getStandaloneUrl,
} from './firebase.js';
import { CARDS, SUITS } from './data/deckData.js';
import {
  ALL_CARDS_BY_ID,
  DECK_CATALOG,
  PRISM_COLORS,
  buildDeckCards,
  deckHasCardAudio,
  getCompatibleDeckIdsForSpread,
  getDeckMeta,
} from './data/decks/index.js';
import { SPREADS, MANUAL_NOTES } from './data/spreads.js';
import {
  analyzeGazeDialogue,
  evaluateYesNoReading,
  getCardGaze,
} from './utils/marselhaMeta.js';
import MarkdownView from './components/MarkdownView.jsx';
import TtsReaderBar from './components/TtsReaderBar.jsx';
import AiConsentModal from './components/AiConsentModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import HoloCard from './components/HoloCard.jsx';
import CardInspectModal from './components/CardInspectModal.jsx';
import PrismLightCanvas from './components/PrismLightCanvas.jsx';
import KineticButton from './components/KineticButton.jsx';
import FannedCutDeck from './components/FannedCutDeck.jsx';
import ReadingHub from './components/ReadingHub.jsx';
import MandalaClockBoard from './components/MandalaClockBoard.jsx';
import FunnelSpreadBoard from './components/FunnelSpreadBoard.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import { TabSkeleton, ToastNotice } from './components/SystemFeedback.jsx';
import { useGyro } from './context/GyroContext.jsx';
import {
  loadImmersivePreference,
  preloadCardAmbient,
  saveImmersivePreference,
  startAttuneAudio,
  startCardAmbient,
  stopAttuneAudio,
  stopCardAmbient,
  triggerImmersive,
} from './utils/immersive.js';
import {
  computeEffectiveStreak,
  loadLocalStudyProgress,
  mergeStudyProgress,
  recordStudySession,
  saveLocalStudyProgress,
} from './utils/studyProgress.js';
import { cryptoPick, cryptoRandomFloat, cryptoShuffle } from './utils/cryptoRandom.js';
import { registerPwa } from './utils/pwa.js';

const DeckExplorer = lazy(() => import('./components/DeckExplorer.jsx'));
const JournalView = lazy(() => import('./components/JournalView.jsx'));
const StudyView = lazy(() => import('./components/StudyView.jsx'));
const AccountView = lazy(() => import('./components/AccountView.jsx'));
const PrismAttuneLoader = lazy(() => import('./components/PrismAttuneLoader.jsx'));
const CardPickerModal = lazy(() => import('./components/CardPickerModal.jsx'));
const StoryShareModal = lazy(() => import('./components/StoryShareModal.jsx'));
const WelcomeGuideModal = lazy(() => import('./components/WelcomeGuideModal.jsx'));
const SpreadsGuideModal = lazy(() => import('./components/SpreadsGuideModal.jsx'));
const NewYearMandalaModal = lazy(() => import('./components/NewYearMandalaModal.jsx'));

const API_KEY_STORAGE = 'lamina_tarot_gemini_api_key';
const THEME_STORAGE = 'lamina_tarot_theme';
const REVERSALS_STORAGE = 'lamina_tarot_reversals_enabled';
const DAILY_CARD_STORAGE = 'lamina_tarot_daily_card';
const REDUCED_MOTION_STORAGE = 'lamina_tarot_reduced_motion';
const WELCOME_SEEN_STORAGE = 'lamina_tarot_welcome_seen';
const ACTIVE_SESSION_STORAGE = 'lamina_tarot_active_session_v1';
const SPLASH_SEEN_SESSION = 'lamina_tarot_splash_seen_v1';
const SPREAD_USAGE_STORAGE = 'lamina_tarot_spread_usage_v1';
const PINNED_MANDALA_STORAGE = 'lamina_tarot_pinned_mandala_v1';
const NEW_YEAR_PROMPT_STORAGE = 'lamina_tarot_new_year_prompt_seen_year';
const ACTIVE_DECK_STORAGE = 'lamina_tarot_active_deck_v1';

function isCircularMandala(layout) {
  return layout === 'mandala-clock' || layout === 'mandala-astro';
}

function shouldShowNewYearPrompt() {
  try {
    const now = new Date();
    const isJan1 = now.getMonth() === 0 && now.getDate() === 1;
    const isPreview =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('previewJan1') === '1';
    if (!isJan1 && !isPreview) return false;
    if (isPreview) return true;
    return window.localStorage.getItem(NEW_YEAR_PROMPT_STORAGE) !== String(now.getFullYear());
  } catch {
    return false;
  }
}

function loadPinnedMandala() {
  try {
    const raw = window.localStorage.getItem(PINNED_MANDALA_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.cards) && parsed.cards.length >= 13) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function loadSpreadUsage() {
  try {
    const raw = window.localStorage.getItem(SPREAD_USAGE_STORAGE);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function loadSavedSession() {
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_SESSION_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.stage === 'board' && Array.isArray(parsed.slots) && parsed.slots.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const mStr = String(now.getMonth() + 1).padStart(2, '0');
  const dStr = String(now.getDate()).padStart(2, '0');
  return `${y}-${mStr}-${dStr}`;
}

function formatTodayPt() {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
    })
      .format(new Date())
      .replace(/\./g, '')
      .replace(/\s+de\s+/i, ' ');
  } catch {
    return 'Hoje';
  }
}

function getFirstName(user) {
  if (!user) return null;
  if (user.displayName) return user.displayName.trim().split(/\s+/)[0];
  if (user.email) return user.email.split('@')[0];
  return null;
}

function rollReversed(reversalsEnabled) {
  if (!reversalsEnabled) return false;
  return cryptoRandomFloat() < 0.3;
}

function getDominantSuit(drawnSlots, suitsById) {
  const valid = drawnSlots.filter((d) => d && d.card);
  if (valid.length < 3) return null;
  const counts = {};
  for (const item of valid) {
    const sid = item.card.suitId;
    counts[sid] = (counts[sid] || 0) + 1;
  }
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (sorted.length === 0) return null;
  const [topId, topCount] = sorted[0];
  const secondCount = sorted[1] ? sorted[1][1] : 0;
  if (topCount >= 2 && topCount > secondCount) {
    const info = suitsById[topId];
    if (!info || !info.id) return null;
    return { ...info, count: topCount };
  }
  return null;
}

function buildCopyPrompt(
  spread,
  question,
  slots,
  suitsById,
  dominantSuit,
  mode,
  reversalsEnabled,
  deckId = 'marselha'
) {
  const isPrism = deckId === 'prism';
  const isLenormand = deckId === 'lenormand';
  const isLilifer = deckId === 'lilifer';
  const intro = isPrism
    ? 'Faça uma leitura sensível e clara baseada no Prism Oracle (45 cartas cromáticas em 9 famílias de cores) em português do Brasil, sem usar termos de Tarô.'
    : isLenormand
    ? 'Faça uma leitura objetiva, concreta e combinatória fiel ao Baralho Cigano (Petit Lenormand · 36 cartas) em português do Brasil, sem usar termos de Tarô.'
    : isLilifer
    ? 'Faça uma leitura clara e acolhedora fiel ao The Lilifer Tarot (80 lâminas, incluindo Lilith e Lúcifer, com suas correspondências de planetas, pedras, ervas e afirmações) em português do Brasil.'
    : 'Faça uma leitura clara, acolhedora e fiel à tradição do Tarot de Marselha (CBD Tarot · Nicolas Conver 1760, por Yoav Ben-Dov) em português do Brasil.';

  const lines = [
    intro,
    `Tiragem: ${spread.pt} (${spread.name}) · Modo: ${mode === 'physical' ? 'Baralho físico' : 'Virtual'}${
      !isPrism && !isLenormand
        ? ` · Cartas invertidas: ${reversalsEnabled ? 'Ativadas' : 'Desativadas'}`
        : ''
    }`,
    `Pergunta/Intenção: ${question.trim() || 'Leitura aberta / orientação reflexiva do momento'}`,
    '',
    'Cartas tiradas:',
  ];
  slots.forEach((slot, idx) => {
    if (!slot.card) return;
    const c = slot.card;
    const suit = suitsById[c.suitId];
    if (isPrism) {
      lines.push(
        `${idx + 1}. [${slot.positionTitle}] ${c.pt}${c.name && c.name !== c.pt ? ` (${c.name})` : ''} — Cor: ${c.colorPt || c.suitPt}`,
        `   Significado: ${c.meaning}`
      );
      return;
    }
    if (isLenormand) {
      lines.push(
        `${idx + 1}. [${slot.positionTitle}] ${c.numeral ? `${c.numeral} · ` : ''}${c.pt}${c.playingCard ? ` (${c.playingCard})` : ''}${c.polarityLabel ? ` · ${c.polarityLabel}` : ''}`,
        `   Significado: ${c.meaning}`
      );
      return;
    }
    const isPolarity = isLilifer && (c.id === 'm22' || c.id === 'm23' || c.isLiliferExclusive);
    const isRev = !isPolarity && Boolean(slot.reversed);
    const activeMeaning = isRev && c.reversedMeaning ? c.reversedMeaning : c.meaning;
    const corr = isLilifer
      ? [c.planet && `Planeta: ${c.planet}`, c.stones && `Pedras: ${c.stones}`, c.herbs && `Ervas: ${c.herbs}`]
          .filter(Boolean)
          .join(' · ')
      : '';
    lines.push(
      `${idx + 1}. [${slot.positionTitle}] ${c.pt} (${c.name}) — ${c.suitPt} (${c.liliferElement || c.element})${isRev ? ' · INVERTIDA' : ''}`,
      `   Significado (${isRev ? 'invertido' : 'direito'}): ${activeMeaning}`,
      corr ? `   Correspondências Lilifer: ${corr}` : '',
      isLilifer && c.affirmation ? `   Afirmação: "${c.affirmation}"` : '',
      suit ? `   Família: ${suit.shortArchetype}` : ''
    );
  });
  if (spread.id === 'mandala-doze-meses') {
    lines.push(
      '',
      'Siga o método clássico da Mandala dos Doze Meses:',
      '1) Leia primeiro a 13ª carta (Centro / Carta do Ano), que dá o tom de todos os meses.',
      '2) Aponte padrões que se repetem no círculo (ex.: cartas de luz/clareza, movimento ou introspecção).',
      '3) Destaque os meses de atenção ou ruptura (grandes viradas).',
      '4) Leia os 12 meses sempre em diálogo com as cartas vizinhas (mês anterior e próximo), nunca isoladamente.'
    );
  } else if (spread.id === 'mandala-astrologica') {
    lines.push(
      '',
      'Siga o método da Mandala Astrológica (12 Casas + Síntese central):',
      '1) Comece pela 13ª carta no centro (Síntese).',
      '2) Analise as 4 Casas Angulares: C1 (Identidade), C4 (Lar), C7 (Relações) e C10 (Carreira).',
      '3) Leia os eixos opostos em diálogo (1↔7, 2↔8, 3↔9, 4↔10, 5↔11, 6↔12).',
      '4) Percorra as 12 Casas (C1 a C12) integrando cada área à Síntese central.'
    );
  } else if (spread.id === 'leitura-em-funil') {
    lines.push(
      '',
      'Siga o método da Leitura em Funil (5 camadas):',
      '1) O Clima — o conjunto pesa ou clareia?',
      '2) A História — o que acontece lendo as cenas em sequência?',
      '3) Os Papéis — quem age, quem fica parado e qual deles representa o consulente?',
      '4) O Peso — quantos Arcanos Maiores e quais Naipes apareceram?',
      `5) O Detalhe — qual símbolo sutil ${isLilifer ? 'do Lilifer Tarot' : 'das gravuras de Marselha'} revela a chave final?`
    );
  } else if (spread.id === 'sim-ou-nao') {
    lines.push(
      '',
      'Siga o método da Tiragem de Sim ou Não (1 carta para resposta rápida ou 3 cartas por maioria):',
      '1) Indique a tendência principal (Sim, Não ou Talvez/Depende) considerando o significado no contexto da pergunta.',
      '2) Traga também o atalho por naipe/energia (Copas = sim fluido, Ouros = sim com esforço, Paus = talvez/depende de ação, Espadas = não/resistência, Maiores = fatores fora do controle).',
      '3) Feche com uma condição prática e um conselho claro.'
    );
  }
  if (dominantSuit) {
    lines.push(
      '',
      `${isPrism ? 'Cor predominante' : 'Família predominante'} (${dominantSuit.pt}): ${dominantSuit.inReading}`
    );
  }
  return lines.filter(Boolean).join('\n');
}

export default function App() {
  const initialSession = useMemo(() => loadSavedSession(), []);
  const [activeTab, setActiveTab] = useState('reading');
  const [mode, setMode] = useState(() => initialSession?.mode || 'virtual');
  const [selectedSpreadId, setSelectedSpreadId] = useState(
    () => initialSession?.selectedSpreadId || SPREADS[1].id
  );
  const [question, setQuestion] = useState(() => initialSession?.question || '');
  const [mandalaMajorOnly, setMandalaMajorOnly] = useState(() =>
    typeof initialSession?.mandalaMajorOnly === 'boolean' ? initialSession.mandalaMajorOnly : true
  );
  const [yesNoCardCount, setYesNoCardCount] = useState(() =>
    initialSession?.yesNoCardCount === 3 ? 3 : 1
  );
  const [showGazeMode, setShowGazeMode] = useState(false);
  const [pinnedMandala, setPinnedMandala] = useState(() => loadPinnedMandala());

  // Optional Reversed Cards (OFF by default for beginners)
  const [reversalsEnabled, setReversalsEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(REVERSALS_STORAGE) === 'true';
    } catch {
      return false;
    }
  });

  // Reading session state
  const [stage, setStage] = useState(() => initialSession?.stage || 'setup');
  const [shuffledDeck, setShuffledDeck] = useState([]);
  const [slots, setSlots] = useState(() => initialSession?.slots || []);
  const [pickerSlotIdx, setPickerSlotIdx] = useState(null);
  const [inspectItem, setInspectItem] = useState(null);
  const {
    supported: gyroSupported,
    needsPermission: gyroNeedsPermission,
    active: gyroActive,
    requestGyro,
    disableGyro,
  } = useGyro();

  // AI & saving state
  const [apiKey, setApiKey] = useState(() => {
    try {
      return window.localStorage.getItem(API_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [serverAiConfigured, setServerAiConfigured] = useState(false);
  const [dailyAiLimit, setDailyAiLimit] = useState(10);
  const [aiConsent, setAiConsent] = useState(() => {
    try {
      return window.localStorage.getItem('lamina_ai_consent_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [aiQuota, setAiQuota] = useState(null);
  const [aiConsentModalOpen, setAiConsentModalOpen] = useState(false);
  const [visualConfirmOpen, setVisualConfirmOpen] = useState(false);
  const lastAiVisualRef = useRef(false);
  const pendingAiActionRef = useRef(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState(() => initialSession?.aiAnalysis || '');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [notes, setNotes] = useState(() => initialSession?.notes || '');
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(() => initialSession?.savedId || null);
  const [saveError, setSaveError] = useState('');

  // Firebase Auth & Firestore Journal state
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [showOpenInBrowser, setShowOpenInBrowser] = useState(() => isEmbeddedPreview());
  const [readings, setReadings] = useState([]);
  const [journalLoading, setJournalLoading] = useState(false);

  // Theme (Escuro Editorial Azul-Noite by default, toggleable to Claro Pergaminho)
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE) || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [immersiveEnabled, setImmersiveEnabled] = useState(() => loadImmersivePreference());
  const [reducedMotion, setReducedMotion] = useState(() => {
    try {
      return window.localStorage.getItem(REDUCED_MOTION_STORAGE) === 'true';
    } catch {
      return false;
    }
  });
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pwaUpdateReady, setPwaUpdateReady] = useState(false);
  const applyPwaUpdateRef = useRef(null);
  const [pickerEverOpened, setPickerEverOpened] = useState(false);
  const [storyEverOpened, setStoryEverOpened] = useState(false);
  const [spreadsGuideOpen, setSpreadsGuideOpen] = useState(false);
  const [spreadsGuideEverOpened, setSpreadsGuideEverOpened] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      return window.localStorage.getItem(WELCOME_SEEN_STORAGE) !== 'true';
    } catch {
      return false;
    }
  });
  const [welcomeEverOpened, setWelcomeEverOpened] = useState(welcomeOpen);
  const [splashOpen, setSplashOpen] = useState(() => {
    try {
      return window.sessionStorage.getItem(SPLASH_SEEN_SESSION) !== 'true';
    } catch {
      return true;
    }
  });
  const [newYearModalOpen, setNewYearModalOpen] = useState(false);

  useEffect(() => {
    if (!splashOpen && !welcomeOpen && shouldShowNewYearPrompt()) {
      setNewYearModalOpen(true);
    }
  }, [splashOpen, welcomeOpen]);

  const dismissNewYearModal = useCallback(() => {
    setNewYearModalOpen(false);
    try {
      window.localStorage.setItem(NEW_YEAR_PROMPT_STORAGE, String(new Date().getFullYear()));
    } catch {
      // Ignore storage restrictions
    }
  }, []);
  const [tabResetSignals, setTabResetSignals] = useState({
    deck: 0,
    journal: 0,
    study: 0,
  });
  const [toast, setToast] = useState(null);

  const handleCloseSplash = useCallback(() => {
    setSplashOpen(false);
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_SESSION, 'true');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const showToast = useCallback((message, tone = 'success', action = null) => {
    setToast({
      id: Date.now() + Math.random(),
      message,
      tone,
      actionLabel: action?.label || '',
      onAction: action?.onAction || null,
    });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const [dailyCardState, setDailyCardState] = useState(() => {
    try {
      const raw = window.localStorage.getItem(DAILY_CARD_STORAGE);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.dateKey === getTodayDateKey() && parsed.cardId) {
        return { cardId: parsed.cardId, reversed: Boolean(parsed.reversed) };
      }
      return null;
    } catch {
      return null;
    }
  });

  const [dailyLenormandState, setDailyLenormandState] = useState(() => {
    try {
      const raw = window.localStorage.getItem('lamina_lenormand_daily_card');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.dateKey === getTodayDateKey() && parsed.cardId) {
        return { cardId: parsed.cardId, reversed: false };
      }
      return null;
    } catch {
      return null;
    }
  });

  const [dailyPrismState, setDailyPrismState] = useState(() => {
    try {
      const raw = window.localStorage.getItem('lamina_prism_daily_card');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.dateKey === getTodayDateKey() && parsed.cardId) {
        return { cardId: parsed.cardId, reversed: false };
      }
      return null;
    } catch {
      return null;
    }
  });

  const [dailyDeckMode, setDailyDeckMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_DECK_STORAGE);
      if (saved === 'lenormand') return 'lenormand';
      if (saved === 'prism') return 'prism';
      return 'tarot';
    } catch {
      return 'tarot';
    }
  });

  const [storyModal, setStoryModal] = useState({
    open: false,
    title: '',
    generating: false,
    imageResult: null,
    error: '',
  });

  const todayLabel = useMemo(() => formatTodayPt(), []);
  const firstName = useMemo(() => getFirstName(user), [user]);

  const [activeDeckId, setActiveDeckId] = useState(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_DECK_STORAGE);
      return saved && DECK_CATALOG[saved] ? saved : 'marselha';
    } catch {
      return 'marselha';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-deck', activeDeckId);
    try {
      window.localStorage.setItem(ACTIVE_DECK_STORAGE, activeDeckId);
    } catch {
      // Ignore storage restrictions
    }
  }, [activeDeckId]);

  const activeDeckMeta = useMemo(() => getDeckMeta(activeDeckId), [activeDeckId]);
  const deckCards = useMemo(() => buildDeckCards(activeDeckId), [activeDeckId]);
  const deckAllowsReversals = activeDeckMeta.supportsReversals !== false;

  const handleChangeDeckId = useCallback(
    (nextId) => {
      const normalized = nextId && DECK_CATALOG[nextId] ? nextId : 'marselha';
      if (normalized === activeDeckId) return;
      triggerImmersive('tap', immersiveEnabled);
      const nextMeta = getDeckMeta(normalized);
      if (!nextMeta.hasCardAudio) {
        stopCardAmbient({ fadeMs: 180 });
      }
      if (normalized !== 'marselha') {
        setShowGazeMode(false);
      }
      setActiveDeckId(normalized);
      const nextSpreads = nextMeta.exclusiveSpreadsOnly
        ? SPREADS.filter((s) => s.deckTag === normalized)
        : SPREADS.filter((s) => !s.deckTag || s.deckTag === normalized);
      if (!nextSpreads.some((s) => s.id === selectedSpreadId)) {
        if (nextSpreads[0]) setSelectedSpreadId(nextSpreads[0].id);
        setSetupStep('hub');
      }
      showToast(
        `Baralho alterado: ${nextMeta.name} (${nextMeta.cardCount} cartas)`,
        'info'
      );
    },
    [activeDeckId, immersiveEnabled, selectedSpreadId, showToast]
  );

  const handleStartSpreadWithDeck = useCallback(
    (spreadId, targetDeckId) => {
      const spread = SPREADS.find((s) => s.id === spreadId);
      const compatible = getCompatibleDeckIdsForSpread(spread);
      const chosenDeckId =
        targetDeckId && DECK_CATALOG[targetDeckId]
          ? targetDeckId
          : compatible.includes(activeDeckId)
          ? activeDeckId
          : compatible[0] || 'marselha';

      triggerImmersive('tap', immersiveEnabled);

      if (chosenDeckId !== activeDeckId) {
        const nextMeta = getDeckMeta(chosenDeckId);
        if (!nextMeta.hasCardAudio) {
          stopCardAmbient({ fadeMs: 180 });
        }
        if (chosenDeckId !== 'marselha') {
          setShowGazeMode(false);
        }
        setActiveDeckId(chosenDeckId);
        showToast(
          `Baralho selecionado: ${nextMeta.name}`,
          'info'
        );
      }

      setSelectedSpreadId(spreadId);
      resetReading('configure');
      setActiveTab('reading');
    },
    [activeDeckId, immersiveEnabled, showToast]
  );

  const handleSearchAppShortcut = useCallback(
    (shortcutId) => {
      triggerImmersive('tap', immersiveEnabled);
      if (shortcutId === 'spreads-guide') {
        openSpreadsGuide();
      } else if (shortcutId === 'tutorial') {
        openWelcomeGuide();
      } else if (shortcutId === 'deck-explorer') {
        setActiveTab('deck');
      } else if (shortcutId === 'study') {
        setActiveTab('study');
      } else if (shortcutId === 'journal') {
        setActiveTab('journal');
      } else if (shortcutId === 'account') {
        setActiveTab('account');
      }
    },
    [immersiveEnabled]
  );

  const suitsById = useMemo(() => {
    const prismBgDeep = {
      red: '#42100E',
      orange: '#401D0A',
      yellow: '#3A2B05',
      green: '#0B2F18',
      blue: '#0E2942',
      purple: '#26143E',
      pink: '#42112B',
      white: '#2A2C34',
      black: '#0D0E12',
    };
    const prismEntries = (PRISM_COLORS || []).map((c) => [
      c.id,
      {
        ...c,
        bgDeep: prismBgDeep[c.id] || '#141B2D',
      },
    ]);
    const lenormandEntries = [
      [
        'positiva',
        {
          id: 'positiva',
          pt: 'Cartas Positivas',
          element: 'Fluidez · Abertura',
          hex: '#2B6E4F',
          bgDeep: '#12281E',
          inReading:
            'A predominância de cartas positivas indica um momento favorável, com fluidez, abertura de caminhos e tendência a respostas construtivas.',
        },
      ],
      [
        'neutra',
        {
          id: 'neutra',
          pt: 'Cartas Neutras',
          element: 'Contexto · Modulação',
          hex: '#22577A',
          bgDeep: '#122636',
          inReading:
            'A predominância de cartas neutras mostra que o resultado depende muito das combinações vizinhas, do tempo e das suas escolhas práticas.',
        },
      ],
      [
        'desafio',
        {
          id: 'desafio',
          pt: 'Cartas de Desafio',
          element: 'Atenção · Cuidado',
          hex: '#B8332A',
          bgDeep: '#2C1412',
          inReading:
            'A predominância de cartas desafiadoras pede atenção, cautela e clareza para evitar desgastes ou resolver pontos pendentes de forma direta.',
        },
      ],
    ];
    return Object.fromEntries([
      ...SUITS.map((s) => [s.id, s]),
      ...prismEntries,
      ...lenormandEntries,
    ]);
  }, []);
  const cardsById = useMemo(
    () => Object.fromEntries([...Object.entries(ALL_CARDS_BY_ID), ...deckCards.map((c) => [c.id, c])]),
    [deckCards]
  );
  const dailyCard = useMemo(() => {
    if (dailyDeckMode === 'prism') {
      return dailyPrismState?.cardId ? ALL_CARDS_BY_ID[dailyPrismState.cardId] || null : null;
    }
    if (dailyDeckMode === 'lenormand') {
      return dailyLenormandState?.cardId ? ALL_CARDS_BY_ID[dailyLenormandState.cardId] || null : null;
    }
    return dailyCardState?.cardId ? cardsById[dailyCardState.cardId] || null : null;
  }, [dailyDeckMode, dailyPrismState, dailyLenormandState, dailyCardState, cardsById]);
  const dailyCardReversed =
    dailyDeckMode === 'tarot' && deckAllowsReversals && Boolean(dailyCardState?.reversed);
  const gazeSupported = activeDeckId === 'marselha';
  const effectiveShowGaze = gazeSupported && showGazeMode;

  const availableSpreads = useMemo(() => {
    if (activeDeckMeta.exclusiveSpreadsOnly) {
      return SPREADS.filter((s) => s.deckTag === activeDeckId);
    }
    return SPREADS.filter((s) => !s.deckTag || s.deckTag === activeDeckId);
  }, [activeDeckId, activeDeckMeta.exclusiveSpreadsOnly]);

  const selectedSpread = useMemo(
    () => availableSpreads.find((s) => s.id === selectedSpreadId) || availableSpreads[0] || SPREADS[0],
    [availableSpreads, selectedSpreadId]
  );

  const effectiveSpread = useMemo(() => {
    if (selectedSpread.id === 'sim-ou-nao' && yesNoCardCount === 3) {
      return {
        ...selectedSpread,
        cardCount: 3,
        diagram: {
          aspectHeight: 155,
          cards: [
            { index: 1, x: 26, y: 50, dashed: false },
            { index: 2, x: 50, y: 50, dashed: false },
            { index: 3, x: 74, y: 50, dashed: false },
          ],
        },
        positions: [
          { index: 1, title: 'Tendência 1', en: 'Primeiro sinal da pergunta' },
          { index: 2, title: 'Confirmação 2', en: 'Segunda lâmina de equilíbrio' },
          { index: 3, title: 'Desfecho 3', en: 'Terceira lâmina que decide a maioria' },
        ],
      };
    }
    return selectedSpread;
  }, [selectedSpread, yesNoCardCount]);

  const isMajorOnlySession =
    effectiveSpread.defaultDeckScope === 'major' && mandalaMajorOnly;

  const activeDeck = useMemo(
    () => (isMajorOnlySession ? deckCards.filter((c) => c.suitId === 'major') : deckCards),
    [isMajorOnlySession, deckCards]
  );

  const activeSuits = useMemo(
    () => (isMajorOnlySession ? SUITS.filter((s) => s.id === 'major') : SUITS),
    [isMajorOnlySession]
  );

  const [spreadUsage, setSpreadUsage] = useState(() => loadSpreadUsage());

  const recordSpreadUsage = useCallback((spreadId) => {
    if (!spreadId) return;
    setSpreadUsage((prev) => {
      const next = { ...prev, [spreadId]: (Number(prev[spreadId]) || 0) + 1 };
      try {
        window.localStorage.setItem(SPREAD_USAGE_STORAGE, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const combinedSpreadUsage = useMemo(() => {
    const cloudCounts = {};
    readings.forEach((r) => {
      if (r?.spreadId) {
        cloudCounts[r.spreadId] = (cloudCounts[r.spreadId] || 0) + 1;
      }
    });
    const merged = { ...spreadUsage };
    Object.entries(cloudCounts).forEach(([id, count]) => {
      merged[id] = Math.max(Number(merged[id]) || 0, count);
    });
    return merged;
  }, [spreadUsage, readings]);

  const sortedSpreads = useMemo(() => {
    const defaultOrder =
      activeDeckId === 'lilifer'
        ? [
            'lilifer-inner-witch',
            'lilifer-do-or-dont',
            'lilifer-fem-masc',
            'lilifer-ancestors',
            'lilifer-guardians',
            'lilifer-halloween',
            'sim-ou-nao',
            'leitura-em-funil',
            'mandala-doze-meses',
            'mandala-astrologica',
            'passado-presente-futuro',
            'carta-do-dia',
            'conselho-rapido',
            'decisao-a-b',
            'cruz-simples',
            'cruz-celta',
          ]
        : [
            'sim-ou-nao',
            'leitura-em-funil',
            'mandala-doze-meses',
            'mandala-astrologica',
            'passado-presente-futuro',
            'carta-do-dia',
            'conselho-rapido',
            'decisao-a-b',
            'cruz-simples',
            'cruz-celta',
          ];
    const orderRank = (id) => {
      const idx = defaultOrder.indexOf(id);
      return idx === -1 ? 999 : idx;
    };
    return [...availableSpreads].sort((a, b) => {
      const diff = (combinedSpreadUsage[b.id] || 0) - (combinedSpreadUsage[a.id] || 0);
      if (diff !== 0) return diff;
      return orderRank(a.id) - orderRank(b.id);
    });
  }, [availableSpreads, combinedSpreadUsage, activeDeckId]);

  const [setupStep, setSetupStep] = useState('hub');

  const openWelcomeGuide = () => {
    triggerImmersive('modal', immersiveEnabled);
    setWelcomeEverOpened(true);
    setWelcomeOpen(true);
  };

  const closeWelcomeGuide = () => {
    setWelcomeOpen(false);
    try {
      window.localStorage.setItem(WELCOME_SEEN_STORAGE, 'true');
    } catch {
      // Ignore storage restrictions
    }
  };

  const openSpreadsGuide = () => {
    triggerImmersive('modal', immersiveEnabled);
    setSpreadsGuideEverOpened(true);
    setSpreadsGuideOpen(true);
  };

  const toggleReversals = () => {
    triggerImmersive('tap', immersiveEnabled);
    setReversalsEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(REVERSALS_STORAGE, next ? 'true' : 'false');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  useEffect(() => {
    setInspectItem(null);
    stopCardAmbient({ fadeMs: 260 });
    const scrollTop = () => {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, 0);
      }
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    };
    scrollTop();
    const raf = window.requestAnimationFrame(scrollTop);
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE, theme);
    } catch {
      // Ignore storage restrictions
    }
    const nextColor = theme === 'dark' ? '#090D16' : '#F4EDE0';
    document.documentElement.style.backgroundColor = nextColor;
    document.body.style.backgroundColor = nextColor;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', nextColor);
    }
  }, [theme, activeTab]);

  const toggleTheme = () => {
    triggerImmersive('tap', immersiveEnabled);
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleImmersive = () => {
    setImmersiveEnabled((prev) => {
      const next = !prev;
      saveImmersivePreference(next);
      if (next) {
        triggerImmersive('tap', true);
      } else {
        stopAttuneAudio({ fadeMs: 180 });
        stopCardAmbient({ fadeMs: 180 });
      }
      return next;
    });
  };

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.setAttribute('data-reduced-motion', 'true');
    } else {
      document.documentElement.removeAttribute('data-reduced-motion');
    }
    try {
      window.localStorage.setItem(REDUCED_MOTION_STORAGE, reducedMotion ? 'true' : 'false');
    } catch {
      // Ignore storage restrictions
    }
  }, [reducedMotion]);

  const toggleReducedMotion = () => {
    triggerImmersive('tap', immersiveEnabled);
    setReducedMotion((prev) => !prev);
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    const unregister = registerPwa({
      onUpdateReady: (applyUpdate) => {
        applyPwaUpdateRef.current = applyUpdate;
        setPwaUpdateReady(true);
      },
    });
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unregister();
    };
  }, []);

  useEffect(() => {
    if (pickerSlotIdx !== null) setPickerEverOpened(true);
  }, [pickerSlotIdx]);

  useEffect(() => {
    if (storyModal.open) setStoryEverOpened(true);
  }, [storyModal.open]);

  useEffect(() => {
    if (activeTab !== 'reading' && !aiLoading) {
      stopAttuneAudio({ fadeMs: 250 });
    }
  }, [activeTab, aiLoading]);

  useEffect(() => {
    if (dailyCard?.id) {
      preloadCardAmbient(dailyCard.id);
    }
  }, [dailyCard?.id]);

  useEffect(() => {
    if (stage !== 'board' || !slots.length) return;
    slots.forEach((s, idx) => {
      if (s?.card?.id && (s.revealed || (mode === 'virtual' && (idx === 0 || idx === 12)))) {
        preloadCardAmbient(s.card.id);
      }
    });
  }, [stage, slots, mode]);

  useEffect(() => () => stopAttuneAudio({ fadeMs: 0 }), []);

  const [keySyncedInCloud, setKeySyncedInCloud] = useState(false);
  const [studyProgress, setStudyProgress] = useState(() => loadLocalStudyProgress());
  const [studyCloudSynced, setStudyCloudSynced] = useState(false);
  const studyStreak = useMemo(() => computeEffectiveStreak(studyProgress), [studyProgress]);

  const handleRecordStudySession = ({ mode: sessionMode, title, results }) => {
    let nextProgress = null;
    setStudyProgress((prev) => {
      nextProgress = recordStudySession(prev, { mode: sessionMode, title, results });
      saveLocalStudyProgress(nextProgress);
      return nextProgress;
    });
    if (auth.currentUser && nextProgress) {
      setDoc(doc(db, 'tarotStudyProgress', auth.currentUser.uid), nextProgress)
        .then(() => setStudyCloudSynced(true))
        .catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, `tarotStudyProgress/${auth.currentUser.uid}`);
        });
    }
    return nextProgress;
  };

  const handleDrawDailyCard = (modeOverride) => {
    const targetMode =
      modeOverride === 'prism' || (modeOverride !== 'tarot' && modeOverride !== 'lenormand' && dailyDeckMode === 'prism')
        ? 'prism'
        : modeOverride === 'lenormand' || (modeOverride !== 'tarot' && dailyDeckMode === 'lenormand')
        ? 'lenormand'
        : 'tarot';
    const dateKey = getTodayDateKey();

    if (targetMode === 'prism') {
      const picked = cryptoPick(buildDeckCards('prism'));
      if (!picked) return;
      setDailyPrismState({ cardId: picked.id, reversed: false });
      triggerImmersive('daily', immersiveEnabled);
      showToast(`Carta Prism do Dia: ${picked.pt}`);
      try {
        window.localStorage.setItem(
          'lamina_prism_daily_card',
          JSON.stringify({ dateKey, cardId: picked.id, reversed: false })
        );
      } catch {
        // Ignore storage restrictions
      }
      return;
    }

    if (targetMode === 'lenormand') {
      const picked = cryptoPick(buildDeckCards('lenormand'));
      if (!picked) return;
      setDailyLenormandState({ cardId: picked.id, reversed: false });
      triggerImmersive('daily', immersiveEnabled);
      showToast(`Carta Cigana do Dia: ${picked.pt}`);
      try {
        window.localStorage.setItem(
          'lamina_lenormand_daily_card',
          JSON.stringify({ dateKey, cardId: picked.id, reversed: false })
        );
      } catch {
        // Ignore storage restrictions
      }
      return;
    }

    const tarotPool = activeDeckId === 'lilifer' ? buildDeckCards('lilifer') : buildDeckCards('marselha');
    const picked = cryptoPick(tarotPool);
    if (!picked) return;
    const isRev = rollReversed(reversalsEnabled);
    setDailyCardState({ cardId: picked.id, reversed: isRev });
    triggerImmersive('daily', immersiveEnabled);
    showToast(`Lâmina do Dia: ${picked.pt}`);
    try {
      window.localStorage.setItem(
        DAILY_CARD_STORAGE,
        JSON.stringify({ dateKey, cardId: picked.id, reversed: isRev })
      );
    } catch {
      // Ignore storage restrictions
    }
    if (user) {
      setDoc(
        doc(db, 'tarotUserSettings', user.uid),
        {
          dailyCard: { dateKey, cardId: picked.id, reversed: isRev },
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      ).catch((err) => {
        handleFirestoreError(err, OperationType.WRITE, `tarotUserSettings/${user.uid}`);
      });
    }
  };

  const handleExportJournalJson = async () => {
    const { exportJournalJson } = await import('./utils/journalExporter.js');
    exportJournalJson({
      readings,
      studyProgress,
      userEmail: user?.email || '',
    });
  };

  const handleExportJournalPdf = async () => {
    const { exportJournalPdf } = await import('./utils/journalExporter.js');
    exportJournalPdf({
      readings,
      cardsById,
      suitsById,
      studyProgress,
      userEmail: user?.email || '',
    });
  };

  const handleImportJournalJson = async (file) => {
    try {
      const { parseJournalBackupJson } = await import('./utils/journalExporter.js');
      const { readings: importedReadings, studyProgress: importedStudy } =
        await parseJournalBackupJson(file);

      let studyMerged = false;
      if (importedStudy) {
        const merged = mergeStudyProgress(loadLocalStudyProgress(), importedStudy);
        setStudyProgress(merged);
        saveLocalStudyProgress(merged);
        studyMerged = true;
        if (auth.currentUser) {
          setDoc(doc(db, 'tarotStudyProgress', auth.currentUser.uid), merged)
            .then(() => setStudyCloudSynced(true))
            .catch((err) => {
              handleFirestoreError(err, OperationType.WRITE, `tarotStudyProgress/${auth.currentUser.uid}`);
            });
        }
      }

      let addedReadings = 0;
      let skippedDuplicates = 0;
      let readingsNeedLogin = false;

      if (importedReadings.length > 0) {
        let currentUser = auth.currentUser;
        if (!currentUser) {
          currentUser = await handleGoogleSignIn();
        }
        if (!currentUser) {
          readingsNeedLogin = true;
        } else {
          const readingSig = (r) =>
            `${r.createdAt || ''}|${r.spreadId || ''}|${(r.cards || [])
              .map((c) => `${c.cardId}:${c.reversed ? '1' : '0'}`)
              .join(',')}`;
          const existingSigs = new Set(readings.map(readingSig));

          for (const item of importedReadings) {
            const sig = readingSig(item);
            if (existingSigs.has(sig)) {
              skippedDuplicates += 1;
              continue;
            }
            existingSigs.add(sig);
            await addDoc(collection(db, 'tarotReadings'), {
              ...item,
              ownerId: currentUser.uid,
            });
            addedReadings += 1;
          }
        }
      }

      if (readingsNeedLogin) {
        showToast(
          studyMerged
            ? 'Estudos importados! Entre com o Google para restaurar também as tiragens no Diário.'
            : 'Entre com o Google para importar as tiragens do backup no Diário.',
          'info'
        );
        return;
      }

      const parts = [];
      if (addedReadings > 0) {
        parts.push(`${addedReadings} ${addedReadings === 1 ? 'nova tiragem' : 'novas tiragens'}`);
      } else if (skippedDuplicates > 0) {
        parts.push('tiragens já estavam sincronizadas');
      }
      if (studyMerged) {
        parts.push('progresso de estudos mesclado');
      }

      triggerImmersive('tap', immersiveEnabled);
      showToast(
        parts.length > 0
          ? `Backup importado: ${parts.join(' · ')}.`
          : 'Backup importado sem novos registros.'
      );
    } catch (err) {
      showToast(err?.message || 'Não foi possível importar o arquivo JSON.', 'error');
    }
  };

  const closeStoryModal = () => {
    setStoryModal((prev) => {
      if (prev.imageResult?.url) {
        URL.revokeObjectURL(prev.imageResult.url);
      }
      return { open: false, title: '', generating: false, imageResult: null, error: '' };
    });
  };

  const handleShareDailyStory = async (card, reversed = false) => {
    triggerImmersive('tap', immersiveEnabled);
    setStoryEverOpened(true);
    setStoryModal({
      open: true,
      title: `Lâmina do Dia · ${card.pt}`,
      generating: true,
      imageResult: null,
      error: '',
    });
    try {
      const { generateDailyCardStory } = await import('./utils/storyExporter.js');
      const res = await generateDailyCardStory(card, suitsById[card.suitId], todayLabel, reversed);
      setStoryModal({
        open: true,
        title: `Lâmina do Dia · ${card.pt}`,
        generating: false,
        imageResult: res,
        error: '',
      });
    } catch (err) {
      setStoryModal({
        open: true,
        title: `Lâmina do Dia · ${card.pt}`,
        generating: false,
        imageResult: null,
        error: err?.message || 'Erro ao gerar a imagem do Story.',
      });
    }
  };

  const handleShareReadingStory = async () => {
    if (!allReady) return;
    triggerImmersive('tap', immersiveEnabled);
    setStoryEverOpened(true);
    setStoryModal({
      open: true,
      title: `Story · ${effectiveSpread.pt}`,
      generating: true,
      imageResult: null,
      error: '',
    });
    try {
      const { generateReadingStory } = await import('./utils/storyExporter.js');
      const res = await generateReadingStory({
        spread: effectiveSpread,
        question,
        slots,
        dominantSuit,
        dateLabel: todayLabel,
        aiAnalysis,
      });
      setStoryModal({
        open: true,
        title: `Story · ${effectiveSpread.pt}`,
        generating: false,
        imageResult: res,
        error: '',
      });
    } catch (err) {
      setStoryModal({
        open: true,
        title: `Story · ${effectiveSpread.pt}`,
        generating: false,
        imageResult: null,
        error: err?.message || 'Erro ao gerar a imagem do Story.',
      });
    }
  };

  const [exportingReadingPdf, setExportingReadingPdf] = useState(false);

  const handleExportReadingPdf = async () => {
    if (!allReady || exportingReadingPdf) return;
    triggerImmersive('tap', immersiveEnabled);
    setExportingReadingPdf(true);
    try {
      const { exportSingleReadingPdf } = await import('./utils/readingPdfExporter.js');
      const result = await exportSingleReadingPdf({
        spread: effectiveSpread,
        question,
        slots,
        dominantSuit,
        suitsById,
        mode,
        reversalsEnabled,
        aiAnalysis,
        notes,
      });
      if (result?.shared) {
        showToast('PDF da tiragem compartilhado!', 'success');
      } else if (!result?.canceled) {
        showToast('PDF completo da tiragem salvo!', 'success');
      }
    } catch (err) {
      showToast(err?.message || 'Não foi possível gerar o PDF da tiragem.', 'error');
    } finally {
      setExportingReadingPdf(false);
    }
  };

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d.serverAiConfigured === 'boolean') {
          setServerAiConfigured(d.serverAiConfigured);
        }
        if (d && typeof d.dailyAiLimit === 'number' && d.dailyAiLimit > 0) {
          setDailyAiLimit(d.dailyAiLimit);
        }
      })
      .catch(() => {});
  }, []);

  const refreshAiQuota = useCallback(async () => {
    if (!serverAiConfigured || !auth.currentUser) {
      setAiQuota(null);
      return;
    }
    try {
      const idToken = await auth.currentUser.getIdToken();
      if (!idToken) return;
      const res = await fetch('/api/ai-quota', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (typeof data?.used === 'number' && typeof data?.limit === 'number') {
        setAiQuota({
          used: data.used,
          limit: data.limit,
          remaining: Math.max(0, data.limit - data.used),
        });
      }
    } catch {
      // Ignore transient quota fetch error
    }
  }, [serverAiConfigured]);

  useEffect(() => {
    if (user && serverAiConfigured && !apiKey) {
      refreshAiQuota();
    } else if (!user) {
      setAiQuota(null);
    }
  }, [user, serverAiConfigured, apiKey, refreshAiQuota]);

  useEffect(() => {
    let unsubReadings = null;
    let unsubSettings = null;
    let unsubStudy = null;
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (unsubReadings) {
        unsubReadings();
        unsubReadings = null;
      }
      if (unsubSettings) {
        unsubSettings();
        unsubSettings = null;
      }
      if (unsubStudy) {
        unsubStudy();
        unsubStudy = null;
      }
      if (!currentUser) {
        setReadings([]);
        setJournalLoading(false);
        setKeySyncedInCloud(false);
        setStudyCloudSynced(false);
        return;
      }
      setJournalLoading(true);
      const q = query(
        collection(db, 'tarotReadings'),
        where('ownerId', '==', currentUser.uid)
      );
      unsubReadings = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setReadings(list);
          setJournalLoading(false);
        },
        (err) => {
          setJournalLoading(false);
          handleFirestoreError(err, OperationType.LIST, 'tarotReadings');
        }
      );

      const settingsRef = doc(db, 'tarotUserSettings', currentUser.uid);
      unsubSettings = onSnapshot(
        settingsRef,
        (snap) => {
          const data = snap.exists() ? snap.data() : {};
          const todayKey = getTodayDateKey();

          if (typeof data.geminiApiKey === 'string' && data.geminiApiKey.trim()) {
            const cloudKey = data.geminiApiKey.trim();
            setApiKey(cloudKey);
            setKeySyncedInCloud(true);
            try {
              window.localStorage.setItem(API_KEY_STORAGE, cloudKey);
            } catch {
              // Ignore
            }
          } else {
            setKeySyncedInCloud(false);
          }

          if (data.dailyCard && data.dailyCard.dateKey === todayKey && data.dailyCard.cardId) {
            setDailyCardState({
              cardId: data.dailyCard.cardId,
              reversed: Boolean(data.dailyCard.reversed),
            });
            try {
              window.localStorage.setItem(
                DAILY_CARD_STORAGE,
                JSON.stringify({
                  dateKey: todayKey,
                  cardId: data.dailyCard.cardId,
                  reversed: Boolean(data.dailyCard.reversed),
                })
              );
            } catch {
              // Ignore
            }
          } else {
            try {
              const rawLocal = window.localStorage.getItem(DAILY_CARD_STORAGE);
              const parsed = rawLocal ? JSON.parse(rawLocal) : null;
              if (parsed && parsed.dateKey === todayKey && parsed.cardId) {
                setDoc(
                  settingsRef,
                  {
                    dailyCard: {
                      dateKey: todayKey,
                      cardId: parsed.cardId,
                      reversed: Boolean(parsed.reversed),
                    },
                    updatedAt: new Date().toISOString(),
                  },
                  { merge: true }
                ).catch(() => {});
              }
            } catch {
              // Ignore
            }
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, `tarotUserSettings/${currentUser.uid}`);
        }
      );

      const studyRef = doc(db, 'tarotStudyProgress', currentUser.uid);
      unsubStudy = onSnapshot(
        studyRef,
        (snap) => {
          const local = loadLocalStudyProgress();
          const remote = snap.exists() ? snap.data() : null;
          const merged = mergeStudyProgress(local, remote);
          setStudyProgress(merged);
          saveLocalStudyProgress(merged);
          setStudyCloudSynced(true);

          if (merged.updatedAt && (!remote || (remote.updatedAt || '') < merged.updatedAt)) {
            setDoc(studyRef, merged).catch(() => {});
          }
        },
        (err) => {
          handleFirestoreError(err, OperationType.GET, `tarotStudyProgress/${currentUser.uid}`);
        }
      );
    });
    return () => {
      unsubAuth();
      if (unsubReadings) unsubReadings();
      if (unsubSettings) unsubSettings();
      if (unsubStudy) unsubStudy();
    };
  }, []);

  const handleSaveApiKey = async (nextKey, saveToCloud = true) => {
    setApiKey(nextKey);
    try {
      if (nextKey) {
        window.localStorage.setItem(API_KEY_STORAGE, nextKey);
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {
      // Ignore
    }

    if (user && saveToCloud) {
      try {
        await setDoc(
          doc(db, 'tarotUserSettings', user.uid),
          {
            geminiApiKey: nextKey || '',
            updatedAt: new Date().toISOString(),
          },
          { merge: true }
        );
        setKeySyncedInCloud(Boolean(nextKey));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `tarotUserSettings/${user.uid}`);
      }
    } else if (!nextKey) {
      setKeySyncedInCloud(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      const signedInUser = await signInWithGoogle();
      return signedInUser;
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowOpenInBrowser(true);
        setAuthError(
          'O popup de login foi bloqueado ou fechado. Se estiver em uma prévia embutida, abra o app diretamente no navegador para entrar.'
        );
      } else {
        setAuthError('Não foi possível entrar com o Google agora. Tente novamente.');
      }
      return null;
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      showToast('Você saiu da sua conta Google.', 'info');
    } catch {
      showToast('Não foi possível sair agora.', 'error');
    }
  };

  const handlePinMandala = useCallback(
    (entry) => {
      if (!entry || !Array.isArray(entry.cards) || entry.cards.length < 13) return;
      const payload = {
        id: entry.id || `local-${Date.now()}`,
        createdAt: entry.createdAt || new Date().toISOString(),
        question: entry.question || '',
        cards: entry.cards.slice(0, 13).map((c) => ({
          cardId: c.cardId || c.card?.id || '',
          reversed: Boolean(c.reversed),
        })),
      };
      setPinnedMandala(payload);
      try {
        window.localStorage.setItem(PINNED_MANDALA_STORAGE, JSON.stringify(payload));
      } catch {
        // Ignore storage restrictions
      }
      triggerImmersive('tap', immersiveEnabled);
      showToast('Mandala fixada na tela inicial (Ritual do Dia 1º)!', 'success');
    },
    [immersiveEnabled, showToast]
  );

  const handleUnpinMandala = useCallback(() => {
    setPinnedMandala(null);
    try {
      window.localStorage.removeItem(PINNED_MANDALA_STORAGE);
    } catch {
      // Ignore storage restrictions
    }
    showToast('Mandala desfixada da tela inicial.', 'info');
  }, [showToast]);

  const clearLocalAppState = async () => {
    stopAttuneAudio({ fadeMs: 0 });
    stopCardAmbient({ fadeMs: 0 });

    try {
      const keysToRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith('lamina_')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // Ignore storage restrictions
    }

    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cacheNames = await window.caches.keys();
        await Promise.all(
          cacheNames
            .filter((name) => name.startsWith('lamina-tarot-'))
            .map((name) => window.caches.delete(name))
        );
      } catch {
        // Ignore cache restrictions
      }
    }

    try {
      window.sessionStorage.removeItem(ACTIVE_SESSION_STORAGE);
    } catch {
      // Ignore storage restrictions
    }

    setTheme('dark');
    setReversalsEnabled(false);
    setImmersiveEnabled(true);
    setReducedMotion(false);
    setApiKey('');
    setKeySyncedInCloud(false);
    setAiConsent(false);
    setAiQuota(null);
    setDailyCardState(null);
    setDailyLenormandState(null);
    setDailyPrismState(null);
    setDailyDeckMode('tarot');
    setPinnedMandala(null);
    setShowGazeMode(false);
    setYesNoCardCount(1);
    setStudyProgress(loadLocalStudyProgress());
    setStudyCloudSynced(false);
    setReadings([]);
    setSpreadUsage({});
    setQuestion('');
    setNotes('');
    setSlots([]);
    setShuffledDeck([]);
    setPickerSlotIdx(null);
    setInspectItem(null);
    setAiAnalysis('');
    setAiError('');
    setSavedId(null);
    setSaveError('');
    setAuthError('');
    setCopiedPrompt(false);
    setSelectedSpreadId(SPREADS[1].id);
    setMode('virtual');
    setStage('setup');
    setSetupStep('hub');
    setSettingsOpen(false);
    setActiveTab('reading');
    setWelcomeEverOpened(true);
    setWelcomeOpen(true);
  };

  const handleResetApp = async () => {
    if (auth.currentUser) {
      await signOutUser().catch(() => {});
    }
    await clearLocalAppState();
    showToast('Aplicativo resetado com sucesso.', 'info');
  };

  const handleDeleteAccount = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      showToast('Você precisa estar conectado para excluir sua conta.', 'error');
      return false;
    }
    if (!isOnline) {
      showToast('Conecte-se à internet para apagar seus dados do servidor.', 'error');
      return false;
    }

    try {
      const uid = currentUser.uid;
      const readingsSnap = await getDocs(
        query(collection(db, 'tarotReadings'), where('ownerId', '==', uid))
      );
      await Promise.all(readingsSnap.docs.map((d) => deleteDoc(d.ref)));
      await Promise.all([
        deleteDoc(doc(db, 'tarotUserSettings', uid)).catch(() => {}),
        deleteDoc(doc(db, 'tarotStudyProgress', uid)).catch(() => {}),
      ]);
      await deleteCurrentUserAccount();
      await clearLocalAppState();
      showToast('Conta e todos os dados do servidor excluídos permanentemente.', 'info');
      return true;
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/popup-blocked'
      ) {
        showToast(
          'Reautenticação cancelada ou bloqueada. Permita o popup do Google para confirmar a exclusão.',
          'error'
        );
      } else {
        showToast('Não foi possível excluir a conta agora. Tente novamente.', 'error');
      }
      return false;
    }
  };

  useEffect(() => {
    try {
      if (stage === 'board' && slots.length > 0) {
        window.sessionStorage.setItem(
          ACTIVE_SESSION_STORAGE,
          JSON.stringify({
            stage,
            mode,
            selectedSpreadId,
            mandalaMajorOnly,
            yesNoCardCount,
            question,
            slots,
            aiAnalysis,
            notes,
            savedId,
          })
        );
      } else if (stage === 'setup') {
        window.sessionStorage.removeItem(ACTIVE_SESSION_STORAGE);
      }
    } catch {
      // Ignore storage quota/restrictions
    }
  }, [
    stage,
    mode,
    selectedSpreadId,
    mandalaMajorOnly,
    yesNoCardCount,
    question,
    slots,
    aiAnalysis,
    notes,
    savedId,
  ]);

  const resetReading = (targetStep = 'hub') => {
    stopAttuneAudio({ fadeMs: 260 });
    try {
      window.sessionStorage.removeItem(ACTIVE_SESSION_STORAGE);
    } catch {
      // Ignore
    }
    setStage('setup');
    setSetupStep(targetStep);
    setShowGazeMode(false);
    setQuestion('');
    setSlots([]);
    setShuffledDeck([]);
    setPickerSlotIdx(null);
    setAiAnalysis('');
    setAiError('');
    setNotes('');
    setSavedId(null);
    setSaveError('');
    setCopiedPrompt(false);
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setSlots([]);
    setPickerSlotIdx(null);
  };

  const startReading = (skipRitual = false) => {
    stopAttuneAudio({ fadeMs: 180 });
    recordSpreadUsage(effectiveSpread.id);
    setShowGazeMode(false);
    setAiAnalysis('');
    setAiError('');
    setSavedId(null);
    setSaveError('');
    setPickerSlotIdx(null);

    if (mode === 'physical') {
      const initialSlots = effectiveSpread.positions.map((p) => ({
        positionTitle: p.title,
        card: null,
        reversed: false,
        revealed: true,
      }));
      setSlots(initialSlots);
      setStage('board');
      return;
    }

    const deck = cryptoShuffle(activeDeck);
    setShuffledDeck(deck);
    triggerImmersive('shuffle', immersiveEnabled);

    if (skipRitual) {
      const drawn = effectiveSpread.positions.map((p, idx) => ({
        positionTitle: p.title,
        card: deck[idx],
        reversed: rollReversed(reversalsEnabled && deckAllowsReversals),
        revealed: false,
      }));
      setSlots(drawn);
      setStage('board');
      return;
    }

    setStage('shuffle');
    setTimeout(() => {
      setStage('cut');
    }, 1150);
  };

  const startQuickSingleCard = () => {
    const singleSpread = SPREADS[0];
    stopAttuneAudio({ fadeMs: 180 });
    recordSpreadUsage(singleSpread.id);
    setShowGazeMode(false);
    setActiveTab('reading');
    setMode('virtual');
    setSelectedSpreadId(singleSpread.id);
    setQuestion('');
    setAiAnalysis('');
    setAiError('');
    setSavedId(null);
    setSaveError('');
    setPickerSlotIdx(null);
    const deck = cryptoShuffle(deckCards);
    setShuffledDeck(deck);
    triggerImmersive('shuffle', immersiveEnabled);
    setSlots(
      singleSpread.positions.map((p, idx) => ({
        positionTitle: p.title,
        card: deck[idx],
        reversed: rollReversed(reversalsEnabled && deckAllowsReversals),
        revealed: false,
      }))
    );
    setStage('board');
  };

  const handleCutPile = (pileIndex) => {
    triggerImmersive('cut', immersiveEnabled);
    startAttuneAudio(immersiveEnabled, { loop: false });
    const third = Math.floor(shuffledDeck.length / 3);
    const piles = [
      shuffledDeck.slice(0, third),
      shuffledDeck.slice(third, third * 2),
      shuffledDeck.slice(third * 2),
    ];
    const reordered = [
      ...piles[pileIndex],
      ...piles[(pileIndex + 1) % 3],
      ...piles[(pileIndex + 2) % 3],
    ];
    setShuffledDeck(reordered);
    const drawn = effectiveSpread.positions.map((p, idx) => ({
      positionTitle: p.title,
      card: reordered[idx],
      reversed: rollReversed(reversalsEnabled && deckAllowsReversals),
      revealed: false,
    }));
    setSlots(drawn);
    setStage('attune');
  };

  const finishAttune = () => {
    stopAttuneAudio({ fadeMs: 420 });
    setStage('board');
  };

  const revealCard = (index) => {
    const target = slots[index];
    if (target?.card?.id) {
      preloadCardAmbient(target.card.id);
    }
    triggerImmersive('flip', immersiveEnabled);
    setSlots((prev) =>
      prev.map((s, i) => (i === index ? { ...s, revealed: true } : s))
    );
  };

  const revealAll = () => {
    slots.forEach((s) => {
      if (s?.card?.id) preloadCardAmbient(s.card.id);
    });
    triggerImmersive('flip', immersiveEnabled);
    setSlots((prev) => prev.map((s) => ({ ...s, revealed: true })));
  };

  const usedSlotMap = useMemo(() => {
    const map = {};
    slots.forEach((s, idx) => {
      if (s.card?.id) map[s.card.id] = idx;
    });
    return map;
  }, [slots]);

  const usedCardIds = useMemo(() => Object.keys(usedSlotMap), [usedSlotMap]);

  const addClarificationCard = () => {
    if (isCircularMandala(effectiveSpread.layout) || slots.length >= 12) return;
    const label = 'Lâmina de Clarificação';
    if (mode === 'physical') {
      const nextIndex = slots.length;
      setSlots((prev) => [
        ...prev,
        { positionTitle: label, card: null, reversed: false, revealed: true },
      ]);
      setPickerSlotIdx(nextIndex);
      return;
    }

    const remaining = activeDeck.filter((c) => !usedCardIds.includes(c.id));
    if (remaining.length === 0) return;
    const picked = cryptoPick(remaining);
    if (!picked) return;
    triggerImmersive('flip', immersiveEnabled);
    setSlots((prev) => [
      ...prev,
      {
        positionTitle: label,
        card: picked,
        reversed: rollReversed(reversalsEnabled && deckAllowsReversals),
        revealed: true,
      },
    ]);
  };

  const allReady = slots.length > 0 && slots.every((s) => s.card && s.revealed);
  const dominantSuit = useMemo(
    () => (allReady && !isMajorOnlySession ? getDominantSuit(slots, suitsById) : null),
    [allReady, isMajorOnlySession, slots, suitsById]
  );

  const ensureAiAccess = useCallback(
    (pendingAction) => {
      if (apiKey) return true;
      if (!serverAiConfigured) {
        setSettingsOpen(true);
        return false;
      }
      if (!auth.currentUser || !aiConsent) {
        pendingAiActionRef.current = typeof pendingAction === 'function' ? pendingAction : null;
        setAiConsentModalOpen(true);
        return false;
      }
      return true;
    },
    [apiKey, serverAiConfigured, aiConsent]
  );

  const handleAuthorizeAi = async () => {
    let activeUser = auth.currentUser;
    if (!activeUser) {
      activeUser = await handleGoogleSignIn();
      if (!activeUser) return false;
    }
    setAiConsent(true);
    try {
      window.localStorage.setItem('lamina_ai_consent_v1', 'true');
    } catch {
      // Ignore storage errors
    }
    setAiConsentModalOpen(false);
    refreshAiQuota();
    const pending = pendingAiActionRef.current;
    pendingAiActionRef.current = null;
    if (typeof pending === 'function') {
      setTimeout(() => {
        pending();
      }, 60);
    }
    return true;
  };

  const handleGenerateAi = async ({ skipGate = false, visualAnalysis = false } = {}) => {
    if (!allReady) return;
    if (!isOnline) {
      setAiError('Você está sem internet agora. Copie o resumo abaixo ou tente novamente quando reconectar.');
      return;
    }
    if (!apiKey && !serverAiConfigured) {
      setSettingsOpen(true);
      return;
    }
    if (!apiKey && serverAiConfigured && !skipGate) {
      const allowed = ensureAiAccess(() => handleGenerateAi({ skipGate: true, visualAnalysis }));
      if (!allowed) return;
    }
    lastAiVisualRef.current = visualAnalysis;
    setAiLoading(true);
    setAiError('');
    startAttuneAudio(immersiveEnabled, { loop: true });
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) {
        headers['X-Gemini-Api-Key'] = apiKey;
      } else if (auth.currentUser) {
        const idToken = await auth.currentUser.getIdToken();
        if (idToken) {
          headers.Authorization = `Bearer ${idToken}`;
        }
      }
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          spread: {
            id: effectiveSpread.id,
            name: effectiveSpread.name,
            pt: effectiveSpread.pt,
            descriptionPt: effectiveSpread.descriptionPt,
          },
          deckId: activeDeckId,
          deckName: activeDeckMeta.name,
          question,
          mode,
          reversalsEnabled,
          dominantSuit,
          visualAnalysis,
          cards: slots.map((s) => ({
            positionTitle: s.positionTitle,
            reversed: Boolean(s.reversed),
            card: s.card,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      stopAttuneAudio({ fadeMs: 360 });
      if (!res.ok) {
        if (data.quota) {
          setAiQuota(data.quota);
        }
        if (data.code === 'AUTH_REQUIRED') {
          pendingAiActionRef.current = () => handleGenerateAi({ skipGate: true });
          setAiConsentModalOpen(true);
        } else if (data.code === 'MISSING_API_KEY' || data.code === 'API_KEY_ERROR') {
          setSettingsOpen(true);
        }
        setAiError(data.error || 'Não foi possível gerar a análise com IA.');
      } else {
        if (data.quota) {
          setAiQuota(data.quota);
        }
        setAiAnalysis(data.analysis || '');
        triggerImmersive('ai-done', immersiveEnabled);
      }
    } catch {
      stopAttuneAudio({ fadeMs: 280 });
      setAiError('Erro de conexão ao gerar a análise. Verifique sua internet e tente novamente.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyPrompt = async () => {
    const txt = buildCopyPrompt(
      effectiveSpread,
      question,
      slots,
      suitsById,
      dominantSuit,
      mode,
      reversalsEnabled,
      activeDeckId
    );
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedPrompt(true);
      showToast('Resumo da tiragem copiado!');
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      showToast('Não foi possível copiar automaticamente.', 'error');
    }
  };

  const handleSaveToJournal = async () => {
    if (!allReady || saving) return;
    setSaveError('');
    if (!isOnline) {
      setSaveError('Você está offline. Conecte-se à internet para salvar no seu Diário na nuvem.');
      return;
    }
    let currentUser = auth.currentUser;
    if (!currentUser) {
      currentUser = await handleGoogleSignIn();
      if (!currentUser) return;
    }

    setSaving(true);
    try {
      const payload = {
        ownerId: currentUser.uid,
        deckId: activeDeckId,
        mode,
        spreadId: effectiveSpread.id,
        spreadName: effectiveSpread.pt,
        question: question.trim().slice(0, 600),
        cards: slots.map((s) => ({
          positionTitle: s.positionTitle.slice(0, 120),
          cardId: s.card.id,
          cardName: s.card.pt,
          suitId: s.card.suitId,
          reversed: Boolean(s.reversed),
        })),
        dominantSuitId: dominantSuit?.id ? String(dominantSuit.id) : '',
        aiAnalysis: (aiAnalysis || '').slice(0, 24000),
        notes: (notes || '').trim().slice(0, 4000),
        createdAt: new Date().toISOString(),
      };
      if (savedId) {
        const updatePayload = { ...payload };
        delete updatePayload.ownerId;
        delete updatePayload.createdAt;
        await setDoc(doc(db, 'tarotReadings', savedId), updatePayload, { merge: true });
        triggerImmersive('tap', immersiveEnabled);
        showToast('Tiragem atualizada no Diário!', 'success', {
          label: 'Ver Diário',
          onAction: () => setActiveTab('journal'),
        });
      } else {
        const ref = await addDoc(collection(db, 'tarotReadings'), payload);
        setSavedId(ref.id);
        triggerImmersive('tap', immersiveEnabled);
        showToast('Tiragem salva no Diário!', 'success', {
          label: 'Ver Diário',
          onAction: () => setActiveTab('journal'),
        });
      }
    } catch (err) {
      setSaveError('Não foi possível salvar a tiragem no diário.');
      handleFirestoreError(err, savedId ? OperationType.UPDATE : OperationType.CREATE, 'tarotReadings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReading = async (readingId) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, 'tarotReadings', readingId));
      if (pinnedMandala?.id === readingId) {
        handleUnpinMandala();
      }
      showToast('Tiragem removida do Diário.', 'info');
    } catch (err) {
      showToast('Não foi possível excluir a tiragem agora.', 'error');
      handleFirestoreError(err, OperationType.DELETE, `tarotReadings/${readingId}`);
    }
  };

  const ambientPrimaryHex = useMemo(() => {
    if (stage === 'board') {
      if (dominantSuit?.hex) return dominantSuit.hex;
      const lastRevealed = [...slots].reverse().find((s) => s.revealed && s.card);
      if (lastRevealed?.card?.hex) return lastRevealed.card.hex;
    }
    if (activeTab === 'reading' && dailyCard?.hex) return dailyCard.hex;
    if (activeTab === 'reading' && selectedSpread?.accentHex) return selectedSpread.accentHex;
    if (activeTab === 'journal') return '#2B6E4F';
    if (activeTab === 'study') return '#22577A';
    if (activeTab === 'account') return '#C99B3B';
    return '#C99B3B';
  }, [stage, dominantSuit, slots, activeTab, dailyCard, selectedSpread]);

  const ambientSecondaryHex = useMemo(() => {
    if (activeTab === 'journal') return '#C99B3B';
    if (activeTab === 'deck') return '#B8332A';
    if (activeTab === 'study') return '#C99B3B';
    if (activeTab === 'account') return '#22577A';
    return '#22577A';
  }, [activeTab]);

  const cardIds = useMemo(() => CARDS.map((c) => c.id), []);
  const lazyFallback = <TabSkeleton />;

  const handleTabPress = (tabId) => {
    triggerImmersive('tap', immersiveEnabled);
    if (tabId !== activeTab) {
      setActiveTab(tabId);
      return;
    }
    const scrollY =
      window.scrollY ||
      document.documentElement?.scrollTop ||
      document.body?.scrollTop ||
      0;
    if (scrollY > 16) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      } catch {
        window.scrollTo(0, 0);
      }
      return;
    }
    if (tabId === 'reading') {
      if (stage !== 'setup' || setupStep !== 'hub') {
        resetReading('hub');
      }
      setInspectItem(null);
      stopCardAmbient({ fadeMs: 200 });
    } else if (tabId === 'deck' || tabId === 'journal' || tabId === 'study') {
      setTabResetSignals((prev) => ({ ...prev, [tabId]: prev[tabId] + 1 }));
    }
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <SplashScreen
        open={splashOpen}
        reducedMotion={reducedMotion}
        onFinish={handleCloseSplash}
      />

      <PrismLightCanvas
        accentHex={ambientPrimaryHex}
        secondaryHex={ambientSecondaryHex}
        theme={theme}
        reducedMotion={reducedMotion}
      />

      <header className="ed-topbar">
        <div className="ed-topbar-inner">
          <div className="ed-brand">
            <img src="/icon.svg" alt="" className="ed-brand-mark" />
            <div className="ed-brand-text">
              <div className="ed-brand-greeting">
                {firstName ? `Olá, ${firstName}` : 'Lâmina'}
              </div>
              <div className="ed-brand-date">
                {activeDeckMeta.shortName} · {todayLabel}
              </div>
            </div>
          </div>

          <nav className="ed-desktop-nav" aria-label="Navegação principal">
            {[
              { id: 'reading', idx: '01', label: 'Leitura' },
              { id: 'deck', idx: '02', label: `Baralho (${deckCards.length})` },
              {
                id: 'journal',
                idx: '03',
                label: readings.length > 0 ? `Diário (${readings.length})` : 'Diário',
              },
              {
                id: 'study',
                idx: '04',
                label: studyStreak > 0 ? `Estudos (${studyStreak}d)` : 'Estudos',
              },
              { id: 'account', idx: '05', label: 'Conta' },
            ].map(({ id, idx, label }) => (
              <button
                key={id}
                type="button"
                className={`ed-nav-link ${activeTab === id ? 'is-active' : ''}`}
                onClick={() => handleTabPress(id)}
              >
                <span className="ed-nav-idx">{idx}</span>
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="ed-topbar-right">
            <button
              type="button"
              className="ed-quick-icon-btn"
              onClick={toggleImmersive}
              aria-label={immersiveEnabled ? 'Silenciar som e vibração' : 'Ativar som e vibração'}
              title={immersiveEnabled ? 'Som 8D ativo' : 'Som 8D mudo'}
            >
              {immersiveEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>

            <button
              type="button"
              className="ed-quick-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Mudar para Claro Pergaminho' : 'Mudar para Escuro Editorial'}
              title={theme === 'dark' ? 'Mudar para Claro Pergaminho' : 'Mudar para Escuro Editorial'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div className={`app-shell theme-${activeTab}`}>
        <a href="#main-content" className="skip-to-content">
          Pular para o conteúdo
        </a>

        <AnimatePresence mode="wait">
          {activeTab === 'reading' && (
            <m.main
              key="tab-reading"
              id="main-content"
              tabIndex={-1}
              className="ed-main"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {stage !== 'setup' && (
                <section className="ed-hero-block">
                  <div className="ed-hero-meta-row">
                    <span className="mono-tag">
                      {mode === 'physical' ? 'MODO // BARALHO FÍSICO' : 'MODO // TIRAGEM VIRTUAL'}
                    </span>
                    <span className="mono-tag mono-muted">
                      {String(effectiveSpread.cardCount).padStart(2, '0')}{' '}
                      {effectiveSpread.cardCount === 1 ? 'LÂMINA' : 'LÂMINAS'}
                      {reversalsEnabled ? ' · INVERTIDAS ATIVAS' : ''}
                    </span>
                  </div>

                  <div className="ed-hero-sub-row" style={{ marginTop: 0 }}>
                    <div>
                      <h1 className="ed-hero-title">{effectiveSpread.pt}</h1>
                      {question.trim() && (
                        <p className="ed-hero-lead" style={{ marginTop: 8, fontStyle: 'italic' }}>
                          “{question.trim()}”
                        </p>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {stage === 'board' &&
                        allReady &&
                        gazeSupported &&
                        slots.length >= 2 &&
                        !isCircularMandala(effectiveSpread.layout) && (
                          <button
                            type="button"
                            className={`gyro-pill-btn ${showGazeMode ? 'is-active' : ''}`}
                            onClick={() => {
                              triggerImmersive('tap', immersiveEnabled);
                              setShowGazeMode((v) => !v);
                            }}
                          >
                            <Eye size={15} />
                            {showGazeMode ? 'Olhares ativos' : 'Diálogo dos Olhares'}
                          </button>
                        )}
                      {stage === 'board' &&
                        allReady &&
                        effectiveSpread.id === 'mandala-doze-meses' &&
                        slots.length >= 13 && (() => {
                          const currentSig = slots
                            .slice(0, 13)
                            .map((s) => `${s.card?.id || ''}:${s.reversed ? '1' : '0'}`)
                            .join(',');
                          const pinnedSig = (pinnedMandala?.cards || [])
                            .slice(0, 13)
                            .map((c) => `${c.cardId || ''}:${c.reversed ? '1' : '0'}`)
                            .join(',');
                          const isPinnedNow = Boolean(pinnedMandala && pinnedSig === currentSig);
                          return (
                            <button
                              type="button"
                              className={`gyro-pill-btn ${isPinnedNow ? 'is-active' : ''}`}
                              onClick={() => {
                                if (isPinnedNow) {
                                  handleUnpinMandala();
                                } else {
                                  handlePinMandala({
                                    id: savedId || `board-${Date.now()}`,
                                    createdAt: new Date().toISOString(),
                                    question: question.trim(),
                                    cards: slots.slice(0, 13).map((s) => ({
                                      cardId: s.card?.id || '',
                                      reversed: Boolean(s.reversed),
                                    })),
                                  });
                                }
                              }}
                            >
                              <Pin size={15} />
                              {isPinnedNow ? 'Fixada na Home' : 'Fixar na Home (Dia 1º)'}
                            </button>
                          );
                        })()}
                      {stage === 'board' && gyroSupported && (gyroNeedsPermission || gyroActive) && (
                        <button
                          type="button"
                          className={`gyro-pill-btn ${gyroActive ? 'is-active' : ''}`}
                          onClick={gyroActive ? disableGyro : requestGyro}
                        >
                          <Compass size={15} />
                          {gyroActive ? '3D Giroscópio ativo' : 'Ativar 3D'}
                        </button>
                      )}
                      {stage === 'board' && mode === 'virtual' && !allReady && (
                        <KineticButton
                          variant="primary"
                          size="sm"
                          icon={<Eye size={15} />}
                          onClick={revealAll}
                        >
                          Revelar todas
                        </KineticButton>
                      )}
                      <KineticButton
                        variant="secondary"
                        size="sm"
                        icon={<RotateCcw size={14} />}
                        onClick={() => resetReading('hub')}
                      >
                        Nova tiragem
                      </KineticButton>
                    </div>
                  </div>
                </section>
              )}

              {(stage === 'shuffle' || stage === 'cut' || stage === 'attune') && (
                <nav className="ritual-progress-bar" aria-label="Progresso do ritual">
                  {[
                    { id: 'shuffle', step: 1, label: 'Embaralhar' },
                    { id: 'cut', step: 2, label: 'Cortar' },
                    { id: 'attune', step: 3, label: 'Foco' },
                  ].map((item, idx) => {
                    const currentStep =
                      stage === 'shuffle' ? 1 : stage === 'cut' ? 2 : 3;
                    const isDone = item.step < currentStep;
                    const isActive = item.step === currentStep;
                    return (
                      <React.Fragment key={item.id}>
                        <div
                          className={`ritual-progress-step ${
                            isActive ? 'is-active' : isDone ? 'is-done' : ''
                          }`}
                          aria-current={isActive ? 'step' : undefined}
                        >
                          <span className="ritual-progress-num">
                            {isDone ? <Check size={11} /> : item.step}
                          </span>
                          <span>{item.label}</span>
                        </div>
                        {idx < 2 && <span className="ritual-progress-line" aria-hidden="true" />}
                      </React.Fragment>
                    );
                  })}
                </nav>
              )}

              <AnimatePresence mode="wait">
                {stage === 'setup' && (
                  <m.div
                    key="stage-setup"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ReadingHub
                      cards={deckCards}
                      cardsById={cardsById}
                      activeDeckId={activeDeckId}
                      onChangeDeckId={handleChangeDeckId}
                      spreads={sortedSpreads}
                      spreadUsageCounts={combinedSpreadUsage}
                      selectedSpread={effectiveSpread}
                      selectedSpreadId={selectedSpreadId}
                      onSelectSpread={setSelectedSpreadId}
                      setupStep={setupStep}
                      onChangeSetupStep={setSetupStep}
                      question={question}
                      onChangeQuestion={setQuestion}
                      mode={mode}
                      onModeChange={handleModeChange}
                      reversalsEnabled={reversalsEnabled}
                      onToggleReversals={toggleReversals}
                      majorOnly={mandalaMajorOnly}
                      onToggleMajorOnly={() => setMandalaMajorOnly((v) => !v)}
                      yesNoCardCount={yesNoCardCount}
                      onChangeYesNoCardCount={setYesNoCardCount}
                      manualNote={MANUAL_NOTES.questionTip}
                      onStartReading={startReading}
                      dailyCard={dailyCard}
                      dailyCardReversed={dailyCardReversed}
                      dailyDeckMode={dailyDeckMode}
                      onChangeDailyDeckMode={(nextMode) => {
                        triggerImmersive('tap', immersiveEnabled);
                        setDailyDeckMode(nextMode);
                      }}
                      onDrawDaily={handleDrawDailyCard}
                      onInspectDaily={(card, isRev) => {
                        startCardAmbient(card.id, immersiveEnabled);
                        triggerImmersive('modal', immersiveEnabled);
                        setInspectItem({
                          card,
                          reversed: Boolean(isRev),
                          positionTitle: '✦ Lâmina do Dia',
                        });
                      }}
                      onShareDailyStory={handleShareDailyStory}
                      pinnedMandala={pinnedMandala}
                      onUnpinMandala={handleUnpinMandala}
                      onInspectPinnedCard={(card, isRev, label) => {
                        startCardAmbient(card.id, immersiveEnabled);
                        triggerImmersive('modal', immersiveEnabled);
                        setInspectItem({
                          card,
                          reversed: Boolean(isRev),
                          positionTitle: `✦ Mandala do Ano · ${label}`,
                        });
                      }}
                      onInspectCardFromSearch={(card) => {
                        if (deckHasCardAudio(card.deckId || 'marselha')) {
                          startCardAmbient(card.id, immersiveEnabled);
                        } else {
                          stopCardAmbient({ fadeMs: 180 });
                        }
                        triggerImmersive('modal', immersiveEnabled);
                        setInspectItem({
                          card,
                          reversed: false,
                          positionTitle: '✦ Consulta Rápida',
                        });
                      }}
                      onSelectSpreadFromSearch={handleStartSpreadWithDeck}
                      onSelectAppShortcut={handleSearchAppShortcut}
                      journalEntries={readings}
                      onOpenSpreadsGuide={openSpreadsGuide}
                      onTapFeedback={() => triggerImmersive('tap', immersiveEnabled)}
                    />
                  </m.div>
                )}

                {stage === 'shuffle' && (
                  <m.div
                    key="stage-shuffle"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    className="shuffle-stage"
                  >
                    <span className="stage-pill stage-pill-dark">PASSO 01 DE 03</span>
                    <h2 className="screen-heading">
                      {isMajorOnlySession
                        ? `Embaralhando os ${activeDeck.length} Arcanos Maiores...`
                        : `Embaralhando as ${activeDeck.length} lâminas...`}
                    </h2>
                    <p className="screen-sub" style={{ maxWidth: 460 }}>
                      Respire fundo e mantenha sua pergunta em mente enquanto o baralho de Marselha é embaralhado.
                    </p>
                    <div className="deck-stack-visual shuffling" aria-hidden="true">
                      <div className="deck-card-layer">
                        <div className="prism-card-back" />
                      </div>
                      <div className="deck-card-layer">
                        <div className="prism-card-back" />
                      </div>
                      <div className="deck-card-layer">
                        <div className="prism-card-back" />
                      </div>
                    </div>
                  </m.div>
                )}

                {stage === 'cut' && (
                  <m.div
                    key="stage-cut"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="shuffle-stage"
                  >
                    <span className="stage-pill stage-pill-dark">PASSO 02 DE 03</span>
                    <h2 className="screen-heading">Escolha onde cortar o baralho</h2>
                    <p className="screen-sub" style={{ maxWidth: 480 }}>
                      Toque em qualquer parte do leque ou escolha um dos 3 montes para separar as lâminas de{' '}
                      <strong>{selectedSpread.pt}</strong>.
                    </p>
                    <FannedCutDeck onCutPile={handleCutPile} />
                  </m.div>
                )}

                {stage === 'attune' && (
                  <m.div
                    key="stage-attune"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="shuffle-stage"
                  >
                    <Suspense fallback={lazyFallback}>
                      <PrismAttuneLoader
                        mode="ritual"
                        durationMs={10000}
                        question={question}
                        spreadName={selectedSpread.pt}
                        onComplete={finishAttune}
                        onSkip={finishAttune}
                      />
                    </Suspense>
                  </m.div>
                )}

                {stage === 'board' && (
                  <m.div
                    key="stage-board"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="board-guide-banner" role="note">
                      <Volume2 size={14} aria-hidden="true" />
                      <span>
                        {mode === 'physical' && !allReady
                          ? 'Toque em cada espaço para registrar as lâminas que você tirou na mesa.'
                          : !allReady
                          ? effectiveSpread.layout === 'mandala-clock'
                            ? 'Vire primeiro a 13ª carta no centro (Carta do Ano) e depois os 12 meses em roda.'
                            : effectiveSpread.layout === 'mandala-astro'
                            ? 'Vire primeiro a 13ª carta no centro (Síntese) e depois as 12 Casas Astrológicas em sentido anti-horário.'
                            : 'Toque para virar cada lâmina. Depois, toque de novo para ver em 3D, ler e ouvir.'
                          : 'Toque em qualquer lâmina para girar em 3D, ler os significados e ouvir o som 8D.'}
                      </span>
                    </div>

                    {isCircularMandala(effectiveSpread.layout) ? (
                      <MandalaClockBoard
                        variant={effectiveSpread.layout === 'mandala-astro' ? 'astro' : 'months'}
                        slots={slots}
                        mode={mode}
                        allReady={allReady}
                        onRevealCard={revealCard}
                        onOpenPicker={(idx) => setPickerSlotIdx(idx)}
                        onInspectSlot={(idx) => {
                          const target = slots[idx];
                          if (!target?.card) return;
                          startCardAmbient(target.card.id, immersiveEnabled);
                          triggerImmersive('modal', immersiveEnabled);
                          setInspectItem({
                            card: target.card,
                            reversed: Boolean(target.reversed),
                            positionTitle: `Posição ${idx + 1} · ${target.positionTitle}`,
                          });
                        }}
                        onTapFeedback={() => triggerImmersive('tap', immersiveEnabled)}
                      />
                    ) : effectiveSpread.layout === 'funnel' ? (
                      <FunnelSpreadBoard
                        slots={slots}
                        mode={mode}
                        allReady={allReady}
                        showGazeMode={effectiveShowGaze}
                        onRevealCard={revealCard}
                        onOpenPicker={(idx) => setPickerSlotIdx(idx)}
                        onInspectSlot={(idx) => {
                          const target = slots[idx];
                          if (!target?.card) return;
                          startCardAmbient(target.card.id, immersiveEnabled);
                          triggerImmersive('modal', immersiveEnabled);
                          setInspectItem({
                            card: target.card,
                            reversed: Boolean(target.reversed),
                            positionTitle: `Posição ${idx + 1} · ${target.positionTitle}`,
                          });
                        }}
                        onTapFeedback={() => triggerImmersive('tap', immersiveEnabled)}
                      />
                    ) : (() => {
                      const baseCount = effectiveSpread.positions?.length || slots.length;
                      const baseSlots = slots.slice(0, baseCount);
                      const extraSlots = slots.slice(baseCount);
                      const tableLayoutId = (() => {
                        const id = effectiveSpread.id;
                        if (baseSlots.length === 1) return 'single';
                        if (baseSlots.length === 2) return 'pair';
                        if (id === 'conselho-rapido') return 'triangle';
                        if (id === 'decisao-a-b') return 'fork';
                        if (id === 'cruz-simples' || id === 'lenormand-cruz-cigana') return 'cross';
                        if (id === 'cruz-celta') return 'celtic';
                        if (id === 'lilifer-inner-witch' || id === 'prism-choices') return 'diamond';
                        if (id === 'lilifer-ancestors') return 'ancestors';
                        if (id === 'lilifer-guardians') return 'star-5';
                        if (id === 'lenormand-linha-5') return 'line-5';
                        if (id === 'lilifer-halloween') return 'hexagram';
                        if (id === 'lilifer-fem-masc') return 'pyramid-7';
                        if (id === 'prism-general-check-in') return 'prism-arc-5';
                        if (id === 'prism-new-moon') return 'prism-diag-4';
                        if (id === 'prism-full-moon') return 'prism-cup-4';
                        if (id === 'prism-what-is-going-on') return 'prism-what-5';
                        if (id === 'lenormand-bloco-9' || effectiveSpread.layout === 'grid-3x3') return 'grid-3x3';
                        if (baseSlots.length === 3) return 'line-3';
                        return 'default';
                      })();

                      const centerHighlightPos =
                        tableLayoutId === 'cross' || tableLayoutId === 'grid-3x3'
                          ? 5
                          : tableLayoutId === 'line-5' || tableLayoutId === 'prism-arc-5'
                          ? 3
                          : tableLayoutId === 'hexagram'
                          ? 4
                          : null;

                      const renderSlotCard = (slot, idx, isExtra = false) => {
                        const posNum = idx + 1;
                        const isCenterAxis = !isExtra && centerHighlightPos === posNum;
                        return (
                          <m.div
                            key={idx}
                            className={`slot-wrapper ${!isExtra ? `slot-pos-${posNum}` : 'slot-pos-extra'} ${
                              isCenterAxis ? 'is-table-center' : ''
                            }`}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.045, duration: 0.28 }}
                          >
                            <div className="slot-meta">
                              <div className="slot-index">POS {String(posNum).padStart(2, '0')}</div>
                              <div className="slot-pos-title">{slot.positionTitle}</div>
                            </div>

                            {mode === 'physical' && !slot.card ? (
                              <m.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                className="physical-slot-empty"
                                onClick={() => setPickerSlotIdx(idx)}
                              >
                                <Plus size={22} />
                                <span>Selecionar lâmina {posNum}</span>
                              </m.button>
                            ) : (
                              <div
                                className="flip-scene"
                                onClick={() => {
                                  if (!slot.revealed) {
                                    revealCard(idx);
                                  } else if (slot.card) {
                                    startCardAmbient(slot.card.id, immersiveEnabled);
                                    triggerImmersive('modal', immersiveEnabled);
                                    setInspectItem({
                                      card: slot.card,
                                      reversed: Boolean(slot.reversed),
                                      positionTitle: `Posição ${posNum} · ${slot.positionTitle}`,
                                    });
                                  }
                                }}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    if (!slot.revealed) {
                                      revealCard(idx);
                                    } else if (slot.card) {
                                      startCardAmbient(slot.card.id, immersiveEnabled);
                                      triggerImmersive('modal', immersiveEnabled);
                                      setInspectItem({
                                        card: slot.card,
                                        reversed: Boolean(slot.reversed),
                                        positionTitle: `Posição ${posNum} · ${slot.positionTitle}`,
                                      });
                                    }
                                  }
                                }}
                                aria-label={
                                  slot.revealed && slot.card
                                    ? `Abrir ${slot.card.pt} em 3D`
                                    : `Revelar lâmina da posição ${posNum}`
                                }
                              >
                                <div className={`flip-card ${slot.revealed && slot.card ? 'is-flipped' : ''}`}>
                                  <div className="flip-face flip-face-back">
                                    <div className="prism-card-back">
                                      <span className="prism-card-back-number">{posNum}</span>
                                    </div>
                                  </div>
                                  <div className="flip-face flip-face-front">
                                    {slot.card && (
                                      <HoloCard
                                        card={slot.card}
                                        reversed={Boolean(slot.reversed)}
                                        interactive
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}

                            {slot.revealed && slot.card && (
                              <div className="slot-card-chips">
                                <span className="color-chip">
                                  <span className="color-dot" style={{ background: slot.card.hex }} />
                                  {slot.card.pt}
                                </span>
                                {slot.reversed && (
                                  <span className="reversed-pill">
                                    <RotateCw size={10} /> Inv.
                                  </span>
                                )}
                                {effectiveShowGaze && (() => {
                                  const gaze = getCardGaze(slot.card, Boolean(slot.reversed));
                                  return (
                                    <span
                                      className={`gaze-pill is-${gaze.dir}`}
                                      title={gaze.label}
                                    >
                                      {gaze.arrow}{' '}
                                      {gaze.dir === 'left'
                                        ? 'Passado'
                                        : gaze.dir === 'right'
                                        ? 'Futuro'
                                        : gaze.dir === 'front'
                                        ? 'Frente'
                                        : 'Símbolo'}
                                    </span>
                                  );
                                })()}
                                {mode === 'physical' && (
                                  <m.button
                                    type="button"
                                    whileTap={{ scale: 0.94 }}
                                    className="btn-ghost"
                                    style={{ padding: '4px 10px', minHeight: 34, fontSize: '0.76rem' }}
                                    onClick={() => setPickerSlotIdx(idx)}
                                  >
                                    <RefreshCw size={12} /> Trocar
                                  </m.button>
                                )}
                              </div>
                            )}
                          </m.div>
                        );
                      };

                      return (
                        <div className="spread-table-shell">
                          <div
                            className={`spread-board spread-board-table ${baseSlots.length === 1 ? 'is-single' : ''}`}
                            data-table-layout={tableLayoutId}
                          >
                            {baseSlots.map((slot, idx) => renderSlotCard(slot, idx, false))}
                          </div>
                          {extraSlots.length > 0 && (
                            <div className="spread-extras-section">
                              <div className="spread-extras-label">
                                Cartas extras de clarificação
                              </div>
                              <div className="spread-extras-row">
                                {extraSlots.map((slot, i) => renderSlotCard(slot, baseCount + i, true))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="actions-row" style={{ justifyContent: 'center', marginBottom: 22 }}>
                      {allReady && !isCircularMandala(effectiveSpread.layout) && slots.length < 12 && (
                        <KineticButton
                          variant="secondary"
                          size="sm"
                          icon={<Plus size={15} />}
                          onClick={addClarificationCard}
                        >
                          Tirar lâmina de clarificação
                        </KineticButton>
                      )}
                    </div>

                    {allReady && (
                      <m.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        {effectiveSpread.id === 'sim-ou-nao' && (() => {
                          const yn = evaluateYesNoReading(slots);
                          if (!yn) return null;
                          return (
                            <section
                              className={`yesno-verdict-panel is-${yn.tone}`}
                              aria-label="Tendência Sim ou Não"
                            >
                              <div className="yesno-verdict-head">
                                <span className={`yesno-verdict-badge is-${yn.tone}`}>
                                  {yn.title}
                                </span>
                                <span className="mono-tag mono-muted">
                                  {slots.length === 1 ? 'RESPOSTA RÁPIDA (1 CARTA)' : 'MAIORIA (3 CARTAS)'}
                                </span>
                              </div>
                              <p className="yesno-verdict-summary">{yn.summary}</p>
                              <div className="yesno-shortcuts-list">
                                {yn.perCard.map((item, idx) => (
                                  <div key={`${item.card.id}-${idx}`} className="yesno-shortcut-row">
                                    <strong>
                                      {item.card.pt}
                                      {item.reversed ? ' (Inv.)' : ''}:
                                    </strong>{' '}
                                    <span>{item.suitShortcut.label}</span>
                                    <span className="yesno-shortcut-detail">
                                      {' '}— {item.suitShortcut.detail}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <p className="yesno-bias-note">
                                <strong>Evite enviesar:</strong> não existe tabela rígida — leia sempre no contexto da sua pergunta e evite repetir a tiragem logo em seguida por ansiedade.
                              </p>
                            </section>
                          );
                        })()}

                        {effectiveShowGaze &&
                          slots.length >= 2 &&
                          !isCircularMandala(effectiveSpread.layout) && (() => {
                            const pairs = analyzeGazeDialogue(slots);
                            return (
                              <section
                                className="gaze-dialogue-panel"
                                aria-label="Diálogo dos Olhares de Marselha"
                              >
                                <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                                  ESCOLA DE MARSELHA · DIÁLOGO DOS OLHARES
                                </span>
                                <h3 className="section-heading" style={{ marginBottom: 6 }}>
                                  Para onde as figuras olham na mesa
                                </h3>
                                <p className="breakdown-text" style={{ margin: '0 0 12px' }}>
                                  Na tradição clássica de Marselha, olhar à <strong>esquerda (←)</strong> volta-se para o passado ou raízes; à <strong>direita (→)</strong> aponta para o futuro; e de <strong>frente (●)</strong> encara você no presente.
                                </p>
                                {pairs.length > 0 ? (
                                  <div className="gaze-dialogue-list">
                                    {pairs.map((p, idx) => (
                                      <div key={idx} className="gaze-dialogue-item">
                                        <strong>{p.title}</strong>
                                        <p>{p.text}</p>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="breakdown-text" style={{ margin: 0 }}>
                                    As cartas adjacentes nesta mesa são majoritariamente numéricas/simbólicas (sem figuras olhando entre si). Observe a progressão dos números e naipes.
                                  </p>
                                )}
                              </section>
                            );
                          })()}

                        {dominantSuit && (
                          <div
                            className="dominant-banner"
                            style={{
                              background: dominantSuit.bgDeep,
                              color: '#F4EFE4',
                              border: `1px solid ${dominantSuit.hex}77`,
                            }}
                          >
                            <div>
                              <span
                                className="stage-pill"
                                style={{
                                  background: dominantSuit.hex,
                                  color:
                                    dominantSuit.id === 'major' ||
                                    dominantSuit.id === 'yellow' ||
                                    dominantSuit.id === 'white'
                                      ? '#17120A'
                                      : '#FFFFFF',
                                }}
                              >
                                Predominância · {dominantSuit.count} lâminas · {dominantSuit.element}
                              </span>
                              <h3 style={{ marginTop: 10 }}>{dominantSuit.pt} em destaque</h3>
                              <p className="dominant-helper-note">
                                Quando esta família se repete na mesa, ela dá o tom principal da leitura.
                              </p>
                            </div>
                            <div className="detail-white-card" style={{ marginTop: 10 }}>
                              <p className="breakdown-text" style={{ margin: 0 }}>
                                {dominantSuit.inReading}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="ai-panel">
                          <div className="ai-panel-head">
                            <div>
                              <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                                INTERPRETAÇÃO INTEGRADA
                                {serverAiConfigured && !apiKey && (
                                  <>
                                    {' · '}
                                    {user && aiQuota
                                      ? `${aiQuota.remaining}/${aiQuota.limit} USOS HOJE`
                                      : `ATÉ ${dailyAiLimit}/DIA`}
                                  </>
                                )}
                              </span>
                              <h2 className="section-heading" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Sparkles size={18} /> Análise Personalizada com IA
                              </h2>
                            </div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <KineticButton
                                variant="primary"
                                size="sm"
                                disabled={aiLoading || !isOnline}
                                icon={
                                  aiLoading ? (
                                    <Loader2 size={15} className="spin" />
                                  ) : !isOnline ? (
                                    <WifiOff size={15} />
                                  ) : (
                                    <Sparkles size={15} />
                                  )
                                }
                                onClick={() => handleGenerateAi()}
                              >
                                {aiLoading
                                  ? 'Interpretando...'
                                  : !isOnline
                                  ? 'IA requer internet'
                                  : aiAnalysis
                                  ? 'Gerar nova interpretação'
                                  : 'Gerar interpretação com IA'}
                              </KineticButton>
                              <KineticButton
                                variant="secondary"
                                size="sm"
                                disabled={aiLoading || !isOnline}
                                icon={
                                  aiLoading ? (
                                    <Loader2 size={15} className="spin" />
                                  ) : (
                                    <Eye size={15} />
                                  )
                                }
                                onClick={() => {
                                  if (!apiKey && serverAiConfigured) {
                                    setVisualConfirmOpen(true);
                                  } else {
                                    handleGenerateAi({ visualAnalysis: true });
                                  }
                                }}
                              >
                                Análise Visual Avançada
                              </KineticButton>
                            </div>
                          </div>

                          {!isOnline && (
                            <div className="info-banner" role="status" style={{ marginBottom: 12 }}>
                              Você está offline. As interpretações individuais abaixo continuam disponíveis — ou copie o resumo para consultar a IA depois.
                            </div>
                          )}

                          {aiError && (
                            <div className="alert-banner alert-banner-action" role="alert">
                              <span>{aiError}</span>
                              {isOnline && (
                                <button
                                  type="button"
                                  className="alert-retry-btn"
                                  onClick={() =>
                                    handleGenerateAi({ visualAnalysis: lastAiVisualRef.current })
                                  }
                                >
                                  <RefreshCw size={13} /> Tentar novamente
                                </button>
                              )}
                            </div>
                          )}

                          {aiLoading ? (
                            <Suspense fallback={lazyFallback}>
                              <PrismAttuneLoader
                                mode="ai"
                                question={question}
                                spreadName={selectedSpread.pt}
                              />
                            </Suspense>
                          ) : aiAnalysis ? (
                            <>
                              <TtsReaderBar
                                text={aiAnalysis}
                                apiKey={apiKey}
                                serverAiConfigured={serverAiConfigured}
                                isOnline={isOnline}
                                onMissingKey={() => setSettingsOpen(true)}
                                onEnsureAiAccess={ensureAiAccess}
                                onQuotaUpdate={setAiQuota}
                              />
                              <MarkdownView content={aiAnalysis} />
                            </>
                          ) : (
                            <p className="breakdown-text" style={{ margin: 0 }}>
                              Conecta os Arcanos, os naipes, as posições na mesa e a sua pergunta em uma leitura clara de Tarot de Marselha.
                              {!apiKey && !serverAiConfigured && (
                                <>
                                  {' '}
                                  <button
                                    type="button"
                                    onClick={() => setSettingsOpen(true)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      padding: '6px 0',
                                      textDecoration: 'underline',
                                      fontWeight: 700,
                                      color: 'var(--ink-primary)',
                                    }}
                                  >
                                    Configure sua chave gratuita do Google AI Studio aqui.
                                  </button>
                                </>
                              )}
                            </p>
                          )}

                          <div className="ai-secondary-row" style={{ gap: 8, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="ai-copy-subtle-btn"
                              onClick={handleCopyPrompt}
                            >
                              {copiedPrompt ? <Check size={14} /> : <Copy size={14} />}
                              <span>
                                {copiedPrompt
                                  ? 'Prompt copiado!'
                                  : 'Copiar resumo para ChatGPT / Claude'}
                              </span>
                            </button>
                          </div>
                        </div>

                        <div style={{ marginTop: 26 }}>
                          <span className="section-eyebrow">LEITURA DE CADA LÂMINA</span>
                          <div className="breakdown-list">
                            {slots.map((slot, idx) => {
                              const c = slot.card;
                              const suit = suitsById[c.suitId];
                              const isRev = Boolean(slot.reversed);
                              return (
                                <article key={`${c.id}-${idx}`} className="breakdown-item">
                                  <m.button
                                    type="button"
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                      startCardAmbient(c.id, immersiveEnabled);
                                      triggerImmersive('modal', immersiveEnabled);
                                      setInspectItem({
                                        card: c,
                                        reversed: isRev,
                                        positionTitle: `Posição ${idx + 1} · ${slot.positionTitle}`,
                                      });
                                    }}
                                    style={{ background: 'none', border: 'none', padding: 0, width: '100%' }}
                                    aria-label={`Ver ${c.pt} em 3D`}
                                  >
                                    <HoloCard card={c} reversed={isRev} compact style={{ borderRadius: 10 }} />
                                  </m.button>
                                  <div>
                                    <div className="breakdown-pos">
                                      POS {String(idx + 1).padStart(2, '0')} · {slot.positionTitle}
                                    </div>
                                    <div className="breakdown-title-row">
                                      <h3 className="breakdown-title">
                                        {c.pt} ({c.name})
                                      </h3>
                                      <span className="color-chip">
                                        <span className="color-dot" style={{ background: c.hex }} />
                                        {c.suitPt}
                                      </span>
                                      {isRev && (
                                        <span className="reversed-pill">
                                          <RotateCw size={10} /> Invertida
                                        </span>
                                      )}
                                    </div>
                                    <p className="breakdown-text">
                                      {isRev && c.reversedMeaning ? c.reversedMeaning : c.meaning}
                                    </p>
                                    {c.advice && (
                                      <p className="breakdown-color-note">
                                        <strong>Reflexão:</strong> {c.advice}
                                      </p>
                                    )}
                                    {suit && (
                                      <p className="breakdown-color-note" style={{ marginTop: 6 }}>
                                        <strong>{suit.pt} ({suit.element}):</strong> {suit.shortArchetype}
                                      </p>
                                    )}
                                  </div>
                                </article>
                              );
                            })}
                          </div>
                        </div>

                        <div className="panel" style={{ marginTop: 22 }}>
                          <label className="section-eyebrow" htmlFor="journal-notes">
                            SUAS ANOTAÇÕES PESSOAIS (OPCIONAL)
                          </label>
                          <textarea
                            id="journal-notes"
                            className="field-textarea"
                            placeholder="O que esta tiragem despertou em você? Registre insights para revisitar no Diário..."
                            value={notes}
                            maxLength={4000}
                            onChange={(e) => setNotes(e.target.value)}
                          />

                          {authError && (
                            <div className="alert-banner alert-banner-action" role="alert">
                              <span>{authError}</span>
                              <button
                                type="button"
                                className="alert-retry-btn"
                                onClick={handleGoogleSignIn}
                              >
                                <RefreshCw size={13} /> Tentar novamente
                              </button>
                            </div>
                          )}
                          {saveError && (
                            <div className="alert-banner alert-banner-action" role="alert">
                              <span>{saveError}</span>
                              <button
                                type="button"
                                className="alert-retry-btn"
                                onClick={handleSaveToJournal}
                              >
                                <RefreshCw size={13} /> Tentar novamente
                              </button>
                            </div>
                          )}

                          <div className="actions-row">
                            <KineticButton
                              variant="primary"
                              disabled={saving || Boolean(savedId)}
                              icon={
                                saving ? (
                                  <Loader2 size={15} className="spin" />
                                ) : savedId ? (
                                  <BookmarkCheck size={15} />
                                ) : (
                                  <Bookmark size={15} />
                                )
                              }
                              onClick={handleSaveToJournal}
                            >
                              {saving
                                ? 'Salvando...'
                                : savedId
                                ? 'Salvo no Diário'
                                : user
                                ? 'Salvar no Diário'
                                : 'Entrar e Salvar'}
                            </KineticButton>

                            <KineticButton
                              variant="secondary"
                              disabled={exportingReadingPdf}
                              icon={
                                exportingReadingPdf ? (
                                  <Loader2 size={15} className="spin" />
                                ) : (
                                  <FileDown size={15} />
                                )
                              }
                              onClick={handleExportReadingPdf}
                            >
                              {exportingReadingPdf ? 'Gerando PDF...' : 'Exportar PDF'}
                            </KineticButton>

                            <KineticButton
                              variant="secondary"
                              icon={<Instagram size={15} />}
                              onClick={handleShareReadingStory}
                            >
                              Postar nos Stories
                            </KineticButton>

                            {!user && showOpenInBrowser && (
                              <a
                                href={getStandaloneUrl()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-secondary"
                                style={{ textDecoration: 'none' }}
                              >
                                Abrir no navegador para entrar <ExternalLink size={15} />
                              </a>
                            )}

                            {savedId && (
                              <KineticButton
                                variant="ghost"
                                trailingIcon={<ArrowUpRight size={15} />}
                                onClick={() => setActiveTab('journal')}
                              >
                                Ver no Diário
                              </KineticButton>
                            )}
                          </div>
                        </div>
                      </m.div>
                    )}
                  </m.div>
                )}
              </AnimatePresence>
            </m.main>
          )}

          {activeTab === 'deck' && (
            <m.div
              key="tab-deck"
              id="main-content"
              tabIndex={-1}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
            >
              <Suspense fallback={lazyFallback}>
                <DeckExplorer
                  cards={deckCards}
                  suits={SUITS}
                  spreads={SPREADS}
                  activeDeckId={activeDeckId}
                  onChangeDeckId={handleChangeDeckId}
                  immersiveEnabled={immersiveEnabled}
                  onToggleImmersive={toggleImmersive}
                  resetSignal={tabResetSignals.deck}
                  onSelectSpread={handleStartSpreadWithDeck}
                />
              </Suspense>
            </m.div>
          )}

          {activeTab === 'journal' && (
            <m.div
              key="tab-journal"
              id="main-content"
              tabIndex={-1}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
            >
              <Suspense fallback={lazyFallback}>
                <JournalView
                  user={user}
                  readings={readings}
                  loading={journalLoading}
                  authError={authError}
                  showOpenInBrowser={showOpenInBrowser}
                  standaloneUrl={getStandaloneUrl()}
                  onSignIn={handleGoogleSignIn}
                  onDeleteReading={handleDeleteReading}
                  onExportJson={handleExportJournalJson}
                  onExportPdf={handleExportJournalPdf}
                  onImportJson={handleImportJournalJson}
                  onStartReading={() => {
                    triggerImmersive('tap', immersiveEnabled);
                    resetReading('hub');
                    setActiveTab('reading');
                  }}
                  pinnedMandalaId={pinnedMandala?.id || null}
                  onPinMandala={handlePinMandala}
                  onUnpinMandala={handleUnpinMandala}
                  immersiveEnabled={immersiveEnabled}
                  onToggleImmersive={toggleImmersive}
                  cardsById={cardsById}
                  suitsById={suitsById}
                  apiKey={apiKey}
                  serverAiConfigured={serverAiConfigured}
                  isOnline={isOnline}
                  onMissingKey={() => setSettingsOpen(true)}
                  onEnsureAiAccess={ensureAiAccess}
                  onQuotaUpdate={setAiQuota}
                  resetSignal={tabResetSignals.journal}
                />
              </Suspense>
            </m.div>
          )}

          {activeTab === 'study' && (
            <m.div
              key="tab-study"
              id="main-content"
              tabIndex={-1}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
            >
              <Suspense fallback={lazyFallback}>
                <StudyView
                  progress={studyProgress}
                  onRecordSession={handleRecordStudySession}
                  immersiveEnabled={immersiveEnabled}
                  user={user}
                  cloudSynced={studyCloudSynced}
                  onSignIn={handleGoogleSignIn}
                  resetSignal={tabResetSignals.study}
                />
              </Suspense>
            </m.div>
          )}

          {activeTab === 'account' && (
            <m.div
              key="tab-account"
              id="main-content"
              tabIndex={-1}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', flex: 1 }}
            >
              <Suspense fallback={lazyFallback}>
                <AccountView
                  user={user}
                  authError={authError}
                  showOpenInBrowser={showOpenInBrowser}
                  standaloneUrl={getStandaloneUrl()}
                  onSignIn={handleGoogleSignIn}
                  onSignOut={handleSignOut}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  activeDeckId={activeDeckId}
                  onChangeDeckId={handleChangeDeckId}
                  reversalsEnabled={reversalsEnabled}
                  onToggleReversals={toggleReversals}
                  immersiveEnabled={immersiveEnabled}
                  onToggleImmersive={toggleImmersive}
                  reducedMotion={reducedMotion}
                  onToggleReducedMotion={toggleReducedMotion}
                  apiKey={apiKey}
                  onSaveApiKey={handleSaveApiKey}
                  serverAiConfigured={serverAiConfigured}
                  aiQuota={aiQuota}
                  dailyAiLimit={dailyAiLimit}
                  keySyncedInCloud={keySyncedInCloud}
                  readingsCount={readings.length}
                  studyStreak={studyStreak}
                  hasStudyHistory={(studyProgress?.history?.length || 0) > 0}
                  onExportJson={handleExportJournalJson}
                  onExportPdf={handleExportJournalPdf}
                  onImportJson={handleImportJournalJson}
                  cardIds={cardIds}
                  isOnline={isOnline}
                  onOpenWelcomeGuide={openWelcomeGuide}
                  onOpenSpreadsGuide={openSpreadsGuide}
                  onResetApp={handleResetApp}
                  onDeleteAccount={handleDeleteAccount}
                  onNotify={showToast}
                />
              </Suspense>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mobile-nav-wrap">
        <nav className="mobile-nav" aria-label="Navegação mobile">
          {[
            { id: 'reading', label: 'Leitura', Icon: Sparkles },
            { id: 'deck', label: 'Baralho', Icon: Layers },
            { id: 'journal', label: 'Diário', Icon: BookOpen },
            { id: 'study', label: 'Estudos', Icon: GraduationCap },
            { id: 'account', label: 'Conta', Icon: User },
          ].map(({ id, label, Icon }) => (
            <m.button
              key={id}
              type="button"
              whileTap={{ scale: 0.94 }}
              className={`mobile-nav-item ${activeTab === id ? 'active' : ''}`}
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => handleTabPress(id)}
            >
              {activeTab === id && (
                <m.span
                  layoutId="mobile-nav-pill"
                  className="mobile-nav-pill-bg"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
              <Icon size={17} />
              <span>{label}</span>
            </m.button>
          ))}
        </nav>
      </div>

      {!isOnline && !pwaUpdateReady && (
        <div className="pwa-offline-banner" role="status" aria-live="polite">
          <WifiOff size={13} aria-hidden="true" />
          <span>Offline · modo local ativo</span>
        </div>
      )}

      {pwaUpdateReady && (
        <div className="pwa-update-toast" role="status" aria-live="polite">
          <div className="pwa-update-toast-text">
            <span className="pwa-update-toast-title">Nova versão disponível</span>
            <span className="pwa-update-toast-sub">Atualize para carregar as novidades</span>
          </div>
          <button
            type="button"
            className="pwa-update-btn"
            onClick={() => applyPwaUpdateRef.current?.()}
          >
            <RefreshCw size={13} aria-hidden="true" />
            Atualizar
          </button>
          <button
            type="button"
            className="pwa-update-dismiss"
            onClick={() => setPwaUpdateReady(false)}
            aria-label="Dispensar aviso de atualização"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <ToastNotice toast={toast} onDismiss={dismissToast} />

      {pickerEverOpened && (
        <Suspense fallback={null}>
          <CardPickerModal
            isOpen={pickerSlotIdx !== null}
            onClose={() => setPickerSlotIdx(null)}
            onSelect={(card, isRev) => {
              setSlots((prev) =>
                prev.map((s, idx) =>
                  idx === pickerSlotIdx
                    ? { ...s, card, reversed: Boolean(isRev), revealed: true }
                    : s
                )
              );
            }}
            cards={activeDeck}
            suits={activeSuits}
            reversalsEnabled={reversalsEnabled}
            usedSlotMap={usedSlotMap}
            currentSlotIndex={pickerSlotIdx}
            slotLabel={
              pickerSlotIdx !== null && slots[pickerSlotIdx]
                ? `Posição ${pickerSlotIdx + 1}: ${slots[pickerSlotIdx].positionTitle}`
                : ''
            }
          />
        </Suspense>
      )}

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={handleSaveApiKey}
        serverAiConfigured={serverAiConfigured}
        theme={theme}
        onToggleTheme={toggleTheme}
        reversalsEnabled={reversalsEnabled}
        onToggleReversals={toggleReversals}
        immersiveEnabled={immersiveEnabled}
        onToggleImmersive={toggleImmersive}
        reducedMotion={reducedMotion}
        onToggleReducedMotion={toggleReducedMotion}
        readingsCount={readings.length}
        hasStudyHistory={(studyProgress?.history?.length || 0) > 0}
        onExportJson={handleExportJournalJson}
        onExportPdf={handleExportJournalPdf}
        onImportJson={handleImportJournalJson}
        cardIds={cardIds}
        isOnline={isOnline}
        user={user}
        keySyncedInCloud={keySyncedInCloud}
        onSignIn={handleGoogleSignIn}
        onResetApp={handleResetApp}
      />

      {(() => {
        const revealedSlots = slots
          .map((s, idx) => ({ ...s, slotIdx: idx }))
          .filter((s) => s.revealed && s.card);
        const inspectIdx =
          inspectItem?.card && revealedSlots.length > 1
            ? revealedSlots.findIndex(
                (s) =>
                  s.card.id === inspectItem.card.id &&
                  inspectItem.positionTitle?.startsWith(`Posição ${s.slotIdx + 1} ·`)
              )
            : -1;
        const canStep = inspectIdx >= 0 && revealedSlots.length > 1;
        const stepReadingCard = (delta) => {
          if (!canStep) return;
          const nextIdx = (inspectIdx + delta + revealedSlots.length) % revealedSlots.length;
          const next = revealedSlots[nextIdx];
          startCardAmbient(next.card.id, immersiveEnabled);
          triggerImmersive('tap', immersiveEnabled);
          const aheadIdx = (nextIdx + delta + revealedSlots.length) % revealedSlots.length;
          if (revealedSlots[aheadIdx]?.card?.id) {
            preloadCardAmbient(revealedSlots[aheadIdx].card.id);
          }
          setInspectItem({
            card: next.card,
            reversed: Boolean(next.reversed),
            positionTitle: `Posição ${next.slotIdx + 1} · ${next.positionTitle}`,
          });
        };
        return (
          <CardInspectModal
            card={inspectItem?.card || null}
            suit={inspectItem?.card ? suitsById[inspectItem.card.suitId] : null}
            reversed={Boolean(inspectItem?.reversed)}
            allowFlipPreview={
              inspectItem?.positionTitle === '✦ Lâmina do Dia' ||
              inspectItem?.positionTitle === '✦ Consulta Rápida'
            }
            positionTitle={inspectItem?.positionTitle}
            immersiveEnabled={immersiveEnabled}
            onToggleImmersive={toggleImmersive}
            onPrev={canStep ? () => stepReadingCard(-1) : undefined}
            onNext={canStep ? () => stepReadingCard(1) : undefined}
            navLabel={
              canStep
                ? `${String(inspectIdx + 1).padStart(2, '0')} / ${String(revealedSlots.length).padStart(2, '0')}`
                : ''
            }
            onClose={() => {
              stopCardAmbient({ fadeMs: 650, onlyIfCardId: inspectItem?.card?.id });
              setInspectItem(null);
            }}
          />
        );
      })()}

      {storyEverOpened && (
        <Suspense fallback={null}>
          <StoryShareModal
            open={storyModal.open}
            title={storyModal.title}
            generating={storyModal.generating}
            imageResult={storyModal.imageResult}
            error={storyModal.error}
            onClose={closeStoryModal}
          />
        </Suspense>
      )}

      {spreadsGuideEverOpened && (
        <Suspense fallback={null}>
          <SpreadsGuideModal
            open={spreadsGuideOpen}
            spreads={SPREADS}
            onClose={() => setSpreadsGuideOpen(false)}
            onStartSpread={handleStartSpreadWithDeck}
          />
        </Suspense>
      )}

      {welcomeEverOpened && (
        <Suspense fallback={null}>
          <WelcomeGuideModal
            isOpen={welcomeOpen}
            onClose={closeWelcomeGuide}
            onStartQuickReading={startQuickSingleCard}
          />
        </Suspense>
      )}

      {newYearModalOpen && (
        <Suspense fallback={null}>
          <NewYearMandalaModal
            open={newYearModalOpen}
            year={new Date().getFullYear()}
            onClose={dismissNewYearModal}
            onChooseSpread={(spreadId) => {
              triggerImmersive('tap', immersiveEnabled);
              dismissNewYearModal();
              setSelectedSpreadId(spreadId);
              resetReading('configure');
              setActiveTab('reading');
            }}
          />
        </Suspense>
      )}
      <AiConsentModal
        open={aiConsentModalOpen}
        user={user}
        dailyLimit={dailyAiLimit}
        onAuthorize={handleAuthorizeAi}
        onClose={() => {
          pendingAiActionRef.current = null;
          setAiConsentModalOpen(false);
        }}
      />
      {visualConfirmOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="spread-deck-popup-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar Análise Visual Avançada"
            onClick={() => setVisualConfirmOpen(false)}
          >
            <div
              className="spread-deck-popup-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="spread-deck-popup-head">
                <span className="mono-tag">
                  <Eye size={12} style={{ verticalAlign: '-1px', marginRight: 5 }} />
                  ANÁLISE VISUAL AVANÇADA
                </span>
                <button
                  type="button"
                  className="circle-btn-white"
                  style={{ width: 34, height: 34 }}
                  onClick={() => setVisualConfirmOpen(false)}
                  aria-label="Fechar aviso"
                >
                  <X size={15} />
                </button>
              </div>
              <h3 className="spread-deck-popup-title">
                Esta leitura consome 2 usos da cota gratuita
              </h3>
              <p className="spread-deck-popup-sub">
                A IA vai analisar as imagens reais das cartas sorteadas (olhares, gestos, cores, luz/sombra e símbolos repetidos) além da interpretação padrão.
                {user && aiQuota
                  ? ` Você tem ${aiQuota.remaining} de ${aiQuota.limit} usos restantes hoje.`
                  : ` Sua conta gratuita tem até ${dailyAiLimit} usos por dia.`}
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setVisualConfirmOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={Boolean(user && aiQuota && aiQuota.remaining < 2)}
                  onClick={() => {
                    setVisualConfirmOpen(false);
                    handleGenerateAi({ visualAnalysis: true });
                  }}
                >
                  {user && aiQuota && aiQuota.remaining < 2
                    ? 'Cota insuficiente hoje'
                    : 'Gerar (2 usos)'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </MotionConfig>
  );
}
