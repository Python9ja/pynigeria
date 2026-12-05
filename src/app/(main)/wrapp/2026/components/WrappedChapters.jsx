'use client';

import React from 'react';
import { useWrapped } from '../../../../../context/WrappedContext';
import '../wrapped.css';
import MusicPlayer from './MusicPlayer';

// ---------- helpers ----------
const fmt = (n) => n.toLocaleString('en');
const MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MF = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const hr = (h) => (h === 0 ? 12 : h > 12 ? h - 12 : h) + (h < 12 ? 'am' : 'pm');
const owl = (h) => (h >= 22 || h <= 4 ? 'A proper night owl.' : h >= 5 && h <= 8 ? 'An early bird, honestly.' : '');
const lst = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');

const CH = ['The community', 'Your footprint', 'Your identity', 'Your timeline', 'The finale'];

function buildBeats(p, community, cb) {
  const b = [];
  const add = (ch, bg, html) => b.push({ ch, bg, html });

  const intro = (ch, bg, title, subtitle) =>
    add(ch, bg, (
      <>
        <div className="ghost" aria-hidden="true">0{ch + 1}</div>
        <p className="k r" style={{ '--d': '.2s' }}>Chapter {ch + 1} of 5</p>
        <h2 className="big r" style={{ fontSize: '56px', marginTop: '14px', '--d': '.2s' }}>{title}</h2>
        <p className="sf r" style={{ '--d': '.5s' }}>{subtitle}</p>
      </>
    ));

  const mx = Math.max(...p.monthly);
  const pk = mx > 0 ? p.monthly.indexOf(mx) : -1;

  // ---- Chapter 0: The community ----
  add(0, 'white', (
    <div className="rel">
      <p className="k r" style={{ '--d': '.1s' }}>This is your</p>
      <p className="big r" style={{ fontSize: '64px', '--d': '.2s' }}>Year in</p>
      <p className="big r" style={{ fontSize: '142px', '--d': '.3s' }}>2026</p>
      <p className="big r" style={{ fontSize: '104px', '--d': '.4s' }}>recap</p>
      <span className="tag r" style={{ right: '6px', top: '34px', '--rot': '4deg', '--d': '.5s' }}>Python 9ja</span>
      <span className="tag r" style={{ left: '120px', top: '250px', '--d': '.7s' }}>in code</span>
    </div>
  ));

  intro(0, 'aura', 'The community', 'How Python 9ja showed up together this year.');
  add(0, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Let&rsquo;s start with everyone.</p>
      <p className="big r lime" style={{ fontSize: `${fmt(community.msgs).length >= 6 ? 118 : 150}px`, '--d': '.2s' }}>
        <Counter value={community.msgs} />
      </p>
      <p className="ln r" style={{ fontSize: '32px', '--d': '.3s' }}>messages in the group in 2026.</p>
      <p className="sf r" style={{ '--d': '.4s' }}>
        {fmt(community.members)} members spoke up, and {fmt(community.media)} files were shared.
      </p>
    </>
  ));

  add(0, 'night', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Then came the loudest day.</p>
      <p className="big r lime" style={{ fontSize: '84px', '--d': '.2s' }}>{community.day}</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.3s' }}>{fmt(community.dayN)} messages in a single day.</p>
      <p className="sf r" style={{ '--d': '.4s' }}>The busiest month overall was {community.month}.</p>
    </>
  ));

  add(0, 'green', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>What was everyone talking about?</p>
      <p className="big r" style={{ fontSize: community.topTopic.length > 8 ? '92px' : '130px', '--d': '.3s' }}>{community.topTopic}</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.5s' }}>was the most talked about topic of 2026.</p>
      <p className="sf r" style={{ '--d': '.9s' }}>
        It came up in {fmt(community.topTopicCount)} messages. Close behind: {lst(community.topTopicMore)}.
      </p>
    </>
  ));

  const meIdx = community.topMembers.findIndex((r) => r[0] === p.name);
  add(0, 'mist', (
    <>
      <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>The five most active voices</h2>
      <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.1s' }}>Ranked by messages sent.</p>
      {community.topMembers.map((r, k) => (
        <div key={k} className={`row r${k === meIdx ? ' me' : ''}`} style={{ '--d': `${0.3 + k * 0.1}s` }}>
          <span className="n">{k + 1}</span>
          <span className="t">{r[0]}{k === meIdx ? ' · you' : ''}</span>
          <span className="v">{fmt(r[1])}</span>
        </div>
      ))}
      {meIdx >= 0 && <p className="sf r" style={{ '--d': '.9s' }}>And you&rsquo;re #{meIdx + 1} of {fmt(community.members)} members.</p>}
    </>
  ));

  // ---- Chapter 1: Your footprint ----
  intro(1, 'green', 'Your footprint', 'Now it gets personal: how you showed up.');
  add(1, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Now, your year.</p>
      <p className="big r lime" style={{ fontSize: `${fmt(p.n).length >= 6 ? 118 : 150}px`, '--d': '.2s' }}>
        <Counter value={p.n} />
      </p>
      <p className="ln r" style={{ fontSize: '32px', '--d': '.3s' }}>{p.n === 1 ? 'message' : 'messages'} from you in 2026.</p>
      <p className="sf r" style={{ '--d': '.4s' }}>But the numbers only tell half the story.</p>
    </>
  ));

  if (p.hour !== null || p.wd) {
    add(1, 'green', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>You keep a schedule.</p>
        {p.hour !== null && (
          <>
            <p className="big r" style={{ fontSize: '170px', '--d': '.2s' }}>{hr(p.hour)}</p>
            <p className="ln r" style={{ fontSize: '28px', '--d': '.3s' }}>is when you&rsquo;re most active.</p>
            {owl(p.hour) && <p className="sf r" style={{ '--d': '.5s' }}>{owl(p.hour)}</p>}
          </>
        )}
        {p.wd && <p className="sf r" style={{ '--d': '.6s' }}>And {p.wd} is your day.</p>}
      </>
    ));
  }

  if (p.days > 0) {
    add(1, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>You didn&rsquo;t just pop in once.</p>
        <p className="big r lime" style={{ fontSize: `${fmt(p.days).length >= 6 ? 118 : 150}px`, '--d': '.2s' }}>
          <Counter value={p.days} />
        </p>
        <p className="ln r" style={{ fontSize: '28px', '--d': '.3s' }}>{p.days === 1 ? 'day' : 'different days'} with a message from you.</p>
        {p.streak !== null && p.streak > 1 && (
          <span className="pill r lime" style={{ '--d': '.9s' }}>Longest run: {p.streak} days in a row</span>
        )}
        <p className="sf r" style={{ '--d': '1.2s' }}>{p.months === 12 ? 'Every single month.' : `In ${p.months} of 12 months.`}</p>
      </>
    ));
  }

  if (p.mate) {
    add(1, 'aura2', (
      <>
        <span className="pill r lime" style={{ '--d': '0s', margin: '0 0 18px' }}>Your ChatMate</span>
        <p className="k r" style={{ '--d': '.1s' }}>Every chat needs a counterpart.</p>
        <div className="duo r" style={{ '--d': '.3s' }} aria-hidden="true">
          <span>{p.name[0]}</span>
          <span>{p.mate[0]}</span>
        </div>
        <p className="big r lime" style={{ fontSize: '96px', '--d': '.5s' }}>{p.mate}</p>
        <p className="ln r" style={{ fontSize: '28px', '--d': '.7s' }}>You and {p.mate} traded the most replies.</p>
        <p className="sf r" style={{ '--d': '1s' }}>About {p.exch} back-and-forth exchanges this year.</p>
        <p className="r" style={{ fontSize: '13px', fontWeight: 500, margin: '16px 0 0', color: 'var(--mute)', '--d': '1.2s' }}>
          Estimated from who answered you, or spoke right after you.
        </p>
      </>
    ));
  }

  if (p.months >= 3) {
    add(1, 'forest', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Your year, month by month.</p>
        <div className="tiles">
          {p.monthly.map((c, k) => (
            <div key={k} className={`tile r ${k === pk ? 'p' : c ? '' : 'q'}`} style={{ '--d': `${k * 0.04}s` }}>
              <b>{MN[k]}{k === pk ? ' · peak' : ''}</b>
              <span>{c || '–'}</span>
            </div>
          ))}
        </div>
        <p className="sf r" style={{ '--d': '.7s' }}>Your busiest month was {MF[pk]}, with {mx} messages.</p>
      </>
    ));
  }

  if (p.voice.length) {
    add(1, 'mist', (
      <>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>What you brought to the group</h2>
        <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.1s' }}>Ranked by how often.</p>
        {p.voice.map((r, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.3 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t">{r[0]}</span>
            <span className="v">{fmt(r[1])}</span>
          </div>
        ))}
        <p className="sf r" style={{ '--d': '.9s' }}>Your most common move: you {p.verb}.</p>
      </>
    ));
  }

  if (p.stand) {
    add(1, 'aura2', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Now zoom out.</p>
        <p className="big r lime" style={{ fontSize: '104px', '--d': '.2s' }}>{p.stand}</p>
        <p className="ln r" style={{ fontSize: '28px', '--d': '.3s' }}>of Python 9ja by messages sent.</p>
        <p className="sf r" style={{ '--d': '.4s' }}>That measures chat activity, not how much you gave the community.</p>
      </>
    ));
  }

  // ---- Chapter 2: Your identity ----
  intro(2, 'night', 'Your identity', 'The pattern behind your messages.');
  add(2, 'night', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>So who were you this year?</p>
      <p className="ln r" style={{ fontSize: '40px', '--d': '.3s' }}>Based on your messages, one word fits.</p>
      <p className="sf r" style={{ '--d': '.8s' }}>Tap to reveal.</p>
    </>
  ));

  const noteColors = [
    ['#0A0A0A', '#fff', '#fff'],
    ['#fff', '#0A0A0A', '#0A0A0A'],
    ['#19C968', '#0A0A0A', '#0A0A0A'],
  ];
  const positions = [[0, 0, -3], [140, 60, 2.5], [8, 150, -2]];

  add(2, 'mist', (
    <>
      <div className="ghost" aria-hidden="true">03</div>
      <p className="k r" style={{ '--d': '.1s' }}>You show up as</p>
      <h2 className="r" style={{ margin: '12px 0 0', '--d': '.2s' }}>
        <span className="ln" style={{ display: 'block', margin: '0', fontSize: '30px' }}>The</span>
        {p.id.split(' ').map((w, i) => (
          <span key={i} className="ln" style={{ display: 'block', margin: '2px 0 0', fontSize: '68px' }}>{w}</span>
        ))}
      </h2>
      {p.id2 && <span className="pill r" style={{ '--d': '.5s' }}>Also a {p.id2.toLowerCase()}</span>}
      <div className="notes">
        {p.ev.slice(0, 3).map((e, k) => {
          const [x, y, rot] = positions[k];
          const [bg, fg, pin] = noteColors[k];
          return (
            <div key={k} className="note r" style={{ left: x, top: y, '--rot': `${rot}deg`, background: bg, color: fg, '--pin': pin, '--d': `${0.3 + k * 0.1}s` }}>
              <i></i>
              <b>{e[0]}</b>
              <span>{e[1]}</span>
            </div>
          );
        })}
      </div>
    </>
  ));

  // Top discussed topic
  add(2, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You kept coming back to one thing.</p>
      <p className="big r" style={{ fontSize: p.topTopic.length > 10 ? '76px' : '110px', '--d': '.25s' }}>{p.topTopic}</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.4s' }}>your most discussed topic of 2026.</p>
      <p className="sf r" style={{ '--d': '.6s' }}>It shows exactly where your curiosity lives.</p>
    </>
  ));

  // Discussion style
  add(2, 'green', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>How you show up in the group.</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.25s' }}>Your discussion style</p>
      <p className="big r" style={{ fontSize: '62px', '--d': '.4s' }}>{p.discussionStyle}</p>
      <p className="sf r" style={{ '--d': '.6s' }}>That&rsquo;s the energy you brought to every thread.</p>
    </>
  ));

  // Helpfulness record
  add(2, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You gave back, too.</p>
      <p className="big r lime" style={{ fontSize: fmt(p.helpfulness).length >= 4 ? 150 : 170, '--d': '.25s' }}>
        <Counter value={p.helpfulness} />
      </p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.4s' }}>identifiable helpful answers.</p>
      <p className="sf r" style={{ '--d': '.6s' }}>People learned from you &mdash; that&rsquo;s the real flex.</p>
    </>
  ));

  // Technical curiosity
  add(2, 'night', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You explored wide.</p>
      <p className="big r lime" style={{ fontSize: fmt(p.curiosity).length >= 4 ? 150 : 170, '--d': '.25s' }}>
        <Counter value={p.curiosity} />
      </p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.4s' }}>distinct technical topics discussed.</p>
      <p className="sf r" style={{ '--d': '.6s' }}>Curiosity that never quit.</p>
    </>
  ));

  // Community circle
  add(2, 'mist', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>No one builds alone.</p>
      <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>Your community circle</h2>
      <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.3s' }}>The people you vibed with most.</p>
      {p.circle.map((name, k) => (
        <div key={k} className="row r" style={{ '--d': `${0.4 + k * 0.12}s` }}>
          <span className="n">{k + 1}</span>
          <span className="t">{name}</span>
          <span className="v">&#9829;</span>
        </div>
      ))}
      <p className="sf r" style={{ '--d': '.8s' }}>Good chats happen with good people.</p>
    </>
  ));

  // ---- Chapter 3: Your timeline ----
  if (p.tl.length) {
    intro(3, 'white', 'Your timeline', 'The dates that marked your year.');
    add(3, 'white', (
      <>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>Your year, in dates</h2>
        <div className="tl">
          {p.tl.map((t, k) => (
            <div key={k} className="r" style={{ '--d': `${0.2 + k * 0.15}s` }}>
              <em>{t[0]}</em>
              <p>{t[1]}</p>
            </div>
          ))}
        </div>
      </>
    ));
  }

  // First & last message
  add(3, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Where it all began.</p>
      <div className="row r" style={{ '--d': '.25s' }}>
        <span className="n">1</span>
        <span className="t">{p.firstMessage}</span>
        <span className="v">&#10024;</span>
      </div>
      <p className="k r" style={{ '--d': '.45s', marginTop: 20 }}>And how it ended.</p>
      <div className="row r" style={{ '--d': '.6s' }}>
        <span className="n">2</span>
        <span className="t">{p.lastMessage}</span>
        <span className="v">&#127881;</span>
      </div>
    </>
  ));

  // Year at a glance (month, day, hour, streak)
  add(3, 'night', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Your year at a glance.</p>
      <div className="tiles">
        <div className="tile r p" style={{ '--d': '.2s' }}><b>Active month</b><span>{MF[pk]}</span></div>
        <div className="tile r" style={{ '--d': '.26s' }}><b>Busiest day</b><span>{p.wd || '\u2013'}</span></div>
        <div className="tile r" style={{ '--d': '.32s' }}><b>Peak hour</b><span>{p.hour !== null ? hr(p.hour) : '\u2013'}</span></div>
        <div className="tile r p" style={{ '--d': '.38s' }}><b>Longest streak</b><span>{p.streak ? `${p.streak}d` : '\u2013'}</span></div>
      </div>
      <p className="sf r" style={{ '--d': '.5s' }}>The rhythm of your 2026.</p>
    </>
  ));

  // Comeback moment
  if (p.comeback) {
    add(3, 'mist', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>A comeback worth noting.</p>
        <p className="ln r" style={{ fontSize: '34px', '--d': '.3s' }}>{p.comeback}</p>
        <p className="sf r" style={{ '--d': '.55s' }}>The community noticed. Welcome back.</p>
      </>
    ));
  }

  // Biggest discussion
  add(3, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Your biggest moment in the group.</p>
      <p className="ln r" style={{ fontSize: '36px', '--d': '.3s' }}>{p.biggestDiscussion}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>You carried that thread.</p>
    </>
  ));

  // Most shared resource
  add(3, 'green', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You dropped knowledge.</p>
      <p className="ln r" style={{ fontSize: '34px', '--d': '.3s' }}>Most shared: {p.mostSharedResource}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>Sharing is the community&rsquo;s superpower.</p>
    </>
  ));

  // Project milestone
  if (p.projectMilestone) {
    add(3, 'aura', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Something to be proud of.</p>
        <p className="ln r" style={{ fontSize: '36px', '--d': '.3s' }}>{p.projectMilestone}</p>
        <p className="sf r" style={{ '--d': '.55s' }}>That&rsquo;s 2026 energy. &#128640;</p>
      </>
    ));
  }

  // ---- Chapter 4: The finale ----
  const cs = [
    [fmt(p.n), 'messages'],
    [fmt(p.days), 'active days'],
  ];
  if (pk >= 0) cs.push([MN[pk], 'busiest month']);
  if (p.hour !== null) cs.push([hr(p.hour), 'peak hour']);

  intro(4, 'forest', 'The finale', 'Your year, wrapped up and ready to share.');
  add(4, 'forest', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Your 2026, summed up.</p>
      <div className="card r" style={{ marginTop: '20px', '--d': '.3s' }}>
        <span className="g" aria-hidden="true">26</span>
        <small>My Python 9ja 2026</small>
        <b>{p.name}</b>
        <u>The {p.id}</u>
        <div className="cs">
          {cs.map((x, i) => (
            <div key={i}>
              <strong>{x[0]}</strong>
              <em>{x[1]}</em>
            </div>
          ))}
        </div>
        <p className="ft">Python 9ja in 2026: {fmt(community.msgs)} messages, top topic {community.topTopic}</p>
      </div>
      <p className="sf r" style={{ fontSize: '15px', marginTop: '16px', '--d': '.6s' }}>
        Just the basics. In the live app you can download this 9:16 card or share it to WhatsApp Status.
      </p>
    </>
  ));

  // One-line summary
  add(4, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>In one breath.</p>
      <p className="ln r" style={{ fontSize: '36px', '--d': '.3s' }}>{p.summary}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>The {p.id} of Python 9ja &mdash; 2026, wrapped.</p>
    </>
  ));

  add(4, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>That&rsquo;s your 2026.</p>
      <p className="ln r" style={{ fontSize: '42px', '--d': '.3s' }}>Thanks for being part of Python 9ja.</p>
      <button className="btn r" type="button" style={{ '--d': '.7s' }} onClick={cb.onReplay}>Replay</button>
      <button className="btn r" type="button" style={{ '--d': '.8s', background: 'transparent', color: '#fff', border: '1.5px solid #fff', marginTop: '12px' }} onClick={cb.onSwap}>
        Try another member
      </button>
    </>
  ));

  return b;
}

