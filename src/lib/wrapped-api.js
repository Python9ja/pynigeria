const SALT = "p9ja-wrapped-2026";
const BASE_URL = "https://raw.githubusercontent.com/NewGenesis04/Python-9ja-Wrapped-2026/main/dist_data";

export const DEMO_HASH = "demo";
// SHA-256 of "p9ja-wrapped-2026:2348000002026" (0800 000 2026)
export const DEMO_PHONE_HASH = "8ad1d6f73eac238522a8301465168886e6ee8ea02ca83b2dccc77b2b6e867601";

export function isDemoHash(hash) {
  return hash === DEMO_HASH || hash === DEMO_PHONE_HASH;
}

function buildDemoDaySeries() {
  const days = [];
  for (let i = 0; i < 365; i++) {
    // Deterministic realistic activity pattern with quiet stretches and bursts
    const wave = Math.sin(i * 0.19) + Math.cos(i * 0.07);
    const hash = (i * 2654435761) % 100;
    if (hash < 34) {
      days.push(0);
    } else if (i === 72 || i === 198 || i === 311) {
      days.push(44 + (i % 14));
    } else if (wave > 0.85 && hash > 68) {
      days.push(14 + (hash % 18));
    } else {
      days.push(1 + (hash % 9));
    }
  }
  return days;
}

function buildDemoMemberRaw() {
  const daySeries = buildDemoDaySeries();
  return {
    id: "demo",
    display_name: "Chidi (Demo)",
    is_named: true,
    ch2_footprint: {
      messages: 1842,
      active_days: 214,
      longest_streak: 19,
      peak_hour: 20,
      rank: 14,
      total_active_members: 450,
      percentile_label: "Top 4% of active members",
      in_top_10: false,
      night_owl_pct: 14,
      early_bird_pct: 4,
      links_shared: 63,
      github_links: 24,
      media_shared: 148,
      edited_messages: 52,
      chat_revivals: 11,
      busiest_month: "September",
      messages_by_month: [118, 132, 165, 140, 158, 129, 174, 162, 241, 155, 148, 120],
      messages_by_day: daySeries,
    },
    ch2_chat_mate: {
      top_mate: {
        name: "Tunde Py",
        back_and_forths: 96,
        mentions: 19,
        is_mutual: true,
      },
      top_3: [
        { name: "Tunde Py", back_and_forths: 96, mentions: 19, score_pct: 100 },
        { name: "Zainab Dev", back_and_forths: 74, mentions: 12, score_pct: 77 },
        { name: "Kemi FastAPI", back_and_forths: 41, mentions: 8, score_pct: 43 },
      ],
      quiz_ready: true,
      quiz_options: [
        { name: "Zainab Dev", is_top1: false, rank: 2, score_pct: 77 },
        { name: "Tunde Py", is_top1: true, rank: 1, score_pct: 100 },
        { name: "Kemi FastAPI", is_top1: false, rank: 3, score_pct: 43 },
        { name: "Seyi Async", is_top1: false, rank: 4, score_pct: 29 },
      ],
    },
    ch3_identity: {
      archetype: "The Midnight Debugger",
      tagline: "Shows up with receipts, ships in silence, and always has a FastAPI snippet ready.",
      reasons: [
        "Shared 24 GitHub repos and 63 technical links across the year.",
        "Revived 11 quiet threads when the group went radio-silent.",
        "Kept a 19-day streak alive right through September's hackathon rush.",
      ],
    },
    ch4_timeline: {
      day_one: {
        date: "2026-01-01",
        time: "00:14",
        text: "Happy New Year Python 9ja!! 2026 we ship clean code and zero prod bugs 😂🐍",
      },
      standout_moments: [
        {
          type: "project",
          date: "2026-05-19",
          label: "Shipped a project",
          text: "Just dropped my open-source Naija bank-statement parser in Python — PRs welcome!",
          url: "https://github.com/pythonnigeria",
        },
        {
          type: "milestone",
          date: "2026-12-14",
          label: "Final chapter",
          text: "See you all at PyCon Nigeria 2027 — this group carried my year fr.",
          url: null,
        },
      ],
    },
    ch5_flex_card: {
      headline_stats: [
        { value: "#14 of 450", label: "Rank" },
        { value: "1,842", label: "Messages" },
        { value: "214", label: "Active days" },
        { value: "Tunde Py", label: "Chat mate" },
      ],
    },
    yoy: {
      messages: 1120,
      percentile: 9,
      activeDays: 146,
      msgsPerDay: 7.7,
      longestStreak: 11,
      weekendPct: 28,
      nightOwlPct: 11,
      earlyBirdPct: 3,
      favoriteEmoji: "🐍",
      conversationStarters: 34,
      avgResponseMinutes: 6,
    },
  };
}

/**
 * Normalize Nigerian phone numbers to 234XXXXXXXXXX format
 */
export function normalizePhone(raw) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = "234" + digits.slice(1);
  } else if (digits.length === 14 && digits.startsWith("2340")) {
    digits = "234" + digits.slice(4);
  }
  return digits;
}

/**
 * Compute SHA-256 hash of phone number with salt
 */
export async function phoneToHash(rawPhone, salt = SALT) {
  const digits = normalizePhone(rawPhone);
  const data = new TextEncoder().encode(`${salt}:${digits}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Fetch global data (community stats)
 */
let yoyCache = null;
async function fetchYoYData() {
  if (yoyCache !== null) return yoyCache;
  try {
    let res = await fetch(`${BASE_URL}/yoy.json`);
    if (!res.ok) res = await fetch("/yoy.json");
    yoyCache = res.ok ? await res.json() : null;
  } catch {
    yoyCache = null;
  }
  return yoyCache;
}

export async function fetchGlobalData() {
  const res = await fetch(`${BASE_URL}/global.json`);
  if (!res.ok) {
    console.error("Failed to fetch global data");
    throw new Error("Network error");
  }
  const data = await res.json();
  const yoyMap = await fetchYoYData();
  if (yoyMap && yoyMap.__community) data.__lyCommunity = yoyMap.__community;
  return data;
}

/**
 * Fetch member data by hash
 */
export async function fetchMemberData(hash) {
  if (isDemoHash(hash)) {
    return buildDemoMemberRaw();
  }
  const res = await fetch(`${BASE_URL}/members/${hash}.json`);
  if (res.status === 404) {
    return null; // Silent observer case
  }
  if (!res.ok) {
    console.error("Failed to fetch member data");
    throw new Error("Network error");
  }
  const data = await res.json();
  const yoyMap = await fetchYoYData();
  if (yoyMap) data.yoy = yoyMap[hash] || null;
  return data;
}
