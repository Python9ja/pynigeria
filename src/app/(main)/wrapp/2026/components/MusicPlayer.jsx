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
  padding: '9px 12px',
  font: '500 12px Inter, sans-serif',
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
  const audioRef = React.useRef(null);
  const playingRef = React.useRef(false);
  const chapterRef = React.useRef(chapter);
  chapterRef.current = chapter;

  const trackFor = (ch) => TRACKS[Math.min(Math.max(ch, 0), TRACKS.length - 1)];

  // create the audio element once (client only)
  React.useEffect(() => {
    const a = new Audio();
    a.loop = true;
    a.preload = 'auto';
    audioRef.current = a;
    return () => {
      a.pause();
      audioRef.current = null;
    };
  }, []);

  // Autoplay: browsers block UNMUTED autoplay, so we:
  //  1) try normal (audible) autoplay first
  //  2) if blocked, start playback immediately MUTED (allowed by policy),
  //     then unmute on the first tap/keypress anywhere on the page —
  //     so music is already rolling the moment you arrive.
  React.useEffect(() => {
    const a = audioRef.current;
    if (!a) return;

    const start = () => {
      if (!a.src) a.src = trackFor(chapterRef.current).src;
      a.muted = false;
      a.play()
        .then(() => {
          playingRef.current = true;
          setPlaying(true);
        })
        .catch(() => {
          // muted autoplay fallback
          a.muted = true;
          a.play()
            .then(() => {
              playingRef.current = true;
              setPlaying(true);
            })
            .catch(() => {});
        });
    };

    start();

    const unmute = () => {
      const el = audioRef.current;
      if (el && el.muted) {
        el.muted = false;
        el.play().catch(() => {});
      }
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', unmute);
      window.removeEventListener('keydown', unmute);
      window.removeEventListener('touchstart', unmute);
    };
    window.addEventListener('pointerdown', unmute);
    window.addEventListener('keydown', unmute);
    window.addEventListener('touchstart', unmute);
    return cleanup;
  }, []);

  // switch to the chapter's song whenever the chapter changes
  React.useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.src = trackFor(chapter).src;
    a.currentTime = 0;
    if (playingRef.current) {
      a.play().catch(() => {});
    }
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
      if (!a.src) a.src = trackFor(chapterRef.current).src;
      a.muted = false;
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