// ---------- Counter ----------
function Counter({ value }) {
  const [display, setDisplay] = React.useState(0);
  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const duration = 1100;
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span>{fmt(display)}</span>;
}

// ---------- main component ----------
export function WrappedChapters() {
  const { currentMember, setMemberKey, members, community } = useWrapped();
  const bodyRef = React.useRef(null);
  const [i, setI] = React.useState(0);

  const replay = React.useCallback(() => setI(0), []);

  const swap = React.useCallback(() => {
    const idx = members.findIndex((m) => m.key === currentMember.key);
    const nextKey = members[(idx + 1) % members.length].key;
    setMemberKey(nextKey);
    setI(0);
  }, [currentMember.key, members, setMemberKey]);

  const beats = React.useMemo(
    () => buildBeats(currentMember, community, { onReplay: replay, onSwap: swap }),
    [currentMember, community, replay, swap]
  );

  const next = React.useCallback(() => setI((v) => Math.min(v + 1, beats.length - 1)), [beats.length]);
  const prev = React.useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  // scale-to-fit for oversized content
  React.useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const fit = body.firstElementChild;
    const inEl = fit && fit.firstElementChild;
    if (!inEl) return;
    inEl.style.transform = '';
    const s = Math.max(0.5, Math.min(1, fit.clientHeight / (inEl.offsetHeight || 1), fit.clientWidth / (inEl.scrollWidth || 1)));
    if (s < 1) inEl.style.transform = `scale(${s})`;
  }, [i, beats]);

  const touch = React.useRef(null);
  const onTouchStart = (e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current[0];
    const dy = e.changedTouches[0].clientY - touch.current[1];
    touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else prev();
    }
  };

  const cur = beats[i];
  const chapterIdx = cur ? cur.ch : 0;

  const chapterRanges = React.useMemo(() => {
    const map = new Map();
    beats.forEach((bt, idx) => {
      if (!map.has(bt.ch)) map.set(bt.ch, []);
      map.get(bt.ch).push(idx);
    });
    return map;
  }, [beats]);

  const chapterKeys = React.useMemo(() => [...new Set(beats.map((x) => x.ch))], [beats]);

  const barWidth = (ch) => {
    const range = chapterRanges.get(ch) || [];
    if (i > range[range.length - 1]) return 100;
    if (range.includes(i)) return ((range.indexOf(i) + 1) / range.length) * 100;
    return 0;
  };

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <div className={`stage ${cur ? cur.bg : ''}`}>
        <div className="grain" aria-hidden="true" />
        <div className="col">
          <div className="bars" role="progressbar" aria-label="Story progress">
            {chapterKeys.map((ch) => (
              <div key={ch} className="bar">
                <i style={{ width: `${barWidth(ch)}%` }} />
              </div>
            ))}
          </div>
          <div className="chap">{CH[chapterIdx]}</div>
          <button className="demo" type="button" onClick={swap}>
            Demo · {currentMember.name} ⇄
          </button>
          <MusicPlayer chapter={chapterIdx} />
          <div className="zl" aria-hidden="true" onClick={prev} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
          <div className="zr" aria-hidden="true" onClick={next} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
          <div className="body" ref={bodyRef} aria-live="polite">
            <div className="fit">
              <div className="in">{cur ? cur.html : null}</div>
            </div>
          </div>
          <button className="nx" type="button" aria-label={i < beats.length - 1 ? 'Next' : 'Last screen'} onClick={next}>
            →
          </button>

        </div>
      </div>
    </div>
  );
}
