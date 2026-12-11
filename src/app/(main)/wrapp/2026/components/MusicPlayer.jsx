'use client';

import React from 'react';

// One track per chapter (index = chapter 0..4).
const TRACKS = [
  { src: '/audio/ch0-community.mp3', label: 'Funk Mandala' },
  { src: '/audio/ch1-footprint.mp3', label: 'No Reply' },
  { src: '/audio/ch2-identity.mp3',  label: 'Fainted' },
  { src: '/audio/ch3-timeline.mp3',  label: 'L.E.S.' },
  { src: '/audio/ch4-finale.mp3',    label: 'Amu N Efe' },
];

const TARGET_VOL = 0.78;
const FADE_MS = 650;
const clampVol = (v) => Math.max(0, Math.min(1, v));

const pill = {
  border: 0,
  borderRadius: 99,
  padding: '9px 12px',
  font: '600 12px var(--font-sans)',
  background: 'var(--btn)',
  color: 'var(--bf)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  opacity: 0.88,
  backdropFilter: 'blur(6px)',
  boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
};

const EQ = (
  <span className="eq" aria-hidden="true">
    <i /><i /><i />
  </span>
);

export default function MusicPlayer({ chapter = 0, hidden = false }) {
  const [playing, setPlaying] = React.useState(false);
  const currentRef = React.useRef(null);
  const fadingRef = React.useRef(null);
  const fadeRafRef = React.useRef(null);
  const playingRef = React.useRef(false);
  const activeSrcRef = React.useRef(null);
  const chapterRef = React.useRef(chapter);
  chapterRef.current = chapter;

  const trackFor = (ch) => TRACKS[Math.min(Math.max(ch, 0), TRACKS.length - 1)];

  const stopFade = React.useCallback(() => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
    if (fadingRef.current) {
      fadingRef.current.pause();
      fadingRef.current.src = '';
      fadingRef.current = null;
    }
  }, []);

  const makeAudio = (src, vol = TARGET_VOL, muted = false) => {
    const a = new Audio(src);
    a.loop = true;
    a.preload = 'auto';
    a.volume = clampVol(vol);
    a.muted = muted;
    return a;
  };

  // Autoplay on mount (with muted fallback unlocked on first gesture)
  React.useEffect(() => {
    let alive = true;
    const initialSrc = trackFor(chapterRef.current).src;
    const a = makeAudio(initialSrc, TARGET_VOL, false);
    currentRef.current = a;
    activeSrcRef.current = initialSrc;

    a.play()
      .then(() => {
        if (!alive) return;
        playingRef.current = true;
        setPlaying(true);
      })
      .catch(() => {
        if (!alive) return;
        a.muted = true;
        a.play()
          .then(() => {
            if (!alive) return;
            playingRef.current = true;
            setPlaying(true);
          })
          .catch(() => {});
      });

    const unmute = () => {
      const el = currentRef.current;
      if (el && (el.muted || el.paused)) {
        el.muted = false;
        el.play()
          .then(() => {
            if (!alive) return;
            playingRef.current = true;
            setPlaying(true);
          })
          .catch(() => {});
      }
      cleanupListeners();
    };
    const cleanupListeners = () => {
      window.removeEventListener('pointerdown', unmute);
      window.removeEventListener('keydown', unmute);
      window.removeEventListener('touchstart', unmute);
    };
    window.addEventListener('pointerdown', unmute);
    window.addEventListener('keydown', unmute);
    window.addEventListener('touchstart', unmute);

    return () => {
      alive = false;
      cleanupListeners();
      stopFade();
      if (currentRef.current) {
        currentRef.current.pause();
        currentRef.current.src = '';
        currentRef.current = null;
      }
    };
  }, [stopFade]);

  // Smooth crossfade whenever the chapter changes
  React.useEffect(() => {
    const nextSrc = trackFor(chapter).src;
    if (!currentRef.current || activeSrcRef.current === nextSrc) return;
    activeSrcRef.current = nextSrc;

    const prev = currentRef.current;
    stopFade();

    if (!playingRef.current) {
      prev.pause();
      prev.src = nextSrc;
      prev.currentTime = 0;
      prev.volume = TARGET_VOL;
      return;
    }

    const next = makeAudio(nextSrc, 0, prev.muted);
    fadingRef.current = prev;
    currentRef.current = next;
    next.play().catch(() => {});

    const startVol = clampVol(prev.volume);
    let t0 = null;
    const step = (now) => {
      if (t0 === null) t0 = now;
      const p = Math.max(0, Math.min(1, (now - t0) / FADE_MS));
      const ease = p * (2 - p);
      if (fadingRef.current === prev) {
        prev.volume = clampVol(startVol * (1 - ease));
      }
      if (currentRef.current === next) {
        next.volume = clampVol(TARGET_VOL * ease);
      }
      if (p < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        if (fadingRef.current === prev) {
          prev.pause();
          prev.src = '';
          fadingRef.current = null;
        }
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  }, [chapter, stopFade]);

  const toggle = (e) => {
    e.stopPropagation();
    const a = currentRef.current;
    if (!a) return;
    if (playingRef.current) {
      stopFade();
      a.pause();
      playingRef.current = false;
      setPlaying(false);
    } else {
      const targetSrc = trackFor(chapterRef.current).src;
      if (activeSrcRef.current !== targetSrc) {
        a.src = targetSrc;
        a.currentTime = 0;
        activeSrcRef.current = targetSrc;
      }
      a.muted = false;
      a.volume = TARGET_VOL;
      a.play()
        .then(() => {
          playingRef.current = true;
          setPlaying(true);
        })
        .catch(() => {});
    }
  };

  const track = trackFor(chapter);
  return (
    <div
      aria-hidden={hidden}
      style={{
        position: 'absolute',
        left: 'calc(16px + env(safe-area-inset-left))',
        bottom: 'calc(20px + env(safe-area-inset-bottom))',
        zIndex: 7,
        visibility: hidden ? 'hidden' : 'visible',
        opacity: hidden ? 0 : 1,
        pointerEvents: hidden ? 'none' : 'auto',
        transition: 'opacity .3s ease',
      }}
    >
      <button
        type="button"
        style={pill}
        onClick={toggle}
        tabIndex={hidden ? -1 : 0}
        title={track.label}
        aria-label={playing ? `Pause music (${track.label})` : `Play music (${track.label})`}
      >
        {playing ? EQ : <span style={{ fontSize: 12 }}>▶</span>}
        <span aria-hidden="true" style={{ fontSize: 13 }}>♫</span>
        <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{track.label}</span>
      </button>
    </div>
  );
}
