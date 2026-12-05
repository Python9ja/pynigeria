// Bordered rubber-stamp mark. Takes the display Archive ID, never the secret URL token.
export default function ArchiveStamp({ archiveId, label = 'Filed', className = '' }) {
  return (
    <div className={`stamp-in micro inline-flex flex-col border-2 border-current px-3 py-2 ${className}`}
      style={{ '--r': '-4deg', transform: 'rotate(-4deg)' }}>
      <span>{label}</span>
      {archiveId && <span>{archiveId}</span>}
    </div>
  );
}
