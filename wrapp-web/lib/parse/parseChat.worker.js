import { parseChat } from './parseChat.js';
import { patterns } from './patterns.js';

let parser = null;
let dateOrder = null;
let utcOffsetMinutes = 60;

self.onmessage = (e) => {
  const { type, payload } = e.data;

  if (type === 'init') {
    dateOrder = payload?.dateOrder ?? 'DMY';
    utcOffsetMinutes = payload?.utcOffsetMinutes ?? 60;
    parser = parseChat.createParser({
      dateOrder,
      utcOffsetMinutes,
      onRecord: (r) => {
        // Records are used in onRecord; the analyser must count and discard.
      },
    });
  } else if (type === 'line') {
    if (!parser) return;
    parser.push(payload?.line);
  } else if (type === 'end') {
    if (!parser) return;
    const stats = parser.end();
    self.postMessage({ type: 'stats', stats });
  }
};
