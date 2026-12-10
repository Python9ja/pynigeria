// ---------- helpers ----------
const DAY_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function countNonZero(arr) {
  return (arr || []).filter(c => c > 0).length;
}

function prettyDate(iso) {
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00Z');
  if (isNaN(d)) return iso;
  return `${d.getUTCDate()} ${MONTHS_FULL[d.getUTCMonth()]}`;
}

function weekdayOfDayArray(arr) {
  let best = -1, bestCount = 0;
  if (Array.isArray(arr)) {
    for (let i = 0; i < arr.length; i++) {
      const c = arr[i];
      if (c && c > bestCount) { bestCount = c; best = i; }
    }
  }
  if (best === -1) return null;
  const d = new Date(Date.UTC(2026, 0, 1 + best));
  return DAY_NAMES[d.getUTCDay()];
}

function weekendPctOfDayArray(arr) {
  if (!Array.isArray(arr) || !arr.length) return null;
  let total = 0, weekend = 0;
  for (let i = 0; i < arr.length; i++) {
    const c = typeof arr[i] === 'number' ? arr[i] : 0;
    total += c;
    const dow = new Date(Date.UTC(2026, 0, 1 + i)).getUTCDay();
    if (dow === 0 || dow === 6) weekend += c;
  }
  return total > 0 ? Math.round((weekend / total) * 1000) / 10 : null;
}

