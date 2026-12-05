// lib/metrics/aggregate.js — streaming aggregates per member + community.
// Fix list item 3: streaming counters only — no message text stored, logged or written.
// Input: records from parseText. Output: { members: [...], community: {...} }.
// All values are counts/IDs only — never message text.

import { applyReducer, initMemberState, dayPartOf, longestStreak } from '../metrics.js';
import { matchTopics, topTopics } from '../topics.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function aggregateAll(records, topicsList = []) {
  const members = {};

  for (const r of records) {
    if (r.type !== 'message') continue; // system lines are events, not message metrics
    const k = r.senderKey;
    if (!members[k]) members[k] = initMemberState();

    const state = members[k];
    applyReducer(state, r, { topicsList });

    // track active days / months / hours / weekdays separately (not in reducers)
    state.activeDays.add(r.date);
    state.activeMonths.add(r.month);
    state.hours[r.hour] = (state.hours[r.hour] || 0) + 1;
    const wd = new Date(r.ts).getUTCDay();
    state.weekdays[wd] = (state.weekdays[wd] || 0) + 1;

    if (!state.firstDate || r.date < state.firstDate) state.firstDate = r.date;
    if (!state.lastDate || r.date > state.lastDate) state.lastDate = r.date;
  }

  const memberList = [];
  let communityTotals = { texts: 0, media: 0, deleted: 0, poll: 0, empty: 0,
    links: 0, questions: 0, codes: 0, longMessages: 0, edits: 0 };
  const communityHours = {}, communityWeekdays = {}, communityMonths = {}, communityTopics = {};

  for (const k of Object.keys(members)) {
    const m = members[k];
    const dates = [...m.activeDays].sort();

    // peak month
    const monthCounts = {};
    for (const r of records) {
      if (r.type === 'message' && r.senderKey === k) monthCounts[r.month] = (monthCounts[r.month] || 0) + 1;
    }
    const topMonth = topTopics(monthCounts, 1)[0];
    const peakMonth = topMonth ? topMonth.key : null;

    const topHour = topTopics(m.hours, 1)[0];
    const topWd = topTopics(m.weekdays, 1)[0];

    const member = {
      senderKey: k,
      sender: records.find((r) => r.senderKey === k && r.type === 'message')?.sender ?? k,
      stats: {
        messagesTotal: m.messagesTotal,
        activeDays: m.activeDays.size,
        activeMonths: m.activeMonths.size,
        peakMonth: m.activeMonths.size >= 2 ? peakMonth : null,
        linksShared: m.linksShared,
        questionMessages: m.questionMessages,
        codeMessages: m.codeMessages,
        mediaShared: m.mediaShared,
        longMessages: m.longMessages,
        longestStreak: longestStreak(dates),
        mostActiveHour: topHour ? +topHour.key : null,
        mostActiveWeekday: topWd ? WEEKDAYS[topWd.key] : null,
        firstDate: m.firstDate,
        lastDate: m.lastDate,
        deleted: m.deleted,
        poll: m.poll,
        empty: m.empty,
        edited: m.edits,
      },
      topicCounts: topTopics(m.topics ?? {}, 3, 2),
    };
    memberList.push(member);

    for (const key of ['texts', 'media', 'deleted', 'poll', 'empty', 'links', 'questions', 'codes', 'longMessages', 'edits']) {
      communityTotals[key] += m[key] || 0;
    }
    for (const [h, c] of Object.entries(m.hours)) communityHours[h] = (communityHours[h] || 0) + c;
    for (const [wd, c] of Object.entries(m.weekdays)) communityWeekdays[wd] = (communityWeekdays[wd] || 0) + c;
    for (const r of records) {
      if (r.type === 'message' && r.senderKey === k) communityMonths[r.month] = (communityMonths[r.month] || 0) + 1;
    }
    for (const [t, c] of Object.entries(m.topics ?? {})) communityTopics[t] = (communityTopics[t] || 0) + c;
  }

  const busiestMonth = topTopics(communityMonths, 1)[0]?.key ?? null;
  const mostActiveHour = topTopics(communityHours, 1)[0]?.key ?? null;
  const mostActiveWd = topTopics(communityWeekdays, 1)[0]?.key;
  const mostActiveWeekday = mostActiveWd != null ? WEEKDAYS[+mostActiveWd] : null;

  return {
    members: memberList,
    community: {
      memberCount: memberList.length,
      totals: communityTotals,
      busiestMonth,
      mostActiveHour: mostActiveHour != null ? +mostActiveHour : null,
      mostActiveWeekday,
      topTopics: topTopics(communityTopics, 5, 1).map((t) => t.key),
    },
  };
}
