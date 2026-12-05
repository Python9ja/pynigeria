// Identity chapter body. Shell theme: "mist".
export const IDENTITY_LABELS = {
  explainer: 'Explainer', questioner: 'Questioner', resourceCurator: 'Resource Curator',
  connector: 'Connector', builder: 'Builder', steadyPresence: 'Steady Presence',
};
// Soft wording: these count messages, they do not claim intent.
export const EVIDENCE_LABELS = {
  longMessages: 'Messages of 40+ words', linksShared: 'Messages with a link',
  questionMessages: 'Messages with a question mark', codeMessages: 'Messages with code',
  mediaShared: 'Media shared', conversationStarts: 'Messages that started a conversation',
};
const NOTES = [
  { left: 0, top: 0, rot: -3, card: 'bg-ink text-white', pin: 'bg-white' },
  { left: 160, top: 70, rot: 2.5, card: 'bg-white text-ink', pin: 'bg-ink' },
  { left: 12, top: 176, rot: -2, card: 'bg-green text-ink', pin: 'bg-ink' },
];

export default function IdentityCard({ record, ghost = '04' }) {
  const key = record.identity?.primary ?? 'steadyPresence';
  const words = (IDENTITY_LABELS[key] ?? key).split(' ');
  const size = Math.max(...words.map((w) => w.length)) <= 9 ? 'text-[70px]' : 'text-[58px]';
  const second = record.identity?.secondary ? (IDENTITY_LABELS[record.identity.secondary] ?? record.identity.secondary) : null;
  const notes = Object.entries(record.identity?.evidence ?? {})
    .filter(([k, v]) => EVIDENCE_LABELS[k] && Number.isFinite(v))
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({ num: v, label: EVIDENCE_LABELS[k] }));
  if (notes.length < 3 && record.stats?.activeMonths != null) notes.push({ num: record.stats.activeMonths, label: 'Months active' });

  return (
    <div className="relative flex flex-1 flex-col">
      <span aria-hidden="true" className="display pointer-events-none absolute -right-10 top-6 text-[380px] leading-[.8] tracking-[-0.07em] text-ghost">{ghost}</span>
      <p className="relative mt-[52px] text-[22px] font-light">You show up as</p>
      <h2 className="display relative mt-3">
        <span className="block text-[30px]">The</span>
        {words.map((w) => <span key={w} className={`mt-0.5 block ${size}`}>{w}</span>)}
      </h2>
      {second && <span className="relative mt-[18px] self-start rounded-full border-[1.5px] border-ink px-3.5 py-1.5 text-sm font-medium">Also a {second.toLowerCase()}</span>}
      <ul className="relative mt-[30px] h-[330px]">
        {notes.slice(0, 3).map((n, i) => (
          <li key={n.label} className={`fade-in absolute w-[178px] rounded-2xl px-[18px] pb-[18px] pt-[30px] shadow-[0_12px_28px_rgba(10,10,10,.13)] ${NOTES[i].card}`}
            style={{ left: NOTES[i].left, top: NOTES[i].top, transform: `rotate(${NOTES[i].rot}deg)`, animationDelay: `${i * 120}ms` }}>
            <span aria-hidden="true" className={`absolute left-1/2 top-[11px] -ml-1.5 h-3 w-3 rounded-full ${NOTES[i].pin}`} />
            <span className="display block text-[52px] leading-none">{n.num}</span>
            <span className="mt-2 block text-sm font-medium leading-[1.3]">{n.label}</span>
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <p className="relative text-[13px] font-medium">Counted from your messages in {record.edition}</p>
    </div>
  );
}
