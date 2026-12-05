// Hierarchy: big value, small label, optional year-on-year tag, tiny source line.
// Colour comes from the parent (currentColor). Pass tagClass to suit the background.
export default function StatBlock({ value, label, source, yoyTag, size = 'lg', tagClass = 'bg-green text-navy', className = '' }) {
  return (
    <div className={`flex flex-col items-start ${className}`}>
      <span className={`display ${size === 'lg' ? 'text-[88px]' : 'text-[48px]'}`}>{value}</span>
      <span className="micro micro-md mt-3">{label}</span>
      {yoyTag && <span className={`micro mt-3 px-3 py-2 ${tagClass}`}>{yoyTag}</span>}
      {source && <span className="micro micro-sm mt-3">{source}</span>}
    </div>
  );
}
