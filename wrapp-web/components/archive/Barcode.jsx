// Decorative barcode. Bar widths come from the digits in `text`, so every member's barcode differs.
export default function Barcode({ text, color = 'currentColor', height = 38, className = '' }) {
  const d = (text ?? '0042').replace(/\D/g, '').split('').map(Number);
  const digits = d.concat(d);
  return (
    <div className={`inline-flex flex-col gap-1.5 ${className}`}>
      <div aria-hidden="true" className="flex items-stretch" style={{ height }}>
        {digits.map((n, i) => (
          <span key={i} style={{ width: 1 + (n % 4), marginRight: 2 + (n % 3), background: color }} />
        ))}
      </div>
      {text && <span className="micro micro-sm" style={{ color }}>{text}</span>}
    </div>
  );
}
