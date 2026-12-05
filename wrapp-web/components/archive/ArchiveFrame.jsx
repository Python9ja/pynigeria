export default function ArchiveFrame({ children, className = '' }) {
  return (
    <div className={`relative min-h-dvh text-[#F3F0E8] ${className}`}>
      {children}
    </div>
  );
}
