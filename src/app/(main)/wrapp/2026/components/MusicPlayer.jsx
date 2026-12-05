'use client';

import React from 'react';

// One track per chapter (index = chapter 0..4).
// Swap files or add your own later — keep the array order.
const TRACKS = [
  { src: '/audio/track-1-phonk-trap.mp3',    label: 'Phonk Trap' },
  { src: '/audio/track-2-drift-mode.mp3',    label: 'Drift Mode' },
  { src: '/audio/track-3-limbo-city.mp3',    label: 'Limbo City' },
  { src: '/audio/track-4-cell3xo-phonk.mp3', label: 'Cell3Xo Phonk' },
  { src: '/audio/track-5-drive-phonk.mp3',   label: 'Drive Phonk' },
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

const EQ = (
  <span className="eq" aria-hidden="true">
    <i /><i /><i />
  </span>
);

export default function MusicPlayer({ chapter = 0 }) {
  const [playing, setPlaying] = React.useState(false);
  const [override, setOverride] = React.useState(null); // null = follow chapter
  const audioRef = React.useRef(null);
  const playingRef = React.useRef(false);
  const chapterRef = React.useRef(chapter);
  chapterRef.current = chapter;

  const trackFor = (ch) => TRACKS[Math.min(Math.max(ch, 0), TRACKS.length - 1)];
  const effectiveIdx = override ?? chapter;

  // create the audio element once (client only)
  React.useEffect(() => {
    const a = new Audio();
    a.loop = true;
    a.preload = 'none';
    audioRef.current = a;
    return () => {
      a.pause();
      audioRef.current = null;
    };
  }, []);

  const loadAndPlay = (i, { forcePlay = false } = {}) => {
    const a = audioRef.current;
    if (!a) return;
    a.src = trackFor(i).src;
    a.currentTime = 0;
    if (playingRef.current || forcePlay) {
      a.play()
        .then(() => {
          playingRef.current = true;
          setPlaying(true);
        })
        .catch(() => {});
    }
  };

  // autoplay attempt — browsers block sound autoplay, so fall back to
  // starting on the first interaction anywhere on the page.
  React.useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const tryPlay = () => {
      if (!a.src) a.src = trackFor(chapterRef.current).src;
      a.play()
        .then(() => {
          playingRef.current = true;
          setPlaying(true);
        })
        .catch(() => {});
    };
    tryPlay();
    const onFirst = () => {
      tryPlay();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', onFirst);
      window.removeEventListener('keydown', onFirst);
      window.removeEventListener('touchstart', onFirst);
    };
    window.addEventListener('pointerdown', onFirst);
    window.addEventListener('keydown', onFirst);
    window.addEventListener('touchstart', onFirst);
    return cleanup;
  }, []);

  // switch to the chapter's song whenever the chapter changes
  React.useEffect(() => {
    setOverride(null);
    loadAndPlay(chapter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playingRef.current) {
      a.pause();
      playingRef.current = false;
      setPlaying(false);
    } else {
      if (!a.src) a.src = trackFor(effectiveIdx).src;
      a.play()
        .then(() => {
          playingRef.current = true;
          setPlaying(true);
        })
        .catch(() => {});
    }
  };

  const next = () => {
    setOverride((prev) => {
      const i = ((prev ?? chapter) + 1) % TRACKS.length;
      loadAndPlay(i, { forcePlay: true });
      return i;
    });
  };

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
      <button type="button" style={pill} onClick={toggle} aria-label={playing ? 'Pause music' : 'Play music'}>
        {playing ? EQ : <span style={{ fontSize: 12 }}>▶</span>}
        ♫ {trackFor(effectiveIdx).label}
      </button>
      <button type="button" style={pill} onClick={next} aria-label="Next track">
        ⏭
      </button>
    </div>
  );
}
