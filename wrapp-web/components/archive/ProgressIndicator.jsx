// Segmented progress bar. One segment per chapter, filled up to the current one.
export default function ProgressIndicator({ step, total = 5, fillClass = 'bg-orange', baseClass = 'bg-slate' }) {
  return (
    <div role="progressbar" aria-label="Chapter progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step} className="flex gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={`h-1 flex-1 ${i < step ? fillClass : baseClass}`} />
      ))}
    </div>
  );
}
