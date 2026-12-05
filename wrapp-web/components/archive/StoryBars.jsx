// Thin story-style progress bars pinned to the top of the screen. One bar per chapter.
export default function StoryBars({ step, total = 5, onClass = 'bg-ink', offClass = 'bg-ink/15' }) {
  return (
    <div role="progressbar" aria-label="Chapter progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step}
      className="absolute inset-x-7 top-3.5 z-10 flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`h-[3px] flex-1 rounded-sm ${i < step ? onClass : offClass}`} />
      ))}
    </div>
  );
}
