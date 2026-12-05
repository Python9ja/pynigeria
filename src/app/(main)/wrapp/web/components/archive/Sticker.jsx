// Green tag that overlaps big type. Use one per screen at most.
export default function Sticker({ children, rotate = -6, className = '' }) {
  return (
    <span className={`stamp-in micro inline-block bg-green px-2.5 py-1.5 text-navy ${className}`}
      style={{ fontSize: 13, '--r': `${rotate}deg`, transform: `rotate(${rotate}deg)` }}>
      {children}
    </span>
  );
}
