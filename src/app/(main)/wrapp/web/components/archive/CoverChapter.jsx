import Tag from './Tag';

// Chapter 1. Shell theme: "white".
export default function CoverChapter({ record, onNext }) {
  return (
    <>
      <p className="mt-[84px] text-[22px] font-light">This is your</p>
      <div className="relative mt-3.5">
        <h1 className="display text-[64px]">Year in</h1>
        <div className="display mt-1.5 text-[142px]" aria-label={String(record.edition)}>{record.edition}</div>
        <div className="display mt-1 text-[104px]">recap</div>
        <Tag rotate={4} className="absolute right-3.5 top-1.5">Python9ja</Tag>
        <Tag rotate={-4} className="absolute left-[150px] top-[236px]">in code</Tag>
      </div>
      <div className="flex-1" />
      <button type="button" onClick={onNext} className="h-14 self-start rounded-[28px] bg-ink px-[26px] text-[17px] font-medium text-white">
        Open your year <span className="ml-1.5 text-green">→</span>
      </button>
    </>
  );
}
