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
  RefreshCw,
  RotateCw,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import MarkdownView from './MarkdownView.jsx';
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
  immersiveEnabled = true,
  onToggleImmersive,
  cardsById,
  suitsById,
  resetSignal = 0,
}) {
  const [expandedId, setExpandedId] = useState(null);
  const [inspectItem, setInspectItem] = useState(null);
  const [podiumScope, setPodiumScope] = useState('all');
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

  // Top 3 most drawn Marseille families (Major Arcana + 4 Suits)
  const suitStats = useMemo(() => {
    const source = podiumScope === 'recent' ? readings.slice(0, 7) : readings;
    const counts = {};
    let totalCards = 0;
    for (const entry of source) {
      for (const item of entry.cards || []) {
        const sid = item.suitId || cardsById[item.cardId]?.suitId;
        if (sid && suitsById[sid]) {
          counts[sid] = (counts[sid] || 0) + 1;
          totalCards += 1;
        }
      }
    }
    if (totalCards === 0) return [];
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([suitId, count], idx) => ({
        rank: idx + 1,
        suit: suitsById[suitId],
        count,
        pct: Math.round((count / totalCards) * 100),
      }));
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
              <div className="ed-segmented" style={{ maxWidth: 260 }} role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={podiumScope === 'all'}
                  className={`ed-segmented-btn ${podiumScope === 'all' ? 'active' : ''}`}
                  onClick={() => setPodiumScope('all')}
                >
                  {podiumScope === 'all' && (
                    <m.span
                      layoutId="journal-scope-pill"
                      className="ed-segmented-thumb"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  Geral
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={podiumScope === 'recent'}
                  className={`ed-segmented-btn ${podiumScope === 'recent' ? 'active' : ''}`}
                  onClick={() => setPodiumScope('recent')}
                >
                  {podiumScope === 'recent' && (
                    <m.span
                      layoutId="journal-scope-pill"
                      className="ed-segmented-thumb"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  Recentes
                </button>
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

        {user && suitStats.length > 0 && (
          <div className="podium-list" aria-label="Arcanos e naipes mais frequentes no seu diário">
            {suitStats.map((stat, idx) => {
              const pal = SUIT_BAR_PALETTE[stat.suit.id] || {
                bg: stat.suit.hex,
                ink: '#FFFFFF',
                pillBg: 'rgba(255,255,255,0.2)',
                border: 'transparent',
              };
              const barWidth = `${Math.max(44, Math.min(76, 36 + stat.pct))}%`;
              return (
                <m.div
                  key={stat.suit.id}
                  className="podium-row"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06, duration: 0.25 }}
                >
                  <m.div
                    className="podium-fill"
                    initial={{ width: '40%' }}
                    animate={{ width: barWidth }}
                    transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                    style={{
                      background: pal.bg,
                      color: pal.ink,
                      border: `1.5px solid ${pal.border}`,
                    }}
                  >
                    <span className="podium-rank" style={{ background: pal.pillBg }}>
                      <Trophy size={11} style={{ display: 'inline', marginRight: 3, verticalAlign: '-1px' }} />
                      0{stat.rank}
                    </span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {stat.suit.pt}
                    </span>
                  </m.div>

                  <div className="podium-right">
                    <span className="podium-count-pill">
                      {stat.count} {stat.count === 1 ? 'lâmina' : 'lâminas'}
                    </span>
                    <span className="podium-pct-badge">{stat.pct}%</span>
                  </div>
                </m.div>
              );
            })}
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
                  Open in Browser to Sign In <ExternalLink size={15} />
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
                        const c = cardsById[item.cardId];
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
                              const c = cardsById[item.cardId];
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
