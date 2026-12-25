import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { GyroPermissionSheet } from '../components/SystemFeedback.jsx';

const GyroContext = createContext({
  supported: false,
  needsPermission: false,
  active: false,
  denied: false,
  enableGyro: async () => false,
  requestGyro: () => {},
  disableGyro: () => {},
  subscribe: () => () => {},
});

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function GyroProvider({ children }) {
  const [supported] = useState(
    () => typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
  );
  const [needsPermission] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
  );
  const [active, setActive] = useState(false);
  const [denied, setDenied] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);

  const listenersRef = useRef(new Set());
  const smoothRef = useRef({ gx: 0, gy: 0 });
  const targetRef = useRef({ tx: 0, ty: 0 });
  const baselineBetaRef = useRef(null);
  const baselineGammaRef = useRef(null);

  const subscribe = useCallback((fn) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  }, []);

  useEffect(() => {
    if (!active || !supported) return undefined;

    let rafId = 0;

    const handleOrientation = (e) => {
      if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;

      // Capture natural handheld resting angle on first reading (zero dead offset)
      if (baselineBetaRef.current === null) {
        baselineBetaRef.current = clamp(e.beta, 5, 85);
      }
      if (baselineGammaRef.current === null) {
        baselineGammaRef.current = clamp(e.gamma, -25, 25);
      }

      // Responsive sensitivity: ±16° wrist tilt reaches full 3D holographic range
      const dGamma = e.gamma - baselineGammaRef.current;
      const dBeta = e.beta - baselineBetaRef.current;

      // Very gentle drift recentering only when phone is held almost still far from start
      if (Math.abs(dBeta) > 26) {
        baselineBetaRef.current += dBeta * 0.015;
      }

      targetRef.current.tx = clamp(dGamma / 15, -1, 1);
      targetRef.current.ty = clamp(dBeta / 15, -1, 1);
    };

    const tick = () => {
      const prev = smoothRef.current;
      const target = targetRef.current;

      // Snappy yet silky smoothing synced to display refresh (60-120Hz ProMotion)
      const gx = prev.gx + (target.tx - prev.gx) * 0.34;
      const gy = prev.gy + (target.ty - prev.gy) * 0.34;

      if (Math.abs(gx - prev.gx) > 0.001 || Math.abs(gy - prev.gy) > 0.001) {
        smoothRef.current = { gx, gy };
        listenersRef.current.forEach((fn) => fn(gx, gy));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.cancelAnimationFrame(rafId);
      baselineBetaRef.current = null;
      baselineGammaRef.current = null;
      targetRef.current = { tx: 0, ty: 0 };
      smoothRef.current = { gx: 0, gy: 0 };
      listenersRef.current.forEach((fn) => fn(0, 0));
    };
  }, [active, supported]);

  // Auto-activate on non-iOS touch devices that support orientation without prompt
  useEffect(() => {
    if (!supported || needsPermission) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      ((window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        document.documentElement?.dataset?.reducedMotion === 'true');
    if (prefersReduced) return;
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarsePointer) {
      setActive(true);
    }
  }, [supported, needsPermission]);

  const enableGyro = useCallback(async () => {
    if (!supported) return false;
    setDenied(false);
    baselineBetaRef.current = null;
    baselineGammaRef.current = null;

    if (needsPermission) {
      try {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setActive(true);
          return true;
        }
        setDenied(true);
        return false;
      } catch {
        setDenied(true);
        return false;
      }
    }

    setActive(true);
    return true;
  }, [supported, needsPermission]);

  const requestGyro = useCallback(() => {
    if (!supported) return;
    if (needsPermission) {
      setPromptOpen(true);
    } else {
      enableGyro();
    }
  }, [supported, needsPermission, enableGyro]);

  const handleConfirmPrompt = useCallback(() => {
    setPromptOpen(false);
    // Called synchronously inside user click handler to preserve iOS gesture activation
    enableGyro();
  }, [enableGyro]);

  const disableGyro = useCallback(() => {
    setActive(false);
  }, []);

  return (
    <GyroContext.Provider
      value={{
        supported,
        needsPermission,
        active,
        denied,
        enableGyro,
        requestGyro,
        disableGyro,
        subscribe,
      }}
    >
      {children}
      <GyroPermissionSheet
        isOpen={promptOpen}
        onConfirm={handleConfirmPrompt}
        onCancel={() => setPromptOpen(false)}
      />
    </GyroContext.Provider>
  );
}

export function useGyro() {
  return useContext(GyroContext);
}
