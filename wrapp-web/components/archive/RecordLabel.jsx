// Mono metadata block. Note: edition lives on the record root, not on record.member.
export default function RecordLabel({ record, className = '' }) {
  const m = record?.member ?? {};
  return (
    <div className={`micro flex flex-col gap-1 ${className}`}>
      <span>Record</span>
      <span>Edition {record?.edition}</span>
      <span>Archive ID {m.archiveId}</span>
      {m.memberNo != null && <span>Member {String(m.memberNo).padStart(4, '0')}</span>}
    </div>
  );
}
