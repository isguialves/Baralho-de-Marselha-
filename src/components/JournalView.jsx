import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  LogIn,
  Pin,
  RefreshCw,
  RotateCw,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import MarkdownView from './MarkdownView.jsx';
import TtsReaderBar from './TtsReaderBar.jsx';
import HoloCard from './HoloCard.jsx';
import CardInspectModal from './CardInspectModal.jsx';
import KineticButton from './KineticButton.jsx';
import {
  ConfirmDialogSheet,
  EmptyStateCard,
  JournalSkeleton,
} from './SystemFeedback.jsx';
import {
  preloadCardAmbient,
  startCardAmbient,
  stopCardAmbient,
  triggerImmersive,
} from '../utils/immersive.js';
import { getDeckMeta, resolveCardForDeck } from '../data/decks/index.js';

const SUIT_BAR_PALETTE = {
  major:  { bg: '#C99B3B', ink: '#17120A', pillBg: 'rgba(23,18,10,0.14)', border: 'transparent' },
  wands:  { bg: '#B8332A', ink: '#FFFFFF', pillBg: 'rgba(255,255,255,0.22)', border: 'transparent' },
  cups:   { bg: '#22577A', ink: '#FFFFFF', pillBg: 'rgba(255,255,255,0.22)', border: 'transparent' },
  swords: { bg: '#4A6278', ink: '#FFFFFF', pillBg: 'rgba(255,255,255,0.22)', border: 'transparent' },
  coins:  { bg: '#2B6E4F', ink: '#FFFFFF', pillBg: 'rgba(255,255,255,0.22)', border: 'transparent' },
};

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

