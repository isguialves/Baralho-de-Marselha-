import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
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
  Zap,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Instagram,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  HelpCircle,
  WifiOff,
  X,
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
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
  isEmbeddedPreview,
  getStandaloneUrl,
} from './firebase.js';
import { CARDS, SUITS } from './data/deckData.js';
import { SPREADS, MANUAL_NOTES } from './data/spreads.js';
import MarkdownView from './components/MarkdownView.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import HoloCard from './components/HoloCard.jsx';
import CardInspectModal from './components/CardInspectModal.jsx';
import LunarWidget from './components/LunarWidget.jsx';
import DailyCardWidget from './components/DailyCardWidget.jsx';
import PrismLightCanvas from './components/PrismLightCanvas.jsx';
import KineticButton from './components/KineticButton.jsx';
import EditorialMenuOverlay from './components/EditorialMenuOverlay.jsx';
import FannedCutDeck from './components/FannedCutDeck.jsx';
import RitualStack from './components/RitualStack.jsx';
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
import { getLunarInfo } from './utils/lunar.js';

const DeckExplorer = lazy(() => import('./components/DeckExplorer.jsx'));
const JournalView = lazy(() => import('./components/JournalView.jsx'));
const StudyView = lazy(() => import('./components/StudyView.jsx'));
const PrismAttuneLoader = lazy(() => import('./components/PrismAttuneLoader.jsx'));
const CardPickerModal = lazy(() => import('./components/CardPickerModal.jsx'));
const StoryShareModal = lazy(() => import('./components/StoryShareModal.jsx'));
const WelcomeGuideModal = lazy(() => import('./components/WelcomeGuideModal.jsx'));

const API_KEY_STORAGE = 'lamina_tarot_gemini_api_key';
const THEME_STORAGE = 'lamina_tarot_theme';
const REVERSALS_STORAGE = 'lamina_tarot_reversals_enabled';
const DAILY_CARD_STORAGE = 'lamina_tarot_daily_card';
const REDUCED_MOTION_STORAGE = 'lamina_tarot_reduced_motion';
const WELCOME_SEEN_STORAGE = 'lamina_tarot_welcome_seen';
const HOW_COLLAPSED_STORAGE = 'lamina_tarot_how_collapsed';

const SPREAD_CAPSULE_THEMES = [
  { bg: '#C99B3B', ink: '#17120A' }, // Carta do Dia — Ouro Antigo
  { bg: '#22577A', ink: '#FFFFFF' }, // Passado, Presente & Futuro — Índigo
  { bg: '#2B6E4F', ink: '#FFFFFF' }, // Conselho Rápido — Verdigris
  { bg: '#B8332A', ink: '#FFFFFF' }, // Decisão A vs B — Vermelho-Laca
  { bg: '#4A6278', ink: '#FFFFFF' }, // Cruz Simples — Aço
  { bg: '#8E443D', ink: '#FFFFFF' }, // Cruz Celta — Terracota
];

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
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    })
      .format(new Date())
      .replace(/\./g, '');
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
    return { ...suitsById[topId], count: topCount };
  }
  return null;
}

