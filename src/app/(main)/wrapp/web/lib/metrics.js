// lib/metrics.js — M01 to M11 metric definitions + streaming reducers.
// ES module only. Every reducer returns a tiny counter object (never message text).
// Per spec §12.4: M01 counts kind==='text' only; M08 counts kind==='media';
// M10 uses join events with non-null member.

const DAY_PARTS = [
  { name: 'night', from: 22, to: 24 },
  { name: 'night', from: 0, to: 5 },
  { name: 'morning', from: 5, to: 12 },
  { name: 'afternoon', from: 12, to: 17 },
  { name: 'evening', from: 17, to: 22 },
];

export const METRIC_DEFINITIONS = {
  M01: { id: 'M01', name: 'messagesTotal', definition: 'Count of kind === "text" messages per member in period.', reliability: 'high' },
  M02: { id: 'M02', name: 'activeDays', definition: 'Distinct calendar days with at least one message per member.', reliability: 'high' },
  M03: { id: 'M03', name: 'activeMonths', definition: 'Distinct months with at least one message per member.', reliability: 'high' },
  M04: { id: 'M04', name: 'peakMonth', definition: 'Month with the most messages. Show only if >= 2 active months.', reliability: 'high' },
  M05: { id: 'M05', name: 'linksShared', definition: 'Messages containing an http(s) URL per member.', reliability: 'medium-high' },
  M06: { id: 'M06', name: 'questionMessages', definition: 'Messages containing the literal character "?". Soft wording.', reliability: 'medium' },
  M07: { id: 'M07', name: 'codeMessages', definition: 'Messages with triple backticks or code-pattern lines.', reliability: 'medium' },
  M08: { id: 'M08', name: 'mediaShared', definition: 'Image, video and document placeholders (kind === "media").', reliability: 'high' },
  M09: { id: 'M09', name: 'topics', definition: 'Top 3 keyword matches from topics.json per member.', reliability: 'medium' },
  M10: { id: 'M10', name: 'memberSince', definition: 'From a join event with non-null member inside export. Omit if unverified.', reliability: 'high' },
  M11: { id: 'M11', name: 'longMessages', definition: 'Messages of 40 words or more per member.', reliability: 'medium' },
};

const METRIC_PATTERN = {
  http: /https?:\/\//i,
  question: /\?/,
  code: /```/,
};

// Each reducer: (state, record) => state. state is a tiny per-member counter object.
export const reducers = {};

reducers.M01 = (state, record) => {
  if (record.kind === 'text') state.messagesTotal++;
  return state;
};
reducers.M05 = (state, record) => {
  if (record.kind === 'text' && record.text && METRIC_PATTERN.http.test(record.text)) state.linksShared++;
  return state;
};
reducers.M06 = (state, record) => {
  if (record.kind === 'text' && record.text && METRIC_PATTERN.question.test(record.text)) state.questionMessages++;
  return state;
};
reducers.M07 = (state, record) => {
  if (record.kind === 'text' && record.text && METRIC_PATTERN.code.test(record.text)) state.codeMessages++;
  return state;
};
reducers.M08 = (state, record) => {
  if (record.kind === 'media') state.mediaShared++;
  return state;
};
reducers.M09 = (state, record, { topicsList = [] }) => {
  if (record.kind === 'text' && record.text) {
    for (const topic of topicsList) {
      const pattern = new RegExp(`\\b${topic}\\b`, 'i');
      if (pattern.test(record.text)) state.topics[topic] = (state.topics[topic] || 0) + 1;
    }
  }
  return state;
};
reducers.M10 = (state, record) => {
  if (record.type === 'system' && record.event === 'join' && record.member && record.date) {
    state.memberSince = record.date;
  }
  return state;
};
reducers.M11 = (state, record) => {
  if (record.kind === 'text' && record.text && record.text.split(/\s+/).length >= 40) state.longMessages++;
  return state;
};

export function initMemberState() {
  return {
    messagesTotal: 0, linksShared: 0, questionMessages: 0, codeMessages: 0,
    mediaShared: 0, longMessages: 0, memberSince: null,
    activeDays: new Set(), activeMonths: new Set(),
    hours: {}, weekdays: {}, topics: {},
    firstDate: null, lastDate: null,
    edits: 0, deleted: 0, poll: 0, empty: 0,
  };
}

export function applyReducer(state, record, context = {}) {
  for (const [id, fn] of Object.entries(reducers)) {
    state = fn(state, record, context);
  }
  return state;
}

export function dayPartOf(hour) {
  for (const p of DAY_PARTS) if (hour >= p.from && hour < p.to) return p.name;
  return 'day';
}

export function longestStreak(dates) {
  if (!dates.length) return 0;
  const sorted = [...dates].sort();
  let best = 1, cur = 1;
  for (let i = 1; i < sorted.length; i++) {
    const a = new Date(sorted[i - 1]).getTime();
    const b = new Date(sorted[i]).getTime();
    if (b - a === 86400000) { cur++; best = Math.max(best, cur); }
    else cur = 1;
  }
  return best;
}
