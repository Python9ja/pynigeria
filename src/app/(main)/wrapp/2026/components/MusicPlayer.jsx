'use client';

import React from 'react';

// Tracks hosted in /public/audio — swap files or add more here later.
const TRACKS = [
  { src: '/audio/track-1-phonk-trap.mp3', label: 'Phonk Trap' },
  { src: '/audio/track-2-drift-mode.mp3', label: 'Drift Mode' },
  { src: '/audio/track-3-limbo-city.mp3', label: 'Limbo City' },
];

const pill = {
  border: 0,
  borderRadius: 99,
  padding: '7px 12px',
  font: '500 12px Inter, sans-serif',
  background: 'var(--btn)',
  color: 'var(--bf)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

export default function MusicPlayer() {
  const [idx, setIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const audioRef = React.useRef(null);

  // create the audio element once (client only)
  React.useEffect(() => {
    const a = new Audio(TRACKS[0].src);
    a.preload = 'none';
    audioRef.current = a;
    const onEnded = () => next();
    a.addEventListener('ended', onEnded);
    return () => {
      a.pause();
      a.removeEventListener('ended', onEnded);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const playTrack = (i) => {
    const a = audioRef.current;
    if (!a) return;
    if (a.src !== new URL(TRACKS[i].src, window.location.href).href) {
      a.src = TRACKS[i].src;
    }
    a.currentTime = 0;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
      setPlaying(false);
    } else {
      playTrack(idx);
    }
  };

  const next = React.useCallback(() => {
    setIdx((prev) => {
      const n = (prev + 1) % TRACKS.length;
      playTrack(n);
      return n;
    });
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        right: 28,
        top: 'calc(22px + env(safe-area-inset-top) + 44px)',
        zIndex: 6,
        display: 'flex',
        gap: 8,
        alignItems: 'center',
      }}
    >
      <button
        type="button"
        style={pill}
        onClick={toggle}
        aria-label={playing ? 'Pause music' : 'Play music'}
      >
        <span style={{ fontSize: 12 }}>{playing ? '⏸' : '▶'}</span>
        ♫ {TRACKS[idx].label}
      </button>
      <button type="button" style={pill} onClick={next} aria-label="Next track">
        ⏭
      </button>
    </div>
  );
}
