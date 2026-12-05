'use client';
import { useEffect, useRef } from 'react';
import StoryBars from './StoryBars';

const THEMES = {
  white: { box: 'bg-white text-ink', head: 'text-ink', on: 'bg-ink', off: 'bg-ink/15' },
  green: { box: 'bg-green text-ink', head: 'text-ink', on: 'bg-ink', off: 'bg-ink/20' },
  forest: { box: 'bg-forest text-white', head: 'text-mute', on: 'bg-white', off: 'bg-white/25' },
  mist: { box: 'bg-mist text-ink', head: 'text-ink', on: 'bg-ink', off: 'bg-ink/15' },
};
const hiddenBtn = 'sr-only focus:not-sr-only focus:absolute focus:bottom-6 focus:z-20 focus:bg-ink focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-white';

// Full-screen story page. Tap right = next, tap left = previous, swipe, arrow keys.
// Chapters render their own content as children and use <div className="flex-1" /> to push the footer down.
// member = record.member (shows "Name · No. 0042" top right).
export default function ChapterShell({ chapter, total = 5, theme = 'white', member, onNext, onPrev, children }) {
  const t = THEMES[theme] ?? THEMES.white;
  const touch = useRef(null);
  const swiped = useRef(false);

  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)) return;
      if (e.key === 'ArrowRight') onNext?.();
      if (e.key === 'ArrowLeft') onPrev?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext, onPrev]);

  const start = (e) => { const p = e.touches[0]; touch.current = [p.clientX, p.clientY]; };
  const end = (e) => {
    if (!touch.current) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - touch.current[0];
    const dy = p.clientY - touch.current[1];
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      setTimeout(() => { swiped.current = false; }, 350);
      if (dx < 0) onNext?.(); else onPrev?.();
    }
  };
  const tap = (fn) => () => { if (!swiped.current) fn?.(); };

  const who = [member?.displayName, member?.memberNo != null ? `No. ${String(member.memberNo).padStart(4, '0')}` : null]
    .filter(Boolean).join(' · ');

  return (
    <section aria-label={`Chapter ${chapter} of ${total}`} onTouchStart={start} onTouchEnd={end} style={{ minHeight: '100dvh' }}
      className={`relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col p-4 ${t.box}`}>
      <StoryBars step={chapter} total={total} onClass={t.on} offClass={t.off} />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 z-0 w-1/3" onClick={tap(onPrev)} />
      <div aria-hidden="true" className="absolute inset-y-0 right-0 z-0 w-2/3" onClick={tap(onNext)} />
      <div className="pointer-events-none relative z-10 flex flex-1 flex-col [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto">
        <div className={`mt-[22px] flex justify-between text-sm font-medium ${t.head}`}>
          <span>Python9ja</span><span>{who}</span>
        </div>
        {children}
      </div>
      {onPrev && <button type="button" onClick={onPrev} className={`${hiddenBtn} left-7`}>Previous chapter</button>}
      {onNext && <button type="button" onClick={onNext} className={`${hiddenBtn} right-7`}>Next chapter</button>}
    </section>
  );
}
