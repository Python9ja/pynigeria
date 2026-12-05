'use client';
import { Component } from 'react';
import ChapterShell from './ChapterShell';
import useChapter from './useChapter';
import CoverChapter from './chapters/CoverChapter';
import NumbersChapter from './chapters/NumbersChapter';
import ActivityChapter from './chapters/ActivityChapter';
import IdentityCard from './IdentityCard';

// One entry per designed chapter. The total (and the progress bars) come from this list,
// so a chapter that does not exist can never leave a blank screen. Add the share chapter here when it is built.
const CHAPTERS = [
  { theme: 'white', bg: '#FFFFFF', fg: '#0A0A0A', render: (r, go) => <CoverChapter record={r} onNext={go.next} /> },
  { theme: 'green', bg: '#19C968', fg: '#0A0A0A', render: (r, go) => <NumbersChapter record={r} onNext={go.next} onPrev={go.prev} /> },
  { theme: 'forest', bg: '#06281F', fg: '#FFFFFF', render: (r) => <ActivityChapter record={r} /> },
  { theme: 'mist', bg: '#F1F1EC', fg: '#0A0A0A', render: (r) => <IdentityCard record={r} /> },
];

function Fallback() {
  return (
    <main className="mx-auto flex w-full max-w-[430px] flex-col justify-center p-7" style={{ minHeight: '100dvh', background: '#FFFFFF', color: '#0A0A0A' }}>
      <h1 className="display text-[44px]">We couldn&apos;t open your recap</h1>
      <p className="mt-4 text-[18px] font-light leading-snug">Please refresh the page. If it keeps happening, tell the admin and share the link you were sent.</p>
      <button type="button" onClick={() => window.location.reload()} className="mt-8 h-14 self-start rounded-[28px] bg-ink px-[26px] text-[17px] font-medium text-white">Refresh</button>
    </main>
  );
}

// Shows a friendly screen instead of a blank page when anything below throws.
class RecapBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('Recap failed to render:', error); }
  render() { return this.state.failed ? <Fallback /> : this.props.children; }
}

function Chapters({ record, onChapterView }) {
  const { chapter, next, prev } = useChapter(CHAPTERS.length, onChapterView);
  const current = CHAPTERS[chapter - 1] ?? CHAPTERS[0];
  return (
    // The page behind the 430px column uses the chapter colour too, so no old background shows on wide screens.
    // Colours are also set inline as a safety net: the recap stays visible even if the Tailwind colour tokens are missing.
    <div className="w-full" style={{ minHeight: '100dvh', background: current.bg, color: current.fg }}>
      <ChapterShell chapter={chapter} total={CHAPTERS.length} theme={current.theme} member={record.member} onNext={next} onPrev={prev}>
        {current.render(record, { next, prev })}
      </ChapterShell>
    </div>
  );
}

// The recap page. No consent screen: it opens straight on the cover.
// Props: record (the member's recap JSON), onChapterView(chapterNumber) for tracking.
export default function RecapExperience({ record, onChapterView }) {
  return (
    <RecapBoundary>
      <Chapters record={record} onChapterView={onChapterView} />
    </RecapBoundary>
  );
}