function numOrNull(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

function buildVoice(fp) {
  const voice = [];
  if (fp.links_shared > 0) voice.push(['Links shared', fp.links_shared]);
  if (fp.media_shared > 0) voice.push(['Media shared', fp.media_shared]);
  if (fp.github_links > 0) voice.push(['GitHub links', fp.github_links]);
  if (fp.edited_messages > 0) voice.push(['Edited messages', fp.edited_messages]);
  if (fp.chat_revivals > 0) voice.push(['Chats revived', fp.chat_revivals]);
  voice.sort((a, b) => b[1] - a[1]);
  return voice;
}

function verbOfVoice(voice) {
  if (!voice || !voice.length) return null;
  const top = voice.reduce((a, b) => (b[1] > a[1] ? b : a));
  return 'shared ' + top[0].replace(/\s.*$/, '').toLowerCase();
}

// ---------- member mapper ----------
export function mapMemberData(raw) {
  const fp = raw.ch2_footprint || {};
  const chat = raw.ch2_chat_mate || {};
  const iden = raw.ch3_identity || {};
  const tlRaw = raw.ch4_timeline || {};
  const flex = raw.ch5_flex_card || {};

  const monthly = Array.isArray(fp.messages_by_month) ? fp.messages_by_month : [];
  const daySeries = Array.isArray(fp.messages_by_day) ? fp.messages_by_day : [];

  const yoyRaw = raw.yoy && typeof raw.yoy === 'object' ? raw.yoy : null;
  const yoy = yoyRaw ? {
      messages: numOrNull(yoyRaw.messages) || 0,
      percentile: numOrNull(yoyRaw.percentile),
      activeDays: numOrNull(yoyRaw.activeDays),
      msgsPerDay: numOrNull(yoyRaw.msgsPerDay),
      longestStreak: numOrNull(yoyRaw.longestStreak),
      weekendPct: numOrNull(yoyRaw.weekendPct),
      nightOwlPct: numOrNull(yoyRaw.nightOwlPct),
      earlyBirdPct: numOrNull(yoyRaw.earlyBirdPct),
      timePreference: typeof yoyRaw.timePreference === 'string' ? yoyRaw.timePreference : null,
      activityTitle: typeof yoyRaw.activityTitle === 'string' ? yoyRaw.activityTitle : null,
      favoriteEmoji: typeof yoyRaw.favoriteEmoji === 'string' ? yoyRaw.favoriteEmoji : null,
      conversationStarters: numOrNull(yoyRaw.conversationStarters),
      repliesReceived: numOrNull(yoyRaw.repliesReceived),
      helpingMessages: numOrNull(yoyRaw.helpingMessages),
      questionMessages: numOrNull(yoyRaw.questionMessages),
      avgResponseMinutes: numOrNull(yoyRaw.avgResponseMinutes),
      wasFirstMessage: !!yoyRaw.wasFirstMessage,
      wasLastMessage: !!yoyRaw.wasLastMessage,
    } : null;

  // timeline: day_one + standout moments, chronological
  const tl = [];
  if (tlRaw.day_one) tl.push([tlRaw.day_one.date, tlRaw.day_one.text]);
  const standoutMoments = (tlRaw.standout_moments || []).map((m) => ({
    type: m.type || null,
    date: m.date || null,
    label: m.label || '',
    text: m.text || '',
    url: m.url || null,
  }));
  for (const m of standoutMoments) {
    tl.push([m.date, `${m.label}${m.text ? ': ' + m.text : ''}`]);
  }
  tl.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

  // mate + circle + quiz
  const topMate = chat.top_mate || null;
  const top3Full = (chat.top_3 || []).map((x) => ({
    name: x.name,
    backAndForths: x.back_and_forths,
    mentions: x.mentions,
    scorePct: x.score_pct,
  }));
  const quiz = chat.quiz_ready && Array.isArray(chat.quiz_options) && chat.quiz_options.length
    ? {
        ready: true,
        options: chat.quiz_options.map((o) => ({
          name: o.name,
          is_top1: !!o.is_top1,
          rank: o.rank,
          score_pct: o.score_pct,
        })),
      }
    : null;

  const ev = [];
  if (typeof fp.rank === 'number' && fp.rank > 0) ev.push([`#${fp.rank}`, 'Community rank']);
  if (fp.active_days > 0) ev.push([fp.active_days, fp.active_days === 1 ? 'Active day' : 'Active days']);
  if (typeof fp.longest_streak === 'number' && fp.longest_streak > 1) ev.push([`${fp.longest_streak}d`, 'Longest streak']);
  if (ev.length < 3 && fp.messages > 0) ev.push([fp.messages, 'Messages']);
  if (ev.length < 3 && countNonZero(monthly) > 0) ev.push([countNonZero(monthly), 'Active months']);

  const voice = buildVoice(fp);

  let stand = null;
  if (fp.percentile_label) {
    const m = fp.percentile_label.match(/^(Top\s+\d+%)/i);
    if (m) stand = m[1];
  }

  let firstMessage = null, lastMessage = null;
  if (tlRaw.day_one) {
    const t = tlRaw.day_one.time ? ` ${tlRaw.day_one.time}` : '';
    firstMessage = `${tlRaw.day_one.date}${t} — "${tlRaw.day_one.text}"`;
  }
  if (tl.length > 1) lastMessage = `${tl[tl.length - 1][0]} — ${tl[tl.length - 1][1]}`;

  let projectMilestone = null;
  for (const m of standoutMoments) {
    if (m.type === 'project') { projectMilestone = m.label; break; }
  }

  return {
    key: raw.id || 'member',
    name: raw.display_name || 'Member',
    isNamed: raw.is_named !== false,
    n: fp.messages || 0,
    days: fp.active_days || 0,
    months: countNonZero(monthly),
    streak: typeof fp.longest_streak === 'number' ? fp.longest_streak : null,
    hour: typeof fp.peak_hour === 'number' ? fp.peak_hour : null,
    wd: weekdayOfDayArray(fp.messages_by_day || null),
    monthly,
    daySeries,
    voice,
    verb: verbOfVoice(voice),
    id: iden.archetype ? iden.archetype.replace(/^The\s+/i, '') : 'Silent Observer',
    id2: null,
    tagline: iden.tagline || null,
    reasons: Array.isArray(iden.reasons) ? iden.reasons : [],
    ev,
    stand,
    rank: typeof fp.rank === 'number' ? fp.rank : null,
    totalMembers: fp.total_active_members || null,
    percentileLabel: fp.percentile_label || null,
    inTop10: !!fp.in_top_10,
    nightOwl: typeof fp.night_owl_pct === 'number' ? fp.night_owl_pct : null,
    earlyBird: typeof fp.early_bird_pct === 'number' ? fp.early_bird_pct : null,
    linksShared: fp.links_shared || 0,
    githubLinks: fp.github_links || 0,
    mediaShared: fp.media_shared || 0,
    editedMessages: fp.edited_messages || 0,
    chatRevivals: fp.chat_revivals || 0,
    busiestMonth: fp.busiest_month || null,
    mate: topMate ? topMate.name : null,
    exch: topMate ? (topMate.back_and_forths || 0) : null,
    mateInfo: topMate
      ? {
          isMutual: !!topMate.is_mutual,
          mentions: typeof topMate.mentions === 'number' ? topMate.mentions : null,
          scorePct: top3Full.length ? top3Full[0].scorePct : null,
        }
      : null,
    top3Full,
    circle: top3Full.map((x) => x.name),
    quiz,
    tl,
    standoutMoments,
    flexStats: Array.isArray(flex.headline_stats) && flex.headline_stats.length
      ? flex.headline_stats.map((s) => [s.value, s.label])
      : null,
    // invented-in-demo fields: not in real data -> slides auto-hide
    topTopic: null,
    discussionStyle: null,
    helpfulness: null,
    curiosity: null,
    firstMessage,
    lastMessage,
    comeback: null,
    biggestDiscussion: null,
    mostSharedResource: null,
    projectMilestone,
    summary: iden.tagline || iden.archetype || null,
    weekendPct: weekendPctOfDayArray(daySeries),
    yoy,
  };
}

// ---------- global mapper ----------
export function mapGlobalData(g) {
  const c = (g && g.ch1_community) || {};
  const dna = c.cultural_dna || {};
  return {
    msgs: c.total_messages || 0,
    members: c.active_members || 0,
    media: c.media_shared || 0,
    links: c.links_shared || 0,
    githubLinks: c.github_links || 0,
    edited: c.edited_messages || 0,
    activeDays: c.active_days || 0,
    peakHour: typeof c.peak_hour === 'number' ? c.peak_hour : null,
    peakHourLabel: c.peak_hour_label || null,
    day: c.loudest_day ? prettyDate(c.loudest_day.date) : null,
    dayN: c.loudest_day ? c.loudest_day.count : null,
    month: c.loudest_month ? c.loudest_month.month : null,
    loudestMonthInfo: c.loudest_month || null,
    loudestDayInfo: c.loudest_day || null,
    monthlySeries: Array.isArray(c.messages_by_month) ? c.messages_by_month : [],
    explosions: Array.isArray(c.explosions) ? c.explosions : [],
    firstMessage2026: c.first_message_of_2026 || null,
    groupNames: Array.isArray(c.group_name_history) ? c.group_name_history : [],
    cultural: {
      topEmojis: dna.top_emojis || [],
      topSlang: dna.top_slang || [],
      topDomains: dna.top_domains || [],
      aiModels: dna.ai_models || [],
    },
    hallOfFame: Array.isArray(g && g.ch3_hall_of_fame) ? g.ch3_hall_of_fame : [],
    top10: Array.isArray(g && g.ch3_top10) ? g.ch3_top10 : [],
    topTopic: null,
    topTopicCount: null,
    topTopicMore: [],
    topMembers: [],
    lastYear: (g && g.__lyCommunity) || null,
  };
}
