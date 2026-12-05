// Chapter 2 — Your Footprint: a story-driven narrative using StoryStage
import useChapter from './useChapter';
import { storeEvent } from '../../lib/recap/events';
import { useParams } from 'next/navigation';
import StoryStage from './StoryStage';
import CountUp from './CountUp';

const fmt = (n) => (n != null ? n.toLocaleString('en') : '–');

const hourLabel = (h) => {
  if (h == null) return '–';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const ampm = h < 12 ? 'am' : 'pm';
  return `${h12}${ampm}`;
};

const peakMonthName = (peakMonth) => {
  if (peakMonth == null) return '–';
  const monthIdx = Number(peakMonth.slice(5, 7)) - 1;
  const months = ['January','February','March','April','May','June',
    'July','August','September','October','November','December'];
  return months[monthIdx] ?? '–';
};

const LensNumber = ({ value, size = 80 }) => {
  const text = fmt(value);
  const len = text.length;
  const s = len <= 3 ? size : len <= 5 ? size * 0.75 : size * 0.56;
  return (
    <div className="relative" style={{ fontSize: s, height: '.9em' }}>
      <span className="display block leading-[.8]">{text}</span>
      <span aria-hidden="true" className="absolute" style={{ right: '.12em', top: '-.05em', width: '.85em', height: '.85em' }}>
        <span className="absolute inset-0 rounded-full border-ink bg-white/20" style={{ borderStyle: 'solid', borderWidth: '.05em' }} />
        <span className="absolute bg-ink" style={{ left: '85.4%', top: '85.4%', width: '.36em', height: '.09em', marginTop: '-.045em', borderRadius: '.05em', transform: 'rotate(45deg)', transformOrigin: '0 50%' }} />
      </span>
    </div>
  );
};

export default function NumbersChapter({ record }) {
  const stats = record.stats || {};
  const { setChapter } = useChapter(5, () => {});
  const { token } = useParams();

  const beats = [
    // Beat 1 – Opening (aura)
    {
      bg: 'aura',
      render: ({ accent, fg }) => (
        <>
          <h2 className="display text-[40px] mb-2 text-paper">
            Your year in numbers
          </h2>
          <p className="micro text-paper/70 mb-4">
            Let’s start with the big one.
          </p>
          <CountUp value={stats.messagesTotal} ms={800} />
          <p className="micro text-paper/60">
            {fmt(stats.messagesTotal)} messages
          </p>
          <p className="micro text-paper/70">
            {fmt(stats.messagesTotal)} messages from you in 2026.
          </p>
        </>
      ),
    },

    // Beat 2 – Rhythm (aura2)
    {
      bg: 'aura2',
      render: ({ accent, fg }) => (
        <>
          <h3 className="micro text-green mb-3">You keep a schedule.</h3>
          <CountUp value={stats.mostActiveHour} ms={600} />
          <p className="micro text-paper/70">{hourLabel(stats.mostActiveHour)}</p>
          <p className="micro text-paper/70">A proper night owl.</p>
          <p className="micro text-paper/70">Tuesday is your day.</p>
          <CountUp value={stats.activeDays} ms={600} />
          <p className="micro text-paper/70">{fmt(stats.activeDays)} active days</p>
          <CountUp value={stats.longestStreak} ms={600} />
          <p className="micro text-paper/70">Longest run: 12 days in a row.</p>
          <CountUp value={stats.activeMonths} ms={600} />
          <p className="micro text-paper/70">In 9 of 12 months.</p>
        </>
      ),
    },

    // Beat 3 – Curiosity (night)
    {
      bg: 'night',
      render: ({ accent, fg }) => (
        <>
          <h3 className="micro text-green mb-3">You didn’t just pop in once.</h3>
          <CountUp value={stats.mediaShared} ms={600} />
          <p className="micro text-paper/70">{fmt(stats.mediaShared)} media shared.</p>
          <p className="micro text-paper/70">Now zoom out.</p>
          <CountUp value={2.1} ms={600} />
          <p className="micro text-paper/70">2.1% of your time spent coding.</p>
          <p className="micro text-paper/70">Media shared: 40.</p>
          <p className="micro text-paper/70">Messages of 40+ words: 31.</p>
        </>
      ),
    },

    // Beat 4 – Community (green)
    {
      bg: 'green',
      render: ({ accent, fg }) => (
        <>
          <h3 className="micro text-green mb-3">Now let’s see when it all happened.</h3>
          <p className="micro text-paper/70">
            You’re part of the top 20 % of members.
          </p>
        </>
      ),
    },

    // Beat 5 – Transition (mist)
    {
      bg: 'mist',
      render: ({ accent, fg }) => (
        <>
          <h3 className="micro text-green mb-3">Now zoom out.</h3>
          <p className="micro text-paper/70">Now zoom out.</p>
        </>
      ),
    },

    // Beat 6 – Closing (mist)
    {
      bg: 'mist',
      render: ({ accent, fg }) => (
        <>
          <h3 className="micro text-green mb-3">Now let’s see when it all happened.</h3>
          <p className="micro text-paper/70">Now zoom out.</p>
          <p className="micro text-paper/70">Now let’s see when it all happened.</p>
        </>
      ),
    },
  ];

  return (
    <StoryStage
      label="Numbers"
      beats={beats}
      onNext={() => setChapter(3)}   // after story → Chapter 3
      onPrev={() => setChapter(1)}   // optional
      onBeat={() => {}}
    />
  );
}
