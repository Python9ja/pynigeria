// lib/parse/parseChat.js
// Pure JavaScript (no DOM, no React). Safe to run inside a Web Worker or in Node tests.
//
// Typical use (inside the worker):
//   const fmt = detectFormat(firstLines);          // show to admin; admin confirms dateOrder
//   const parser = createParser({ dateOrder: fmt.dateOrder, onRecord: (r) => analyse(r) });
//   for await (const line of readLines(file.stream())) parser.push(line);
//   const stats = parser.end();                    // reconciliation numbers for the review screen
//
// PRIVACY: records contain message text only for the instant onRecord runs.
// The analyser must count what it needs and discard the record. Never store records.

import {
  HEADERS, INVISIBLES, SPACE_LIKE, MEDIA_OMITTED, ATTACHED, FILE_ATTACHED, DELETED,
  EDITED_SUFFIX, POLL, SYSTEM_RULES, SYSTEM_WITH_COLON, mediaTypeFromWord, mediaTypeFromFilename,
} from './patterns.js';

/**
 * @typedef {Object} MessageRecord
 * @property {'message'} type
 * @property {number} line            1-based line number of the message's first line (for spot-checks)
 * @property {number} ts              epoch ms (see utcOffsetMinutes)
 * @property {string} date            'YYYY-MM-DD' wall-clock date as written in the export
 * @property {string} month           'YYYY-MM'
 * @property {number} hour            0-23 wall-clock hour
 * @property {string} sender          cleaned display string (name or phone as exported)
 * @property {string} senderKey       phone => '+digits'; name => lowercased. Used for matching.
 * @property {'text'|'media'|'deleted'|'poll'|'empty'} kind
 * @property {string} [mediaType]     'image'|'video'|'audio'|'sticker'|'document'|'media'
 * @property {string} text            '' unless kind is 'text' (or a media caption)
 * @property {boolean} edited
 *
 * @typedef {Object} SystemRecord
 * @property {'system'} type
 * @property {number} line
 * @property {number} ts
 * @property {string} date
 * @property {string} month
 * @property {number} hour
 * @property {string} event           join|left|added|removed|subject|icon|description|settings|pinned|number_change|encryption|other
 * @property {string|null} [member]   who the event is about (join/left/added/removed/number_change)
 * @property {string|null} [by]       who did it (added/removed)
 */

const pad = (n) => String(n).padStart(2, '0');
const fullYear = (y) => (y < 100 ? 2000 + y : y);
const clean = (s) => s.replace(INVISIBLES, '').replace(SPACE_LIKE, ' ');

/** Try every known header pattern. Returns raw numbers or null. */
export function matchHeader(line) {
  for (const h of HEADERS) {
    const m = h.re.exec(line);
    if (m) {
      return {
        style: h.name,
        a: +m[1], b: +m[2], year: +m[3],
        hour: +m[4], minute: +m[5], second: m[6] ? +m[6] : 0,
        ampm: m[7] ? m[7].replace(/[\s.]/g, '').toLowerCase() : null,
        rest: m[8],
      };
    }
  }
  return null;
}

/**
 * Look at the first lines of a file and report what it found. The admin must still confirm
 * dateOrder on screen. If dateOrder is 'ambiguous' or 'conflict', force a manual choice.
 * @param {string[]} lines
 */
export function detectFormat(lines) {
  let maxA = 0, maxB = 0, n = 0, style = null, hour12 = false;
  const seq = [];
  for (const raw of lines) {
    const h = matchHeader(clean(raw));
    if (!h) continue;
    n++;
    style ??= h.style;
    if (h.ampm) hour12 = true;
    if (h.a > maxA) maxA = h.a;
    if (h.b > maxB) maxB = h.b;
    seq.push([h.a, h.b, fullYear(h.year)]);
  }
  if (!n) return { found: false };

  const inversions = (order) => {
    let count = 0, prev = -Infinity;
    for (const [a, b, y] of seq) {
      const [d, m] = order === 'DMY' ? [a, b] : [b, a];
      if (m > 12) return Infinity; // impossible under this reading
      const key = y * 10000 + m * 100 + d;
      if (key < prev) count++;
      prev = key;
    }
    return count;
  };
  const dmy = inversions('DMY');
  const mdy = inversions('MDY');

  let dateOrder = 'ambiguous';
  if (maxA > 12 && maxB > 12) dateOrder = 'conflict'; // mixed formats in one file
  else if (maxA > 12) dateOrder = 'DMY';              // first number can only be a day
  else if (maxB > 12) dateOrder = 'MDY';              // second number can only be a day
  else if (dmy < mdy) dateOrder = 'DMY';              // all numbers <= 12: use chronological order
  else if (mdy < dmy) dateOrder = 'MDY';

  return {
    found: true, style, hour12, dateOrder, headerCount: n,
    evidence: { maxFirstNumber: maxA, maxSecondNumber: maxB, inversionsDMY: dmy, inversionsMDY: mdy },
  };
}

