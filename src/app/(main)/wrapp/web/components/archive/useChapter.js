'use client';
import { useCallback, useEffect, useState } from 'react';

// Keeps the current chapter in state and in the URL hash (#ch-3).
// onChange(chapter) is where the "chapter_viewed" tracking event is sent.
export default function useChapter(total = 5, onChange) {
  const [chapter, setChapter] = useState(1);
  useEffect(() => {
    const m = /^#ch-(\d+)$/.exec(window.location.hash);
    if (m) setChapter(Math.min(Math.max(Number(m[1]), 1), total));
  }, [total]);
  useEffect(() => {
    history.replaceState(null, '', `#ch-${chapter}`);
    onChange?.(chapter);
  }, [chapter]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = useCallback(() => setChapter((c) => Math.min(c + 1, total)), [total]);
  const prev = useCallback(() => setChapter((c) => Math.max(c - 1, 1)), []);
  return { chapter, next, prev, setChapter };
}
