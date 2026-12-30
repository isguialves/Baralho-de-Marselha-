import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Play, Square, Volume2 } from 'lucide-react';
import { auth } from '../firebase.js';
import { stopCardAmbient } from '../utils/immersive.js';

const TTS_VOICE_KEY = 'lamina_tts_voice';

// Cache em memória limitado (evita vazamento de Blob/RAM no iOS Safari)
const MAX_TTS_CACHE_ITEMS = 5;
const audioUrlCache = new Map();

function setCachedAudioUrl(key, url) {
  if (audioUrlCache.has(key)) {
    const prev = audioUrlCache.get(key);
    if (prev && prev !== url) URL.revokeObjectURL(prev);
    audioUrlCache.delete(key);
  }
  audioUrlCache.set(key, url);
  while (audioUrlCache.size > MAX_TTS_CACHE_ITEMS) {
    const oldestKey = audioUrlCache.keys().next().value;
    const oldestUrl = audioUrlCache.get(oldestKey);
    audioUrlCache.delete(oldestKey);
    if (oldestUrl) URL.revokeObjectURL(oldestUrl);
  }
}

function hashText(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function loadSavedVoice() {
  try {
    const v = window.localStorage.getItem(TTS_VOICE_KEY);
    return v === 'male' ? 'male' : 'female';
  } catch {
    return 'female';
  }
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function TtsReaderBar({
  text = '',
  apiKey = '',
  serverAiConfigured = false,
  isOnline = true,
  onMissingKey,
  onEnsureAiAccess,
  onQuotaUpdate,
  compact = false,
}) {
  const [voice, setVoice] = useState(loadSavedVoice);
  const [status, setStatus] = useState('idle'); // idle | loading | playing | paused | ready | error
  const [errorMsg, setErrorMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef(null);
  const abortRef = useRef(null);
  const activeCacheKeyRef = useRef('');

  const stopPlayback = (resetTime = true) => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (resetTime) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }
    }
    if (resetTime) {
      setProgress(0);
      setCurrentTime(0);
    }
    setStatus('idle');
  };

  useEffect(() => {
    stopPlayback(true);
    setErrorMsg('');
    setDuration(0);
    activeCacheKeyRef.current = '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleSelectVoice = (nextVoice) => {
    if (nextVoice === voice) return;
    setVoice(nextVoice);
    try {
      window.localStorage.setItem(TTS_VOICE_KEY, nextVoice);
    } catch {
      // Ignore storage errors
    }
    setErrorMsg('');
    if (status === 'playing' || status === 'paused' || status === 'loading' || status === 'ready') {
      stopPlayback(true);
      activeCacheKeyRef.current = '';
    }
  };

  const attachAndPlay = async (url, cacheKey) => {
    stopCardAmbient({ fadeMs: 200 });

    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audioRef.current = audio;
    }

    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime || 0);
      setDuration(audio.duration || 0);
      if (audio.duration > 0) {
        setProgress(Math.min(100, (audio.currentTime / audio.duration) * 100));
      }
    };
    audio.onloadedmetadata = () => {
      setDuration(audio.duration || 0);
    };
    audio.onended = () => {
      setStatus('idle');
      setProgress(0);
      setCurrentTime(0);
    };
    audio.onerror = () => {
      setStatus('error');
      setErrorMsg('Não foi possível reproduzir o áudio neste navegador.');
    };

    if (activeCacheKeyRef.current !== cacheKey || audio.src !== url) {
      audio.src = url;
      activeCacheKeyRef.current = cacheKey;
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore
      }
    }

    try {
      await audio.play();
      setStatus('playing');
    } catch (err) {
      if (err?.name === 'NotAllowedError') {
        // Safari iOS após requisição assíncrona pode exigir um toque direto no play
        setStatus('ready');
      } else {
        setStatus('error');
        setErrorMsg('Não foi possível iniciar a reprodução de voz.');
      }
    }
  };

  const handlePrimaryAction = async ({ skipGate = false } = {}) => {
    setErrorMsg('');

    if (status === 'loading') {
      stopPlayback(true);
      return;
    }

    if (status === 'playing') {
      audioRef.current?.pause();
      setStatus('paused');
      return;
    }

    if (status === 'paused' || status === 'ready') {
      const audio = audioRef.current;
      if (audio && activeCacheKeyRef.current) {
        stopCardAmbient({ fadeMs: 180 });
        try {
          await audio.play();
          setStatus('playing');
          return;
        } catch {
          // Fall through to re-fetch if needed
        }
      }
    }

    const cleanInput = String(text || '').trim();
    if (!cleanInput) return;

    const cacheKey = `${voice}:${cleanInput.length}:${hashText(cleanInput)}`;
    const cachedUrl = audioUrlCache.get(cacheKey);
    if (cachedUrl) {
      await attachAndPlay(cachedUrl, cacheKey);
      return;
    }

    if (!isOnline) {
      setErrorMsg('Conecte-se à internet para gerar a leitura em voz alta.');
      setStatus('error');
      return;
    }

    if (!apiKey && !serverAiConfigured) {
      onMissingKey?.();
      setErrorMsg('Configure sua chave da Gemini API em Conta & Ajustes para usar a leitura em voz alta.');
      setStatus('error');
      return;
    }

    if (!apiKey && serverAiConfigured && !skipGate && typeof onEnsureAiAccess === 'function') {
      const allowed = onEnsureAiAccess(() => handlePrimaryAction({ skipGate: true }));
      if (!allowed) return;
    }

    setStatus('loading');
    const controller = new AbortController();
    abortRef.current = controller;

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
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({ text: cleanInput, voice }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.quota) {
          onQuotaUpdate?.(data.quota);
        }
        if (data.code === 'AUTH_REQUIRED' && typeof onEnsureAiAccess === 'function') {
          abortRef.current = null;
          setStatus('idle');
          onEnsureAiAccess(() => handlePrimaryAction({ skipGate: true }));
          return;
        }
        if (data.code === 'MISSING_API_KEY' || data.code === 'API_KEY_ERROR') {
          onMissingKey?.();
        }
        throw new Error(data.error || 'Não foi possível gerar o áudio agora.');
      }

      const usedH = res.headers.get('x-ai-quota-used');
      const limitH = res.headers.get('x-ai-quota-limit');
      const remH = res.headers.get('x-ai-quota-remaining');
      if (usedH !== null && limitH !== null) {
        onQuotaUpdate?.({
          used: Number(usedH),
          limit: Number(limitH),
          remaining: remH !== null ? Number(remH) : Math.max(0, Number(limitH) - Number(usedH)),
        });
      }

      const blob = await res.blob();
      if (!blob || blob.size < 44) {
        throw new Error('O áudio retornado está vazio.');
      }

      const url = URL.createObjectURL(blob);
      setCachedAudioUrl(cacheKey, url);
      if (abortRef.current !== controller) return;
      abortRef.current = null;
      await attachAndPlay(url, cacheKey);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      abortRef.current = null;
      setStatus('error');
      setErrorMsg(err?.message || 'Erro ao gerar a leitura em voz alta.');
    }
  };

  if (!String(text || '').trim()) return null;

  const isBusy = status === 'loading';
  const isPlaying = status === 'playing';
  const isPausedOrReady = status === 'paused' || status === 'ready';

  return (
    <div className={`tts-reader-bar ${compact ? 'is-compact' : ''}`} role="region" aria-label="Leitura em voz alta com Gemini TTS">
      <div className="tts-reader-row">
        <div className="tts-voice-toggle" role="radiogroup" aria-label="Escolha da voz">
          <button
            type="button"
            role="radio"
            aria-checked={voice === 'female'}
            className={`tts-voice-btn ${voice === 'female' ? 'active' : ''}`}
            onClick={() => handleSelectVoice('female')}
          >
            Feminina
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={voice === 'male'}
            className={`tts-voice-btn ${voice === 'male' ? 'active' : ''}`}
            onClick={() => handleSelectVoice('male')}
          >
            Masculina
          </button>
        </div>

        <div className="tts-action-group">
          <button
            type="button"
            className={`tts-play-btn ${isPlaying ? 'is-playing' : ''}`}
            onClick={handlePrimaryAction}
            aria-label={
              isBusy
                ? 'Cancelar geração de áudio'
                : isPlaying
                ? 'Pausar leitura'
                : isPausedOrReady
                ? 'Continuar leitura'
                : 'Ler em voz alta'
            }
          >
            {isBusy ? (
              <Loader2 size={14} className="spin" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause size={14} aria-hidden="true" />
            ) : isPausedOrReady ? (
              <Play size={14} aria-hidden="true" />
            ) : (
              <Volume2 size={14} aria-hidden="true" />
            )}
            <span>
              {isBusy
                ? 'Gerando áudio...'
                : isPlaying
                ? 'Pausar'
                : status === 'ready'
                ? 'Tocar áudio'
                : status === 'paused'
                ? 'Continuar'
                : 'Ler em voz alta'}
            </span>
          </button>

          {(isPlaying || isPausedOrReady) && (
            <button
              type="button"
              className="tts-stop-btn"
              onClick={() => stopPlayback(true)}
              aria-label="Parar leitura"
              title="Parar"
            >
              <Square size={12} fill="currentColor" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {(isPlaying || isPausedOrReady) && duration > 0 && (
        <div className="tts-progress-wrap">
          <div className="tts-progress-track" aria-hidden="true">
            <div className="tts-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="tts-time-label">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="tts-error-msg" role="alert">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
