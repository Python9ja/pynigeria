'use client';

import React from 'react';
import { useWrapped } from '../../../../../context/WrappedContext';
import '../wrapped.css';
import MusicPlayer from './MusicPlayer';
import { useRouter } from 'next/navigation';

// ---------- helpers ----------
const fmt = (n) => n.toLocaleString('en');
const cfmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`);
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

  // Not in the 2026 data: a friendly heads-up, then community-only story
  if (p.notFound) {
    add(0, 'night', (
      <>
        <span className="pill r lime" style={{ '--d': '0s' }}>Quick heads&#8209;up</span>
        <p className="ln r" style={{ fontSize: '34px', '--d': '.3s' }}>We couldn&rsquo;t find your number in the 2026 chats.</p>
        <p className="sf r" style={{ '--d': '.55s' }}>No personal stats this time &mdash; but the community story below is very much yours too.</p>
        {p.summary && <p className="sf r" style={{ '--d': '.8s' }}>{p.summary}</p>}
        {p.reasons && p.reasons.length > 0 && (<p className="sf r" style={{ '--d': '1s' }}>{p.reasons.join(' · ')}</p>)}
      </>
    ));
  }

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
        {fmt(community.members)} members spoke up, and {fmt(community.media)} files were shared{community.activeDays ? ` across ${fmt(community.activeDays)} active days` : ''}.
      </p>
    </>
  ));

  add(0, 'night', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Then came the loudest day.</p>
      <p className="big r lime" style={{ fontSize: '84px', '--d': '.2s' }}>{community.day}</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.3s' }}>{fmt(community.dayN)} messages in a single day.</p>
      <p className="sf r" style={{ '--d': '.4s' }}>The busiest month overall was {community.month}.{community.peakHourLabel ? ` The group peaks at ${community.peakHourLabel}.` : ''}</p>
    </>
  ));

  if (community.topTopic) {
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
  }

  if (community.topMembers && community.topMembers.length) {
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
  }

  // Community: the year in bars
  if (community.monthlySeries && community.monthlySeries.length) {
    add(0, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>The year in bars.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>When the group got loud</h2>
        <MonthBars data={community.monthlySeries} />
        <p className="sf r" style={{ '--d': '.5s' }}>
          Busiest month: {community.month}{community.loudestMonthInfo ? ` — ${fmt(community.loudestMonthInfo.count)} messages` : ''}.
          That&rsquo;s {fmt(community.msgs)} messages across 2026.
        </p>
      </>
    ));
  }

  // Community: explosions (biggest days)
  if (community.explosions && community.explosions.length) {
    const ex = community.explosions;
    const fmtDate = (iso) => {
      if (!iso) return '';
      const d = new Date(iso + 'T00:00:00Z');
      return isNaN(d) ? iso : `${d.getUTCDate()} ${MF[d.getUTCMonth()]}`;
    };
    add(0, 'night', (
      <>
        <span className="pill r" style={{ '--d': '0s', background: '#FFD60A', color: '#0A0A0A', fontWeight: 800 }}>&#128165; Biggest day of 2026</span>
        <p className="big r" style={{ fontSize: '40px', lineHeight: '1.08', color: '#FFD60A', '--d': '.2s' }}>{ex[0].headline}</p>
        <p className="r" style={{ fontSize: '17px', lineHeight: '1.45', fontWeight: 500, margin: '14px 0 0', '--d': '.35s' }}>{ex[0].recap}</p>
        <div className="boom-meta r" style={{ '--d': '.5s' }}>
          <span className="boom-count">{fmt(ex[0].count)}</span>
          <span className="boom-when">messages · {fmtDate(ex[0].date)}</span>
        </div>
        {ex.slice(1).map((e, k) => (
          <div key={k} className="row r boom-row" style={{ '--d': `${0.65 + k * 0.15}s` }}>
            <span className="n boom-n">{k + 2}</span>
            <span className="t">
              <b className="boom-head">{e.headline}</b>
              <small className="boom-date">{fmtDate(e.date)}</small>
            </span>
            <span className="v boom-v">{fmt(e.count)}</span>
          </div>
        ))}
      </>
    ));
  }

  // Community: first message of 2026
  if (community.firstMessage2026) {
    const f = community.firstMessage2026;
    add(0, 'green', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>00:01 · 1 January</p>
        <p className="ln r" style={{ fontSize: '34px', '--d': '.3s' }}>&ldquo;{f.text}&rdquo;</p>
        <p className="sf r" style={{ '--d': '.55s' }}>&mdash; {f.sender}, the very first message of 2026.</p>
      </>
    ));
  }

  // Community: group name history
  if (community.groupNames && community.groupNames.length > 1) {
    add(0, 'white', (
      <>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>Same group, new names</h2>
        <div className="tl">
          {community.groupNames.map((g, k) => (
            <div key={k} className="r" style={{ '--d': `${0.2 + k * 0.15}s` }}>
              <em>{g.date}</em>
              <p>{g.from} &rarr; {g.to}</p>
            </div>
          ))}
        </div>
        <p className="sf r" style={{ '--d': '.7s' }}>A year of reinvention, one rename at a time.</p>
      </>
    ));
  }

  // Community: cultural DNA — emojis
  if (community.cultural && community.cultural.topEmojis && community.cultural.topEmojis.length) {
    add(0, 'mist', (
      <>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>The group&rsquo;s favourite reactions</h2>
        <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.1s' }}>Most-used emojis this year.</p>
        {community.cultural.topEmojis.slice(0, 5).map((e, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.3 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t" style={{ fontSize: '27px' }}>{e.emoji}</span>
            <span className="v">{fmt(e.count)}</span>
          </div>
        ))}
      </>
    ));
  }

  // Community: cultural DNA — slang
  if (community.cultural && community.cultural.topSlang && community.cultural.topSlang.length) {
    add(0, 'aura2', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>We talk our own talk.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>The slang that ran 2026</h2>
        {community.cultural.topSlang.slice(0, 5).map((e, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.35 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t">&ldquo;{e.term}&rdquo;</span>
            <span className="v">{fmt(e.count)}</span>
          </div>
        ))}
      </>
    ));
  }

  // Community: cultural DNA — domains
  if (community.cultural && community.cultural.topDomains && community.cultural.topDomains.length) {
    add(0, 'green', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Where the links went.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>Most-shared corners of the internet</h2>
        {community.cultural.topDomains.slice(0, 5).map((e, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.35 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t">{e.domain}</span>
            <span className="v">{fmt(e.count)}</span>
          </div>
        ))}
        <p className="sf r" style={{ '--d': '.95s' }}>{fmt(community.links)} links shared · {fmt(community.githubLinks)} of them GitHub{community.edited ? ` · ${fmt(community.edited)} edited` : ''}.</p>
      </>
    ));
  }

  // Community: cultural DNA — AI models
  if (community.cultural && community.cultural.aiModels && community.cultural.aiModels.length) {
    add(0, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>The AI conversation.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>Which AI we talked about most</h2>
        {community.cultural.aiModels.slice(0, 5).map((e, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.35 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t">{e.name}</span>
            <span className="v">{fmt(e.mentions)}</span>
          </div>
        ))}
      </>
    ));
  }

  // Community: Top 10 leaderboard (with own-rank pinning)
  if (community.top10 && community.top10.length) {
    const showPin = p.rank && p.rank > 10;
    add(0, 'mist', (
      <>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>The loudest ten</h2>
        <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.1s' }}>Ranked by messages sent.</p>
        {community.top10.map((r, k) => (
          <div key={k} className={`row r${r.display_name === p.name ? ' me' : ''}`} style={{ '--d': `${0.25 + k * 0.07}s` }}>
            <span className="n">{r.rank}</span>
            <span className="t">{r.display_name}{r.display_name === p.name ? ' · you' : ''} <span style={{ opacity: 0.65, fontWeight: 500, fontSize: '13px' }}>· {r.archetype}</span></span>
            <span className="v">{fmt(r.messages)}</span>
          </div>
        ))}
        {showPin && (
          <div className="row r me" style={{ '--d': '1s' }}>
            <span className="n">{p.rank}</span>
            <span className="t">{p.name} · you</span>
            <span className="v">{fmt(p.n)}</span>
          </div>
        )}
      </>
    ));
  }

  // Community: Hall of Fame
  if (community.hallOfFame && community.hallOfFame.length) {
    const medals = ['\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];
    add(0, 'aura2', (
      <>
        <span className="pill r" style={{ '--d': '0s', background: '#FFD60A', color: '#0A0A0A', fontWeight: 800 }}>\uD83C\uDFC6 Hall of Fame</span>
        <p className="k r" style={{ '--d': '.15s' }}>The 2026 legends.</p>
        {community.hallOfFame.slice(0, 3).map((h, k) => (
          <div key={k} className="hof-card r" style={{ '--d': `${0.3 + k * 0.18}s` }}>
            <div className="hof-award">{medals[k] || '\uD83C\uDFC5'} {h.award}</div>
            <div className="hof-winner">{h.winner}</div>
            <div className="hof-stat">{h.stat}</div>
            {h.blurb && <p className="hof-blurb">{h.blurb}</p>}
          </div>
        ))}
      </>
    ));
  }

  // Last year, community level (bonus YoY)
  if (community.lastYear) {
    const lyC = community.lastYear;
    const dMsgsC = lyC.totalMessages > 0 ? Math.round(((community.msgs - lyC.totalMessages) / lyC.totalMessages) * 100) : null;
    const MUT2 = '#9DBBAE', LIME2 = '#DFFF3A';
    const half = (year, total, members, hot) => (
      <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '12px', fontWeight: 800, letterSpacing: '0.16em', color: MUT2 }}>{year}</p>
        <p style={{ margin: '8px 0 0', fontSize: 'clamp(30px, 9vw, 44px)', fontWeight: 800, lineHeight: 1, color: hot ? LIME2 : '#FFFFFF' }}>
          <Counter value={total || 0} />
        </p>
        <p style={{ margin: '5px 0 0', fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em', opacity: 0.7 }}>MESSAGES</p>
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.14)', margin: '15px 20px 13px' }} />
        <p style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: '#FFFFFF' }}>{fmt(members || 0)}</p>
        <p style={{ margin: '2px 0 0', fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', opacity: 0.7 }}>ACTIVE MEMBERS</p>
      </div>
    );
    add(0, 'night', (
      <>
        <div className="r" style={{ '--d': '.1s', textAlign: 'center' }}>
          <span className="pill lime">Year on year</span>
        </div>
        <h2 className="ln r" style={{ fontSize: '38px', margin: '18px 0 0', textAlign: 'center', '--d': '.22s' }}>2025 set the pace.</h2>
        <p className="sf r" style={{ textAlign: 'center', marginTop: '8px', '--d': '.32s' }}>Same community, one year apart.</p>
        <div
          className="r"
          style={{ '--d': '.48s', marginTop: '24px', background: 'rgba(255,255,255,0.045)', border: '1.5px solid rgba(223,255,58,0.28)', borderRadius: '24px', padding: '24px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          {half('2025', lyC.totalMessages, lyC.activeMembers, false)}
          <div
            style={{ flexShrink: 0, width: '54px', height: '54px', borderRadius: '50%', background: LIME2, color: '#0A0A0A', fontWeight: 900, fontSize: '17px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 5px rgba(223,255,58,0.18)' }}
          >
            VS
          </div>
          {half('2026', community.msgs, community.members, true)}
        </div>
        {lyC.busiestDay && community.day && (
          <p className="sf r" style={{ '--d': '.68s', textAlign: 'center', marginTop: '18px', fontSize: '15px' }}>
            &#128197; Busiest day — <b>2025:</b> {lyC.busiestDay} &nbsp;&rarr;&nbsp; <b>2026:</b> {community.day}
          </p>
        )}
        {dMsgsC !== null && (
          <div className="r" style={{ '--d': '.85s', textAlign: 'center', marginTop: '20px' }}>
            <span className="pill lime" style={{ fontSize: '20px', padding: '10px 24px' }}>{dMsgsC >= 0 ? `+${dMsgsC}%` : `${dMsgsC}%`}</span>
            <p className="sf r" style={{ '--d': '1s', marginTop: '12px' }}>
              {dMsgsC >= 0 ? 'more messages year on year. The group keeps growing.' : 'vs last year — different year, same family.'}
            </p>
          </div>
        )}
      </>
    ));
  }

  if (p.notFound) {
    add(0, 'forest', (
      <>
        <p className="k r" style={{ '--d': '.15s' }}>Still part of the story.</p>
        <p className="ln r" style={{ fontSize: '32px', '--d': '.35s' }}>2026 was {fmt(community.msgs)} messages strong.</p>
        <p className="sf r" style={{ '--d': '.6s' }}>Chatted quietly, cheered from the sidelines, or just getting warmed up &mdash; there&rsquo;s a chapter here with your name on it next year.</p>
        <button className="btn r" type="button" style={{ '--d': '.85s' }} onClick={cb.onReplay}>Replay community</button>
        {cb.onTryAnother && (
          <button className="btn r" type="button" style={{ '--d': '1s', marginTop: '12px', background: 'transparent', color: '#fff', border: '1.5px solid #fff' }} onClick={cb.onTryAnother}>
            Try another number
          </button>
        )}
      </>
    ));
    return b;
  }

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

  // Rank slide
  if (p.rank) {
    add(1, 'forest', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Where you land.</p>
        <p className="big r lime" style={{ fontSize: '150px', '--d': '.25s' }}>#{p.rank}</p>
        <p className="ln r" style={{ fontSize: '28px', '--d': '.4s' }}>of {fmt(p.totalMembers || community.members)} active members.</p>
        <p className="sf r" style={{ '--d': '.6s' }}>{fmt(p.n)} messages put you there.</p>
      </>
    ));
  }

  // Night owl / early bird
  if (p.nightOwl != null || p.earlyBird != null) {
    const rhythmVerdict =
      p.nightOwl != null && p.earlyBird != null
        ? p.nightOwl > p.earlyBird
          ? 'Certified night owl.'
          : p.earlyBird > p.nightOwl
            ? 'Up with the first commit.'
            : 'Perfectly balanced chaos.'
        : p.nightOwl != null
          ? 'You run on night-owl hours.'
          : 'You run on early-bird hours.';
    add(1, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Your posting personality.</p>
        <p className="big r lime" style={{ fontSize: '42px', lineHeight: '1.08', '--d': '.25s' }}>{rhythmVerdict}</p>
        <div className="pers-row r" style={{ '--d': '.4s' }}>
          <PctCard pct={p.nightOwl} label="Night owl" sub="late-night messages" color="#DFFF3A" delay=".45s" />
          <PctCard pct={p.earlyBird} label="Early bird" sub="early-morning messages" color="#19C968" delay=".65s" />
        </div>
        {(p.hour !== null || p.wd) && (
          <p className="sf r" style={{ '--d': '.8s' }}>
            {p.hour !== null ? `Peak hour: ${hr(p.hour)}.` : ''}
            {p.hour !== null && p.wd ? ' ' : ''}
            {p.wd ? `${p.wd} is your power day.` : ''}
          </p>
        )}
        <p className="sf r" style={{ fontSize: '15px', '--d': '.95s' }}>Share of your messages sent late at night vs early in the morning.</p>
      </>
    ));
  }

  // Chat-mate quiz
  if (p.quiz && p.quiz.ready && p.quiz.options && p.quiz.options.length) {
    add(1, 'aura2', (
      <MateQuiz options={p.quiz.options} />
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
        {p.mateInfo && (
          <p className="sf r" style={{ '--d': '1.1s' }}>
            {p.mateInfo.mentions != null ? `${fmt(p.mateInfo.mentions)} mentions · ` : ''}
            {p.mateInfo.isMutual ? "Totally mutual \u2014 you're each other's #1." : 'A one-sided obsession, honestly.'}
          </p>
        )}
        <p className="r" style={{ fontSize: '13px', fontWeight: 500, margin: '16px 0 0', color: 'var(--mute)', '--d': '1.2s' }}>
          Estimated from who answered you, or spoke right after you.
        </p>
      </>
    ));
  }

  if (p.months >= 3) {
    const act = p.monthly.map((v, i) => [v, i]).filter(([v]) => v > 0);
    const quiet = act.length ? act.reduce((a, b) => (a[0] <= b[0] ? a : b)) : null;
    add(1, 'forest', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Your year at a glance.</p>
        <p className="big r lime" style={{ fontSize: '56px', '--d': '.2s' }}>{MF[pk]}</p>
        <p className="ln r" style={{ fontSize: '24px', '--d': '.3s' }}>{fmt(mx)} messages made it your loudest month.</p>
        <MonthChart data={p.monthly} />
        <p className="sf r" style={{ '--d': '.75s' }}>{quiet && pk !== quiet[1] ? `Quietest active month: ${MF[quiet[1]]} (${fmt(quiet[0])}). ` : ''}Active in {p.months} of 12 months.</p>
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
      {p.tagline && <p className="sf r" style={{ '--d': '.7s' }}>{p.tagline}</p>}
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

  // Identity receipts
  if (p.reasons && p.reasons.length) {
    add(2, 'aura', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>The receipts.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>Why you&rsquo;re The {p.id}</h2>
        {p.reasons.map((r, k) => (
          <div key={k} className="row r" style={{ '--d': `${0.35 + k * 0.12}s` }}>
            <span className="n">{k + 1}</span>
            <span className="t">{r}</span>
            <span className="v">&#9733;</span>
          </div>
        ))}
      </>
    ));
  }

  if (p.topTopic) {
  // Top discussed topic
  add(2, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You kept coming back to one thing.</p>
      <p className="big r" style={{ fontSize: p.topTopic.length > 10 ? '76px' : '110px', '--d': '.25s' }}>{p.topTopic}</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.4s' }}>your most discussed topic of 2026.</p>
      <p className="sf r" style={{ '--d': '.6s' }}>It shows exactly where your curiosity lives.</p>
    </>
  ));
  }

  if (p.discussionStyle) {
  // Discussion style
  add(2, 'green', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>How you show up in the group.</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.25s' }}>Your discussion style</p>
      <p className="big r" style={{ fontSize: '62px', '--d': '.4s' }}>{p.discussionStyle}</p>
      <p className="sf r" style={{ '--d': '.6s' }}>That&rsquo;s the energy you brought to every thread.</p>
    </>
  ));
  }

  if (p.helpfulness != null) {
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
  }

  if (p.curiosity != null) {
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
  }

  if (p.circle && p.circle.length) {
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
          <span className="v">{p.top3Full && p.top3Full[k] && p.top3Full[k].scorePct != null ? `${p.top3Full[k].scorePct}%` : '\u2665'}</span>
        </div>
      ))}
      <p className="sf r" style={{ '--d': '.8s' }}>Good chats happen with good people.</p>
    </>
  ));
  }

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

  if (p.firstMessage) {
  // First & last message
  add(3, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Where it all began.</p>
      <div className="row r" style={{ '--d': '.25s' }}>
        <span className="n">1</span>
        <span className="t">{p.firstMessage}</span>
        <span className="v">&#10024;</span>
      </div>
      {p.lastMessage && (<><p className="k r" style={{ '--d': '.45s', marginTop: 20 }}>And how it ended.</p>
      <div className="row r" style={{ '--d': '.6s' }}>
        <span className="n">2</span>
        <span className="t">{p.lastMessage}</span>
        <span className="v">&#127881;</span>
      </div></>)}
    </>
  ));
  }

  // Standout moments (project)
  if (p.standoutMoments && p.standoutMoments.length) {
    const proj = p.standoutMoments.find((m) => m.type === 'project');
    if (proj) {
      add(3, 'aura', (
        <>
          <p className="k r" style={{ '--d': '.1s' }}>{proj.date} · {proj.label}</p>
          <p className="ln r" style={{ fontSize: '32px', '--d': '.3s' }}>{proj.text}</p>
          {proj.url && (
            <a className="pill r lime" style={{ '--d': '.55s' }} href={proj.url} target="_blank" rel="noreferrer">View the project &rarr;</a>
          )}
        </>
      ));
    }
    const insights = p.standoutMoments.filter((m) => m.type !== 'project');
    if (insights.length) {
      add(3, 'mist', (
        <>
          <h2 className="ln r" style={{ fontSize: '34px', margin: '0' }}>Moments that landed</h2>
          <p className="r" style={{ margin: '8px 0 6px', fontWeight: 500, '--d': '.1s' }}>Standout messages from your year.</p>
          {insights.map((m, k) => (
            <div key={k} className="row r" style={{ '--d': `${0.3 + k * 0.12}s` }}>
              <span className="n">&#9733;</span>
              <span className="t">{m.label}</span>
              <span className="v">{m.date ? m.date.slice(5) : ''}</span>
            </div>
          ))}
          <p className="sf r" style={{ '--d': '.8s' }}>The group noticed. So did we.</p>
        </>
      ));
    }
  }

  // Day-by-day calendar
  if (p.daySeries && p.daySeries.length) {
    add(3, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Your year, day by day.</p>
        <h2 className="ln r" style={{ fontSize: '32px', margin: '0', '--d': '.2s' }}>Every square is a day</h2>
        <YearCalendar days={p.daySeries} />
        <p className="sf r" style={{ '--d': '.5s' }}>Brighter means louder. Dark cells are rest days.</p>
      </>
    ));
  }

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

  if (p.biggestDiscussion) {
  // Biggest discussion
  add(3, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Your biggest moment in the group.</p>
      <p className="ln r" style={{ fontSize: '36px', '--d': '.3s' }}>{p.biggestDiscussion}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>You carried that thread.</p>
    </>
  ));
  }

  if (p.mostSharedResource) {
  // Most shared resource
  add(3, 'green', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>You dropped knowledge.</p>
      <p className="ln r" style={{ fontSize: '34px', '--d': '.3s' }}>Most shared: {p.mostSharedResource}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>Sharing is the community&rsquo;s superpower.</p>
    </>
  ));
  }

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

  // Last year vs this year (2025 stats joined by phone hash)
  if (p.yoy) {
    const ly = p.yoy;
    const dPct = (now, then) => (typeof now === 'number' && typeof then === 'number' && then > 0 ? Math.round(((now - then) / then) * 100) : null);
    const dTag = (d) => (d === null ? '' : `${d >= 0 ? '+' : ''}${d}%`);
    const dMsgs = dPct(p.n, ly.messages);

    add(3, 'night', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Before 2026, there was 2025.</p>
        <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>A year makes a difference.</h2>
        <div className="row r" style={{ '--d': '.4s' }}>
          <span className="n">25</span>
          <span className="t">Messages last year</span>
          <span className="v"><Counter value={ly.messages || 0} /></span>
        </div>
        <div className="row r" style={{ '--d': '.55s' }}>
          <span className="n">26</span>
          <span className="t">Messages this year</span>
          <span className="v"><Counter value={p.n || 0} /></span>
        </div>
        {dMsgs !== null && (
          <p className="r" style={{ '--d': '.7s', fontWeight: 700 }}>
            {dMsgs >= 0 ? `+${dMsgs}% year over year. Growth looks good on you.` : `${dMsgs}% vs last year — fewer messages, same you.`}
          </p>
        )}
        {ly.messages === 0 && <p className="sf r" style={{ '--d': '.7s' }}>Quiet last year — 2026 was your comeback.</p>}
      </>
    ));

    const cmp = [];
    if (typeof ly.activeDays === 'number' && p.days) cmp.push(['Active days', `${fmt(ly.activeDays)} \u2192 ${fmt(p.days)}`, dTag(dPct(p.days, ly.activeDays))]);
    if (typeof ly.longestStreak === 'number' && typeof p.streak === 'number' && p.streak) cmp.push(['Longest streak', `${ly.longestStreak}d \u2192 ${p.streak}d`, dTag(dPct(p.streak, ly.longestStreak))]);
    if (typeof ly.weekendPct === 'number' && typeof p.weekendPct === 'number') cmp.push(['Weekend messages', `${ly.weekendPct}% \u2192 ${p.weekendPct}%`, dTag(dPct(p.weekendPct, ly.weekendPct))]);
    if (typeof ly.nightOwlPct === 'number' && typeof p.nightOwl === 'number') cmp.push(['Night-owl messages', `${ly.nightOwlPct}% \u2192 ${p.nightOwl}%`, dTag(dPct(p.nightOwl, ly.nightOwlPct))]);
    if (cmp.length) {
      add(3, 'white', (
        <>
          <p className="k r" style={{ '--d': '.1s' }}>Then vs now.</p>
          <h2 className="ln r" style={{ fontSize: '34px', margin: '0', '--d': '.2s' }}>Same you, new levels.</h2>
          {cmp.map((r, k) => (
            <div key={k} className="row r" style={{ '--d': `${0.4 + k * 0.15}s` }}>
              <span className="n">&#9733;</span>
              <span className="t">{r[0]} · {r[1]}</span>
              <span className="v">{r[2]}</span>
            </div>
          ))}
          <p className="sf r" style={{ '--d': '.9s' }}>2025 on the left, 2026 on the right.</p>
        </>
      ));
    }

    const styleMap = { night_owl: ['Night owl', '\u{1F989}'], early_bird: ['Early bird', '\u{1F305}'], daytime: ['Daytime poster', '\u2600\uFE0F'] };
    const styleLy = ly.timePreference ? styleMap[ly.timePreference] : null;
    add(3, 'aura2', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Last year&rsquo;s you.</p>
        {ly.activityTitle && <p className="ln r" style={{ fontSize: '32px', '--d': '.25s' }}>{ly.activityTitle}</p>}
        {ly.wasFirstMessage && <p className="sf r" style={{ '--d': '.4s' }}>You sent the very first message of 2025. &#127937;</p>}
        {ly.wasLastMessage && <p className="sf r" style={{ '--d': '.4s' }}>And the last one, too. &#127881;</p>}
        {styleLy && (
          <div className="row r" style={{ '--d': '.5s' }}>
            <span className="n">&#9733;</span>
            <span className="t">Posting style last year</span>
            <span className="v">{styleLy[0]} {styleLy[1]}</span>
          </div>
        )}
        {ly.favoriteEmoji && (
          <div className="row r" style={{ '--d': '.62s' }}>
            <span className="n">&#9733;</span>
            <span className="t">Favorite emoji</span>
            <span className="v">{ly.favoriteEmoji}</span>
          </div>
        )}
        {typeof ly.conversationStarters === 'number' && ly.conversationStarters > 0 && (
          <div className="row r" style={{ '--d': '.74s' }}>
            <span className="n">&#9733;</span>
            <span className="t">Conversations started</span>
            <span className="v">{fmt(ly.conversationStarters)}</span>
          </div>
        )}
        {typeof ly.avgResponseMinutes === 'number' && ly.avgResponseMinutes > 0 && (
          <div className="row r" style={{ '--d': '.86s' }}>
            <span className="n">&#9733;</span>
            <span className="t">Avg. reply time last year</span>
            <span className="v">~{Math.round(ly.avgResponseMinutes)} min</span>
          </div>
        )}
        <p className="sf r" style={{ '--d': '1s' }}>Same group. A year apart. Look how far you&rsquo;ve come.</p>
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
    <FlexCard member={p} community={community} stats={p.flexStats && p.flexStats.length ? p.flexStats : cs} />
  ));

  if (p.summary) {
  // One-line summary
  add(4, 'aura2', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>In one breath.</p>
      <p className="ln r" style={{ fontSize: '36px', '--d': '.3s' }}>{p.summary}</p>
      <p className="sf r" style={{ '--d': '.55s' }}>The {p.id} of Python 9ja &mdash; 2026, wrapped.</p>
    </>
  ));
  }

  add(4, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>That&rsquo;s your 2026.</p>
      <p className="ln r" style={{ fontSize: '42px', '--d': '.3s' }}>Thanks for being part of Python 9ja.</p>
      <button className="btn r" type="button" style={{ '--d': '.7s' }} onClick={cb.onReplay}>Replay</button>
      {cb.onDownload && (
        <button className="btn r" type="button" style={{ '--d': '.85s', marginTop: '12px', background: 'transparent', color: '#fff', border: '1.5px solid #fff' }} onClick={cb.onDownload}>
          ⬇ Download summary image
        </button>
      )}
      {cb.canSwap && (
        <button className="btn r" type="button" style={{ '--d': '.8s', background: 'transparent', color: '#fff', border: '1.5px solid #fff', marginTop: '12px' }} onClick={cb.onSwap}>
          Try another member
        </button>
      )}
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

// ---------- month bars (community) ----------
function MonthBars({ data }) {
  if (!data || !data.length) return null;
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '180px', marginTop: '24px' }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px' }}>
          <div style={{ width: '100%', height: `${Math.max(4, (v / max) * 140)}px`, borderRadius: '7px 7px 2px 2px', background: v === max ? '#19C968' : 'rgba(255,255,255,0.28)' }} />
          <span style={{ fontSize: '10px', fontWeight: 700, opacity: 0.75 }}>{MN[i]}</span>
        </div>
      ))}
    </div>
  );
}

// ---------- posting personality ring card ----------
function PctCard({ pct, label, sub, color, delay }) {
  const C = 2 * Math.PI * 52;
  const val = typeof pct === 'number' ? Math.max(0, Math.min(100, pct)) : null;
  return (
    <div className="pers-card">
      <div className="pers-ringwrap">
        <svg viewBox="0 0 120 120" className="pers-ring" aria-hidden="true">
          <circle cx="60" cy="60" r="52" className="pers-track" />
          <circle
            cx="60"
            cy="60"
            r="52"
            className="pers-fg"
            style={{ stroke: color, strokeDasharray: C, strokeDashoffset: val != null ? C * (1 - val / 100) : C, animationDelay: delay }}
          />
        </svg>
        <div className="pers-pct" style={{ color }}>{val != null ? `${Math.round(val)}%` : '–'}</div>
      </div>
      <div className="pers-lab">{label}</div>
      <div className="pers-sub">{sub}</div>
    </div>
  );
}

// ---------- month chart (your year at a glance) ----------
function MonthChart({ data }) {
  const max = Math.max(...data, 1);
  const pk = data.indexOf(max);
  return (
    <div className="mchart r" style={{ '--d': '.4s' }} role="img" aria-label="Your messages per month in 2026">
      <div className="mchart-bars">
        {data.map((v, i) => (
          <div key={i} className="mchart-col">
            {i === pk && max > 0
              ? <span className="mchart-bubble">{cfmt(v)}</span>
              : <span className="mchart-val">{v ? cfmt(v) : ''}</span>}
            <div className="mchart-track">
              <div
                className={`mchart-bar${i === pk && max > 0 ? ' peak' : ''}${v ? '' : ' zero'}`}
                style={{ height: `${Math.max(3, (v / max) * 100)}%`, animationDelay: `${i * 0.05}s` }}
              />
            </div>
            <span className="mchart-lab">{MN[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- chat-mate quiz ----------
function MateQuiz({ options }) {
  const [picked, setPicked] = React.useState(null);
  const [opts] = React.useState(() => {
    const a = [...(options || [])];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });
  if (!opts.length) return null;
  const correct = opts.find((o) => o.is_top1);
  return (
    <div>
      <p className="k">Quick quiz</p>
      <p className="ln" style={{ fontSize: '30px' }}>Who was your #1 chat mate?</p>
      <p className="sf" style={{ marginTop: '6px' }}>Tap your answer — your most-replied-with person of 2026.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
        {opts.map((o, idx) => {
          const show = picked !== null;
          const isRight = show && o.is_top1;
          const isWrongPick = show && picked === idx && !o.is_top1;
          const bg = isRight ? '#19C968' : isWrongPick ? '#5C1F24' : '#131A12';
          const fg = isRight ? '#06210F' : '#F2F5F0';
          const bd = isRight ? '#19C968' : isWrongPick ? '#8A2A33' : '#2A3A26';
          return (
            <button
              key={idx}
              type="button"
              disabled={show}
              onClick={() => setPicked(idx)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px',
                width: '100%', padding: '15px 18px', borderRadius: '14px', border: `1.5px solid ${bd}`,
                background: bg, color: fg, fontSize: '16px', fontWeight: 700, textAlign: 'left',
                cursor: show ? 'default' : 'pointer',
              }}
            >
              <span>{o.name}{isRight ? ' ✓' : ''}</span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className="sf" style={{ marginTop: '16px' }}>
          {opts[picked].is_top1
            ? 'Correct — your group-chat memory serves you well.'
            : `Close. Your #1 was ${correct ? correct.name : 'someone else'}.`}
        </p>
      )}
    </div>
  );
}

