// tests/parseChat.test.js
// SYNTHETIC fixtures only. Never paste a real chat, real names or real numbers into this file.
import { describe, it, expect } from 'vitest';
import { detectFormat, createParser, parseText, readLines, splitLines } from '../lib/parse/parseChat.js';

const NNBSP = '\u202f'; // narrow no-break space WhatsApp puts before AM/PM
const LRM = '\u200e';
const FSI = '\u2068';
const PDI = '\u2069';

// Android, month/day/2-digit-year, 12-hour (the style seen in the Python9ja export)
const ANDROID_MDY = [
  `1/1/25, 12:02${NNBSP}AM - Ada(dev): Happy new year`,
  `1/1/25, 12:05${NNBSP}PM - +234 800 000 0001: <Media omitted>`,
  `1/13/25, 1:07${NNBSP}PM - Ada(dev): This message was deleted`,
  `1/13/25, 1:08${NNBSP}PM - Tunde: fixed it <This message was edited>`,
  `1/13/25, 1:09${NNBSP}PM - Tunde: hello ${FSI}@Ada(dev)${PDI} see this`,
  `1/13/25, 1:10${NNBSP}PM - Tunde: line one`,
  `line two`,
  ``,
  `line four`,
].join('\n') + '\n';

describe('detectFormat', () => {
  it('detects month-first when the second number exceeds 12', () => {
    const f = detectFormat(splitLines(ANDROID_MDY));
    expect(f).toMatchObject({ found: true, style: 'dash', hour12: true, dateOrder: 'MDY' });
  });

  it('detects day-first when the first number exceeds 12', () => {
    const f = detectFormat(['13/01/2025, 21:05 - Ada: hi']);
    expect(f).toMatchObject({ dateOrder: 'DMY', hour12: false });
  });

  it('uses chronological order when every number is 12 or less', () => {
    // Read as D/M: 2 Mar, 3 Feb  => goes backwards. Read as M/D: 3 Feb, 2 Mar => forwards.
    const f = detectFormat(['3/2/25, 9:00 AM - A: x', '2/3/25, 9:00 AM - A: y']);
    expect(f.dateOrder).toBe('DMY'); // 3 Feb then 2 Mar is chronological as D/M
    const g = detectFormat(['2/3/25, 9:00 AM - A: x', '3/2/25, 9:00 AM - A: y']);
    expect(g.dateOrder).toBe('MDY');
  });

  it('stays ambiguous when nothing decides, and the parser refuses to guess', () => {
    const f = detectFormat(['1/1/25, 9:00 AM - A: x']);
    expect(f.dateOrder).toBe('ambiguous');
    expect(() => createParser({ dateOrder: f.dateOrder, onRecord() {} })).toThrow(/dateOrder/);
  });

  it('flags mixed formats', () => {
    const f = detectFormat(['13/1/25, 9:00 AM - A: x', '1/13/25, 9:00 AM - A: y']);
    expect(f.dateOrder).toBe('conflict');
  });

  it('reports nothing for a file that is not a chat', () => {
    expect(detectFormat(['hello', 'world']).found).toBe(false);
  });
});

describe('Android, month-first, 12-hour', () => {
  const { records, stats } = parseText(ANDROID_MDY);
  const msgs = records.filter((r) => r.type === 'message');

  it('converts 12-hour times correctly (12 AM is 0, 12 PM is 12)', () => {
    expect(records[0]).toMatchObject({ date: '2025-01-01', month: '2025-01', hour: 0 });
    expect(records[1]).toMatchObject({ hour: 12 });
    expect(records[2]).toMatchObject({ date: '2025-01-13', hour: 13 });
  });

  it('applies the UTC offset (default +60 minutes)', () => {
    // 2025-01-01 00:02 at UTC+1 is 2024-12-31 23:02 UTC
    expect(new Date(records[0].ts).toISOString()).toBe('2024-12-31T23:02:00.000Z');
  });

  it('classifies media, deleted and edited messages', () => {
    expect(msgs[1]).toMatchObject({ kind: 'media', mediaType: 'media', text: '' });
    expect(msgs[2]).toMatchObject({ kind: 'deleted', text: '' });
    expect(msgs[3]).toMatchObject({ kind: 'text', text: 'fixed it', edited: true });
  });

  it('removes invisible mention marks', () => {
    expect(msgs[4].text).toBe('hello @Ada(dev) see this');
  });

  it('joins multi-line messages, keeping the blank line', () => {
    expect(msgs[5].text).toBe('line one\nline two\n\nline four');
  });

  it('reconciles line counts', () => {
    expect(stats.lines).toBe(stats.headers + stats.continuationLines + stats.orphanLines);
    expect(stats.headers).toBe(stats.messages + stats.system);
    expect(stats.firstDate).toBe('2025-01-01');
    expect(stats.lastDate).toBe('2025-01-13');
    expect(stats.outOfOrder).toBe(0);
  });
});

