const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// monthly: 12 message counts, January first. Renders nothing if it is missing or the wrong length.
export default function MonthGrid({ monthly }) {
  if (!Array.isArray(monthly) || monthly.length !== 12) return null;
  const max = Math.max(...monthly);
  const peakIdx = max > 0 ? monthly.indexOf(max) : -1;
  return (
    <ol className="mt-[26px] grid grid-cols-3 gap-2.5">
      {monthly.map((c, i) => {
        const peak = i === peakIdx;
        const tone = peak ? 'bg-lime text-ink' : c > 0 ? 'bg-white text-ink' : 'bg-white/[0.07] text-dim';
        return (
          <li key={NAMES[i]} aria-label={`${NAMES[i]}: ${c} messages${peak ? ', busiest month' : ''}`}
            className={`tile-in flex h-[84px] flex-col justify-between rounded-[22px] px-3.5 py-3 ${tone}`} style={{ animationDelay: `${i * 15}ms` }}>
            <span className="text-[13px] font-medium">{NAMES[i]}{peak ? ' · peak' : ''}</span>
            <span className="text-[28px] font-extrabold leading-none tracking-[-0.04em]">{c > 0 ? c : '–'}</span>
          </li>
        );
      })}
    </ol>
  );
}
