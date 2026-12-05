'use client';
// REFERENCE client wrapper. The page renders ONLY RecapExperience: no separate ConsentNotice, no separate chapters.
import RecapExperience from '../../../components/RecapExperience';

function send(token, type, chapter) {
  fetch('/api/recap-events', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
    body: JSON.stringify({ token, type, chapter }),
  }).catch(() => {}); // tracking must never break the recap
}

export default function RecapClient({ token, record }) {
  return (
    <RecapExperience
      record={record}
      onChapterView={(n) => { if (n === 1) send(token, 'opened'); send(token, 'chapter_viewed', n); }}
    />
  );
}
