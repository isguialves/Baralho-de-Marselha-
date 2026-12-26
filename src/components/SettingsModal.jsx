import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useDragControls } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  KeyRound,
  Loader2,
  LogIn,
  Moon,
  PauseCircle,
  RotateCw,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { cacheAllOfflineAudios, getOfflineAudioStatus } from '../utils/pwa.js';
import { ConfirmDialogSheet } from './SystemFeedback.jsx';

export default function SettingsModal({
  isOpen,
  onClose,
  apiKey,
  onSaveApiKey,
  serverAiConfigured,
  theme = 'dark',
  onToggleTheme,
  reversalsEnabled = false,
  onToggleReversals,
  immersiveEnabled = true,
  onToggleImmersive,
  reducedMotion = false,
  onToggleReducedMotion,
  readingsCount = 0,
  hasStudyHistory = false,
  onExportJson,
  onExportPdf,
  onImportJson,
  cardIds = [],
  isOnline = true,
  user = null,
  keySyncedInCloud = false,
  onSignIn,
  onResetApp,
}) {
  const [draft, setDraft] = useState(apiKey || '');
  const [saveToCloud, setSaveToCloud] = useState(true);
  const [savedNotice, setSavedNotice] = useState(false);
  const [savingKey, setSavingKey] = useState(false);
  const [exportBusy, setExportBusy] = useState(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const importInputRef = useRef(null);
  const [offlineStatus, setOfflineStatus] = useState({
    supported: true,
    loading: false,
    downloading: false,
    cachedCount: 0,
    totalCount: 0,
  });
  const dragControls = useDragControls();

  useEffect(() => {
    setDraft(apiKey || '');
    setSaveToCloud(true);
    setSavedNotice(false);
    setSavingKey(false);
    setExportBusy(null);
  }, [apiKey, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setOfflineStatus((prev) => ({ ...prev, loading: true }));
    getOfflineAudioStatus(cardIds).then((status) => {
      if (!active) return;
      setOfflineStatus((prev) => ({
        ...prev,
        supported: status.supported,
        cachedCount: status.cachedCount,
        totalCount: status.totalCount,
        loading: false,
      }));
    });
    return () => {
      active = false;
    };
  }, [isOpen, cardIds]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSavingKey(true);
    try {
      await onSaveApiKey(draft.trim(), Boolean(user && saveToCloud));
      setSavedNotice(true);
      setTimeout(() => {
        setSavedNotice(false);
        onClose();
      }, 650);
    } finally {
      setSavingKey(false);
    }
  };

  const handleDownloadOfflineAudios = async () => {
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
    } catch {
      setOfflineStatus((prev) => ({ ...prev, downloading: false }));
    }
  };

  const handleExport = async (kind) => {
    if (exportBusy) return;
    setExportBusy(kind);
    try {
      if (kind === 'json' && onExportJson) {
        await onExportJson();
      } else if (kind === 'pdf' && onExportPdf) {
        await onExportPdf();
      }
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

  return (
    <AnimatePresence>
      {isOpen && (
        <m.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Configurações do Lâmina"
        >
          <m.div
            className="modal-sheet"
            style={{ maxWidth: 520 }}
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_e, info) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="sheet-grabber-zone"
              onPointerDown={(e) => dragControls.start(e)}
              aria-hidden="true"
            >
              <div className="sheet-grabber" />
            </div>

            <div className="modal-head">
              <div>
                <span className="section-eyebrow" style={{ marginBottom: 4 }}>
                  Lâmina · Preferências
                </span>
                <h2 className="modal-title">Configurações</h2>
              </div>
              <m.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="circle-btn circle-btn-cream"
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={18} />
              </m.button>
            </div>

            <div className="settings-pref-grid">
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
                      : 'Papel envelhecido com tinta sépia clássica'}
                  </div>
                </div>
                <span className={`settings-toggle-pill ${theme === 'dark' ? 'is-on' : ''}`}>
                  {theme === 'dark' ? 'Azul-Noite' : 'Pergaminho'}
                </span>
              </button>

              {onToggleReversals && (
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
                      Permite que lâminas saiam de ponta-cabeça nas tiragens
                    </div>
                  </div>
                  <span className={`settings-toggle-pill ${reversalsEnabled ? 'is-on' : ''}`}>
                    {reversalsEnabled ? 'Ativo' : 'Desativado'}
                  </span>
                </button>
              )}

              <button
                type="button"
                className="settings-pref-row"
                onClick={onToggleImmersive}
              >
                <span className="settings-pref-icon">
                  {immersiveEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </span>
                <div className="settings-pref-text">
                  <div className="settings-pref-title">Modo Imersivo 8D</div>
                  <div className="settings-pref-sub">
                    Música renascentista por carta, pergaminho e tátil
                  </div>
                </div>
                <span className={`settings-toggle-pill ${immersiveEnabled ? 'is-on' : ''}`}>
                  {immersiveEnabled ? 'Ativo' : 'Mudo'}
                </span>
              </button>

              {onToggleReducedMotion && (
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
                    <div className="settings-pref-title">Reduzir animações</div>
                    <div className="settings-pref-sub">
                      Pausa o fundo luminoso e suaviza transições 3D
                    </div>
                  </div>
                  <span className={`settings-toggle-pill ${reducedMotion ? 'is-on' : ''}`}>
                    {reducedMotion ? 'Ativo' : 'Padrão'}
                  </span>
                </button>
              )}
            </div>

            <div className="settings-divider" />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
              <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                Análise com IA (Gemini)
              </span>
              {user && keySyncedInCloud && (
                <span className="stage-pill stage-pill-soft" style={{ fontSize: 'var(--text-micro)' }}>
                  <Cloud size={12} /> Salva na sua conta
                </span>
              )}
            </div>

            {serverAiConfigured && !apiKey ? (
              <div className="info-banner" style={{ marginBottom: 16 }}>
                A IA já está ativa automaticamente neste app. Preencha abaixo apenas se quiser usar outra chave pessoal do Google AI Studio.
              </div>
            ) : (
              <p className="screen-sub" style={{ marginBottom: 14 }}>
                Cole sua chave do Google AI Studio para gerar leituras integradas cruzando as lâminas de Marselha com a sua pergunta.
              </p>
            )}

            <form onSubmit={handleSave}>
              <label className="section-eyebrow" htmlFor="gemini-api-key-input">
                Chave API (Google AI Studio)
              </label>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <KeyRound
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 16,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                  }}
                />
                <input
                  id="gemini-api-key-input"
                  type="password"
                  className="field-input"
                  style={{ paddingLeft: 42 }}
                  placeholder="AIzaSy... ou AQ...."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  autoComplete="off"
                />
              </div>

              {user ? (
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
                      Fica guardada de forma privada na sua conta — somente você tem acesso.
                    </div>
                  </div>
                </label>
              ) : (
                <div className="settings-signin-nudge">
                  <span>Entre com o Google para sincronizar sua chave, estudos e Lâmina do Dia entre dispositivos.</span>
                  {onSignIn && (
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ minHeight: 36, padding: '0 12px', fontSize: 'var(--text-micro)' }}
                      onClick={onSignIn}
                    >
                      <LogIn size={13} /> Entrar
                    </button>
                  )}
                </div>
              )}

              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  color: 'var(--ink-primary)',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                  marginTop: 12,
                  marginBottom: 18,
                }}
              >
                Criar chave gratuita no Google AI Studio <ExternalLink size={14} />
              </a>

              <div className="actions-row" style={{ justifyContent: 'space-between' }}>
                {apiKey ? (
                  <m.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className="btn-ghost"
                    disabled={savingKey}
                    onClick={async () => {
                      setDraft('');
                      await onSaveApiKey('', Boolean(user));
                    }}
                  >
                    <Trash2 size={15} /> Remover chave
                  </m.button>
                ) : (
                  <span />
                )}

                <m.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  className="btn-primary"
                  disabled={savingKey}
                >
                  {savedNotice ? (
                    <>
                      <Check size={16} /> Salva!
                    </>
                  ) : savingKey ? (
                    'Salvando...'
                  ) : (
                    'Salvar chave'
                  )}
                </m.button>
              </div>
            </form>

            <div className="settings-divider" />

            <div className="settings-section-block">
              <span className="section-eyebrow" style={{ marginBottom: 8 }}>
                Backup do Diário &amp; Modo Offline
              </span>

              {(onExportJson || onExportPdf || onImportJson) && (
                <>
                  <div className="settings-backup-grid">
                    {onExportJson && (
                      <button
                        type="button"
                        className="btn-secondary settings-backup-btn"
                        disabled={!canExportJson || exportBusy !== null}
                        onClick={() => handleExport('json')}
                      >
                        {exportBusy === 'json' ? (
                          <Loader2 size={15} className="spin" />
                        ) : (
                          <Download size={15} />
                        )}
                        Exportar JSON
                      </button>
                    )}
                    {onExportPdf && (
                      <button
                        type="button"
                        className="btn-secondary settings-backup-btn"
                        disabled={!canExportPdf || exportBusy !== null}
                        onClick={() => handleExport('pdf')}
                      >
                        {exportBusy === 'pdf' ? (
                          <Loader2 size={15} className="spin" />
                        ) : (
                          <FileText size={15} />
                        )}
                        Exportar PDF
                      </button>
                    )}
                  </div>
                  {onImportJson && (
                    <>
                      <input
                        ref={importInputRef}
                        type="file"
                        accept=".json,application/json"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file || exportBusy) return;
                          setExportBusy('import');
                          try {
                            await onImportJson(file);
                          } finally {
                            setExportBusy(null);
                          }
                        }}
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
                  <p className="settings-pref-sub" style={{ marginTop: 8, marginBottom: 14 }}>
                    {canExportPdf
                      ? `${readingsCount} ${readingsCount === 1 ? 'tiragem pronta' : 'tiragens prontas'} para exportar (JSON inclui histórico de estudos e mescla sem duplicar).`
                      : canExportJson
                      ? 'Seu histórico de estudos pode ser salvo em JSON. Você também pode importar um backup anterior.'
                      : 'Salve uma tiragem, conclua um estudo ou importe um backup JSON anterior.'}
                  </p>
                </>
              )}

              {offlineStatus.supported && cardIds.length > 0 && (
                <div className="settings-offline-card">
                  <div className="settings-offline-head">
                    <span className="settings-pref-icon" aria-hidden="true">
                      <HardDrive size={17} />
                    </span>
                    <div className="settings-pref-text">
                      <div className="settings-pref-title">Baralho &amp; Sons Offline</div>
                      <div className="settings-pref-sub">
                        78 lâminas restauradas + verso + 78 temas (~20 MB)
                      </div>
                    </div>
                    <span className="mono-tag mono-muted">
                      {offlineStatus.loading
                        ? '...'
                        : `${offlineStatus.cachedCount}/${offlineStatus.totalCount}`}
                    </span>
                  </div>

                  <div
                    className="settings-offline-bar"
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

                  <button
                    type="button"
                    className={`btn-secondary settings-offline-btn ${allAudiosCached ? 'is-complete' : ''}`}
                    disabled={allAudiosCached || offlineStatus.downloading || offlineStatus.loading || !isOnline}
                    onClick={handleDownloadOfflineAudios}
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
            </div>

            {onResetApp && (
              <>
                <div className="settings-divider" />
                <div className="settings-section-block">
                  <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                    Reiniciar dados locais
                  </span>
                  <p className="settings-pref-sub" style={{ marginTop: 0, marginBottom: 12 }}>
                    Volte o aplicativo ao estado inicial neste dispositivo apagando preferências, chave local, progresso offline e cache.
                  </p>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    onClick={() => setResetConfirmOpen(true)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Resetar o aplicativo</span>
                  </button>
                </div>
              </>
            )}
          </m.div>
        </m.div>
      )}
      <ConfirmDialogSheet
        isOpen={resetConfirmOpen}
        danger
        busy={resetBusy}
        title="Resetar o aplicativo?"
        description="Tem certeza? Ao confirmar, o Lâmina voltará ao estado inicial neste dispositivo. Veja exatamente o que será excluído:"
        confirmLabel="Sim, resetar tudo"
        cancelLabel="Cancelar"
        onCancel={() => {
          if (!resetBusy) setResetConfirmOpen(false);
        }}
        onConfirm={async () => {
          setResetBusy(true);
          try {
            await onResetApp?.();
            setResetConfirmOpen(false);
            onClose?.();
          } finally {
            setResetBusy(false);
          }
        }}
      >
        <ul className="reset-impact-list">
          <li>Preferências salvas (tema, cartas invertidas, som 8D e animações)</li>
          <li>Chave pessoal da IA (Gemini) guardada neste aparelho</li>
          <li>Lâmina do Dia atual e tiragem em andamento</li>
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
    </AnimatePresence>
  );
}
