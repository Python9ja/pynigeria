// Green rectangular tag that overlaps big type. At most two per screen.
export default function Tag({ children, rotate = -4, className = '' }) {
  return (
    <span className={`tag-in inline-block bg-green px-3 py-1.5 text-[17px] font-medium leading-none text-ink ${className}`}
      style={{ '--r': `${rotate}deg`, transform: `rotate(${rotate}deg)` }}>
      {children}
    </span>
  );
}