function buildTime(h, dateOrder, utcOffsetMinutes) {
  const [day, month] = dateOrder === 'DMY' ? [h.a, h.b] : [h.b, h.a];
  let hour = h.hour;
  if (h.ampm === 'pm' && hour < 12) hour += 12;
  if (h.ampm === 'am' && hour === 12) hour = 0;
  const year = fullYear(h.year);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || h.minute > 59 || h.second > 59) return null;
  const wall = Date.UTC(year, month - 1, day, hour, h.minute, h.second);
  if (new Date(wall).getUTCDate() !== day) return null; // e.g. 31 Feb
  return {
    ts: wall - utcOffsetMinutes * 60000,
    date: `${year}-${pad(month)}-${pad(day)}`,
    month: `${year}-${pad(month)}`,
    hour,
  };
}

const PHONE = /^\+?\d[\d\s().\-]{6,}$/;

/** Cleaned display name plus a key that is stable across formatting differences. */
export function normaliseSender(raw) {
  const sender = clean(raw).replace(/\s+/g, ' ').trim().replace(/^~\s*/, '');
  if (PHONE.test(sender)) {
    const digits = sender.replace(/\D/g, '');
    return { sender, senderKey: sender.startsWith('+') ? `+${digits}` : digits };
  }
  return { sender, senderKey: sender.normalize('NFC').toLowerCase() };
}

function classifyBody(raw) {
  let text = raw.trim();
  let edited = false;
  if (EDITED_SUFFIX.test(text)) { edited = true; text = text.replace(EDITED_SUFFIX, '').trim(); }
  if (DELETED.test(text)) return { kind: 'deleted', text: '', edited: false };
  let m;
  if ((m = MEDIA_OMITTED.exec(text))) return { kind: 'media', mediaType: mediaTypeFromWord(m[1]), text: '', edited };
  if ((m = ATTACHED.exec(text))) return { kind: 'media', mediaType: mediaTypeFromFilename(m[1]), text: '', edited };
  const nl = text.indexOf('\n');
  const first = nl === -1 ? text : text.slice(0, nl);
  if (FILE_ATTACHED.test(first)) {
    return { kind: 'media', mediaType: 'document', text: nl === -1 ? '' : text.slice(nl + 1).trim(), edited };
  }
  if (POLL.test(text)) return { kind: 'poll', text: '', edited }; // poll content is dropped on purpose
  if (text === '' || text === 'null') return { kind: 'empty', text: '', edited };
  return { kind: 'text', text, edited };
}

function classifySystem(rest) {
  for (const rule of SYSTEM_RULES) {
    const m = rule.re.exec(rest);
    if (m) return { event: rule.type, ...(rule.pick ? rule.pick(m) : {}) };
  }
  return { event: 'other' };
}

/**
 * Create a streaming parser.
 * @param {{ dateOrder: 'DMY'|'MDY', utcOffsetMinutes?: number, onRecord: (r: MessageRecord|SystemRecord) => void }} opts
 *   utcOffsetMinutes: the exporting phone's UTC offset. Default 60 (Nigeria, no daylight saving).
 *   WhatsApp writes times in the exporting phone's time zone, so the admin should confirm it.
 */