function buildCopyPrompt(spread, question, slots, suitsById, dominantSuit, mode, reversalsEnabled) {
  const lines = [
    `Faça uma leitura clara, acolhedora e fiel à tradição do Tarot de Marselha (CBD Tarot · Nicolas Conver 1760, por Yoav Ben-Dov) em português do Brasil.`,
    `Tiragem: ${spread.pt} (${spread.name}) · Modo: ${mode === 'physical' ? 'Baralho físico' : 'Virtual'} · Cartas invertidas: ${reversalsEnabled ? 'Ativadas' : 'Desativadas'}`,
    `Pergunta/Intenção: ${question.trim() || 'Leitura aberta / orientação reflexiva do momento'}`,
    '',
    'Lâminas tiradas:',
  ];
  slots.forEach((slot, idx) => {
    if (!slot.card) return;
    const suit = suitsById[slot.card.suitId];
    const isRev = Boolean(slot.reversed);
    const activeMeaning = isRev && slot.card.reversedMeaning ? slot.card.reversedMeaning : slot.card.meaning;
    lines.push(
      `${idx + 1}. [${slot.positionTitle}] ${slot.card.pt} (${slot.card.name}) — ${slot.card.suitPt} (${slot.card.element})${isRev ? ' · INVERTIDA' : ''}`,
      `   Significado (${isRev ? 'invertido' : 'direito'}): ${activeMeaning}`,
      suit ? `   Família: ${suit.shortArchetype}` : ''
    );
  });
  if (dominantSuit) {
    lines.push('', `Família predominante (${dominantSuit.pt}): ${dominantSuit.inReading}`);
  }
  return lines.filter(Boolean).join('\n');
}

