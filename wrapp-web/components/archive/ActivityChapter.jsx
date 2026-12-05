import MonthGrid from './MonthGrid';

const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Chapter 3. Shell theme: "forest". The year-on-year tag lives here because activeMonths is on the YoY allow-list.
export default function ActivityChapter({ record }) {
  const active = record.stats?.activeMonths ?? 0;
  const idx = record.stats?.peakMonth ? Number(record.stats.peakMonth.slice(5, 7)) - 1 : -1;
  const peakCount = idx >= 0 && Array.isArray(record.monthly) ? record.monthly[idx] : null;
  const yoy = record.yoy?.find((y) => y.metric === 'activeMonths');
  return (
    <>
      <p className="mt-10 text-2xl font-light">Your year in</p>
      <div className="display mt-2 text-[80px]">{active} of 12</div>
      <div className="mt-1.5 text-[30px] font-light text-lime">months active</div>
      {yoy && (
        <span className="mt-3 self-start rounded-full border-[1.5px] border-lime px-3.5 py-1.5 text-sm font-medium text-lime">
          {/^up/i.test(yoy.display) ? '↑ ' : ''}{yoy.display}
        </span>
      )}
      <MonthGrid monthly={record.monthly} />
      {idx >= 0 && (
        <p className="mt-[22px] text-[17px] font-light">
          Your busiest month was {FULL[idx]}{peakCount ? `, with ${peakCount} messages` : ''}.
        </p>
      )}
      <div className="flex-1" />
      {record.sources?.messagesTotal && <p className="text-[13px] font-medium text-mute">{record.sources.messagesTotal}</p>}
    </>
  );
}
