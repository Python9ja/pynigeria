// Satori / next/og share card. Satori rules: inline styles only, flexbox only, no CSS variables, no Tailwind.
// Register the font as 'Inter' with weights 300, 500 and 800 (see README). 1080x1920 (story) or 1080x1080 (square).
import { IDENTITY_LABELS } from './IdentityCard';

const C = { forest: '#06281F', moss: '#0F3328', lime: '#DFFF3A', mute: '#9DBBAE', white: '#FFFFFF' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const txt = (weight, size, extra = {}) => ({ display: 'flex', fontFamily: 'Inter', fontWeight: weight, fontSize: size, ...extra });
const fit = (len, max) => Math.min(max, Math.floor(952 / (Math.max(len, 1) * 0.68)));
const tight = (size) => -Math.round(size * 0.06);

// show = the stats the member ticked. The default is deliberately conservative.
export default function ShareCardImage({ record, size = 'story', show = { months: true } }) {
  const story = size === 'story';
  const m = record.member ?? {};
  const s = record.stats ?? {};
  const name = m.displayName ?? 'Member';
  const words = (IDENTITY_LABELS[record.identity?.primary ?? 'steadyPresence'] ?? '').split(' ');
  const nameSize = fit(name.length, story ? 460 : 250);
  const idSize = fit(Math.max(...words.map((w) => w.length)), story ? 160 : 96);
  const lines = [];
  if (show.messages) lines.push(`${s.messagesTotal} messages`);
  if (show.months) lines.push(`${s.activeMonths} months active`);
  if (show.peak && s.peakMonth) lines.push(`Busiest month: ${MONTHS[Number(s.peakMonth.slice(5, 7)) - 1]}`);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: 1080, height: story ? 1920 : 1080, background: C.forest, color: C.white, padding: 72, position: 'relative', boxSizing: 'border-box' }}>
      <div style={{ ...txt(800, story ? 960 : 640, { position: 'absolute', right: -40, bottom: -20, color: C.moss, lineHeight: 0.8, letterSpacing: -60 }) }}>
        {String(record.edition).slice(2)}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', ...txt(500, 36) }}>
        <div style={{ display: 'flex' }}>Python9ja · {record.edition}</div>
        <div style={{ display: 'flex', color: C.mute }}>{m.memberNo != null ? `No. ${String(m.memberNo).padStart(4, '0')}` : ''}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: story ? 220 : 60 }}>
        <div style={txt(300, 48, { color: C.mute })}>This year belongs to</div>
        <div style={txt(800, nameSize, { marginTop: 36, lineHeight: 0.8, letterSpacing: tight(nameSize) })}>{name}</div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: story ? 72 : 36, color: C.lime }}>
          <div style={txt(800, idSize, { lineHeight: 0.9, letterSpacing: tight(idSize) })}>The</div>
          {words.map((w) => <div key={w} style={txt(800, idSize, { lineHeight: 0.9, letterSpacing: tight(idSize) })}>{w}</div>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: story ? 68 : 30 }}>
          {lines.map((l) => <div key={l} style={txt(300, 48, { lineHeight: 1.4 })}>{l}</div>)}
        </div>
      </div>
      <div style={{ display: 'flex', flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', width: 36, height: 36, borderRadius: 18, background: C.lime, marginRight: 24 }} />
        <div style={txt(500, 36)}>python9ja</div>
      </div>
      </div>
    </div>
  );
}