describe('order sanity check', () => {
  it('tolerates small backwards steps but flags a jump of more than a day', () => {
    const small = parseText('1/14/25, 9:30 AM - A: x\n1/14/25, 9:10 AM - A: y\n', { dateOrder: 'MDY' });
    expect(small.stats).toMatchObject({ outOfOrder: 1, outOfOrderOverDay: 0, maxBackwardMinutes: 20 });
    // Same text read with the wrong date order jumps back weeks
    const wrong = parseText('2/3/25, 9:00 AM - A: x\n3/2/25, 9:00 AM - A: y\n', { dateOrder: 'DMY' });
    expect(wrong.stats.outOfOrderOverDay).toBe(1);
  });
});

describe('Android, day-first, 24-hour', () => {
  it('parses 24-hour times', () => {
    const { records } = parseText('13/01/2025, 21:05 - Ada: hi\n14/01/2025, 00:10 - Ada: late\n');
    expect(records[0]).toMatchObject({ date: '2025-01-13', hour: 21, kind: 'text' });
    expect(records[1]).toMatchObject({ date: '2025-01-14', hour: 0 });
  });

  it('treats an impossible date as text, not a new message', () => {
    const { records, stats } = parseText('13/01/2025, 21:05 - Ada: see\n31/02/2025, 10:00 - looks like a header\n', {
      dateOrder: 'DMY',
    });
    expect(records).toHaveLength(1);
    expect(records[0].text).toContain('looks like a header');
    expect(stats.invalidDates).toBe(1);
  });
});

describe('iOS style', () => {
  const ios = [
    `${LRM}[13/01/2025, 21:05:30] Ada: hi there`,
    `${LRM}[13/01/2025, 21:06:10] Ada: ${LRM}image omitted`,
    `${LRM}[13/01/2025, 21:07:00] Ada: ${LRM}<attached: 00000012-PHOTO-2025-01-13-21-07-00.jpg>`,
    `${LRM}[13/01/2025, 21:08:00] Ada: ${LRM}<attached: 00000013-AUDIO-2025-01-13.opus>`,
  ].join('\n');
  const { records, format } = parseText(ios);

  it('detects the bracket style and parses seconds', () => {
    expect(format.style).toBe('bracket');
    expect(records[0]).toMatchObject({ kind: 'text', text: 'hi there', hour: 21 });
  });

  it('recognises localised placeholders and attached files', () => {
    expect(records[1]).toMatchObject({ kind: 'media', mediaType: 'image' });
    expect(records[2]).toMatchObject({ kind: 'media', mediaType: 'image' });
    expect(records[3]).toMatchObject({ kind: 'media', mediaType: 'audio' });
  });
});

describe('other message kinds', () => {
  const lines = [
    `1/14/25, 9:00${NNBSP}AM - Ada: Contacts.vcf (file attached)`,
    `1/14/25, 9:01${NNBSP}AM - Ada: POLL:`,
    `OPTION: secret option text`,
    `1/14/25, 9:02${NNBSP}AM - Ada: null`,
    `1/14/25, 9:03${NNBSP}AM - Ada: You deleted this message`,
  ].join('\n');
  const { records } = parseText(lines, { dateOrder: 'MDY' });

  it('handles files, polls, null and own deletions', () => {
    expect(records[0]).toMatchObject({ kind: 'media', mediaType: 'document' });
    expect(records[1]).toMatchObject({ kind: 'poll', text: '' }); // poll text is dropped on purpose
    expect(records[2]).toMatchObject({ kind: 'empty' });
    expect(records[3]).toMatchObject({ kind: 'deleted' });
  });
});

