import React, { useEffect } from 'react';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowUpRight,
  HelpCircle,
  LogIn,
  LogOut,
  Moon,
  Settings,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

export default function EditorialMenuOverlay({
  open,
  onClose,
  activeTab,
  onSelectTab,
  readingsCount = 0,
  studyStreak = 0,
  theme = 'dark',
  onToggleTheme,
  immersiveEnabled = true,
  onToggleImmersive,
  user = null,
  onSignIn,
  onSignOut,
  onOpenSettings,
  onOpenGuide,
  todayLabel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const navItems = [
    {
      id: 'reading',
      index: '01',
      label: 'Leitura',
      desc: 'Sorteie lâminas clássicas e receba uma reflexão',
      meta: '06 TIRAGENS · VIRTUAL OU FÍSICO',
    },
    {
      id: 'deck',
      index: '02',
      label: 'Baralho',
      desc: 'Explore as 78 xilogravuras históricas em 3D e som',
      meta: '78 LÂMINAS · CONVER 1760 (CBD)',
    },
    {
      id: 'journal',
      index: '03',
      label: 'Diário',
      desc: 'Suas leituras salvas, naipes frequentes e backup',
      meta: `${String(readingsCount).padStart(2, '0')} LEITURAS SALVAS`,
    },
    {
      id: 'study',
      index: '04',
      label: 'Estudos',
      desc: 'Trilha interativa e flashcards do Tarot de Marselha',
      meta: studyStreak > 0 ? `OFENSIVA ${studyStreak}D · PRÁTICA DIÁRIA` : 'TESTES CURTOS · FLASHCARDS',
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <m.div
          className="editorial-menu-overlay"
          initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
          exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação principal"
        >
          <div className="editorial-menu-inner">
            <div className="editorial-menu-top">
              <div className="editorial-menu-brand">
                <span className="mono-tag">LÂMINA // MARSELHA 1760</span>
                <span className="mono-tag mono-muted">{todayLabel}</span>
              </div>
              <button
                type="button"
                className="editorial-menu-close"
                onClick={onClose}
                aria-label="Fechar menu"
              >
                <span className="mono-tag">FECHAR</span>
                <span className="editorial-menu-close-box">
                  <X size={16} />
                </span>
              </button>
            </div>

            <nav className="editorial-menu-nav" aria-label="Navegação">
              {navItems.map((item, idx) => {
                const isActive = activeTab === item.id;
                return (
                  <m.button
                    key={item.id}
                    type="button"
                    className={`editorial-menu-link ${isActive ? 'is-active' : ''}`}
                    initial={{ opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + idx * 0.055, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => {
                      onSelectTab(item.id);
                      onClose();
                    }}
                  >
                    <span className="editorial-menu-idx">{item.index}</span>
                    <span className="editorial-menu-word-wrap">
                      <span className="editorial-menu-word">{item.label}</span>
                      <span className="editorial-menu-desc">{item.desc}</span>
                      <span className="editorial-menu-meta">{item.meta}</span>
                    </span>
                    <span className="editorial-menu-arrow" aria-hidden="true">
                      <ArrowUpRight size={22} />
                    </span>
                  </m.button>
                );
              })}
            </nav>

            <m.div
              className="editorial-menu-footer"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.28 }}
            >
              <div className="editorial-menu-controls">
                {onOpenGuide && (
                  <button
                    type="button"
                    className="editorial-ctrl-tile"
                    onClick={() => {
                      onClose();
                      onOpenGuide();
                    }}
                  >
                    <span className="editorial-ctrl-head">
                      <HelpCircle size={15} />
                      <span className="mono-tag">GUIA RÁPIDO</span>
                    </span>
                    <span className="editorial-ctrl-val">Como funciona o Lâmina</span>
                  </button>
                )}

                <button
                  type="button"
                  className="editorial-ctrl-tile"
                  onClick={onToggleTheme}
                >
                  <span className="editorial-ctrl-head">
                    {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                    <span className="mono-tag">TEMA</span>
                  </span>
                  <span className="editorial-ctrl-val">
                    {theme === 'dark' ? 'Azul-Noite → Pergaminho' : 'Pergaminho → Azul-Noite'}
                  </span>
                </button>

                <button
                  type="button"
                  className="editorial-ctrl-tile"
                  onClick={onToggleImmersive}
                >
                  <span className="editorial-ctrl-head">
                    {immersiveEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
                    <span className="mono-tag">ÁUDIO / TÁTIL</span>
                  </span>
                  <span className="editorial-ctrl-val">
                    {immersiveEnabled ? 'Imersivo Ativo' : 'Silenciado'}
                  </span>
                </button>

                <button
                  type="button"
                  className="editorial-ctrl-tile"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                >
                  <span className="editorial-ctrl-head">
                    <Settings size={15} />
                    <span className="mono-tag">PREFERÊNCIAS</span>
                  </span>
                  <span className="editorial-ctrl-val">Invertidas, IA &amp; Offline</span>
                </button>

                {user ? (
                  <button
                    type="button"
                    className="editorial-ctrl-tile"
                    onClick={() => {
                      onClose();
                      onSignOut();
                    }}
                  >
                    <span className="editorial-ctrl-head">
                      <LogOut size={15} />
                      <span className="mono-tag">CONTA CONECTADA</span>
                    </span>
                    <span className="editorial-ctrl-val">
                      {user.displayName || user.email} · Sair
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="editorial-ctrl-tile is-highlight"
                    onClick={() => {
                      onClose();
                      onSignIn();
                    }}
                  >
                    <span className="editorial-ctrl-head">
                      <LogIn size={15} />
                      <span className="mono-tag">SINCRONIZAÇÃO</span>
                    </span>
                    <span className="editorial-ctrl-val">Entrar com Google</span>
                  </button>
                )}
              </div>
            </m.div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
