// lib/metrics/streaming-reducers.js
// Streaming reducers for M01–M11 keyed by senderKey and month.
// Each reducer function accepts a record and returns an update object.

const METRIC_PATTERN = {
  http: /https?:\/\//i,
  question: /\?/,
  code: /```|```/,
};

const METRIC_MIN_TOPIC_MENTIONS = 2;

export function buildReducers(topicsList = []) {
  const reducers = {};

  reducers.M01 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { messagesTotal: 0, linksShared: 0, questionMessages: 0, codeMessages: 0, mediaShared: 0, longMessages: 0, joinDate: null, topics: {} };
    state[key].months[month].messagesTotal++;
    return state;
  };

  reducers.M05 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { linksShared: 0 };
    if (METRIC_PATTERN.http.test(record.text)) {
      state[key].months[month].linksShared++;
    }
    return state;
  };

  reducers.M06 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { questionMessages: 0 };
    if (METRIC_PATTERN.question.test(record.text)) {
      state[key].months[month].questionMessages++;
    }
    return state;
  };

  reducers.M07 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { codeMessages: 0 };
    if (/```/.test(record.text)) {
      state[key].months[month].codeMessages++;
    }
    return state;
  };

  reducers.M08 = (state, record) => {
    if (record.kind !== 'media') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { mediaShared: 0 };
    state[key].months[month].mediaShared++;
    return state;
  };

  reducers.M09 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { topics: {} };
    for (const topic of topicsList) {
      const pattern = new RegExp(`\\b${topic}\\b`, 'i');
      if (pattern.test(record.text)) {
        state[key].months[month].topics[topic] = (state[key].months[month].topics[topic] || 0) + 1;
      }
    }
    return state;
  };

  reducers.M10 = (state, record) => {
    if (record.type !== 'system' || record.event !== 'join') return state;
    if (!record.member) return state;
    const key = record.senderKey;
    if (!state[key]) state[key] = { memberSince: record.date };
    return state;
  };

  reducers.M11 = (state, record) => {
    if (record.kind !== 'text') return state;
    const key = record.senderKey;
    const month = record.month;
    if (!state[key]) state[key] = { months: {} };
    if (!state[key].months[month]) state[key].months[month] = { longMessages: 0 };
    if (record.text && record.text.split(/\s+/).length >= 40) {
      state[key].months[month].longMessages++;
    }
    return state;
  };

  return reducers;
}

export function aggregateMemberStats(memberState) {
  if (!memberState) return {};
  const months = memberState.months || {};
  const activeMonths = Object.keys(months);
  const activeDays = new Set();
  let totalMessages = 0;
  let totalLinks = 0;
  let totalQuestions = 0;
  let totalCodes = 0;
  let totalMedias = 0;
  let totalLongMsgs = 0;
  let peakMonth = null;
  let peakMonthCount = 0;

  for (const month of activeMonths) {
    const m = months[month];
    totalMessages += m.messagesTotal || 0;
    totalLinks += m.linksShared || 0;
    totalQuestions += m.questionMessages || 0;
    totalCodes += m.codeMessages || 0;
    totalMedias += m.mediaShared || 0;
    totalLongMsgs += m.longMessages || 0;
    activeDays.add(month);
    if (m.messagesTotal > peakMonthCount) {
      peakMonthCount = m.messagesTotal;
      peakMonth = month;
    }
  }

  const allTopics = {};
  for (const month of activeMonths) {
    const m = months[month];
    if (m.topics) {
      for (const [topic, count] of Object.entries(m.topics)) {
        allTopics[topic] = (allTopics[topic] || 0) + count;
      }
    }
  }
  const topTopics = Object.entries(allTopics)
    .filter(([_, count]) => count >= METRIC_MIN_TOPIC_MENTIONS)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([topic]) => topic);

  return {
    messagesTotal: totalMessages,
    activeDays: activeDays.size,
    activeMonths: activeMonths.length,
    peakMonth: activeMonths.length >= 2 ? peakMonth : null,
    linksShared: totalLinks,
    questionMessages: totalQuestions,
    codeMessages: totalCodes,
    mediaShared: totalMedias,
    topics: topTopics,
    memberSince: memberState.memberSince || null,
    longMessages: totalLongMsgs,
  };
}

export function computeIdentity(stats, config) {
  if (!stats || stats.messagesTotal < config.minMessagesTotal) return null;

  const signals = {};
  signals.explainer = stats.longMessages > config.signalLongMessages || stats.codeMessages > config.signalCodeMessages;
  signals.questioner = stats.questionMessages > config.signalQuestionMessages;
  signals.resourceCurator = stats.linksShared > config.signalLinksShared;
  signals.connector = false;
  signals.builder = false;

  const qualifiers = Object.entries(signals).filter(([_, v]) => v);
  if (qualifiers.length === 0) return { primary: 'steadyPresence', evidence: { activeMonths: stats.activeMonths } };

  const primary = qualifiers[0][0];
  const secondary = qualifiers.length > 1 ? qualifiers[1][0] : null;

  const evidence = {};
  if (signals.explainer) evidence.longMessages = stats.longMessages;
  if (signals.questioner) evidence.questionMessages = stats.questionMessages;
  if (signals.resourceCurator) evidence.linksShared = stats.linksShared;

  return { primary, secondary, evidence };
}