describe('senders', () => {
  it('gives the same key to phone numbers however they are formatted', () => {
    const { records } = parseText(
      `1/14/25, 9:00${NNBSP}AM - +234 800 000 0001: a\n1/14/25, 9:01${NNBSP}AM - +2348000000001: b\n`,
      { dateOrder: 'MDY' },
    );
    expect(records[0].senderKey).toBe('+2348000000001');
    expect(records[1].senderKey).toBe('+2348000000001');
  });

  it('keeps emoji and brackets in names, and lowercases the key', () => {
    const { records } = parseText(`1/14/25, 9:00${NNBSP}AM - Ada🤞(Dev): a\n`, { dateOrder: 'MDY' });
    expect(records[0].sender).toBe('Ada🤞(Dev)');
    expect(records[0].senderKey).toBe('ada🤞(dev)');
  });
});

describe('system lines', () => {
  const sys = (text) => parseText(`1/14/25, 9:00${NNBSP}AM - ${text}\n`, { dateOrder: 'MDY' }).records[0];

  it('reads who joined, left, was added and was removed', () => {
    expect(sys('+234 800 000 0001 joined using a group link.')).toMatchObject({ type: 'system', event: 'join', member: '+234 800 000 0001' });
    expect(sys('+234 800 000 0002 joined from the community')).toMatchObject({ event: 'join', member: '+234 800 000 0002' });
    expect(sys('A member joined from the community')).toMatchObject({ event: 'join', member: null });
    expect(sys('+234 800 000 0003 left')).toMatchObject({ event: 'left', member: '+234 800 000 0003' });
    expect(sys('+234 800 000 0004 was added')).toMatchObject({ event: 'added', member: '+234 800 000 0004' });
    expect(sys('Ada added Tunde')).toMatchObject({ event: 'added', by: 'Ada', member: 'Tunde' });
    expect(sys('Ada removed +234 800 000 0005')).toMatchObject({ event: 'removed', by: 'Ada', member: '+234 800 000 0005' });
  });

  it('labels group changes', () => {
    expect(sys("Ada changed this group's icon").event).toBe('icon');
    expect(sys("Ada changed this group's settings to allow only admins to send messages").event).toBe('settings');
    expect(sys('Only admins can message this group').event).toBe('settings');
    expect(sys('Ada pinned a message').event).toBe('pinned');
    expect(sys('+234 800 000 0006 changed to +234 800 000 0007').event).toBe('number_change');
    expect(sys('Messages and calls are end-to-end encrypted. Only people in this chat can read them.').event).toBe('encryption');
  });

  it('does not mistake a renamed group containing ": " for a message', () => {
    const r = sys('Ada changed the subject from "Devs: 2025" to "Devs: 2026"');
    expect(r).toMatchObject({ type: 'system', event: 'subject' });
  });

  it('files unknown lines as "other" instead of failing', () => {
    expect(sys('Group video call started')).toMatchObject({ type: 'system', event: 'other' });
  });
});

describe('streaming reader', () => {
  it('reads lines from a stream, handles a BOM and a missing final newline', async () => {
    const blob = new Blob(['\ufeffone\r\ntwo\nthree']);
    const out = [];
    for await (const l of readLines(blob.stream())) out.push(l);
    expect(out).toEqual(['one\r', 'two', 'three']); // push() strips the trailing \r
  });

  it('parses a stream end to end', async () => {
    const blob = new Blob([ANDROID_MDY]);
    const records = [];
    const parser = createParser({ dateOrder: 'MDY', onRecord: (r) => records.push(r) });
    for await (const l of readLines(blob.stream())) parser.push(l);
    const stats = parser.end();
    expect(stats.messages + stats.system).toBe(stats.headers);
    expect(records.length).toBe(stats.headers);
  });
});
