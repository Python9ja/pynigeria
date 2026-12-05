// lib/recap/getRecapRecord.js
// Reads a recap record by token from the local aggregate store (data/recaps.json).
// Falls back to the demo record so /r/demo-token-1 keeps working.

import { promises as fs } from 'fs';
import path from 'path';

const STORE_FILE = path.join(process.cwd(), 'data', 'recaps.json');

const DEMO = {
  'demo-token-1': {
    schema: 'py9.recap/1',
    edition: 2026,
    metricVersion: '1.0',
    period: { start: '2026-01-01', end: '2026-12-15' },
    member: {
      memberNo: 42,
      archiveId: 'PY9-2026-0042',
      displayName: 'Ada',
      memberSince: 2024,
    },
    stats: {
      messagesTotal: 412, activeDays: 87, activeMonths: 9, peakMonth: '2026-03',
      linksShared: 14, questionMessages: 28, codeMessages: 22, mediaShared: 31,
      longMessages: 45, deleted: 6, poll: 3, empty: 2, edited: 11,
      longestStreak: 9, mostActiveHour: 21, mostActiveWeekday: 'Thu',
      firstDate: '2026-01-01', lastDate: '2026-12-15',
    },
    identity: {
      primary: 'explainer',
      secondary: 'resourceCurator',
      evidence: { longMessages: 45, linksShared: 14, codeMessages: 22 },
    },
    topics: ['Django', 'APIs', 'AI'],
    topicCounts: [
      { key: 'Django', count: 52 }, { key: 'APIs', count: 34 }, { key: 'AI', count: 22 },
    ],
    timeline: [{ date: '2026-03-14', label: 'Developer of the Week', source: 'records' }],
    yoy: [{ metric: 'activeMonths', previous: 5, current: 9, display: 'Up from 5 months in 2025' }],
    community: {
      memberCount: 96,
      totals: { texts: 14820, media: 2210, links: 640, questions: 1750, codes: 510, longMessages: 380, edits: 145 },
      busiestMonth: '2026-03',
      mostActiveHour: 20,
      mostActiveWeekday: 'Wed',
      topTopics: ['Django', 'Python', 'APIs', 'JavaScript', 'React'],
    },
    sources: { messagesTotal: 'Main group export, 2026-01-01 to 2026-12-15' },
  },
};

export async function getRecapRecord(token) {
  if (DEMO[token]) return DEMO[token];

  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const store = JSON.parse(raw || '{}');
    return store[token] || null;
  } catch {
    return null;
  }
}
