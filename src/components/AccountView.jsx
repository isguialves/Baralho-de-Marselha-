import React, { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { DECK_LIST, getDeckMeta } from '../data/decks/index.js';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Compass,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  HelpCircle,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  Moon,
  PauseCircle,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import KineticButton from './KineticButton.jsx';
import { ConfirmDialogSheet } from './SystemFeedback.jsx';
import { cacheAllOfflineAudios, getOfflineAudioStatus } from '../utils/pwa.js';

export default function AccountView({
  user = null,
  authError = '',
  showOpenInBrowser = false,
  standaloneUrl = '',
  onSignIn,
  onSignOut,
  theme = 'dark',
  onToggleTheme,
  activeDeckId = 'marselha',
  onChangeDeckId,
  reversalsEnabled = false,
  onToggleReversals,
  immersiveEnabled = true,
  onToggleImmersive,
  reducedMotion = false,
  onToggleReducedMotion,
  apiKey = '',
  onSaveApiKey,
  serverAiConfigured = false,
  aiQuota = null,
  dailyAiLimit = 10,
  keySyncedInCloud = false,
  readingsCount = 0,
  studyStreak = 0,
  hasStudyHistory = false,
  onExportJson,
  onExportPdf,
  onImportJson,
  cardIds = [],
  isOnline = true,
  onOpenWelcomeGuide,
  onOpenSpreadsGuide,
  onResetApp,
  onDeleteAccount,
  onNotify,
}) {
  const [draftKey, setDraftKey] = useState(apiKey || '');
  const [saveToCloud, setSaveToCloud] = useState(true);
  const [savingKey, setSavingKey] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [exportBusy, setExportBusy] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const importInputRef = useRef(null);
  const [offlineStatus, setOfflineStatus] = useState({
    supported: true,
    loading: true,
    downloading: false,
    cachedCount: 0,
    totalCount: 0,
  });

  useEffect(() => {
    setDraftKey(apiKey || '');
  }, [apiKey]);

  useEffect(() => {
    let active = true;
    setOfflineStatus((prev) => ({ ...prev, loading: true }));
    getOfflineAudioStatus(cardIds)
      .then((status) => {
        if (!active) return;
        setOfflineStatus((prev) => ({
          ...prev,
          supported: status.supported,
          cachedCount: status.cachedCount,
          totalCount: status.totalCount,
          loading: false,
        }));
      })
      .catch(() => {
        if (!active) return;
        setOfflineStatus((prev) => ({ ...prev, loading: false }));
      });
    return () => {
      active = false;
    };
  }, [cardIds]);

  const handleSaveKey = async (e) => {
    e.preventDefault();
    setSavingKey(true);
    try {
      await onSaveApiKey(draftKey.trim(), Boolean(user && saveToCloud));
      setSavedNotice(true);
      onNotify?.(
        draftKey.trim()
          ? 'Chave do Gemini salva com sucesso.'
          : 'Chave do Gemini removida.'
      );
      setTimeout(() => setSavedNotice(false), 1800);
    } finally {
      setSavingKey(false);
    }
  };

  const handleDownloadOffline = async () => {
    if (offlineStatus.downloading || !isOnline || !offlineStatus.supported) return;
    setOfflineStatus((prev) => ({ ...prev, downloading: true }));
    try {
      const result = await cacheAllOfflineAudios(cardIds, (cachedCount, totalCount) => {
        setOfflineStatus((prev) => ({ ...prev, cachedCount, totalCount }));
      });
      setOfflineStatus((prev) => ({
        ...prev,
        cachedCount: result.cachedCount,
        totalCount: result.totalCount,
        downloading: false,
      }));
      onNotify?.('Baralho e trilhas sonoras salvos para uso offline.');
    } catch {
      setOfflineStatus((prev) => ({ ...prev, downloading: false }));
      onNotify?.('Não foi possível concluir o download offline agora.', 'error');
    }
  };

  const handleExport = async (kind) => {
    if (exportBusy) return;
    setExportBusy(kind);
    try {
      if (kind === 'json' && onExportJson) {
        await onExportJson();
        onNotify?.('Backup em JSON exportado.');
      } else if (kind === 'pdf' && onExportPdf) {
        await onExportPdf();
        onNotify?.('Diário em PDF pronto para salvar/imprimir.');
      }
    } finally {
      setExportBusy(null);
    }
  };

  const handleImportChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onImportJson || exportBusy) return;
    setExportBusy('import');
    try {
      await onImportJson(file);
    } finally {
      setExportBusy(null);
    }
  };

  const offlinePct =
    offlineStatus.totalCount > 0
      ? Math.min(100, Math.round((offlineStatus.cachedCount / offlineStatus.totalCount) * 100))
      : 0;
  const allAudiosCached =
    offlineStatus.totalCount > 0 && offlineStatus.cachedCount >= offlineStatus.totalCount;
  const canExportJson = readingsCount > 0 || hasStudyHistory;
  const canExportPdf = readingsCount > 0;
  const userInitial = (user?.displayName || user?.email || 'L').trim().charAt(0).toUpperCase();

  return (
    <main className="ed-main account-main">
      <section className="ed-hero-block" aria-label="Conta e Ajustes">
        <div className="ed-hero-meta-row">
          <span className="mono-tag">05 // CONTA &amp; AJUSTES</span>
          <span className="mono-tag mono-muted">
            {user ? 'SINCRONIZADO NA NUVEM' : 'MODO LOCAL · LOGIN OPCIONAL'}
          </span>
        </div>
        <h1 className="ed-hero-title">
          Conta <span className="display-muted">&amp; Ajustes</span>
        </h1>
        <p className="ed-hero-lead" style={{ marginTop: 8 }}>
          Personalize sua experiência de leitura, gerencie o modo offline, sincronize seu Diário e consulte os créditos históricos dos baralhos.
        </p>
      </section>

      <div className="account-sections-stack">
        {/* 1. Perfil & Sincronização Google */}
        <section className="account-card account-card-wide" aria-label="Perfil e sincronização">
          <div className="account-section-head">
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              PERFIL &amp; SINCRONIZAÇÃO
            </span>
            <span className={`account-status-chip ${user ? 'is-synced' : ''}`}>
              {user ? <Cloud size={12} /> : <CloudOff size={12} />}
              {user ? 'Nuvem ativa' : 'Uso local'}
            </span>
          </div>

          {user ? (
            <div className="account-profile-connected">
              <div className="account-avatar" aria-hidden="true">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" referrerPolicy="no-referrer" />
                ) : (
                  <span>{userInitial}</span>
                )}
              </div>
              <div className="account-profile-info">
                <h2 className="account-profile-name">{user.displayName || 'Conta Google'}</h2>
                <p className="account-profile-email">{user.email}</p>
                <div className="account-profile-stats">
                  <span>{readingsCount} {readingsCount === 1 ? 'tiragem' : 'tiragens'}</span>
                  <span>·</span>
                  <span>{studyStreak} {studyStreak === 1 ? 'dia' : 'dias'} de ofensiva</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-ghost account-signout-btn"
                onClick={onSignOut}
              >
                <LogOut size={15} />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <div className="account-guest-block">
              <div className="account-guest-head">
                <span className="account-avatar is-guest" aria-hidden="true">
                  <User size={20} />
                </span>
                <div>
                  <h2 className="account-profile-name">Usando sem conta (100% livre)</h2>
                  <p className="account-profile-sub">
                    Você pode fazer tiragens, estudar e usar o modo offline sem login. Entre com o Google quando quiser salvar o Diário e sincronizar entre celular e computador.
                  </p>
                </div>
              </div>

              {authError && (
                <div className="alert-banner alert-banner-action" role="alert">
                  <span>{authError}</span>
                  <button
                    type="button"
                    className="alert-retry-btn"
                    onClick={onSignIn}
                  >
                    <RefreshCw size={13} /> Tentar novamente
                  </button>
                </div>
              )}

              <div className="account-guest-actions">
                <KineticButton
                  variant="primary"
                  size="md"
                  icon={<LogIn size={16} />}
                  onClick={onSignIn}
                >
                  Entrar com Google
                </KineticButton>
                {showOpenInBrowser && standaloneUrl && (
                  <a
                    href={standaloneUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                    style={{ textDecoration: 'none' }}
                  >
                    Abrir no navegador para entrar <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        <div className="account-col">
        {/* 2. Preferências de Experiência */}
        <section className="account-card" aria-label="Preferências do aplicativo">
          <div className="account-section-head">
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              PREFERÊNCIAS DE LEITURA
            </span>
          </div>

          <div className="settings-pref-grid">
            {onChangeDeckId && (() => {
              const currentMeta = getDeckMeta(activeDeckId);
              const idx = DECK_LIST.findIndex((d) => d.id === currentMeta.id);
              const nextDeck = DECK_LIST[(idx + 1) % DECK_LIST.length] || DECK_LIST[0];
              return (
                <button
                  type="button"
                  className="settings-pref-row"
                  onClick={() => onChangeDeckId(nextDeck.id)}
                >
                  <span className="settings-pref-icon">
                    <Sparkles size={18} />
                  </span>
                  <div className="settings-pref-text">
                    <div className="settings-pref-title">
                      {currentMeta.name} ({currentMeta.cardCount} cartas)
                    </div>
                    <div className="settings-pref-sub">
                      {currentMeta.subtitle} · toque para alternar para {nextDeck.shortName}
                    </div>
                  </div>
                  <span className={`settings-toggle-pill ${activeDeckId !== 'marselha' ? 'is-on' : ''}`}>
                    {currentMeta.shortName} · {currentMeta.cardCount}
                  </span>
                </button>
              );
            })()}

            <button
              type="button"
              className="settings-pref-row"
              onClick={onToggleTheme}
            >
              <span className="settings-pref-icon">
                {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">
                  {theme === 'dark' ? 'Escuro Editorial' : 'Claro Pergaminho'}
                </div>
                <div className="settings-pref-sub">
                  {theme === 'dark'
                    ? 'Azul-noite e ouro antigo (destaca o brilho 3D)'
                    : 'Papel envelhecido com contraste alto sépia'}
                </div>
              </div>
              <span className={`settings-toggle-pill ${theme === 'dark' ? 'is-on' : ''}`}>
                {theme === 'dark' ? 'Azul-Noite' : 'Pergaminho'}
              </span>
            </button>

            <button
              type="button"
              className="settings-pref-row"
              onClick={onToggleReversals}
              aria-pressed={reversalsEnabled}
            >
              <span className="settings-pref-icon">
                <RotateCw size={18} />
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">Cartas Invertidas</div>
                <div className="settings-pref-sub">
                  {reversalsEnabled
                    ? 'Ativas: lâminas podem sair de ponta-cabeça (~30%)'
                    : 'Desativadas por padrão — todas saem na posição normal'}
                </div>
              </div>
              <span className={`settings-toggle-pill ${reversalsEnabled ? 'is-on' : ''}`}>
                {reversalsEnabled ? 'Ativo' : 'Desativado'}
              </span>
            </button>

            <button
              type="button"
              className="settings-pref-row"
              onClick={onToggleImmersive}
              aria-pressed={immersiveEnabled}
            >
              <span className="settings-pref-icon">
                {immersiveEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">Som Renascentista 8D &amp; Tátil</div>
                <div className="settings-pref-sub">
                  Trilhas instrumentais por carta (respeita o modo silencioso do iPhone)
                </div>
              </div>
              <span className={`settings-toggle-pill ${immersiveEnabled ? 'is-on' : ''}`}>
                {immersiveEnabled ? 'Ativo' : 'Mudo'}
              </span>
            </button>

            <button
              type="button"
              className="settings-pref-row"
              onClick={onToggleReducedMotion}
              aria-pressed={reducedMotion}
            >
              <span className="settings-pref-icon">
                <PauseCircle size={18} />
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">Reduzir Animações</div>
                <div className="settings-pref-sub">
                  Pausa o fundo luminoso e suaviza transições e inclinação 3D
                </div>
              </div>
              <span className={`settings-toggle-pill ${reducedMotion ? 'is-on' : ''}`}>
                {reducedMotion ? 'Ativo' : 'Padrão'}
              </span>
            </button>
          </div>
        </section>

        {/* 5. Ajuda, Guias & Créditos */}
        <section className="account-card" aria-label="Ajuda, guias e créditos">
          <div className="account-section-head">
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              AJUDA, GUIAS &amp; CRÉDITOS
            </span>
          </div>

          <div className="settings-pref-grid" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className="settings-pref-row"
              onClick={onOpenWelcomeGuide}
            >
              <span className="settings-pref-icon">
                <HelpCircle size={18} />
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">Como funciona o Lâmina</div>
                <div className="settings-pref-sub">
                  Guia rápido para iniciantes: baralhos, 1ª tiragem e recursos
                </div>
              </div>
              <span className="settings-toggle-pill">Abrir</span>
            </button>

            <button
              type="button"
              className="settings-pref-row"
              onClick={onOpenSpreadsGuide}
            >
              <span className="settings-pref-icon">
                <BookOpen size={18} />
              </span>
              <div className="settings-pref-text">
                <div className="settings-pref-title">Guia das Tiragens Clássicas</div>
                <div className="settings-pref-sub">
                  Diagramas, posições na mesa e quando usar cada método
                </div>
              </div>
              <span className="settings-toggle-pill">Ver guia</span>
            </button>
          </div>

          <div className="account-credits-box">
            <div className="account-credits-title">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Atribuição Histórica &amp; Privacidade</span>
            </div>
            <p>
              <strong>Tarot de Marselha (78 cartas):</strong> <em>CBD Tarot de Marseille</em>, restaurado pelo Dr. Yoav Ben-Dov a partir do baralho histórico de Nicolas Conver (1760), sob licença{' '}
              <strong>Creative Commons Attribution 3.0 (CC BY 3.0)</strong>. Verso: xilogravura xadrez vermelha de Nicolas Conver (1760), acervo{' '}
              <strong>BnF / Gallica</strong> (Domínio Público).
            </p>
            <p>
              <strong>The Lilifer Tarot (80 cartas · uso pessoal):</strong> criado e pintado em aquarela por Marion Costentin / <strong>Little Darkness</strong> (2023), incluindo as cartas <em>Lilith</em> e <em>Lúcifer</em>, correspondências e 6 tiragens do manual oficial.{' '}
              <a
                href="https://little-darkness.com/products/the-lilifer-tarot-gold-edition"
                target="_blank"
                rel="noopener noreferrer"
                className="account-inline-link"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                little-darkness.com <ExternalLink size={12} />
              </a>
            </p>
            <p>
              <strong>Baralho Cigano · Petit Lenormand (36 cartas):</strong> <em>Jeu de cartes divinatoire, dit “Petit Lenormand”</em> (séc. XIX), acervo{' '}
              <strong>Bibliothèque nationale de France (BnF / Gallica · ref. btv1b10529584r)</strong> via Wikimedia Commons (Domínio Público), com restauração digital para o app.
            </p>
            <p>
              <strong>Prism Oracle (45 cartas · uso pessoal):</strong> criado por <strong>Nicole Pivirotto</strong>, explorando a relação entre cor, emoção e intuição, com suas 9 famílias cromáticas e 7 tiragens oficiais.{' '}
              <a
                href="https://www.prism-oracle.com/prismoracle#authorprofile"
                target="_blank"
                rel="noopener noreferrer"
                className="account-inline-link"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                prism-oracle.com <ExternalLink size={12} />
              </a>
            </p>
            <p>
              <strong>Privacidade:</strong> Suas preferências, progresso de estudos e arquivos offline ficam armazenados localmente no dispositivo. Ao entrar com o Google, suas tiragens, estudos e chave pessoal ficam privados na sua conta, sem venda ou compartilhamento de dados.
            </p>
            <p className="account-version-line">
              <strong>Versão do app:</strong> Lâmina v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'}
            </p>
          </div>
        </section>
        </div>

        <div className="account-col">
        {/* 3. Inteligência Artificial (Gemini) */}
        <section className="account-card" aria-label="Configuração da IA Gemini">
          <div className="account-section-head">
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              ANÁLISE INTEGRADA COM IA (GEMINI)
            </span>
            {user && keySyncedInCloud ? (
              <span className="account-status-chip is-synced">
                <Cloud size={12} /> Chave na nuvem
              </span>
            ) : serverAiConfigured && !apiKey ? (
              <span className="account-status-chip is-synced">
                <Sparkles size={12} />{' '}
                {user && aiQuota
                  ? `${aiQuota.remaining}/${aiQuota.limit} hoje`
                  : `Ativa (${dailyAiLimit}/dia)`}
              </span>
            ) : null}
          </div>

          {serverAiConfigured && !apiKey ? (
            <div className="info-banner" style={{ marginBottom: 14 }}>
              {user
                ? `A IA integrada (análises e leitura em voz alta) está pronta na sua conta Google — até ${dailyAiLimit} usos gratuitos por dia sem precisar de chave. ${
                    aiQuota ? `Restam ${aiQuota.remaining} de ${aiQuota.limit} usos hoje.` : ''
                  } Preencha abaixo apenas se quiser uso ilimitado com sua própria chave.`
                : `Basta entrar com o Google e autorizar o uso para ter até ${dailyAiLimit} usos gratuitos de IA por dia, sem precisar criar chave no Google AI Studio.`}
            </div>
          ) : (
            <p className="account-profile-sub" style={{ marginBottom: 14 }}>
              Cole sua chave gratuita do Google AI Studio para cruzar todas as lâminas da tiragem com a sua pergunta.
            </p>
          )}

          <form onSubmit={handleSaveKey}>
            <label className="section-eyebrow" htmlFor="account-gemini-key-input">
              CHAVE API (GOOGLE AI STUDIO)
            </label>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <KeyRound
                size={16}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ink-muted)',
                }}
              />
              <input
                id="account-gemini-key-input"
                type="password"
                className="field-input"
                style={{ paddingLeft: 42 }}
                placeholder="AIzaSy... ou AQ...."
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                autoComplete="off"
              />
            </div>

            {user && (
              <label className="settings-cloud-check">
                <input
                  type="checkbox"
                  checked={saveToCloud}
                  onChange={(e) => setSaveToCloud(e.target.checked)}
                />
                <div>
                  <div className="settings-pref-title" style={{ fontSize: 'var(--text-caption)' }}>
                    Salvar na minha conta Google (PC e celular)
                  </div>
                  <div className="settings-pref-sub">
                    Armazenada de forma privada — somente você tem acesso.
                  </div>
                </div>
              </label>
            )}

            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="account-inline-link"
            >
              Criar chave gratuita no Google AI Studio <ExternalLink size={14} />
            </a>

            <div className="actions-row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
              {apiKey ? (
                <button
                  type="button"
                  className="btn-ghost"
                  disabled={savingKey}
                  onClick={async () => {
                    setDraftKey('');
                    await onSaveApiKey('', Boolean(user));
                    onNotify?.('Chave do Gemini removida.');
                  }}
                >
                  <Trash2 size={15} /> Remover chave
                </button>
              ) : (
                <span />
              )}

              <m.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                className="btn-primary"
                disabled={savingKey}
              >
                {savedNotice ? (
                  <>
                    <Check size={16} /> Salva!
                  </>
                ) : savingKey ? (
                  <>
                    <Loader2 size={15} className="spin" /> Salvando...
                  </>
                ) : (
                  'Salvar chave'
                )}
              </m.button>
            </div>
          </form>
        </section>

        {/* 4. Modo Offline & Backup */}
        <section className="account-card" aria-label="Modo offline e backup">
          <div className="account-section-head">
            <span className="section-eyebrow" style={{ marginBottom: 0 }}>
              MODO OFFLINE &amp; BACKUP DO DIÁRIO
            </span>
          </div>

          {offlineStatus.supported && cardIds.length > 0 && (
            <div className="settings-offline-card" style={{ marginBottom: 14 }}>
              <div className="settings-offline-head">
                <span className="settings-pref-icon" aria-hidden="true">
                  <HardDrive size={17} />
                </span>
                <div className="settings-pref-text">
                  <div className="settings-pref-title">Arquivos Offline</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  className="settings-offline-bar"
                  style={{ flex: 1, margin: 0 }}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={offlineStatus.totalCount}
                  aria-valuenow={offlineStatus.cachedCount}
                  aria-label="Progresso dos arquivos salvos offline"
                >
                  <div
                    className="settings-offline-bar-fill"
                    style={{ width: `${offlinePct}%` }}
                  />
                </div>
                <span className="mono-tag mono-muted" style={{ whiteSpace: 'nowrap' }}>
                  {offlineStatus.loading
                    ? '...'
                    : `${offlineStatus.cachedCount}/${offlineStatus.totalCount}`}
                </span>
              </div>

              <button
                type="button"
                className={`btn-secondary settings-offline-btn ${allAudiosCached ? 'is-complete' : ''}`}
                disabled={allAudiosCached || offlineStatus.downloading || offlineStatus.loading || !isOnline}
                onClick={handleDownloadOffline}
              >
                {allAudiosCached ? (
                  <>
                    <CheckCircle2 size={15} /> Tudo salvo offline
                  </>
                ) : offlineStatus.downloading ? (
                  <>
                    <Loader2 size={15} className="spin" /> Baixando {offlineStatus.cachedCount}/{offlineStatus.totalCount}...
                  </>
                ) : !isOnline ? (
                  'Conecte-se à internet para baixar'
                ) : (
                  <>
                    <Download size={15} /> Salvar baralho e sons offline
                  </>
                )}
              </button>
            </div>
          )}

          <div className="settings-backup-grid">
            <button
              type="button"
              className="btn-secondary settings-backup-btn"
              disabled={!canExportJson || exportBusy !== null}
              onClick={() => handleExport('json')}
            >
              {exportBusy === 'json' ? <Loader2 size={15} className="spin" /> : <Download size={15} />}
              Exportar JSON
            </button>
            <button
              type="button"
              className="btn-secondary settings-backup-btn"
              disabled={!canExportPdf || exportBusy !== null}
              onClick={() => handleExport('pdf')}
            >
              {exportBusy === 'pdf' ? <Loader2 size={15} className="spin" /> : <FileText size={15} />}
              Exportar PDF
            </button>
          </div>
          {onImportJson && (
            <>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={handleImportChange}
              />
              <button
                type="button"
                className="btn-secondary settings-offline-btn"
                style={{ marginTop: 10 }}
                disabled={exportBusy !== null}
                onClick={() => importInputRef.current?.click()}
              >
                {exportBusy === 'import' ? (
                  <>
                    <Loader2 size={15} className="spin" /> Importando backup...
                  </>
                ) : (
                  <>
                    <Upload size={15} /> Importar backup JSON (mesclar)
                  </>
                )}
              </button>
            </>
          )}
          <p className="settings-pref-sub" style={{ marginTop: 8 }}>
            {canExportPdf
              ? `${readingsCount} ${readingsCount === 1 ? 'tiragem pronta' : 'tiragens prontas'} para exportar (JSON inclui histórico de estudos e mescla sem duplicar ao importar).`
              : canExportJson
              ? 'Seu histórico de estudos pode ser salvo em JSON. Você também pode importar um backup anterior acima.'
              : 'Salve uma tiragem, conclua um estudo ou importe um backup JSON anterior para restaurar seus dados.'}
          </p>
        </section>

        {/* 6. Resetar Aplicativo & Excluir Conta */}
        {(onResetApp || (user && onDeleteAccount)) && (
          <section className="account-card account-danger-card" aria-label="Zona de privacidade e exclusão">
            <div className="account-section-head">
              <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                REINICIAR OU EXCLUIR DADOS
              </span>
            </div>
            <p className="account-profile-sub" style={{ marginTop: 0, marginBottom: 14 }}>
              Você pode limpar apenas os dados deste dispositivo ou excluir permanentemente sua conta e todos os registros salvos no servidor.
            </p>
            <div className="actions-row" style={{ marginTop: 0, gap: 10 }}>
              {onResetApp && (
                <button
                  type="button"
                  className="btn-danger-outline"
                  onClick={() => setResetConfirmOpen(true)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  <span>Resetar dados locais</span>
                </button>
              )}
              {user && onDeleteAccount && (
                <button
                  type="button"
                  className="btn-danger-solid"
                  disabled={!isOnline}
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  <span>{isOnline ? 'Excluir conta e dados do servidor' : 'Excluir conta (requer internet)'}</span>
                </button>
              )}
            </div>
          </section>
        )}
        </div>
      </div>

      <ConfirmDialogSheet
        isOpen={resetConfirmOpen}
        danger
        busy={resetBusy}
        title="Resetar dados locais?"
        description="Tem certeza? Ao confirmar, o Lâmina voltará ao estado inicial neste dispositivo. Veja exatamente o que será excluído:"
        confirmLabel="Sim, resetar local"
        cancelLabel="Cancelar"
        onCancel={() => {
          if (!resetBusy) setResetConfirmOpen(false);
        }}
        onConfirm={async () => {
          setResetBusy(true);
          try {
            await onResetApp?.();
            setResetConfirmOpen(false);
          } finally {
            setResetBusy(false);
          }
        }}
      >
        <ul className="reset-impact-list">
          <li>Preferências salvas (tema, cartas invertidas, som 8D e animações)</li>
          <li>Chave pessoal da IA (Gemini) guardada neste aparelho</li>
          <li>Lâmina do Dia atual, Mandala fixada e tiragem em andamento</li>
          <li>Progresso e histórico local de Estudos</li>
          <li>Cache offline do baralho, sons e aviso do guia inicial</li>
          {user && <li>Sessão Google desconectada neste dispositivo</li>}
        </ul>
        <p className="reset-impact-note">
          {user
            ? 'Suas tiragens e dados já sincronizados na nuvem (conta Google) NÃO serão excluídos. Você pode entrar novamente quando quiser.'
            : 'Como você não está conectado a uma conta Google, os dados locais deste dispositivo serão apagados permanentemente.'}
        </p>
      </ConfirmDialogSheet>

      <ConfirmDialogSheet
        isOpen={deleteConfirmOpen}
        danger
        busy={deleteBusy}
        title="Excluir conta e apagar tudo do servidor?"
        description="Esta ação é irreversível. Todos os seus dados armazenados nos servidores do Lâmina e neste aparelho serão removidos permanentemente:"
        confirmLabel="Excluir conta permanentemente"
        cancelLabel="Cancelar"
        onCancel={() => {
          if (!deleteBusy) setDeleteConfirmOpen(false);
        }}
        onConfirm={async () => {
          setDeleteBusy(true);
          try {
            const ok = await onDeleteAccount?.();
            if (ok) setDeleteConfirmOpen(false);
          } finally {
            setDeleteBusy(false);
          }
        }}
      >
        <ul className="reset-impact-list">
          <li>Todas as {readingsCount} tiragens do seu Diário na nuvem (Firestore)</li>
          <li>Seu progresso de Estudos, ofensiva e níveis desbloqueados na nuvem</li>
          <li>Sua chave Gemini e Lâmina do Dia salvas na nuvem</li>
          <li>Seu cadastro de autenticação no Firebase Auth ({user?.email})</li>
          <li>Todos os dados e caches locais deste dispositivo</li>
        </ul>
        <p className="reset-impact-note">
          Por segurança do Google, pode ser solicitado confirmar seu login no popup antes da exclusão definitiva. Exporte seu backup JSON antes se quiser guardar uma cópia.
        </p>
      </ConfirmDialogSheet>
    </main>
  );
}
