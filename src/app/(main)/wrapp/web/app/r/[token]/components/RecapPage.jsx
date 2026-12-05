'use client';

import useChapter from '../../../../components/archive/useChapter';
import ChapterShell from '../../../../components/archive/ChapterShell';
import CoverChapter from '../../../../components/archive/CoverChapter';
import NumbersChapter from '../../../../components/archive/NumbersChapter';
import ActivityChapter from '../../../../components/archive/ActivityChapter';
import IdentityCard from '../../../../components/archive/IdentityCard';
import ShareCardImage from '../../../../components/archive/ShareCardImage';
import { storeEvent } from '../../../../lib/recap/events';

// Dynamic color themes by identity – each gives a background palette.
const IDENTITY_THEMES = {
  explainer:       { primary: '#101827', secondary: '#172554', accent: '#3b82f6' },
  questioner:      { primary: '#0f2417', secondary: '#14532d', accent: '#f59e0b' },
  resourceCurator: { primary: '#0f2417', secondary: '#065f46', accent: '#10b981' },
  connector:       { primary: '#1e1032', secondary: '#581c87', accent: '#a855f7' },
  builder:         { primary: '#2a0f0f', secondary: '#7f1d1d', accent: '#f43f5e' },
  steadyPresence:  { primary: '#1a1f29', secondary: '#334155', accent: '#94a3b8' },
};

export default function RecapPage({ record, token }) {
  const identityKey = record.identity?.primary ?? 'steadyPresence';
  const theme = IDENTITY_THEMES[identityKey] || IDENTITY_THEMES.steadyPresence;

  const { chapter, setChapter } = useChapter(5, (chapterNum) => {
    storeEvent(token, 'chapter_viewed', chapterNum);
  });

  const backgroundStyle = {
    background: `radial-gradient(120% 120% at 0% 0%, ${theme.secondary} 0%, ${theme.primary} 60%)`,
  };
  const glowStyle1 = {
    background: theme.accent,
    opacity: 0.22,
  };
  const glowStyle2 = {
    background: '#F47721',
    opacity: 0.12,
  };

  const handleCardDownload = async () => {
    try {
      const response = await fetch(`/r/${token}/card.png?size=square`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${record.member.archiveId}-card.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Card download failed', e);
    }
  };

  return (
    <div className="relative min-h-dvh text-[#F3F0E8] p-4 md:p-6">
      {/* Dynamic background: shifts with identity theme */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-20 transition-colors duration-700"
        style={backgroundStyle}
      />
      {/* Accent glow that matches the theme */}
      <div aria-hidden="true" className="fixed inset-0 -z-10 pointer-events-none">
        <div
          className="absolute w-[70vw] h-[70vw] rounded-full blur-[130px] top-[-15%] right-[10%]"
          style={glowStyle1}
        />
        <div
          className="absolute w-[80vw] h-[80vw] rounded-full blur-[130px] bottom-[-20%] left-[5%]"
          style={glowStyle2}
        />
      </div>

      <div className="mx-auto max-w-[430px] w-full">
        {chapter === 1 && (
          <ChapterShell chapter="1 · Welcome" onNext={() => setChapter(2)}>
            <CoverChapter record={record} onNext={() => setChapter(2)} />
          </ChapterShell>
        )}
        {chapter === 2 && (
          <ChapterShell chapter="2 · Numbers" onNext={() => setChapter(3)} onPrev={() => setChapter(1)}>
            <NumbersChapter record={record} />
          </ChapterShell>
        )}
        {chapter === 3 && (
          <ChapterShell chapter="3 · Activity" onNext={() => setChapter(4)} onPrev={() => setChapter(2)}>
            <ActivityChapter record={record} />
          </ChapterShell>
        )}
        {chapter === 4 && (
          <ChapterShell chapter="4 · Identity" onNext={() => setChapter(5)} onPrev={() => setChapter(3)}>
            <IdentityCard record={record} />
          </ChapterShell>
        )}
        {chapter === 5 && (
          <ChapterShell chapter="5 · Identity card" onPrev={() => setChapter(4)}>
            <ShareCardImage record={record} size="square" />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleCardDownload}
                className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold"
              >
                Download identity card
              </button>
              <button
                onClick={() => { storeEvent(token, 'completed'); }}
                className="px-4 py-2 bg-[#293548] text-[#F3F0E8] rounded text-sm font-bold"
              >
                Mark complete
              </button>
            </div>
          </ChapterShell>
        )}
      </div>
    </div>
  );
}