// ---------- year calendar (per-member day series) ----------
function YearCalendar({ days }) {
  if (!days || !days.length) return null;
  const nums = days.filter((d) => typeof d === 'number');
  const max = Math.max(...nums, 1);
  const color = (v) => {
    if (v === null || v === undefined) return 'rgba(255,255,255,0.07)';
    if (v === 0) return 'rgba(255,255,255,0.15)';
    const t = v / max;
    if (t < 0.02) return '#14401F';
    if (t < 0.08) return '#1B5E2B';
    if (t < 0.25) return '#19C968';
    if (t < 0.6) return '#4ADE80';
    return '#8EFF71';
  };
  return (
    <div style={{ marginTop: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(18, 1fr)', gap: '4px' }}>
        {days.map((v, i) => {
          const iso = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
          return (
            <span
              key={i}
              title={`${iso}${typeof v === 'number' ? ` · ${fmt(v)} messages` : ''}`}
              style={{ aspectRatio: '1', borderRadius: '3px', background: color(v) }}
            />
          );
        })}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', fontSize: '11px', fontWeight: 600, opacity: 0.75 }}>
        <span>Less</span>
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'rgba(255,255,255,0.15)' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#14401F' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#19C968' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#8EFF71' }} />
        <span>More</span>
        <span style={{ marginLeft: 'auto', fontWeight: 700 }}>Loudest day: {fmt(max)} msgs</span>
      </div>
    </div>
  );
}


// ---------- summary card download (PNG via canvas) ----------
let flexNameOverride = '';
let flexDesign = 'classic';
let flexAvatar = null;

function drawSummaryCard({ displayName, archetype, stats, msgs, design = 'classic', avatar = null, community = null, yoy = null, personal = null }) {
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const name = (displayName || 'Your name').trim() || 'Your name';
  const arch = `The ${archetype || ''}`.trim();
  const list = (stats && stats.length ? stats : []).slice(0, 4);
  const LIME = '#DFFF3A', MUT = '#9DBBAE';

  const fitFont = (weight, start, text, maxW) => {
    let size = start;
    x.font = `${weight} ${size}px Inter, sans-serif`;
    while (x.measureText(text).width > maxW && size > 40) { size -= 8; x.font = `${weight} ${size}px Inter, sans-serif`; }
    return size;
  };
  const rr = (px, py, w, h, r) => {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r);
    x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  };
  const initials = () => {
    const parts = name.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '26';
  };
  const drawAvatar = (cx, cy, r) => {
    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    if (avatar && avatar.complete && avatar.naturalWidth) {
      x.clip();
      const iw = avatar.naturalWidth, ih = avatar.naturalHeight;
      const sc = Math.max((r * 2) / iw, (r * 2) / ih);
      const dw = iw * sc, dh = ih * sc;
      x.drawImage(avatar, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      x.fillStyle = 'rgba(223,255,58,0.14)';
      x.fill();
      x.fillStyle = LIME;
      x.font = `800 ${Math.round(r * 0.66)}px Inter, sans-serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(initials(), cx, cy + 4);
      x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    }
    x.restore();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    x.strokeStyle = LIME; x.lineWidth = 6; x.stroke();
  };
  const paintBg = (top, mid, bot, glowCol) => {
    const bg = x.createLinearGradient(0, 0, W * 0.6, H);
    bg.addColorStop(0, top); bg.addColorStop(0.55, mid); bg.addColorStop(1, bot);
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    const glow = x.createRadialGradient(W * 0.85, H * 0.12, 40, W * 0.85, H * 0.12, 760);
    glow.addColorStop(0, glowCol); glow.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    const glow2 = x.createRadialGradient(W * 0.05, H * 0.95, 40, W * 0.05, H * 0.95, 700);
    glow2.addColorStop(0, 'rgba(223,255,58,0.30)'); glow2.addColorStop(1, 'rgba(223,255,58,0)');
    x.fillStyle = glow2; x.fillRect(0, 0, W, H);
    x.font = '800 520px Inter, sans-serif';
    x.strokeStyle = 'rgba(255,255,255,0.13)'; x.lineWidth = 2;
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.strokeText('26', W - 430, H - 260);
  };
  const statGrid = (x0, y0, colW, rowH, center) => {
    list.forEach((st, idx) => {
      const cellX = x0 + (idx % 2) * colW;
      const tx = center ? cellX + colW / 2 : cellX;
      const rowY = y0 + Math.floor(idx / 2) * rowH;
      const val = String(st[0] ?? '—');
      x.textAlign = center ? 'center' : 'left';
      fitFont(800, 80, val, colW - 40);
      x.fillStyle = '#FFFFFF';
      x.fillText(val, tx, rowY);
      x.font = '600 30px Inter, sans-serif';
      x.fillStyle = MUT;
      x.fillText(String(st[1] || '').toUpperCase(), tx, rowY + 52);
      x.textAlign = 'left';
    });
  };

  if (design === 'community') {
    paintBg('#052E22', '#04150F', '#0A0A0A', 'rgba(223,255,58,0.45)');
    x.textAlign = 'center';
    x.fillStyle = LIME;
    x.font = '700 36px Inter, sans-serif';
    try { x.letterSpacing = '8px'; } catch (e) { /* older canvas */ }
    x.fillText('PYTHON 9JA COMMUNITY', W / 2, 190);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    fitFont(800, 110, '2026 WRAPPED', 920);
    x.fillStyle = '#FFFFFF';
    x.fillText('2026 WRAPPED', W / 2, 325);
    drawAvatar(W / 2, 600, 175);
    fitFont(800, 104, name, 920);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, W / 2, 920);
    x.font = '700 46px Inter, sans-serif';
    const pw = x.measureText(arch).width + 80;
    rr(W / 2 - pw / 2, 965, pw, 92, 46);
    x.fillStyle = LIME; x.fill();
    x.fillStyle = '#0A0A0A'; x.textBaseline = 'middle';
    x.fillText(arch, W / 2, 1014);
    x.textBaseline = 'alphabetic';
    statGrid(120, 1245, 420, 230, true);
    x.fillStyle = 'rgba(255,255,255,0.18)';
    x.fillRect(90, 1710, 900, 3);
    x.font = '600 36px Inter, sans-serif';
    x.fillStyle = MUT;
    const cm = community && community.msgs ? community.msgs : msgs;
    const cn = community && community.members ? community.members : null;
    x.fillText(`One of ${cn ? fmt(cn) + ' active members · ' : ''}${fmt(cm || 0)} community messages`, W / 2, 1795);
    x.textAlign = 'left';
  } else if (design === 'poster') {
    paintBg('#03130D', '#020A07', '#000000', 'rgba(25,201,104,0.5)');
    x.fillStyle = LIME;
    x.font = '700 36px Inter, sans-serif';
    try { x.letterSpacing = '8px'; } catch (e) { /* older canvas */ }
    x.fillText('PYTHON 9JA · 2026', 90, 200);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    const bigArch = arch.toUpperCase();
    fitFont(800, 200, bigArch, 920);
    x.fillStyle = LIME;
    x.fillText(bigArch, 90, 420);
    const first = list[0] || ['—', ''];
    fitFont(800, 330, String(first[0]), 920);
    x.fillStyle = '#FFFFFF';
    x.fillText(String(first[0]), 90, 820);
    x.font = '600 40px Inter, sans-serif';
    x.fillStyle = MUT;
    x.fillText(String(first[1] || '').toUpperCase(), 90, 895);
    if (yoy && yoy.messages > 0 && typeof personal === 'number') {
      const pctv = Math.round(((personal - yoy.messages) / yoy.messages) * 100);
      const chip = `${fmt(yoy.messages)} in 2025 → ${fmt(personal)} in 2026 (${pctv >= 0 ? '+' : ''}${pctv}%)`;
      x.font = '700 44px Inter, sans-serif';
      const cw = x.measureText(chip).width + 64;
      rr(90, 980, cw, 96, 48);
      x.fillStyle = 'rgba(223,255,58,0.12)'; x.fill();
      x.strokeStyle = LIME; x.lineWidth = 3; x.stroke();
      x.fillStyle = LIME; x.textBaseline = 'middle';
      x.fillText(chip, 122, 1032);
      x.textBaseline = 'alphabetic';
    }
    drawAvatar(W - 290, H - 540, 195);
    fitFont(800, 118, name, 640);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, 90, H - 330);
    x.font = '500 36px Inter, sans-serif';
    x.fillStyle = MUT;
    x.fillText(`Python 9ja 2026 · ${fmt(msgs || 0)} community messages`, 90, H - 255);
  } else {
    paintBg('#06281F', '#04150F', '#0A0A0A', 'rgba(25,201,104,0.55)');
    drawAvatar(W - 215, 330, 108);
    x.fillStyle = MUT;
    x.font = '500 34px Inter, sans-serif';
    try { x.letterSpacing = '6px'; } catch (e) { /* older canvas */ }
    x.fillText('MY PYTHON 9JA 2026', 90, 215);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    fitFont(800, 170, name, 640);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, 90, 460);
    fitFont(800, 68, arch, 900);
    x.fillStyle = LIME;
    x.fillText(arch, 90, 580);
    x.fillStyle = 'rgba(255,255,255,0.18)';
    x.fillRect(90, 660, 900, 3);
    statGrid(90, 830, 460, 240, false);
    x.font = '500 32px Inter, sans-serif';
    x.fillStyle = MUT;
    x.fillText(`Python 9ja in 2026 · ${fmt(msgs || 0)} messages`, 90, H - 110);
    x.textAlign = 'right';
    x.font = '700 30px Inter, sans-serif';
    x.fillStyle = '#19C968';
    x.fillText('PYTHON 9JA', W - 90, H - 110);
    x.textAlign = 'left';
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'member';
  c.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `python9ja-2026-${slug}-${design}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, 'image/png');
}

// ---------- flex card (finale) ----------
function FlexCard({ member, community, stats }) {
  const [name, setName] = React.useState(member.name || '');
  const [showName, setShowName] = React.useState(false);
  const needsName = member.isNamed === false;
  const displayName = needsName ? (name.trim() || 'Your name') : member.name;
  const [design, setDesign] = React.useState(flexDesign || 'classic');
  const [avatarImg, setAvatarImg] = React.useState(flexAvatar);
  const [avatarUrl, setAvatarUrl] = React.useState('');
  const fileRef = React.useRef(null);
  const pickDesign = (id) => { setDesign(id); flexDesign = id; };
  const onPhoto = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setAvatarImg(img); flexAvatar = img; setAvatarUrl(url); };
    img.src = url;
  };
  const chipStyle = (active) => ({
    flex: 1, padding: '11px 10px', borderRadius: '12px', cursor: 'pointer', pointerEvents: 'auto',
    border: `1.5px solid ${active ? '#DFFF3A' : '#2A3A26'}`,
    background: active ? '#DFFF3A' : '#131A12',
    color: active ? '#0A0A0A' : '#F2F5F0',
    font: '800 14px Inter, sans-serif',
  });
  return (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Your 2026, summed up.</p>
      <div className="card r" style={{ marginTop: '20px', '--d': '.3s' }}>
        <span className="g" aria-hidden="true">26</span>
        <small>My Python 9ja 2026</small>
        <b>{displayName}</b>
        <u>The {member.id}</u>
        <div className="cs">
          {stats.map((x, i) => (
            <div key={i}>
              <strong>{x[0]}</strong>
              <em>{x[1]}</em>
            </div>
          ))}
        </div>
        <p className="ft">Python 9ja in 2026: {fmt(community.msgs)} messages{community.topTopic ? `, top topic ${community.topTopic}` : ''}</p>
      </div>
      {needsName && (
        <div className="r" style={{ '--d': '.55s', marginTop: '18px', textAlign: 'left' }}>
          <button
            type="button"
            className="pill lime"
            style={{ '--d': '0s' }}
            onClick={(e) => { e.stopPropagation(); setShowName(true); }}
          >
            \u270e Add your name to this card
          </button>
          <p className="sf r" style={{ fontSize: '13px', marginTop: '10px', '--d': '0s' }}>
            No name on your number yet? Put one on the card before downloading.
          </p>
        </div>
      )}
      {needsName && showName && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(5,8,5,0.78)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', pointerEvents: 'auto' }}
          onClick={() => setShowName(false)}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          <div
            style={{ width: '100%', maxWidth: '360px', background: '#131A12', border: '1.5px solid #2A3A26', borderRadius: '18px', padding: '22px', pointerEvents: 'auto' }}
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <label htmlFor="flex-name" style={{ display: 'block', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.8, marginBottom: '8px' }}>
              YOUR NAME ON THE CARD
            </label>
            <input
              id="flex-name"
              autoFocus
              value={name}
              onChange={(e) => { setName(e.target.value); flexNameOverride = e.target.value; }}
              placeholder="Type your name"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              style={{
                width: '100%', padding: '13px 15px', borderRadius: '12px', border: '1.5px solid #2A3A26',
                background: '#131A12', color: '#F2F5F0', fontSize: '16px', fontWeight: 600, outline: 'none', pointerEvents: 'auto',
              }}
            />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setShowName(false); }}
              style={{ marginTop: '14px', width: '100%', padding: '13px 20px', borderRadius: '12px', border: 0, background: '#DFFF3A', color: '#0A0A0A', font: '800 15px Inter, sans-serif', cursor: 'pointer', pointerEvents: 'auto' }}
            >
              Done
            </button>
          </div>
        </div>
      )}
        <div className="r" style={{ '--d': '.5s', marginTop: '18px', textAlign: 'left' }}>
          <p style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', opacity: 0.8, marginBottom: '8px' }}>CARD DESIGN</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['classic', 'Classic'], ['community', 'Community'], ['poster', 'Poster']].map(([id, label]) => (
              <button key={id} type="button" style={chipStyle(design === id)} onClick={(e) => { e.stopPropagation(); pickDesign(id); }}>{label}</button>
            ))}
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); if (fileRef.current) fileRef.current.click(); }}
            style={{ marginTop: '10px', width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1.5px solid #2A3A26', background: '#131A12', color: '#F2F5F0', font: '700 15px Inter, sans-serif', cursor: 'pointer', pointerEvents: 'auto' }}
          >
            {avatarUrl ? (
              <span><img src={avatarUrl} alt="" style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover', verticalAlign: 'middle', marginRight: '8px' }} />Change profile photo</span>
            ) : (
              '📷 Add profile photo (optional)'
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => { onPhoto(e.target.files && e.target.files[0]); e.target.value = ''; }}
          />
          <p style={{ fontSize: '12px', opacity: 0.65, marginTop: '8px' }}>Your photo stays on your device — it is drawn into the downloaded card only.</p>
        </div>
        <button
          type="button"
          className="r"
          style={{ '--d': '.55s', marginTop: '16px', width: '100%', padding: '15px 20px', borderRadius: '14px', border: 0, background: '#DFFF3A', color: '#0A0A0A', font: '800 16px Inter, sans-serif', cursor: 'pointer', pointerEvents: 'auto' }}
          onClick={() => drawSummaryCard({ displayName, archetype: member.id, stats, msgs: community.msgs, design, avatar: avatarImg, community, yoy: member.yoy, personal: member.n })}
        >
          ⬇ Download summary image
        </button>
      <p className="sf r" style={{ fontSize: '15px', marginTop: '16px', '--d': '.6s' }}>
        Just the basics. Download it below and share it anywhere.
      </p>
    </>
  );
}

// ---------- main component ----------
export function WrappedChapters() {
  const { currentMember, setMemberKey, members, community, ready } = useWrapped();
  const router = useRouter();

  // No phone entered yet -> fall back to the start (phone entry) page
  React.useEffect(() => {
    if (!sessionStorage.getItem('wrapped_hash')) {
      router.replace('/wrapp/phone');
    }
  }, [router]);
  const bodyRef = React.useRef(null);
  const [i, setI] = React.useState(0);

  const replay = React.useCallback(() => setI(0), []);

  const swap = React.useCallback(() => {
    const idx = members.findIndex((m) => m.key === currentMember.key);
    const nextKey = members[(idx + 1) % members.length].key;
    setMemberKey(nextKey);
    setI(0);
  }, [currentMember.key, members, setMemberKey]);

  const onDownload = React.useCallback(() => {
    const name = (flexNameOverride || '').trim() || currentMember.name;
    const stats = currentMember.flexStats && currentMember.flexStats.length
      ? currentMember.flexStats
      : [[fmt(currentMember.n), 'messages'], [fmt(currentMember.days), 'active days'], [currentMember.id || '—', 'archetype']];
    drawSummaryCard({ displayName: name, archetype: currentMember.id, stats, msgs: community.msgs, design: flexDesign, avatar: flexAvatar, community, yoy: currentMember.yoy, personal: currentMember.n });
  }, [currentMember, community]);

  const onTryAnother = React.useCallback(() => {
    try { sessionStorage.removeItem('wrapped_hash'); } catch (e) { /* ignore */ }
    router.push('/wrapp/phone');
  }, [router]);

  const beats = React.useMemo(
    () => buildBeats(currentMember, community, { onReplay: replay, onSwap: swap, onDownload, onTryAnother, canSwap: members.length > 1 }),
    [currentMember, community, replay, swap, onDownload, onTryAnother]
  );

  const next = React.useCallback(() => setI((v) => Math.min(v + 1, beats.length - 1)), [beats.length]);
  const prev = React.useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  // scale-to-fit for oversized content (measured next frame, after mount)
  React.useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const fit = body.firstElementChild;
    const inEl = fit && fit.firstElementChild;
    if (!inEl) return;
    let raf = 0;
    const measure = () => {
      inEl.style.transform = '';
      const fh = fit.clientHeight, fw = fit.clientWidth;
      const ih = inEl.offsetHeight, iw = inEl.scrollWidth;
      if (!fh || !fw || !ih || !iw) return;
      const s = Math.max(0.45, Math.min(1, fh / ih, fw / iw));
      if (Number.isFinite(s) && s < 1) {
        inEl.style.transformOrigin = 'center center';
        inEl.style.transform = `scale(${s})`;
      }
    };
    raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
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

  if (!ready) {
    return (
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
        <div className="stage night">
          <div className="grain" aria-hidden="true" />
          <div className="col" style={{ justifyContent: 'center' }}>
            <p className="k" style={{ '--d': '.1s' }}>Loading your 2026…</p>
            <p className="ln" style={{ fontSize: '34px', '--d': '.3s' }}>One sec — pulling your story together.</p>
          </div>
        </div>
      </div>
    );
  }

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
          {members.length > 1 ? (
            <button className="demo" type="button" onClick={swap}>
              {currentMember.name} ⇄
            </button>
          ) : (
            <span className="demo">{currentMember.notFound ? 'Community only' : currentMember.name}</span>
          )}
          <MusicPlayer chapter={chapterIdx} hidden={chapterIdx === 4 || i === beats.length - 1} />
          <div className="zl" aria-hidden="true" onClick={prev} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
          <div className="zr" aria-hidden="true" onClick={next} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
          <div className="body" ref={bodyRef} aria-live="polite">
            <div className="fit">
              <div className="in" key={`${currentMember.key}-${i}`}>{cur ? cur.html : null}</div>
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