export default function App() {
  const [activeTab, setActiveTab] = useState('reading');
  const [mode, setMode] = useState('virtual');
  const [selectedSpreadId, setSelectedSpreadId] = useState(SPREADS[1].id);
  const [question, setQuestion] = useState('');

  // Optional Reversed Cards (OFF by default for beginners)
  const [reversalsEnabled, setReversalsEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(REVERSALS_STORAGE) === 'true';
    } catch {
      return false;
    }
  });

  // Reading session state
  const [stage, setStage] = useState('setup');
  const [shuffledDeck, setShuffledDeck] = useState([]);
  const [slots, setSlots] = useState([]);
  const [pickerSlotIdx, setPickerSlotIdx] = useState(null);
  const [inspectItem, setInspectItem] = useState(null);
  const {
    supported: gyroSupported,
    needsPermission: gyroNeedsPermission,
    active: gyroActive,
    enableGyro,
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null);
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
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      return window.localStorage.getItem(WELCOME_SEEN_STORAGE) !== 'true';
    } catch {
      return false;
    }
  });
  const [welcomeEverOpened, setWelcomeEverOpened] = useState(welcomeOpen);
  const [howCollapsed, setHowCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(HOW_COLLAPSED_STORAGE) === 'true';
    } catch {
      return false;
    }
  });
  const isLunarWindow = useMemo(() => Boolean(getLunarInfo(new Date()).recommendedSpreadId), []);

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

  const [storyModal, setStoryModal] = useState({
    open: false,
    title: '',
    generating: false,
    imageResult: null,
    error: '',
  });

  const todayLabel = useMemo(() => formatTodayPt(), []);
  const firstName = useMemo(() => getFirstName(user), [user]);

  const suitsById = useMemo(
    () => Object.fromEntries(SUITS.map((s) => [s.id, s])),
    []
  );
  const cardsById = useMemo(
    () => Object.fromEntries(CARDS.map((c) => [c.id, c])),
    []
  );
  const dailyCard = useMemo(
    () => (dailyCardState?.cardId ? cardsById[dailyCardState.cardId] || null : null),
    [dailyCardState, cardsById]
  );
  const dailyCardReversed = Boolean(dailyCardState?.reversed);

  const selectedSpread = useMemo(
    () => SPREADS.find((s) => s.id === selectedSpreadId) || SPREADS[0],
    [selectedSpreadId]
  );

  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [setupDeckCard, setSetupDeckCard] = useState('method');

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

  const toggleHowStrip = () => {
    triggerImmersive('tap', immersiveEnabled);
    setHowCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(HOW_COLLAPSED_STORAGE, next ? 'true' : 'false');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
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
    setHeaderMenuOpen(false);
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
    if (!headerMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setHeaderMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [headerMenuOpen]);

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
      if (s?.card?.id && (s.revealed || (mode === 'virtual' && idx === 0))) {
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

  const handleDrawDailyCard = () => {
    const picked = cryptoPick(CARDS);
    if (!picked) return;
    const isRev = rollReversed(reversalsEnabled);
    const dateKey = getTodayDateKey();
    setDailyCardState({ cardId: picked.id, reversed: isRev });
    triggerImmersive('daily', immersiveEnabled);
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
      title: `Story · ${selectedSpread.pt}`,
      generating: true,
      imageResult: null,
      error: '',
    });
    try {
      const { generateReadingStory } = await import('./utils/storyExporter.js');
      const res = await generateReadingStory({
        spread: selectedSpread,
        question,
        slots,
        dominantSuit,
        dateLabel: todayLabel,
      });
      setStoryModal({
        open: true,
        title: `Story · ${selectedSpread.pt}`,
        generating: false,
        imageResult: res,
        error: '',
      });
    } catch (err) {
      setStoryModal({
        open: true,
        title: `Story · ${selectedSpread.pt}`,
        generating: false,
        imageResult: null,
        error: err?.message || 'Erro ao gerar a imagem do Story.',
      });
    }
  };

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d.serverAiConfigured === 'boolean') {
          setServerAiConfigured(d.serverAiConfigured);
        }
      })
      .catch(() => {});
  }, []);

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

  const resetReading = () => {
    stopAttuneAudio({ fadeMs: 260 });
    setStage('setup');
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
    setAiAnalysis('');
    setAiError('');
    setSavedId(null);
    setSaveError('');
    setPickerSlotIdx(null);
    setHowCollapsed(true);
    try {
      window.localStorage.setItem(HOW_COLLAPSED_STORAGE, 'true');
    } catch {
      // Ignore
    }

    if (mode === 'physical') {
      const initialSlots = selectedSpread.positions.map((p) => ({
        positionTitle: p.title,
        card: null,
        reversed: false,
        revealed: true,
      }));
      setSlots(initialSlots);
      setStage('board');
      return;
    }

    const deck = cryptoShuffle(CARDS);
    setShuffledDeck(deck);
    triggerImmersive('shuffle', immersiveEnabled);

    if (skipRitual) {
      const drawn = selectedSpread.positions.map((p, idx) => ({
        positionTitle: p.title,
        card: deck[idx],
        reversed: rollReversed(reversalsEnabled),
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
    setActiveTab('reading');
    setMode('virtual');
    setSelectedSpreadId(singleSpread.id);
    setAiAnalysis('');
    setAiError('');
    setSavedId(null);
    setSaveError('');
    setPickerSlotIdx(null);
    setHowCollapsed(true);
    try {
      window.localStorage.setItem(HOW_COLLAPSED_STORAGE, 'true');
    } catch {
      // Ignore
    }
    const deck = cryptoShuffle(CARDS);
    setShuffledDeck(deck);
    triggerImmersive('shuffle', immersiveEnabled);
    setSlots(
      singleSpread.positions.map((p, idx) => ({
        positionTitle: p.title,
        card: deck[idx],
        reversed: rollReversed(reversalsEnabled),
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
    const drawn = selectedSpread.positions.map((p, idx) => ({
      positionTitle: p.title,
      card: reordered[idx],
      reversed: rollReversed(reversalsEnabled),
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
    if (slots.length >= 12) return;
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

    const remaining = CARDS.filter((c) => !usedCardIds.includes(c.id));
    if (remaining.length === 0) return;
    const picked = cryptoPick(remaining);
    if (!picked) return;
    triggerImmersive('flip', immersiveEnabled);
    setSlots((prev) => [
      ...prev,
      {
        positionTitle: label,
        card: picked,
        reversed: rollReversed(reversalsEnabled),
        revealed: true,
      },
    ]);
  };

  const allReady = slots.length > 0 && slots.every((s) => s.card && s.revealed);
  const dominantSuit = useMemo(
    () => (allReady ? getDominantSuit(slots, suitsById) : null),
    [allReady, slots, suitsById]
  );

  const handleGenerateAi = async () => {
    if (!allReady) return;
    if (!apiKey && !serverAiConfigured) {
      setSettingsOpen(true);
      return;
    }
    setAiLoading(true);
    setAiError('');
    startAttuneAudio(immersiveEnabled, { loop: true });
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) {
        headers['X-Gemini-Api-Key'] = apiKey;
      }
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          spread: {
            id: selectedSpread.id,
            name: selectedSpread.name,
            pt: selectedSpread.pt,
            descriptionPt: selectedSpread.descriptionPt,
          },
          question,
          mode,
          reversalsEnabled,
          dominantSuit,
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
        if (data.code === 'MISSING_API_KEY' || data.code === 'API_KEY_ERROR') {
          setSettingsOpen(true);
        }
        setAiError(data.error || 'Não foi possível gerar a análise com IA.');
      } else {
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
      selectedSpread,
      question,
      slots,
      suitsById,
      dominantSuit,
      mode,
      reversalsEnabled
    );
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSaveToJournal = async () => {
    if (!allReady || saving) return;
    setSaveError('');
    let currentUser = auth.currentUser;
    if (!currentUser) {
      currentUser = await handleGoogleSignIn();
      if (!currentUser) return;
    }

    setSaving(true);
    try {
      const payload = {
        ownerId: currentUser.uid,
        mode,
        spreadId: selectedSpread.id,
        spreadName: selectedSpread.pt,
        question: question.trim().slice(0, 600),
        cards: slots.map((s) => ({
          positionTitle: s.positionTitle.slice(0, 120),
          cardId: s.card.id,
          cardName: s.card.pt,
          suitId: s.card.suitId,
          reversed: Boolean(s.reversed),
        })),
        dominantSuitId: dominantSuit ? dominantSuit.id : '',
        aiAnalysis: (aiAnalysis || '').slice(0, 12000),
        notes: (notes || '').trim().slice(0, 4000),
        createdAt: new Date().toISOString(),
      };
      const ref = await addDoc(collection(db, 'tarotReadings'), payload);
      setSavedId(ref.id);
    } catch (err) {
      setSaveError('Não foi possível salvar a tiragem no diário.');
      handleFirestoreError(err, OperationType.CREATE, 'tarotReadings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteReading = async (readingId) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, 'tarotReadings', readingId));
    } catch (err) {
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
    return '#C99B3B';
  }, [stage, dominantSuit, slots, activeTab, dailyCard, selectedSpread]);

  const ambientSecondaryHex = useMemo(() => {
    if (activeTab === 'journal') return '#C99B3B';
    if (activeTab === 'deck') return '#B8332A';
    if (activeTab === 'study') return '#C99B3B';
    return '#22577A';
  }, [activeTab]);

  const cardIds = useMemo(() => CARDS.map((c) => c.id), []);
  const lazyFallback = (
    <div className="tab-lazy-fallback" role="status" aria-live="polite">
      <span className="mono-tag mono-muted">CARREGANDO...</span>
    </div>
  );

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <PrismLightCanvas
        accentHex={ambientPrimaryHex}
        secondaryHex={ambientSecondaryHex}
        theme={theme}
        reducedMotion={reducedMotion}
      />

      <div className={`app-shell theme-${activeTab}`}>
        <a href="#main-content" className="skip-to-content">
          Pular para o conteúdo
        </a>

        <header className="ed-topbar">
          <div className="ed-topbar-inner">
            <div className="ed-brand">
              <img src="/icon.svg" alt="" className="ed-brand-mark" />
              <div className="ed-brand-text">
                <div className="ed-brand-greeting">
                  {firstName ? `Olá, ${firstName}` : 'Lâmina'}
                </div>
                <div className="ed-brand-date">
                  Tarot de Marselha · {todayLabel}
                </div>
              </div>
            </div>

            <nav className="ed-desktop-nav" aria-label="Navegação principal">
              {[
                { id: 'reading', idx: '01', label: 'Leitura' },
                { id: 'deck', idx: '02', label: 'Baralho (78)' },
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
              ].map(({ id, idx, label }) => (
                <button
                  key={id}
                  type="button"
                  className={`ed-nav-link ${activeTab === id ? 'is-active' : ''}`}
                  onClick={() => {
                    triggerImmersive('tap', immersiveEnabled);
                    setActiveTab(id);
                  }}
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
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Mudar para Claro Pergaminho' : 'Mudar para Escuro Editorial'}
                title={theme === 'dark' ? 'Mudar para Claro Pergaminho' : 'Mudar para Escuro Editorial'}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              <button
                type="button"
                className="ed-quick-icon-btn"
                onClick={toggleImmersive}
                aria-label={immersiveEnabled ? 'Silenciar som e vibração' : 'Ativar som e vibração'}
                title={immersiveEnabled ? 'Modo Imersivo ativo' : 'Modo Imersivo mudo'}
              >
                {immersiveEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>

              <button
                type="button"
                className="ed-help-icon-btn"
                onClick={openWelcomeGuide}
                aria-label="Como funciona o Lâmina"
                title="Como funciona"
              >
                <HelpCircle size={17} />
              </button>

              <button
                type="button"
                className="ed-menu-trigger"
                onClick={() => {
                  triggerImmersive('tap', immersiveEnabled);
                  setHeaderMenuOpen(true);
                }}
                aria-expanded={headerMenuOpen}
                aria-label="Abrir menu completo"
              >
                <span>MENU</span>
                <span className="ed-menu-plus" aria-hidden="true">
                  +
                </span>
              </button>
            </div>
          </div>
        </header>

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
              <section className="ed-hero-block">
                {stage === 'setup' ? (
                  <>
                    <div className="ed-hero-meta-row">
                      <span className="mono-tag">01 // TAROT DE MARSELHA · CONVER 1760 (CBD)</span>
                      <span className="mono-tag mono-muted">78 LÂMINAS · 05 FAMÍLIAS · 06 TIRAGENS</span>
                    </div>

                    <h1 className="ed-hero-title">
                      Nova <span className="display-muted">Tiragem</span>
                    </h1>

                    <div className="ed-hero-sub-row">
                      <p className="ed-hero-lead">
                        Consulte as 78 xilogravuras históricas de Marselha em domínio público, com guias claros em português e síntese reflexiva.
                      </p>

                      <div className="ed-hero-controls">
                        {mode === 'virtual' ? (
                          <div className="ed-hero-cta-group">
                            <KineticButton
                              variant="primary"
                              size="md"
                              icon={<Zap size={15} />}
                              trailingIcon={<ArrowUpRight size={15} />}
                              onClick={() => startReading(true)}
                            >
                              {`Sorteio rápido (${selectedSpread.cardCount} ${
                                selectedSpread.cardCount === 1 ? 'carta' : 'cartas'
                              })`}
                            </KineticButton>
                            <div className="ed-hero-cta-meta">
                              <span className="ed-hero-cta-note">
                                Usando: {selectedSpread.pt}
                              </span>
                              <button
                                type="button"
                                className="ed-hero-secondary-link"
                                onClick={() => {
                                  triggerImmersive('tap', immersiveEnabled);
                                  setSetupDeckCard('method');
                                  const el = document.getElementById('spread-methods-section');
                                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                              >
                                Trocar tiragem <ChevronDown size={13} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="ed-hero-cta-group">
                            <KineticButton
                              variant="primary"
                              size="md"
                              icon={<Hand size={15} />}
                              trailingIcon={<ArrowUpRight size={15} />}
                              onClick={() => startReading(true)}
                            >
                              {`Registrar lâminas (${selectedSpread.cardCount})`}
                            </KineticButton>
                            <div className="ed-hero-cta-meta">
                              <span className="ed-hero-cta-note">Modo Baralho Físico</span>
                              <button
                                type="button"
                                className="ed-hero-secondary-link"
                                onClick={() => {
                                  triggerImmersive('tap', immersiveEnabled);
                                  handleModeChange('virtual');
                                }}
                              >
                                Usar virtual
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="ed-hero-meta-row">
                      <span className="mono-tag">
                        {mode === 'physical' ? 'MODO // BARALHO FÍSICO' : 'MODO // TIRAGEM VIRTUAL'}
                      </span>
                      <span className="mono-tag mono-muted">
                        {String(selectedSpread.cardCount).padStart(2, '0')}{' '}
                        {selectedSpread.cardCount === 1 ? 'LÂMINA' : 'LÂMINAS'}
                        {reversalsEnabled ? ' · INVERTIDAS ATIVAS' : ''}
                      </span>
                    </div>

                    <div className="ed-hero-sub-row" style={{ marginTop: 0 }}>
                      <div>
                        <h1 className="ed-hero-title">{selectedSpread.pt}</h1>
                        {question.trim() && (
                          <p className="ed-hero-lead" style={{ marginTop: 8, fontStyle: 'italic' }}>
                            “{question.trim()}”
                          </p>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {stage === 'board' && gyroSupported && (gyroNeedsPermission || gyroActive) && (
                          <button
                            type="button"
                            className={`gyro-pill-btn ${gyroActive ? 'is-active' : ''}`}
                            onClick={gyroActive ? disableGyro : enableGyro}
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
                          onClick={resetReading}
                        >
                          Nova tiragem
                        </KineticButton>
                      </div>
                    </div>
                  </>
                )}
              </section>

              {(stage === 'shuffle' || stage === 'cut' || stage === 'attune') && (
                <nav className="ritual-progress-bar" aria-label="Progresso do ritual">
                  {[
                    { id: 'shuffle', step: 1, label: 'Embaralhando' },
                    { id: 'cut', step: 2, label: 'Corte o leque' },
                    { id: 'attune', step: 3, label: 'Momento de foco' },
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
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                  >
                    <section className="how-it-works-strip" aria-label="Como funciona em 3 passos">
                      <div className="how-it-works-head">
                        <span className="mono-tag">COMO FUNCIONA EM 3 PASSOS</span>
                        <div className="how-it-works-actions">
                          <button
                            type="button"
                            className="how-it-works-link"
                            onClick={openWelcomeGuide}
                          >
                            Ver guia
                          </button>
                          <button
                            type="button"
                            className="how-it-works-toggle"
                            onClick={toggleHowStrip}
                            aria-expanded={!howCollapsed}
                          >
                            <span>{howCollapsed ? 'Mostrar' : 'Ocultar'}</span>
                            {howCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                          </button>
                        </div>
                      </div>

                      {!howCollapsed && (
                        <div className="how-steps-grid">
                          <div className="how-step-item">
                            <span className="how-step-num">01</span>
                            <div>
                              <strong>Escolha a tiragem</strong>
                              <span>De 1 lâmina rápida até a Cruz Celta</span>
                            </div>
                          </div>
                          <div className="how-step-item">
                            <span className="how-step-num">02</span>
                            <div>
                              <strong>Embaralhe e corte</strong>
                              <span>Baralho virtual ou físico com invertidas opcionais</span>
                            </div>
                          </div>
                          <div className="how-step-item">
                            <span className="how-step-num">03</span>
                            <div>
                              <strong>Explore cada lâmina</strong>
                              <span>Toque para 3D, simbologia, som 8D e IA</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </section>

                    <div
                      className={`home-rituals-grid ${
                        isLunarWindow ? 'has-lunar-window' : 'is-lunar-compact'
                      }`}
                    >
                      <DailyCardWidget
                        dailyCard={dailyCard}
                        dailyCardReversed={dailyCardReversed}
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
                      />
                      <LunarWidget
                        compactWhenInactive
                        onSelectLunarSpread={(spreadId) => {
                          triggerImmersive('swap', immersiveEnabled);
                          setSelectedSpreadId(spreadId);
                          setSetupDeckCard('intention');
                          const el = document.getElementById('spread-methods-section');
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                      />
                    </div>

                    <RitualStack
                      activeCard={setupDeckCard}
                      onSwapCard={(nextCard) => {
                        triggerImmersive('swap', immersiveEnabled);
                        setSetupDeckCard(nextCard);
                      }}
                      spreads={SPREADS}
                      themes={SPREAD_CAPSULE_THEMES}
                      selectedSpread={selectedSpread}
                      selectedSpreadId={selectedSpreadId}
                      onSelectSpread={setSelectedSpreadId}
                      question={question}
                      onChangeQuestion={setQuestion}
                      mode={mode}
                      onModeChange={handleModeChange}
                      reversalsEnabled={reversalsEnabled}
                      onToggleReversals={toggleReversals}
                      manualNote={MANUAL_NOTES.questionTip}
                      onStartReading={startReading}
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
                    <h2 className="screen-heading">Embaralhando as 78 lâminas...</h2>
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
                          ? 'Toque para virar cada lâmina. Depois, toque de novo para ver em 3D, ler e ouvir.'
                          : 'Toque em qualquer lâmina para girar em 3D, ler os significados e ouvir o som 8D.'}
                      </span>
                    </div>

                    <div className="spread-board">
                      {slots.map((slot, idx) => (
                        <m.div
                          key={idx}
                          className="slot-wrapper"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.045, duration: 0.28 }}
                        >
                          <div className="slot-meta">
                            <div className="slot-index">POS {String(idx + 1).padStart(2, '0')}</div>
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
                              <span>Selecionar lâmina {idx + 1}</span>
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
                                    positionTitle: `Posição ${idx + 1} · ${slot.positionTitle}`,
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
                                      positionTitle: `Posição ${idx + 1} · ${slot.positionTitle}`,
                                    });
                                  }
                                }
                              }}
                              aria-label={
                                slot.revealed && slot.card
                                  ? `Abrir ${slot.card.pt} em 3D`
                                  : `Revelar lâmina da posição ${idx + 1}`
                              }
                            >
                              <div className={`flip-card ${slot.revealed && slot.card ? 'is-flipped' : ''}`}>
                                <div className="flip-face flip-face-back">
                                  <div className="prism-card-back">
                                    <span className="prism-card-back-number">{idx + 1}</span>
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
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                              <span className="color-chip">
                                <span className="color-dot" style={{ background: slot.card.hex }} />
                                {slot.card.pt}
                              </span>
                              {slot.reversed && (
                                <span className="reversed-pill">
                                  <RotateCw size={10} /> Inv.
                                </span>
                              )}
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
                      ))}
                    </div>

                    <div className="actions-row" style={{ justifyContent: 'center', marginBottom: 22 }}>
                      {allReady && slots.length < 12 && (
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
                                  color: dominantSuit.id === 'major' ? '#17120A' : '#FFFFFF',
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
                              </span>
                              <h2 className="section-heading" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Sparkles size={18} /> Análise Personalizada com IA
                              </h2>
                            </div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <KineticButton
                                variant="primary"
                                size="sm"
                                disabled={aiLoading}
                                icon={
                                  aiLoading ? (
                                    <Loader2 size={15} className="spin" />
                                  ) : (
                                    <Sparkles size={15} />
                                  )
                                }
                                onClick={handleGenerateAi}
                              >
                                {aiLoading
                                  ? 'Interpretando...'
                                  : aiAnalysis
                                  ? 'Gerar nova interpretação'
                                  : 'Gerar interpretação com IA'}
                              </KineticButton>
                            </div>
                          </div>

                          {aiError && (
                            <div className="alert-banner" role="alert">
                              {aiError}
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
                            <MarkdownView content={aiAnalysis} />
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
                                      padding: 0,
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

                          <div className="ai-secondary-row">
                            <button
                              type="button"
                              className="ai-copy-subtle-btn"
                              onClick={handleCopyPrompt}
                            >
                              {copiedPrompt ? <Check size={13} /> : <Copy size={13} />}
                              <span>
                                {copiedPrompt
                                  ? 'Prompt copiado!'
                                  : 'Prefere usar fora do app? Copiar resumo para ChatGPT / Claude'}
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
                            <div className="alert-banner" role="alert">
                              {authError}
                            </div>
                          )}
                          {saveError && (
                            <div className="alert-banner" role="alert">
                              {saveError}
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
                                Open in Browser to Sign In <ExternalLink size={15} />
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
                  cards={CARDS}
                  suits={SUITS}
                  spreads={SPREADS}
                  immersiveEnabled={immersiveEnabled}
                  onToggleImmersive={toggleImmersive}
                  onSelectSpread={(spreadId) => {
                    triggerImmersive('tap', immersiveEnabled);
                    setSelectedSpreadId(spreadId);
                    setSetupDeckCard('intention');
                    resetReading();
                    setActiveTab('reading');
                  }}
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
                  immersiveEnabled={immersiveEnabled}
                  onToggleImmersive={toggleImmersive}
                  cardsById={cardsById}
                  suitsById={suitsById}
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
                />
              </Suspense>
            </m.div>
          )}
        </AnimatePresence>

        <div className="mobile-nav-wrap">
          <nav className="mobile-nav" aria-label="Navegação mobile">
            {[
              { id: 'reading', label: 'Leitura', Icon: Sparkles },
              { id: 'deck', label: 'Cartas', Icon: Layers },
              { id: 'journal', label: 'Diário', Icon: BookOpen },
              { id: 'study', label: 'Estudos', Icon: GraduationCap },
            ].map(({ id, label, Icon }) => (
              <m.button
                key={id}
                type="button"
                whileTap={{ scale: 0.94 }}
                className={`mobile-nav-item ${activeTab === id ? 'active' : ''}`}
                onClick={() => {
                  triggerImmersive('tap', immersiveEnabled);
                  setActiveTab(id);
                }}
              >
                {activeTab === id && (
                  <m.span
                    layoutId="mobile-nav-pill"
                    className="mobile-nav-pill-bg"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <Icon size={16} />
                <span>{label}</span>
              </m.button>
            ))}
          </nav>
        </div>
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

      <EditorialMenuOverlay
        open={headerMenuOpen}
        onClose={() => setHeaderMenuOpen(false)}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          triggerImmersive('tap', immersiveEnabled);
          setActiveTab(tab);
        }}
        readingsCount={readings.length}
        studyStreak={studyStreak}
        theme={theme}
        onToggleTheme={toggleTheme}
        immersiveEnabled={immersiveEnabled}
        onToggleImmersive={toggleImmersive}
        user={user}
        onSignIn={handleGoogleSignIn}
        onSignOut={signOutUser}
        onOpenSettings={() => {
          triggerImmersive('modal', immersiveEnabled);
          setSettingsOpen(true);
        }}
        onOpenGuide={openWelcomeGuide}
        todayLabel={todayLabel}
      />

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
            cards={CARDS}
            suits={SUITS}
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
        cardIds={cardIds}
        isOnline={isOnline}
        user={user}
        keySyncedInCloud={keySyncedInCloud}
        onSignIn={handleGoogleSignIn}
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

      {welcomeEverOpened && (
        <Suspense fallback={null}>
          <WelcomeGuideModal
            isOpen={welcomeOpen}
            onClose={closeWelcomeGuide}
            onStartQuickReading={startQuickSingleCard}
          />
        </Suspense>
      )}
    </MotionConfig>
  );
}
