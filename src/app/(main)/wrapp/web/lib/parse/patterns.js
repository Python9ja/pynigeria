// lib/parse/patterns.js
// All WhatsApp-format knowledge lives in this file. WhatsApp wording changes by
// phone, OS version and language. When an export does not parse, add or adjust a
// pattern HERE, then add a fixture line to tests/parseChat.test.js.

/** Invisible direction marks WhatsApp inserts (LRM, RLM, embeddings, isolates, BOM). */
export const INVISIBLES = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;

/** Space-like characters turned into a normal space (U+202F before AM/PM, NBSP, thin space). */
export const SPACE_LIKE = /[\u202f\u00a0\u2009]/g;

const DATE = String.raw`(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})`;
const TIME = String.raw`(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s?([AaPp]\.?\s?[Mm]\.?)?`;

/**
 * Line-start patterns. Capture groups for both:
 * 1 a, 2 b, 3 year, 4 hour, 5 minute, 6 second?, 7 am/pm?, 8 rest of line.
 * (a, b) are day/month in an order that is decided later (see detectFormat).
 */
export const HEADERS = [
  // Android: 1/1/25, 12:02 AM - Sender: text     or   01/01/2025, 00:02 - Sender: text
  { name: 'dash', re: new RegExp(String.raw`^[\u200e\u200f]?${DATE},?\s+${TIME}\s+-\s+(.*)$`) },
  // iOS: [01/01/2025, 00:02:15] Sender: text
  { name: 'bracket', re: new RegExp(String.raw`^[\u200e\u200f]?\[${DATE},?\s+${TIME}\]\s+(.*)$`) },
];

// ---------- Message bodies ----------

export const MEDIA_OMITTED =
  /^<?\s*(media|image|video|audio|voice message|sticker|gif|document|contact card)\s+omitted\s*>?$/i;
export const ATTACHED = /^<attached:\s*(.+?)>$/i; // iOS exports that include media
export const FILE_ATTACHED = /\(file attached\)\s*$/i; // Android: "report.pdf (file attached)"
export const DELETED = /^(this message was deleted|you deleted this message)\.?$/i;
export const EDITED_SUFFIX = /\s*<This message was edited>\s*$/i;
export const POLL = /^POLL:/i;

/** Map the word in "<X omitted>" or an attached filename to a media type. */
export function mediaTypeFromWord(word) {
  const w = word.toLowerCase();
  if (w === 'image') return 'image';
  if (w === 'video' || w === 'gif') return 'video';
  if (w === 'audio' || w === 'voice message') return 'audio';
  if (w === 'sticker') return 'sticker';
  if (w === 'document' || w === 'contact card') return 'document';
  return 'media'; // "<Media omitted>" does not say which kind
}

export function mediaTypeFromFilename(name) {
  const n = name.toUpperCase();
  if (/STICKER/.test(n)) return 'sticker';
  if (/PHOTO|IMG|\.(JPG|JPEG|PNG|WEBP)$/.test(n)) return 'image';
  if (/VIDEO|VID|\.(MP4|MOV|3GP)$/.test(n)) return 'video';
  if (/AUDIO|PTT|\.(OPUS|M4A|MP3|OGG|AAC)$/.test(n)) return 'audio';
  return 'document';
}

// ---------- System lines (no "Sender: " part) ----------
// Checked in order, first match wins. Each rule returns the fields it can extract.
// `member` = the person the event is about, `by` = who did it.

const clean = (s) => (s ? s.trim() : null);

export const SYSTEM_RULES = [
  { type: 'encryption', re: /end-to-end encrypted/i },
  { type: 'subject', re: /changed the (?:group )?(?:subject|name)|changed this group's name|renamed this group|created group/i },
  { type: 'icon', re: /changed this group's icon|changed the group icon|deleted this group's icon/i },
  { type: 'description', re: /changed the group description|changed the description/i },
  { type: 'settings', re: /changed this group's settings|changed the group settings|changed this group's permissions|^only admins can message this group/i },
  { type: 'pinned', re: /pinned a message$/i },
  {
    type: 'number_change',
    re: /^(.*?) changed their phone number|^(.*?) changed to (.+)$/i,
    pick: (m) => ({ member: clean(m[1] || m[2]) }),
  },
  {
    type: 'join',
    re: /^(.*?)\s*joined (?:using .*|from the community|via .*)$|^(.*?)\s*joined$/i,
    pick: (m) => ({ member: memberOrNull(m[1] ?? m[2]) }),
  },
  { type: 'left', re: /^(.*?)\s*left$/i, pick: (m) => ({ member: memberOrNull(m[1]) }) },
  { type: 'added', re: /^(.*?)\s*was added$/i, pick: (m) => ({ member: memberOrNull(m[1]), by: null }) },
  { type: 'removed', re: /^(.*?) removed (.+)$/i, pick: (m) => ({ by: clean(m[1]), member: clean(m[2]) }) },
  { type: 'added', re: /^(.*?) added (.+)$/i, pick: (m) => ({ by: clean(m[1]), member: clean(m[2]) }) },
];

function memberOrNull(s) {
  const v = clean(s);
  if (!v || /^a member$/i.test(v)) return null; // WhatsApp sometimes hides who joined
  return v;
}

/**
 * Some system lines contain ": " (for example a group renamed to "Devs: 2026").
 * If a line matches one of these, it is NOT a message even though it has ": ".
 */
export const SYSTEM_WITH_COLON = /changed the (?:group )?(?:subject|name)|changed this group's name|created group|changed the group description/i;
