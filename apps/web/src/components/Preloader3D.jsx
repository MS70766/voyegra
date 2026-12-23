import { useEffect, useState } from 'react';
import './Preloader3D.css';

export function Preloader3D({
  message = 'Preparing your journey...',
  compact = false,
  exiting = false
}) {
  const wrapperClass = compact
    ? 'vyg-preloader-inline'
    : `vyg-preloader-root${exiting ? ' is-exiting' : ''}`;

  return (
    <div
      className={wrapperClass}
      role="status"
      aria-live="polite"
      aria-label="Loading Voyagera"
    >
      {!compact && <div className="vyg-backdrop" aria-hidden="true" />}

      <div className="vyg-preloader-content">
        <div className="vyg-scene" aria-hidden="true">
          <div className="vyg-stage">
            <div className="vyg-ambient-glow" />
            <div className="vyg-floor-ring" />

            <div className="vyg-orbit-tilt vyg-orbit-tilt--halo">
              <div className="vyg-orbit-spin vyg-orbit-spin--halo" />
            </div>

            <div className="vyg-orbit-tilt vyg-orbit-tilt--outer">
              <div className="vyg-orbit-spin vyg-orbit-spin--outer">
                <span className="vyg-bead vyg-bead--sapphire" />
              </div>
            </div>

            <div className="vyg-orbit-tilt vyg-orbit-tilt--mid">
              <div className="vyg-orbit-spin vyg-orbit-spin--mid">
                <span className="vyg-bead vyg-bead--emerald" />
              </div>
            </div>

            <div className="vyg-orbit-tilt vyg-orbit-tilt--inner">
              <div className="vyg-orbit-spin vyg-orbit-spin--inner">
                <span className="vyg-bead vyg-bead--ice" />
              </div>
            </div>

            <div className="vyg-core">
              <div className="vyg-core-sheen" />
              <svg
                className="vyg-core-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9.5" />
                <path d="M2.5 12h19" />
                <path d="M12 2.5a14.5 14.5 0 0 1 0 19a14.5 14.5 0 0 1 0-19Z" />
              </svg>
            </div>
          </div>
        </div>

        <p className="vyg-brand">Voyagera</p>

        <div className="vyg-track" aria-hidden="true">
          <div className="vyg-track-fill" />
        </div>

        {message && <p className="vyg-message">{message}</p>}
      </div>
    </div>
  );
}

export function AppPreloader({ minDurationMs = 1100, maxDurationMs = 2400 }) {
  const [phase, setPhase] = useState('visible');

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minWait = reducedMotion ? 300 : minDurationMs;
    const maxWait = reducedMotion ? 700 : maxDurationMs;
    const start = performance.now();

    let exitTimer = null;
    let removeTimer = null;
    let done = false;

    const beginExit = () => {
      if (done) return;
      done = true;
      setPhase('exiting');
      removeTimer = window.setTimeout(() => setPhase('done'), 500);
    };

    const scheduleAfterMin = () => {
      if (done) return;
      const remaining = Math.max(0, minWait - (performance.now() - start));
      if (exitTimer) window.clearTimeout(exitTimer);
      exitTimer = window.setTimeout(beginExit, remaining);
    };

    const hardCapTimer = window.setTimeout(beginExit, maxWait);

    if (document.readyState === 'complete') {
      scheduleAfterMin();
    } else {
      window.addEventListener('load', scheduleAfterMin, { once: true });
    }

    return () => {
      done = true;
      window.removeEventListener('load', scheduleAfterMin);
      window.clearTimeout(hardCapTimer);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (removeTimer) window.clearTimeout(removeTimer);
    };
  }, [minDurationMs, maxDurationMs]);

  if (phase === 'done') return null;

  return (
    <Preloader3D
      exiting={phase === 'exiting'}
      message="Preparing your journey..."
    />
  );
}