export function createParser({ dateOrder, utcOffsetMinutes = 60, onRecord }) {
  if (dateOrder !== 'DMY' && dateOrder !== 'MDY') {
    throw new Error("dateOrder must be 'DMY' or 'MDY'. Run detectFormat() and let the admin confirm it.");
  }
  // Reconciliation: lines === headers + continuationLines + orphanLines
  //                 headers === messages + system
  const stats = {
    lines: 0, headers: 0, messages: 0, system: 0,
    continuationLines: 0, orphanLines: 0, invalidDates: 0,
    // Small backwards steps are normal (late delivery). A step of more than a day suggests the
    // wrong dateOrder or two exports merged: the review screen should warn when outOfOrderOverDay > 0.
    outOfOrder: 0, outOfOrderOverDay: 0, maxBackwardMinutes: 0,
    kinds: { text: 0, media: 0, deleted: 0, poll: 0, empty: 0 },
    mediaTypes: {}, systemEvents: {}, edited: 0,
    firstDate: null, lastDate: null,
  };
  let pending = null;
  let lastTs = -Infinity;

  function flush() {
    if (!pending) return;
    const p = pending;
    pending = null;
    const base = { line: p.line, ts: p.time.ts, date: p.time.date, month: p.time.month, hour: p.time.hour };

    if (p.time.ts < lastTs) {
      const back = (lastTs - p.time.ts) / 60000;
      stats.outOfOrder++;
      if (back > 1440) stats.outOfOrderOverDay++;
      if (back > stats.maxBackwardMinutes) stats.maxBackwardMinutes = Math.round(back);
    }
    lastTs = Math.max(lastTs, p.time.ts);
    if (!stats.firstDate || base.date < stats.firstDate) stats.firstDate = base.date;
    if (!stats.lastDate || base.date > stats.lastDate) stats.lastDate = base.date;

    const i = p.rest.indexOf(': ');
    const isMessage = i !== -1 && !SYSTEM_WITH_COLON.test(p.rest.slice(0, i));

    if (isMessage) {
      const { sender, senderKey } = normaliseSender(p.rest.slice(0, i));
      const body = classifyBody([p.rest.slice(i + 2), ...p.lines.slice(1)].join('\n'));
      stats.messages++;
      stats.kinds[body.kind]++;
      if (body.mediaType) stats.mediaTypes[body.mediaType] = (stats.mediaTypes[body.mediaType] || 0) + 1;
      if (body.edited) stats.edited++;
      onRecord({ type: 'message', ...base, sender, senderKey, ...body });
    } else {
      const sys = classifySystem(p.rest.trim());
      stats.system++;
      stats.systemEvents[sys.event] = (stats.systemEvents[sys.event] || 0) + 1;
      onRecord({ type: 'system', ...base, ...sys });
    }
  }

  return {
    stats,
    /** Feed one line (no newline characters). */
    push(rawLine) {
      stats.lines++;
      const line = clean(rawLine.replace(/\r$/, ''));
      const h = matchHeader(line);
      if (h) {
        const time = buildTime(h, dateOrder, utcOffsetMinutes);
        if (time) {
          flush();
          stats.headers++;
          pending = { line: stats.lines, time, rest: h.rest, lines: [h.rest] };
          return;
        }
        stats.invalidDates++; // looks like a header but is not a real date: treat as text
      }
      if (pending) { pending.lines.push(line); stats.continuationLines++; }
      else stats.orphanLines++;
    },
    /** Call once after the last line. Returns the stats object. */
    end() { flush(); return stats; },
  };
}

/** Split a whole string into lines (for small inputs and tests). */
export function splitLines(text) {
  const lines = text.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop(); // final newline is not a line
  return lines;
}

/**
 * Read a ReadableStream<Uint8Array> (e.g. file.stream()) line by line without loading the file.
 * @param {ReadableStream<Uint8Array>} stream
 */
export async function* readLines(stream) {
  const reader = stream.pipeThrough(new TextDecoderStream('utf-8')).getReader();
  let buf = '';
  let first = true;
  for (;;) {
    const { value, done } = await reader.read();
    if (value) {
      buf += value;
      if (first) { buf = buf.replace(/^\ufeff/, ''); first = false; }
      let nl;
      while ((nl = buf.indexOf('\n')) !== -1) {
        yield buf.slice(0, nl);
        buf = buf.slice(nl + 1);
      }
    }
    if (done) break;
  }
  if (buf) yield buf;
}

/** Convenience for tests and small files: parse a whole string and return all records. */
export function parseText(text, { dateOrder, utcOffsetMinutes } = {}) {
  const lines = splitLines(text);
  const fmt = detectFormat(lines);
  const records = [];
  const parser = createParser({
    dateOrder: dateOrder ?? fmt.dateOrder,
    utcOffsetMinutes,
    onRecord: (r) => records.push(r),
  });
  for (const l of lines) parser.push(l);
  return { records, stats: parser.end(), format: fmt };
}