export default function JournalView({
  user,
  readings,
  loading,
  authError,
  showOpenInBrowser,
  standaloneUrl,
  onSignIn,
  onDeleteReading,
  onExportJson,
  onExportPdf,
  onImportJson,
  onStartReading,
  pinnedMandalaId = null,
  onPinMandala,
  onUnpinMandala,
  immersiveEnabled = true,
  onToggleImmersive,
  cardsById,
  suitsById,
  apiKey = '',
  serverAiConfigured = false,
  isOnline = true,
  onMissingKey,
  onEnsureAiAccess,
  onQuotaUpdate,
  resetSignal = 0,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [inspectItem, setInspectItem] = useState(null);
  const [podiumScope, setPodiumScope] = useState('all'); // '30d' | 'year' | 'all'
  const [exportBusy, setExportBusy] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const importInputRef = useRef(null);

  useEffect(() => {
    if (!resetSignal) return;
    setExpandedId(null);
    setInspectItem(null);
    setPendingDelete(null);
    stopCardAmbient({ fadeMs: 200 });
  }, [resetSignal]);

  useEffect(() => {
    const ids = new Set();
    const firstReading = readings[0];
    if (firstReading?.cards) {
      for (const item of firstReading.cards) {
        if (item?.cardId && cardsById[item.cardId]) {
          ids.add(item.cardId);
          if (ids.size >= 4) break;
        }
      }
    }
    if (expandedId) {
      const expanded = readings.find((r) => r.id === expandedId);
      if (expanded?.cards) {
        for (const item of expanded.cards) {
          if (item?.cardId && cardsById[item.cardId]) {
            ids.add(item.cardId);
          }
        }
      }
    }
    ids.forEach((id) => preloadCardAmbient(id));
  }, [readings, expandedId, cardsById]);

  const handleExport = async (kind) => {
    if (exportBusy) return;
    setExportBusy(kind);
    try {
      if (kind === 'json' && onExportJson) await onExportJson();
      if (kind === 'pdf' && onExportPdf) await onExportPdf();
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

  // Espelho do Diário: Cartas Perseguidoras (Top 3) + Balanço dos 5 Elementos/Famílias
  const mirrorStats = useMemo(() => {
    const now = Date.now();
    const currentYear = new Date().getFullYear();
    const source = readings.filter((entry) => {
      if (podiumScope === 'all') return true;
      const ts = entry?.createdAt ? new Date(entry.createdAt).getTime() : 0;
      if (!ts || Number.isNaN(ts)) return false;
      if (podiumScope === '30d') return now - ts <= 30 * 24 * 60 * 60 * 1000;
      if (podiumScope === 'year') return new Date(ts).getFullYear() === currentYear;
      return true;
    });

    const suitCounts = { major: 0, wands: 0, cups: 0, swords: 0, coins: 0 };
    const cardCounts = {};
    let totalCards = 0;

    for (const entry of source) {
      for (const item of entry.cards || []) {
        const card = item?.cardId ? cardsById[item.cardId] : null;
        const sid = item?.suitId || card?.suitId;
        if (sid && sid in suitCounts) {
          suitCounts[sid] += 1;
          totalCards += 1;
        }
        if (card) {
          cardCounts[card.id] = (cardCounts[card.id] || 0) + 1;
        }
      }
    }

    const stalkerCards = Object.entries(cardCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cardId, count]) => ({
        card: cardsById[cardId],
        count,
      }))
      .filter((x) => x.card);

    const elementalBalance = Object.entries(suitCounts)
      .map(([suitId, count]) => ({
        suit: suitsById[suitId],
        count,
        pct: totalCards > 0 ? Math.round((count / totalCards) * 100) : 0,
      }))
      .filter((x) => x.suit)
      .sort((a, b) => b.count - a.count);

    return {
      readingCount: source.length,
      totalCards,
      stalkerCards,
      elementalBalance,
    };
  }, [readings, podiumScope, cardsById, suitsById]);

  return (
    <main className="ed-main">
      {onImportJson && (
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleImportChange}
        />
      )}
      <section className="ed-hero-block" aria-label="Resumo do Diário">
        <div className="ed-hero-meta-row">
          <span className="mono-tag">03 // DIÁRIO DE MARSELHA</span>
          <span className="mono-tag mono-muted">
            {user
              ? `${String(readings.length).padStart(2, '0')} ${readings.length === 1 ? 'LEITURA' : 'LEITURAS'}`
              : 'SINCRONIZAÇÃO OPCIONAL'}
          </span>
        </div>

        <h1 className="ed-hero-title">
          Diário <span className="display-muted">de Tiragens</span>
        </h1>

        <div className="ed-hero-sub-row">
          <p className="ed-hero-lead">
            {user
              ? `Sincronizado em tempo real na conta ${user.email}.`
              : 'Entre com Google para sincronizar seu diário e acompanhar os Arcanos e naipes mais presentes nas suas leituras.'}
          </p>

          {user && readings.length > 0 && (
            <div className="journal-header-actions">
              <div className="ed-segmented is-3" style={{ maxWidth: 340 }} role="tablist" aria-label="Período do Espelho do Diário">
                {[
                  { id: '30d', label: '30 dias' },
                  { id: 'year', label: 'Este ano' },
                  { id: 'all', label: 'Tudo' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={podiumScope === tab.id}
                    className={`ed-segmented-btn ${podiumScope === tab.id ? 'active' : ''}`}
                    onClick={() => setPodiumScope(tab.id)}
                  >
                    {podiumScope === tab.id && (
                      <m.span
                        layoutId="journal-scope-pill"
                        className="ed-segmented-thumb"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    {tab.label}
                  </button>
                ))}
              </div>

              {(onExportJson || onExportPdf || onImportJson) && (
                <div className="journal-export-row">
                  {onExportJson && (
                    <button
                      type="button"
                      className="journal-export-btn"
                      onClick={() => handleExport('json')}
                      disabled={exportBusy !== null}
                      aria-label="Exportar diário em JSON"
                    >
                      {exportBusy === 'json' ? <Loader2 size={13} className="spin" /> : <Download size={13} />}
                      <span>JSON</span>
                    </button>
                  )}
                  {onExportPdf && (
                    <button
                      type="button"
                      className="journal-export-btn"
                      onClick={() => handleExport('pdf')}
                      disabled={exportBusy !== null}
                      aria-label="Exportar diário em PDF"
                    >
                      {exportBusy === 'pdf' ? <Loader2 size={13} className="spin" /> : <FileText size={13} />}
                      <span>PDF</span>
                    </button>
                  )}
                  {onImportJson && (
                    <button
                      type="button"
                      className="journal-export-btn"
                      onClick={() => importInputRef.current?.click()}
                      disabled={exportBusy !== null}
                      aria-label="Importar backup JSON"
                    >
                      {exportBusy === 'import' ? <Loader2 size={13} className="spin" /> : <Upload size={13} />}
                      <span>Importar</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {user && mirrorStats.totalCards > 0 && (
          <div className="journal-mirror-grid" aria-label="Espelho do Diário">
            {/* Cartas Perseguidoras (Top 3 mais recorrentes) */}
            <div className="journal-mirror-card">
              <div className="journal-mirror-head">
                <span className="mono-tag">ESPELHO · CARTAS RECORRENTES</span>
                <span className="mono-tag mono-muted">
                  {mirrorStats.readingCount} {mirrorStats.readingCount === 1 ? 'tiragem' : 'tiragens'}
                </span>
              </div>
              <div className="stalker-cards-row">
                {mirrorStats.stalkerCards.map((item, idx) => (
                  <button
                    key={item.card.id}
                    type="button"
                    className="stalker-card-btn"
                    onClick={() => {
                      startCardAmbient(item.card.id, immersiveEnabled);
                      triggerImmersive('modal', immersiveEnabled);
                      setInspectItem({
                        card: item.card,
                        reversed: false,
                        positionTitle: `Carta Recorrente #${idx + 1} · ${item.count}×`,
                      });
                    }}
                  >
                    <div className="stalker-card-thumb">
                      <HoloCard card={item.card} compact />
                      <span className="stalker-card-badge">{item.count}×</span>
                    </div>
                    <strong className="stalker-card-name">{item.card.pt}</strong>
                  </button>
                ))}
              </div>
            </div>

            {/* Balanço dos 5 Elementos / Famílias */}
            <div className="journal-mirror-card">
              <div className="journal-mirror-head">
                <span className="mono-tag">BALANÇO DOS 5 ELEMENTOS</span>
                <span className="mono-tag mono-muted">{mirrorStats.totalCards} lâminas</span>
              </div>
              <div className="elemental-balance-list">
                {mirrorStats.elementalBalance.map((stat) => {
                  const pal = SUIT_BAR_PALETTE[stat.suit.id] || { bg: stat.suit.hex };
                  return (
                    <div key={stat.suit.id} className="elemental-balance-row">
                      <div className="elemental-balance-meta">
                        <span className="elemental-balance-name">
                          <span
                            className="color-dot"
                            style={{ background: pal.bg }}
                            aria-hidden="true"
                          />
                          <strong>{stat.suit.pt}</strong>
                          <small>{stat.suit.element.split('·')[0].trim()}</small>
                        </span>
                        <span className="elemental-balance-pct">
                          {stat.count} · {stat.pct}%
                        </span>
                      </div>
                      <div className="elemental-balance-track">
                        <div
                          className="elemental-balance-fill"
                          style={{
                            width: `${Math.max(stat.pct, stat.count > 0 ? 4 : 0)}%`,
                            background: pal.bg,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      <section aria-label="Leituras salvas">
        {!user ? (
          <div className="panel" style={{ maxWidth: 520, margin: '8px auto' }}>
            <span className="stage-pill stage-pill-dark">Histórico Privado</span>
            <h2 className="section-heading" style={{ margin: '12px 0 8px' }}>
              Sincronize no celular e no computador
            </h2>
            <p className="breakdown-text" style={{ marginBottom: 16 }}>
              Suas leituras de Marselha, análises com IA, Lâmina do Dia, estudos e chave do Gemini ficam guardadas de forma privada na sua conta Google.
            </p>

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

            <div className="actions-row" style={{ marginTop: 8 }}>
              <KineticButton
                variant="primary"
                fullWidth
                icon={<LogIn size={16} />}
                onClick={onSignIn}
              >
                Entrar com Google
              </KineticButton>

              {showOpenInBrowser && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ textDecoration: 'none', width: '100%' }}
                >
                  Abrir no navegador para entrar <ExternalLink size={15} />
                </a>
              )}
            </div>
          </div>
        ) : loading ? (
          <JournalSkeleton />
        ) : readings.length === 0 ? (
          <EmptyStateCard
            icon={<BookOpen size={24} />}
            eyebrow="DIÁRIO PRONTO"
            title="Seu Diário ainda está vazio"
            description="Faça sua primeira leitura de Tarot de Marselha ou importe um backup JSON anterior para restaurar suas tiragens e estudos."
            actionLabel="Fazer minha primeira tiragem"
            actionIcon={<Sparkles size={16} />}
            onAction={onStartReading}
            secondaryActionLabel={onImportJson ? 'Importar backup JSON' : undefined}
            onSecondaryAction={onImportJson ? () => importInputRef.current?.click() : undefined}
          />
        ) : (
          <>
            <span className="section-eyebrow">Arquivo cronológico</span>
            <div className="journal-list">
              {readings.map((entry) => {
                const isExpanded = expandedId === entry.id;
                const domSuit = entry.dominantSuitId ? suitsById[entry.dominantSuitId] : null;
                const isMandalaEntry =
                  entry.spreadId === 'mandala-doze-meses' && (entry.cards?.length || 0) >= 13;
                const isPinned = isMandalaEntry && pinnedMandalaId === entry.id;
                return (
                  <m.article
                    key={entry.id}
                    className="journal-entry"
                    layout
                    transition={{ duration: 0.22 }}
                  >
                    <div className="journal-entry-head">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                          <span className="stage-pill stage-pill-dark">
                            {entry.mode === 'physical' ? 'Baralho físico' : 'Virtual'}
                          </span>
                          <span className="stage-pill stage-pill-soft journal-deck-tag">
                            {getDeckMeta(entry.deckId || 'marselha').shortName}
                          </span>
                          <span
                            className="mono-tag mono-muted"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <Calendar size={12} /> {formatDate(entry.createdAt)}
                          </span>
                          {domSuit && (
                            <span className="color-chip">
                              <span className="color-dot" style={{ background: domSuit.hex }} />
                              {domSuit.pt}
                            </span>
                          )}
                        </div>
                        <h2 className="section-heading" style={{ margin: '4px 0' }}>
                          {entry.spreadName}
                        </h2>
                        {entry.question && (
                          <p className="breakdown-text" style={{ margin: '4px 0 0', fontStyle: 'italic' }}>
                            “{entry.question}”
                          </p>
                        )}
                        {isMandalaEntry && (onPinMandala || onUnpinMandala) && (
                          <button
                            type="button"
                            className={`btn-ghost journal-pin-btn ${isPinned ? 'is-pinned' : ''}`}
                            onClick={() => {
                              triggerImmersive('tap', immersiveEnabled);
                              if (isPinned) {
                                onUnpinMandala?.();
                              } else {
                                onPinMandala?.({
                                  id: entry.id,
                                  createdAt: entry.createdAt,
                                  question: entry.question || '',
                                  cards: entry.cards,
                                });
                              }
                            }}
                          >
                            <Pin size={13} />
                            <span>{isPinned ? 'Fixada na Home (Dia 1º)' : 'Fixar na Home (Dia 1º)'}</span>
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <m.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          className="circle-btn"
                          onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                          aria-label={isExpanded ? 'Recolher tiragem' : 'Expandir tiragem'}
                        >
                          {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                        </m.button>
                        <m.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          className="circle-btn"
                          onClick={() => {
                            triggerImmersive('tap', immersiveEnabled);
                            setPendingDelete(entry);
                          }}
                          aria-label="Excluir tiragem"
                        >
                          <Trash2 size={15} />
                        </m.button>
                      </div>
                    </div>

                    <div className="journal-mini-cards">
                      {(entry.cards || []).map((item, idx) => {
                        const c =
                          resolveCardForDeck(item.cardId, entry.deckId || 'marselha') ||
                          cardsById[item.cardId];
                        if (!c) return null;
                        return (
                          <m.button
                            key={`${item.cardId}-${idx}`}
                            type="button"
                            className="journal-card-trigger"
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              startCardAmbient(c.id, immersiveEnabled);
                              triggerImmersive('modal', immersiveEnabled);
                              setInspectItem({
                                card: c,
                                reversed: Boolean(item.reversed),
                                positionTitle: item.positionTitle,
                              });
                            }}
                            style={{
                              textAlign: 'center',
                              width: 66,
                              flexShrink: 0,
                              background: 'none',
                              border: 'none',
                              padding: 0,
                            }}
                          >
                            <HoloCard
                              card={c}
                              reversed={Boolean(item.reversed)}
                              compact
                              style={{ borderRadius: 10 }}
                            />
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 4, lineHeight: 1.2 }}>
                              {c.pt}
                              {item.reversed ? ' ↻' : ''}
                            </div>
                          </m.button>
                        );
                      })}
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <m.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          style={{ borderTop: '1px solid var(--line-hairline)', paddingTop: 14 }}
                        >
                          <div className="breakdown-list" style={{ marginTop: 0 }}>
                            {(entry.cards || []).map((item, idx) => {
                              const c =
                                resolveCardForDeck(item.cardId, entry.deckId || 'marselha') ||
                                cardsById[item.cardId];
                              if (!c) return null;
                              const isRev = Boolean(item.reversed);
                              return (
                                <div key={`${item.cardId}-exp-${idx}`} className="breakdown-item">
                                  <m.button
                                    type="button"
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => {
                                      startCardAmbient(c.id, immersiveEnabled);
                                      triggerImmersive('modal', immersiveEnabled);
                                      setInspectItem({
                                        card: c,
                                        reversed: isRev,
                                        positionTitle: item.positionTitle,
                                      });
                                    }}
                                    style={{ background: 'none', border: 'none', padding: 0, width: '100%' }}
                                    aria-label={`Ver ${c.pt} em 3D`}
                                  >
                                    <HoloCard card={c} reversed={isRev} compact style={{ borderRadius: 10 }} />
                                  </m.button>
                                  <div>
                                    <div className="breakdown-pos">
                                      Posição {String(idx + 1).padStart(2, '0')} · {item.positionTitle}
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
                                    <p className="breakdown-text" style={{ marginBottom: 0 }}>
                                      {isRev && c.reversedMeaning ? c.reversedMeaning : c.meaning}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {entry.aiAnalysis && (
                            <div className="ai-panel" style={{ marginTop: 16 }}>
                              <div className="ai-panel-head">
                                <h3 className="section-heading" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <Sparkles size={17} /> Síntese com IA
                                </h3>
                              </div>
                              <TtsReaderBar
                                text={entry.aiAnalysis}
                                apiKey={apiKey}
                                serverAiConfigured={serverAiConfigured}
                                isOnline={isOnline}
                                onMissingKey={onMissingKey}
                                onEnsureAiAccess={onEnsureAiAccess}
                                onQuotaUpdate={onQuotaUpdate}
                                compact
                              />
                              <MarkdownView content={entry.aiAnalysis} />
                            </div>
                          )}

                          {entry.notes && (
                            <div className="info-banner" style={{ marginTop: 14 }}>
                              <strong>Suas anotações:</strong> {entry.notes}
                            </div>
                          )}
                        </m.div>
                      )}
                    </AnimatePresence>
                  </m.article>
                );
              })}
            </div>
          </>
        )}
      </section>

      <CardInspectModal
        card={inspectItem?.card || null}
        suit={inspectItem?.card ? suitsById[inspectItem.card.suitId] : null}
        reversed={Boolean(inspectItem?.reversed)}
        positionTitle={inspectItem?.positionTitle}
        immersiveEnabled={immersiveEnabled}
        onToggleImmersive={onToggleImmersive}
        onClose={() => {
          stopCardAmbient({ fadeMs: 650, onlyIfCardId: inspectItem?.card?.id });
          setInspectItem(null);
        }}
      />

      <ConfirmDialogSheet
        isOpen={Boolean(pendingDelete)}
        danger
        title="Excluir esta tiragem?"
        description={
          pendingDelete
            ? `A tiragem “${pendingDelete.spreadName}” e suas anotações serão removidas permanentemente do seu Diário.`
            : ''
        }
        confirmLabel="Excluir tiragem"
        cancelLabel="Manter no Diário"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteReading?.(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </main>
  );
}
