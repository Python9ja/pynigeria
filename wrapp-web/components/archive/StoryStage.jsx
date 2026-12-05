'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BACKGROUNDS, GRAIN, bgStyle } from './storyBackgrounds';

// Staggered entrance for lines inside a beat: style={rise(0.4)}.
export const rise = (delay = 0) => ({ animation: `py9-rise .6s ease-out ${delay}s both` });

const CSS = `@keyframes py9-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){[data-py9-story] *{animation:none!important}}`;

// No scrolling inside a beat (it would fight tap and swipe). If a beat is taller or wider than the screen
// (small phones, big numbers), it is scaled down to fit instead. Never below 50%: split the beat if it needs more.
function Fit({ children }) {
  const box = useRef(null);
  const inner = useRef(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = box.current;
    const c = inner.current;
    if (!el || !c) return undefined;
    const measure = () => {
      const h = c.offsetHeight > 0 ? el.clientHeight / c.offsetHeight : 1;
      const w = c.scrollWidth > 0 ? el.clientWidth / c.scrollWidth : 1;
      setScale(Math.max(0.5, Math.min(1, h, w)));
    };
    measure();
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(measure);
      ro.observe(el); ro.observe(c);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return (
    <div ref={box} className="flex h-full items-center justify-center">
      <div ref={inner} className="flex w-full flex-col items-center text-center" style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}>
        {children}
      </div>
    </div>
  );
}

// A full-screen story made of "beats" (one idea per screen). Tap right = next beat, tap left = previous,
// swipe, arrow keys, or the Next button. At the ends it hands over to the chapter navigation:
// onNext / onPrev if given, otherwise it forwards an arrow-key press that the ChapterShell already listens for.
// beats: [{ bg: 'aura'|'aura2'|'night'|'green'|'mist', render: ({ accent, fg }) => JSX }]  (no buttons or links inside a beat)
export default function StoryStage({ beats, label = 'Story', onNext, onPrev, onBeat }) {
  const [i, setI] = useState(0);
  const touch = useRef(null);
  const last = beats.length - 1;

  const forward = (key) => {
    const e = new KeyboardEvent('keydown', { key });
    e.__storyForwarded = true;
    window.dispatchEvent(e);
  };
  const next = useCallback(() => { if (i < last) setI(i + 1); else if (onNext) onNext(); else forward('ArrowRight'); }, [i, last, onNext]);
  const prev = useCallback(() => { if (i > 0) setI(i - 1); else if (onPrev) onPrev(); else forward('ArrowLeft'); }, [i, onPrev]);

  useEffect(() => { onBeat?.(i); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Capture phase + stopImmediatePropagation: the arrow key moves one beat, not a whole chapter.
    const onKey = (e) => {
      if (e.__storyForwarded) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      if (e.key === 'ArrowRight') { e.stopImmediatePropagation(); next(); }
      if (e.key === 'ArrowLeft') { e.stopImmediatePropagation(); prev(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [next, prev]);

  // stopPropagation keeps the ChapterShell's own swipe handler from also changing the chapter.
  const onTouchStart = (e) => { e.stopPropagation(); const p = e.touches[0]; touch.current = [p.clientX, p.clientY]; };
  const onTouchEnd = (e) => {
    e.stopPropagation();
    if (!touch.current) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - touch.current[0];
    const dy = p.clientY - touch.current[1];
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
  };

  const beat = beats[i];
  const b = BACKGROUNDS[beat.bg] ?? BACKGROUNDS.aura;

  return (
    <div data-py9-story role="region" aria-roledescription="story" aria-label={`${label}, part ${i + 1} of ${beats.length}`}
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
      className="fixed inset-0 z-40 overflow-hidden" style={{ ...bgStyle(b), color: b.fg, overscrollBehavior: 'contain', touchAction: 'manipulation' }}>
      <style>{CSS}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: GRAIN, opacity: b.grain, mixBlendMode: 'overlay' }} />
      <div className="relative mx-auto h-full w-full max-w-[430px]">
        <div role="progressbar" aria-label="Story progress" aria-valuemin={1} aria-valuemax={beats.length} aria-valuenow={i + 1}
          className="absolute inset-x-7 top-3.5 z-20 flex gap-1">
          {beats.map((_, k) => <div key={k} className="h-[3px] flex-1 rounded-sm" style={{ background: k <= i ? b.bars.on : b.bars.off }} />)}
        </div>
        <div aria-hidden="true" data-testid="tap-prev" className="absolute inset-y-0 left-0 z-10 w-1/3" onClick={prev} />
        <div aria-hidden="true" data-testid="tap-next" className="absolute inset-y-0 right-0 z-10 w-2/3" onClick={next} />
        <div aria-live="polite" className="pointer-events-none relative z-10 h-full">
          <div key={i} className="h-full px-7 pb-28 pt-16">
            <Fit>{beat.render({ accent: b.accent, fg: b.fg })}</Fit>
          </div>
        </div>
        <button type="button" onClick={prev}
          className="sr-only focus:not-sr-only focus:absolute focus:bottom-7 focus:left-7 focus:z-30 focus:rounded-full focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-black">
          Previous
        </button>
        <button type="button" onClick={next} aria-label={i < last ? 'Next' : 'Continue to the next chapter'}
          className="absolute bottom-7 left-1/2 z-20 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full"
          style={{ background: b.btn.bg, color: b.btn.fg }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
