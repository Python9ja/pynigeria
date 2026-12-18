'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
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
  const add = (ch, bg, html, extra) => b.push({ ch, bg, html, ...extra });

  const intro = (ch, bg, title, subtitle) =>
    add(ch, bg, (
      <>
        <div className="ghost" aria-hidden="true">0{ch + 1}</div>
        <p className="k r" style={{ '--d': '.2s' }}>Chapter {ch + 1} of 5</p>
        <h2 className="big r" style={{ fontSize: 'clamp(38px, 11vw, 54px)', marginTop: '14px', '--d': '.2s' }}>{title}</h2>
        <p className="sf r" style={{ '--d': '.5s' }}>{subtitle}</p>
      </>
    ), { ms: 4400 });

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
      <p className="big r" style={{ fontSize: 'clamp(44px, 13vw, 62px)', '--d': '.2s' }}>Year in</p>
      <p className="big r" style={{ fontSize: 'clamp(88px, 28vw, 136px)', '--d': '.3s' }}>2026</p>
      <p className="big r" style={{ fontSize: 'clamp(64px, 21vw, 100px)', '--d': '.4s' }}>recap</p>
      <span className="tag r" style={{ right: '4px', top: '26px', '--rot': '4deg', '--d': '.5s' }}>Python 9ja</span>
      <span className="tag r" style={{ left: 'clamp(64px, 24vw, 120px)', bottom: '-12px', '--d': '.7s' }}>in code</span>
    </div>
  ));

  intro(0, 'aura', 'The community', 'How Python 9ja showed up together this year.');
  add(0, 'aura', (
    <>
      <p className="k r" style={{ '--d': '.1s' }}>Let&rsquo;s start with everyone.</p>
      <p className="big r lime" style={{ fontSize: fmt(community.msgs).length >= 6 ? 'clamp(60px, 19vw, 104px)' : 'clamp(80px, 24vw, 132px)', '--d': '.2s' }}>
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
      <p className="big r lime" style={{ fontSize: 'clamp(44px, 14vw, 76px)', '--d': '.2s' }}>{community.day}</p>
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
        <MonthChart data={community.monthlySeries} label="Community messages per month in 2026" />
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
        <span className="pill pill-solid r" style={{ '--d': '0s' }}>&#128165; Biggest day of 2026</span>
        <p className="big r lime" style={{ fontSize: 'clamp(28px, 8.5vw, 38px)', lineHeight: '1.08', '--d': '.2s' }}>{ex[0].headline}</p>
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

  // Community: first message of 2026 (WhatsApp dark-mode incoming group bubble)
  if (community.firstMessage2026) {
    add(0, 'green', <CommunityFirstMessageReveal message={community.firstMessage2026} />);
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
    add(0, 'mist', <LoudestTenReveal top10={community.top10} p={p} />, { ms: 8500 });
  }

  // Community: Hall of Fame
  if (community.hallOfFame && community.hallOfFame.length) {
    const medals = ['\uD83E\uDD47', '\uD83E\uDD48', '\uD83E\uDD49'];
    add(0, 'aura2', (
      <>
        <span className="pill pill-solid r" style={{ '--d': '0s' }}>\uD83C\uDFC6 Hall of Fame</span>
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
    ), { ms: 8500 });
  }

  // Last year, community level (bonus YoY)
  if (community.lastYear) {
    add(0, 'night', <CommunityYoYReveal community={community} />, { ms: 8500 });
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
      <p className="big r lime" style={{ fontSize: fmt(p.n).length >= 6 ? 'clamp(60px, 19vw, 104px)' : 'clamp(80px, 24vw, 132px)', '--d': '.2s' }}>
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
            <p className="big r" style={{ fontSize: 'clamp(84px, 26vw, 148px)', '--d': '.2s' }}>{hr(p.hour)}</p>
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
        <p className="big r lime" style={{ fontSize: fmt(p.days).length >= 6 ? 'clamp(60px, 19vw, 104px)' : 'clamp(80px, 24vw, 132px)', '--d': '.2s' }}>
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
    add(1, 'forest', <RankReveal p={p} community={community} />);
  }

  // Daily posting rhythm (100% day/night/morning breakdown)
  if (p.nightOwl != null || p.earlyBird != null) {
    add(1, 'night', <PostingRhythmReveal p={p} />);
  }

  // Chat-mate quiz
  if (p.quiz && p.quiz.ready && p.quiz.options && p.quiz.options.length) {
    add(1, 'aura2', (
      <MateQuiz options={p.quiz.options} onAnswer={cb.onQuizAnswer} />
    ), { gate: 'quiz', ms: 3200 });
  }

  if (p.mate) {
    add(1, 'aura2', <ChatMateReveal p={p} />);
  }

  if (p.months >= 3) {
    const act = p.monthly.map((v, i) => [v, i]).filter(([v]) => v > 0);
    const quiet = act.length ? act.reduce((a, b) => (a[0] <= b[0] ? a : b)) : null;
    add(1, 'forest', (
      <>
        <p className="k r" style={{ '--d': '.1s' }}>Your year at a glance.</p>
        <p className="big r lime" style={{ fontSize: 'clamp(38px, 11vw, 54px)', '--d': '.2s' }}>{MF[pk]}</p>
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
        <p className="big r lime" style={{ fontSize: 'clamp(56px, 17vw, 96px)', '--d': '.2s' }}>{p.stand}</p>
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

  add(2, 'mist', <ArchetypeReveal p={p} />, { ms: 8000 });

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
    // Community circle (real exchange counts + subtle relative fill bar)
    add(2, 'mist', <CommunityCircleReveal circle={p.circle} top3Full={p.top3Full} />);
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
    // First & last message (WhatsApp dark-mode chat bubbles)
    add(3, 'aura', <FirstLastChatReveal firstMessage={p.firstMessage} lastMessage={p.lastMessage} />, { ms: 8500 });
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
            <a className="pill r lime" style={{ '--d': '.55s' }} href={proj.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>View the project &rarr;</a>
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
        <p className="sf r" style={{ '--d': '.5s' }}>Brighter means louder. Tap or hover any square.</p>
      </>
    ), { ms: 9000 });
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
    <FlexCard
      member={p}
      community={community}
      stats={p.flexStats && p.flexStats.length ? p.flexStats : cs}
      onUnwrap={cb.onPackUnwrap}
    />
  ), { gate: 'pack', noAuto: true });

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

// ---------- editorial posting rhythm card ----------
function RhythmCard({ pct, label, sub, color, lead, delay }) {
  const val = typeof pct === 'number' ? Math.max(0, Math.min(100, pct)) : null;
  return (
    <div className={`rhythm-card${lead ? ' lead' : ''}`}>
      <div className="rhythm-pct" style={{ color }}>{val != null ? `${Math.round(val)}%` : '–'}</div>
      <div className="rhythm-track" aria-hidden="true">
        <div className="rhythm-fill" style={{ width: `${val ?? 0}%`, background: color, animationDelay: delay }} />
      </div>
      <div className="rhythm-lab">{label}</div>
      <div className="rhythm-sub">{sub}</div>
    </div>
  );
}

// ---------- month chart (shared by community + personal) ----------
function MonthChart({ data, label = 'Your messages per month in 2026' }) {
  if (!data || !data.length) return null;
  const max = Math.max(...data, 1);
  const pk = data.indexOf(max);
  return (
    <div className="mchart r" style={{ '--d': '.4s' }} role="img" aria-label={label}>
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

function shortDay(str, yrSuffix) {
  if (!str) return '';
  const m1 = String(str).match(/^([A-Za-z]+)\s+(\d{1,2})(?:,\s*\d{4})?$/);
  if (m1) return `${m1[2]} ${m1[1].slice(0, 3)} ${yrSuffix}`;
  const m2 = String(str).match(/^(\d{1,2})\s+([A-Za-z]+)(?:\s+\d{4})?$/);
  if (m2) return `${m2[1]} ${m2[2].slice(0, 3)} ${yrSuffix}`;
  return `${str} ${yrSuffix}`;
}

function CommunityCircleReveal({ circle, top3Full }) {
  const reduced = useReducedMotion();
  const hasCounts = Array.isArray(top3Full) && top3Full.some((x) => typeof x?.backAndForths === 'number' && x.backAndForths > 0);
  const maxCounts = hasCounts
    ? Math.max(1, ...top3Full.map((x) => x?.backAndForths || 0))
    : 1;

  return (
    <>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.06 }}
      >
        No one builds alone.
      </motion.p>
      <motion.h2
        className="ln"
        style={{ fontSize: '34px', margin: '0' }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.16 }}
      >
        Your community circle
      </motion.h2>
      <motion.p
        style={{ margin: '8px 0 6px', fontWeight: 500 }}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.24 }}
      >
        {hasCounts ? 'Ranked by back-and-forth chats.' : 'The people you vibed with most.'}
      </motion.p>

      {circle.map((name, k) => {
        const info = top3Full && top3Full[k];
        const count = info && typeof info.backAndForths === 'number' && info.backAndForths > 0
          ? info.backAndForths
          : null;
        const pct = info && typeof info.scorePct === 'number'
          ? Math.max(0.08, Math.min(1, info.scorePct / 100))
          : count != null
            ? Math.max(0.08, Math.min(1, count / maxCounts))
            : null;
        const d = 0.34 + k * 0.13;

        return (
          <motion.div
            key={k}
            className="row"
            style={{ position: 'relative', overflow: 'hidden' }}
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: d, ease: [0.22, 1, 0.36, 1] }}
          >
            {pct != null && (
              <motion.span
                aria-hidden="true"
                initial={reduced ? { scaleX: pct } : { scaleX: 0 }}
                animate={{ scaleX: pct }}
                transition={{ duration: 0.6, delay: d + 0.08, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  transformOrigin: 'left center',
                  background: k === 0 ? 'rgba(25, 201, 104, 0.16)' : 'rgba(25, 201, 104, 0.1)',
                  pointerEvents: 'none',
                }}
              />
            )}
            <span className="n" style={{ position: 'relative', zIndex: 1 }}>{k + 1}</span>
            <span className="t" style={{ position: 'relative', zIndex: 1 }}>{name}</span>
            <span className="v" style={{ position: 'relative', zIndex: 1 }}>
              {count != null ? fmt(count) : '\u2665'}
            </span>
          </motion.div>
        );
      })}

      <motion.p
        className="sf"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.8 }}
      >
        Good chats happen with good people.
      </motion.p>
    </>
  );
}

function PostingRhythmReveal({ p }) {
  const reduced = useReducedMotion();
  const night = Math.max(0, Math.min(100, Math.round(p.nightOwl || 0)));
  const early = Math.max(0, Math.min(100 - night, Math.round(p.earlyBird || 0)));
  const day = Math.max(0, 100 - night - early);

  let verdict = 'Prime-time regular.';
  if (night >= 25 && night > early) verdict = 'Certified night owl.';
  else if (early >= 25 && early > night) verdict = 'Up with the first commit.';
  else if (night >= 15 && early >= 15) verdict = 'Round-the-clock energy.';
  else if (p.hour !== null && p.hour >= 18 && p.hour <= 22) verdict = 'Evening prime-timer.';
  else if (p.hour !== null && p.hour >= 9 && p.hour <= 17) verdict = 'Daytime regular.';
  else if (day < 75 && night > early) verdict = 'Leans late-night.';
  else if (day < 75 && early > night) verdict = 'Leans early-morning.';

  const segments = [
    { id: 'day', label: 'Day & evening', hint: '8am – midnight', pct: day, color: '#19C968' },
    { id: 'night', label: 'Late night', hint: 'midnight – 5am', pct: night, color: '#DFFF3A' },
    { id: 'early', label: 'Early morning', hint: '5am – 8am', pct: early, color: '#9DBBAE' },
  ];
  const topPct = Math.max(day, night, early);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.06 }}
      >
        Your daily clock.
      </motion.p>

      <motion.p
        className="big lime"
        style={{ fontSize: 'clamp(30px, 9vw, 40px)', lineHeight: '1.08', marginTop: '10px' }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, delay: 0.16 }}
      >
        {verdict}
      </motion.p>

      {/* 100% stacked bar */}
      <div
        aria-label={`Day and evening ${day}%, late night ${night}%, early morning ${early}%`}
        style={{
          width: '100%',
          height: '18px',
          borderRadius: '99px',
          background: 'rgba(255, 255, 255, 0.08)',
          padding: '3px',
          display: 'flex',
          gap: '3px',
          marginTop: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        {segments.map((seg, idx) =>
          seg.pct > 0 ? (
            <motion.div
              key={seg.id}
              initial={reduced ? false : { flexGrow: 0, opacity: 0.4 }}
              animate={{ flexGrow: seg.pct, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.28 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              style={{
                flexBasis: 0,
                minWidth: seg.pct > 0 ? '6px' : 0,
                height: '100%',
                borderRadius: '99px',
                background: seg.color,
              }}
            />
          ) : null
        )}
      </div>

      {/* 3 breakdown rows */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '18px' }}>
        {segments.map((seg, idx) => {
          const isLead = seg.pct === topPct && seg.pct > 0;
          return (
            <motion.div
              key={seg.id}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: 0.38 + idx * 0.09 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '13px 16px',
                borderRadius: '14px',
                background: isLead ? 'rgba(6, 40, 31, 0.85)' : 'rgba(255, 255, 255, 0.045)',
                border: isLead ? `1px solid ${seg.color}` : '1px solid rgba(255, 255, 255, 0.09)',
                textAlign: 'left',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: '11px',
                  height: '11px',
                  borderRadius: '50%',
                  background: seg.color,
                  flexShrink: 0,
                  boxShadow: isLead ? `0 0 10px ${seg.color}` : 'none',
                }}
              />
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block', fontSize: '15.5px', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                  {seg.label}
                </b>
                <small style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--mute)', marginTop: '2px' }}>
                  {seg.hint}
                </small>
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '26px',
                  fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: isLead ? seg.color : '#fff',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {seg.pct}%
              </span>
            </motion.div>
          );
        })}
      </div>

      {(p.hour !== null || p.wd) && (
        <motion.p
          className="sf"
          style={{ marginTop: '18px', fontSize: '15px', color: 'var(--mute)' }}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.72 }}
        >
          {p.hour !== null ? `Peak hour: ${hr(p.hour)}` : ''}
          {p.hour !== null && p.wd ? ' · ' : ''}
          {p.wd ? `Power day: ${p.wd}` : ''}
        </motion.p>
      )}
    </div>
  );
}

const WA_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseChatEntry(raw) {
  if (!raw || typeof raw !== 'string') return { dateLabel: null, time: null, text: '' };
  const m = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{1,2}:\d{2}))?\s*[—–-]\s*([\s\S]+)$/);
  if (!m) return { dateLabel: null, time: null, text: raw.trim() };
  const yr = m[1];
  const mo = WA_MONTHS[parseInt(m[2], 10) - 1] || m[2];
  const dy = parseInt(m[3], 10);
  const time = m[4] || null;
  let text = m[5].trim();
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith('“') && text.endsWith('”'))) {
    text = text.slice(1, -1).trim();
  }
  return { dateLabel: `${dy} ${mo} ${yr}`, time, text };
}

function WhatsAppDoubleTick() {
  return (
    <svg
      width="16"
      height="11"
      viewBox="0 0 16 11"
      fill="none"
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <path
        d="M11.071 0.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.336-.146.47.47 0 0 0-.343.146l-.311.31a.445.445 0 0 0-.14.337c0 .136.047.25.14.343l2.996 2.996a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.672-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.363-.273Zm3.6 0a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-1.088-1.028-.675.833 1.482 1.482a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.672-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.371-.246Z"
        fill="#53BDEB"
      />
    </svg>
  );
}

function WhatsAppBubble({ entry, delay, reduced }) {
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 12 }}>
      {entry.dateLabel && (
        <motion.span
          initial={reduced ? false : { opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, delay }}
          style={{
            display: 'inline-block',
            background: 'rgba(11, 20, 26, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#D1D7DB',
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '0.01em',
            padding: '4px 12px',
            borderRadius: '8px',
            marginBottom: '10px',
            backdropFilter: 'blur(6px)',
          }}
        >
          {entry.dateLabel}
        </motion.span>
      )}

      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.9, y: 12, x: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26, delay: delay + 0.1 }}
        style={{
          position: 'relative',
          alignSelf: 'flex-end',
          maxWidth: '92%',
          minWidth: '150px',
          marginRight: '8px',
          background: '#005C4B',
          color: '#E9EDEF',
          borderRadius: '12px 0 12px 12px',
          padding: '10px 14px 8px',
          textAlign: 'left',
          boxShadow: '0 10px 26px rgba(4, 26, 20, 0.36)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          transformOrigin: 'right top',
        }}
      >
        <svg
          width="9"
          height="13"
          viewBox="0 0 9 13"
          aria-hidden="true"
          style={{ position: 'absolute', top: -1, right: -8, display: 'block' }}
        >
          <path d="M0 0h8.5c.6 0 .8.7.4 1.1L0 12V0Z" fill="#005C4B" />
        </svg>

        <p
          style={{
            margin: 0,
            fontSize: '15.5px',
            lineHeight: 1.4,
            fontWeight: 500,
            color: '#E9EDEF',
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
        >
          {entry.text}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '4px',
            marginTop: '5px',
          }}
        >
          {entry.time && (
            <span
              style={{
                fontSize: '11px',
                lineHeight: 1,
                color: 'rgba(233, 237, 239, 0.68)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {entry.time}
            </span>
          )}
          <WhatsAppDoubleTick />
        </div>
      </motion.div>
    </div>
  );
}

function CommunityFirstMessageReveal({ message }) {
  const reduced = useReducedMotion();
  const time = message.time || '00:01';
  const dateLabel = message.date
    ? parseChatEntry(`${message.date} — x`).dateLabel || '1 Jan 2026'
    : '1 Jan 2026';

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <motion.span
        initial={reduced ? false : { opacity: 0, y: 6, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, delay: 0.08 }}
        style={{
          display: 'inline-block',
          background: 'rgba(11, 20, 26, 0.86)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          color: '#E9EDEF',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '0.01em',
          padding: '5px 13px',
          borderRadius: '8px',
          marginBottom: '16px',
          boxShadow: '0 4px 14px rgba(6, 40, 31, 0.16)',
        }}
      >
        {dateLabel}
      </motion.span>

      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.9, y: 12, x: -12 }}
        animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26, delay: 0.22 }}
        style={{
          position: 'relative',
          alignSelf: 'flex-start',
          maxWidth: '94%',
          minWidth: '210px',
          marginLeft: '10px',
          background: '#202C33',
          color: '#E9EDEF',
          borderRadius: '0 14px 14px 14px',
          padding: '12px 16px 10px',
          textAlign: 'left',
          boxShadow: '0 16px 34px rgba(6, 40, 31, 0.28)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          transformOrigin: 'left top',
        }}
      >
        <svg
          width="9"
          height="13"
          viewBox="0 0 9 13"
          aria-hidden="true"
          style={{ position: 'absolute', top: -1, left: -8, display: 'block' }}
        >
          <path d="M9 0H.5C-.1 0-.3.7.1 1.1L9 12V0Z" fill="#202C33" />
        </svg>

        {message.sender && (
          <p
            style={{
              margin: '0 0 5px',
              fontSize: '13.5px',
              fontWeight: 700,
              color: '#DFFF3A',
              letterSpacing: '0.01em',
            }}
          >
            {message.sender}
          </p>
        )}

        <p
          style={{
            margin: 0,
            fontSize: '20px',
            lineHeight: 1.38,
            fontWeight: 500,
            color: '#E9EDEF',
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
        >
          {message.text}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            marginTop: '6px',
          }}
        >
          <span
            style={{
              fontSize: '11.5px',
              lineHeight: 1,
              color: 'rgba(233, 237, 239, 0.65)',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {time}
          </span>
        </div>
      </motion.div>

      <motion.p
        className="sf"
        style={{ marginTop: 22 }}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.46 }}
      >
        The very first message of 2026.
      </motion.p>
    </div>
  );
}

function FirstLastChatReveal({ firstMessage, lastMessage }) {
  const reduced = useReducedMotion();
  const first = parseChatEntry(firstMessage);
  const last = lastMessage ? parseChatEntry(lastMessage) : null;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.05 }}
      >
        Where it all began.
      </motion.p>

      <WhatsAppBubble entry={first} delay={0.18} reduced={reduced} />

      {last && (
        <>
          <motion.p
            className="k"
            style={{ marginTop: 26 }}
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.62 }}
          >
            And how it ended.
          </motion.p>
          <WhatsAppBubble entry={last} delay={0.74} reduced={reduced} />
        </>
      )}
    </div>
  );
}

// ---------- Loudest Ten: #10 -> #1 Countdown + Racing Bars + Heavy #1 Drop & Lime Flash ----------
function LoudestTenReveal({ top10, p }) {
  const reduced = useReducedMotion();
  const showPin = p.rank && p.rank > 10;
  const total = top10.length;
  const maxMsgs = Math.max(1, ...top10.map((r) => r.messages || 0));

  const delayFor = (k) => {
    const rev = total - 1 - k; // 0 for #10, total-1 for #1
    if (k === 0) return 0.24 + (total - 4) * 0.06 + 0.12 + 0.14 + 0.2;
    if (k === 1) return 0.24 + (total - 4) * 0.06 + 0.12 + 0.14;
    if (k === 2) return 0.24 + (total - 4) * 0.06 + 0.12;
    return 0.24 + rev * 0.06;
  };
  const crownDelay = delayFor(0);

  return (
    <>
      <motion.h2
        className="ln"
        style={{ fontSize: '34px', margin: '0' }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        The loudest ten
      </motion.h2>
      <motion.p
        style={{ margin: '8px 0 6px', fontWeight: 500 }}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        Ranked by messages sent.
      </motion.p>

      {top10.map((r, k) => {
        const isMe = r.display_name === p.name;
        const isFirst = k === 0;
        const isDark = isFirst || isMe;
        const d = delayFor(k);
        const pct = Math.max(0.1, Math.min(1, (r.messages || 0) / maxMsgs));

        if (isFirst) {
          return (
            <motion.div
              key={k}
              className={`row${isMe ? ' me' : ''}`}
              style={{
                position: 'relative',
                zIndex: 3,
                background: '#0A0A0A',
                color: '#fff',
                border: '1.5px solid var(--lime)',
                boxShadow: '0 12px 28px rgba(6, 40, 31, 0.24)',
              }}
              initial={reduced ? false : { opacity: 0, scale: 1.09, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 25, delay: d }}
            >
              {!reduced && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0.9, boxShadow: '0 0 0 0px rgba(223, 255, 58, 0.85)' }}
                    animate={{ opacity: 0, boxShadow: '0 0 0 14px rgba(223, 255, 58, 0)' }}
                    transition={{ duration: 0.55, delay: d + 0.07, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      position: 'absolute',
                      inset: -1.5,
                      borderRadius: '16px',
                      pointerEvents: 'none',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '14.5px',
                      overflow: 'hidden',
                      pointerEvents: 'none',
                    }}
                  >
                    <motion.span
                      initial={{ x: '-130%' }}
                      animate={{ x: '280%' }}
                      transition={{ duration: 0.78, delay: d + 0.18, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: '42%',
                        background:
                          'linear-gradient(105deg, transparent 0%, rgba(223, 255, 58, 0.14) 38%, rgba(255, 255, 255, 0.22) 52%, rgba(223, 255, 58, 0.12) 64%, transparent 100%)',
                      }}
                    />
                  </span>
                </>
              )}
              <span className="n" style={{ position: 'relative', zIndex: 1, background: 'var(--lime)', color: 'var(--ink)' }}>
                {r.rank}
              </span>
              <span className="t" style={{ position: 'relative', zIndex: 1 }}>
                {r.display_name}{isMe ? ' · you' : ''}{' '}
                <span style={{ opacity: 0.65, fontWeight: 500, fontSize: '13px' }}>· {r.archetype}</span>
              </span>
              <span className="v" style={{ position: 'relative', zIndex: 1, color: 'var(--lime)' }}>
                {fmt(r.messages)}
              </span>
            </motion.div>
          );
        }

        const recoilPx = k === 1 ? 4 : k === 2 ? 2 : 0;

        return (
          <motion.div
            key={k}
            style={{ width: '100%' }}
            animate={recoilPx && !reduced ? { y: [0, recoilPx, 0] } : undefined}
            transition={recoilPx ? { duration: 0.28, delay: crownDelay + 0.07, ease: [0.22, 1, 0.36, 1] } : undefined}
          >
            <motion.div
              className={`row${isMe ? ' me' : ''}`}
              style={{ position: 'relative', overflow: 'hidden' }}
              initial={reduced ? false : { opacity: 0, x: -16, scale: 0.98 }}
              animate={
                isMe && !reduced
                  ? { opacity: 1, x: 0, scale: [0.97, 1.025, 1] }
                  : { opacity: 1, x: 0, scale: 1 }
              }
              transition={{ type: 'spring', stiffness: 360, damping: 26, delay: d }}
            >
              {!isDark && (
                <motion.span
                  aria-hidden="true"
                  initial={reduced ? { scaleX: pct } : { scaleX: 0 }}
                  animate={{ scaleX: pct }}
                  transition={{
                    duration: 0.44,
                    delay: reduced ? 0 : d + 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transformOrigin: 'left center',
                    background: 'rgba(25, 201, 104, 0.13)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              {isMe && (
                <motion.span
                  aria-hidden="true"
                  initial={reduced ? { scaleX: pct } : { scaleX: 0 }}
                  animate={{ scaleX: pct }}
                  transition={{
                    duration: 0.44,
                    delay: reduced ? 0 : d + 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: '3px',
                    transformOrigin: 'left center',
                    background: 'var(--lime)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              <span className="n" style={{ position: 'relative', zIndex: 1 }}>{r.rank}</span>
              <span className="t" style={{ position: 'relative', zIndex: 1 }}>
                {r.display_name}{isMe ? ' · you' : ''}{' '}
                <span style={{ opacity: 0.65, fontWeight: 500, fontSize: '13px' }}>· {r.archetype}</span>
              </span>
              <span className="v" style={{ position: 'relative', zIndex: 1 }}>{fmt(r.messages)}</span>
            </motion.div>
          </motion.div>
        );
      })}

      {showPin && (
        <motion.div
          className="row me"
          style={{ position: 'relative', overflow: 'hidden' }}
          initial={reduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24, delay: crownDelay + 0.24 }}
        >
          <motion.span
            aria-hidden="true"
            initial={reduced ? { scaleX: Math.max(0.08, Math.min(1, (p.n || 0) / maxMsgs)) } : { scaleX: 0 }}
            animate={{ scaleX: Math.max(0.08, Math.min(1, (p.n || 0) / maxMsgs)) }}
            transition={{ duration: 0.45, delay: reduced ? 0 : crownDelay + 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: '3px',
              transformOrigin: 'left center',
              background: 'var(--lime)',
              pointerEvents: 'none',
            }}
          />
          <span className="n" style={{ position: 'relative', zIndex: 1 }}>{p.rank}</span>
          <span className="t" style={{ position: 'relative', zIndex: 1 }}>{p.name} · you</span>
          <span className="v" style={{ position: 'relative', zIndex: 1 }}>{fmt(p.n)}</span>
        </motion.div>
      )}
    </>
  );
}

// ---------- Community YoY Face-Off (2025 vs 2026) ----------
function CommunityYoYReveal({ community }) {
  const reduced = useReducedMotion();
  const lyC = community.lastYear;
  const dMsgsC = lyC.totalMessages > 0 ? Math.round(((community.msgs - lyC.totalMessages) / lyC.totalMessages) * 100) : null;

  return (
    <>
      <motion.span
        className="pill lime"
        style={{ marginTop: 0 }}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
      >
        Year on year
      </motion.span>
      <motion.h2
        className="ln"
        style={{ fontSize: '36px', margin: '16px 0 0' }}
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.14 }}
      >
        2025 set the pace.
      </motion.h2>
      <motion.p
        className="sf"
        style={{ marginTop: '8px' }}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.24 }}
      >
        Same community, one year apart.
      </motion.p>

      <div className="yoy-panel">
        <motion.div
          className="yoy-col"
          initial={reduced ? false : { x: -34, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.32 }}
        >
          <p className="yoy-yr">2025</p>
          <p className="yoy-num"><Counter value={lyC.totalMessages || 0} /></p>
          <p className="yoy-cap">Messages</p>
          <div className="yoy-rule" />
          <p className="yoy-sub">{fmt(lyC.activeMembers || 0)}</p>
          <p className="yoy-cap">Active members</p>
        </motion.div>

        <div className="yoy-div" aria-hidden="true">
          <motion.span
            initial={reduced ? false : { scale: 0, rotate: -18, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.48 }}
          >
            VS
          </motion.span>
        </div>

        <motion.div
          className="yoy-col"
          initial={reduced ? false : { x: 34, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.38 }}
        >
          <p className="yoy-yr">2026</p>
          <p className="yoy-num lime"><Counter value={community.msgs || 0} /></p>
          <p className="yoy-cap">Messages</p>
          <div className="yoy-rule" />
          <p className="yoy-sub">{fmt(community.members || 0)}</p>
          <p className="yoy-cap">Active members</p>
        </motion.div>
      </div>

      {lyC.busiestDay && community.day && (
        <motion.p
          className="sf"
          style={{ marginTop: '16px', fontSize: '15px' }}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.72 }}
        >
          Loudest days: <b>{shortDay(lyC.busiestDay, "'25")}</b> &middot; <b>{shortDay(community.day, "'26")}</b>
        </motion.p>
      )}

      {dMsgsC !== null && (
        <div style={{ textAlign: 'center' }}>
          <motion.span
            className="pill pill-solid"
            style={{ fontSize: '18px', padding: '8px 22px', display: 'inline-block' }}
            initial={reduced ? false : { scale: 1.42, opacity: 0, y: -6 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20, delay: 0.92 }}
          >
            {dMsgsC >= 0 ? `+${dMsgsC}%` : `${dMsgsC}%`}
          </motion.span>
          <motion.p
            className="sf"
            style={{ marginTop: '10px', fontSize: '16px' }}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 1.08 }}
          >
            {dMsgsC >= 0 ? 'more messages year on year. The group keeps growing.' : 'vs last year — different year, same family.'}
          </motion.p>
        </div>
      )}
    </>
  );
}

// ---------- Rank Countdown Reveal ----------
function RankReveal({ p, community }) {
  const reduced = useReducedMotion();
  const total = p.totalMembers || community.members || Math.max(p.rank + 25, 50);
  const startFrom = Math.min(total, Math.max(p.rank + 40, Math.min(total, p.rank + 85)));
  const [shown, setShown] = React.useState(reduced ? p.rank : startFrom);
  const [landed, setLanded] = React.useState(!!reduced);

  React.useEffect(() => {
    if (reduced) {
      setShown(p.rank);
      setLanded(true);
      return;
    }
    setShown(startFrom);
    setLanded(false);
    const delayMs = 220;
    const duration = 900;
    let raf = 0;
    const timer = window.setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        const prog = Math.min(1, (now - t0) / duration);
        const eased = 1 - (1 - prog) ** 3;
        const val = Math.round(startFrom - (startFrom - p.rank) * eased);
        setShown(val);
        if (prog < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          setShown(p.rank);
          setLanded(true);
        }
      };
      raf = requestAnimationFrame(tick);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [p.rank, startFrom, reduced]);

  return (
    <>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
      >
        Where you land.
      </motion.p>

      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        {!reduced && landed && (
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.55, opacity: 0.85 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: `2.5px solid ${p.rank <= 3 ? 'var(--lime)' : 'var(--green)'}`,
              pointerEvents: 'none',
            }}
          />
        )}
        <motion.p
          className="big lime"
          style={{ fontSize: 'clamp(80px, 25vw, 136px)', fontVariantNumeric: 'tabular-nums' }}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={
            landed && !reduced
              ? { opacity: 1, y: 0, scale: [1, 1.11, 1] }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={
            landed && !reduced
              ? { scale: { duration: 0.38, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.25 } }
              : { duration: 0.3, delay: 0.14 }
          }
        >
          #{shown}
        </motion.p>
      </div>

      <motion.p
        className="ln"
        style={{ fontSize: '28px' }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.38 }}
      >
        of {fmt(total)} active members.
      </motion.p>
      <motion.p
        className="sf"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 1.18 }}
      >
        {fmt(p.n)} messages put you there.
      </motion.p>
    </>
  );
}

// ---------- Archetype Stamp + Corkboard Slap Reveal ----------
function ArchetypeReveal({ p }) {
  const reduced = useReducedMotion();
  const words = p.id.split(' ');
  const noteColors = [
    ['#0A0A0A', '#fff', '#fff'],
    ['#fff', '#0A0A0A', '#0A0A0A'],
    ['#19C968', '#0A0A0A', '#0A0A0A'],
  ];
  const positions = [
    [0, 0, -3],
    ['min(140px, calc(100% - 168px))', 60, 2.5],
    [8, 150, -2],
  ];

  return (
    <>
      <div className="ghost" aria-hidden="true">03</div>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
      >
        You show up as
      </motion.p>

      <h2 style={{ margin: '12px 0 0' }}>
        <motion.span
          className="ln"
          style={{ display: 'block', margin: '0', fontSize: '30px' }}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
        >
          The
        </motion.span>
        {words.map((w, i) => (
          <motion.span
            key={i}
            className="ln"
            style={{ display: 'block', margin: '2px 0 0', fontSize: 'clamp(42px, 12.5vw, 62px)', transformOrigin: 'center center' }}
            initial={reduced ? false : { opacity: 0, scale: 1.32, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 24, delay: 0.28 + i * 0.11 }}
          >
            {w}
          </motion.span>
        ))}
      </h2>

      {p.id2 && (
        <motion.span
          className="pill"
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.52 }}
        >
          Also a {p.id2.toLowerCase()}
        </motion.span>
      )}
      {p.tagline && (
        <motion.p
          className="sf"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.46 + words.length * 0.08 }}
        >
          {p.tagline}
        </motion.p>
      )}

      <div className="notes">
        {p.ev.slice(0, 3).map((e, k) => {
          const [x, y, rot] = positions[k];
          const [bg, fg, pin] = noteColors[k];
          return (
            <motion.div
              key={k}
              style={{ position: 'absolute', left: x, top: y }}
              initial={reduced ? false : { opacity: 0, scale: 1.24, y: -22, rotate: rot * 2.6 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 22, delay: 0.56 + k * 0.14 }}
            >
              <div
                className="note"
                style={{
                  position: 'relative',
                  left: 0,
                  top: 0,
                  '--rot': `${rot}deg`,
                  background: bg,
                  color: fg,
                  '--pin': pin,
                }}
              >
                <i></i>
                <b>{typeof e[0] === 'number' ? fmt(e[0]) : e[0]}</b>
                <span>{e[1]}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
}

// ---------- chat-mate reveal (Variant #1 + #4: Magnetic Collision + Mutual/One-Sided) ----------
function ChatMateReveal({ p }) {
  const reduced = useReducedMotion();
  const meInitial = (p.name && p.name[0]) || '?';
  const mateInitial = (p.mate && p.mate[0]) || '?';
  const isMutual = !!(p.mateInfo && p.mateInfo.isMutual);
  const nameSize = p.mate.length > 10 ? 'clamp(36px, 10.5vw, 56px)' : 'clamp(50px, 15vw, 84px)';

  return (
    <>
      <motion.span
        className="pill lime"
        style={{ margin: '0 0 18px' }}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        Your ChatMate
      </motion.span>
      <motion.p
        className="k"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        Every chat needs a counterpart.
      </motion.p>

      <div className="duo" style={{ position: 'relative', marginTop: '14px' }} aria-hidden="true">
        {!reduced && isMutual && (
          <>
            <motion.div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '92px',
                height: '92px',
                marginLeft: '-46px',
                marginTop: '-46px',
                borderRadius: '50%',
                border: '2.5px solid var(--lime)',
                pointerEvents: 'none',
              }}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 2.1], opacity: [0, 0.9, 0] }}
              transition={{ duration: 0.65, delay: 0.34, times: [0, 0.2, 1], ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '92px',
                height: '92px',
                marginLeft: '-46px',
                marginTop: '-46px',
                borderRadius: '50%',
                border: '1.5px solid var(--green)',
                pointerEvents: 'none',
              }}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.4, 2.45], opacity: [0, 0.65, 0] }}
              transition={{ duration: 0.8, delay: 0.44, times: [0, 0.2, 1], ease: [0.16, 1, 0.3, 1] }}
            />
          </>
        )}

        {isMutual ? (
          <>
            <motion.span
              initial={reduced ? false : { x: -74, scale: 0.72, opacity: 0, rotate: -14 }}
              animate={{ x: 0, scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20, mass: 0.85, delay: 0.2 }}
            >
              {meInitial}
            </motion.span>
            <motion.span
              initial={reduced ? false : { x: 74, scale: 0.72, opacity: 0, rotate: 14 }}
              animate={{ x: 0, scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20, mass: 0.85, delay: 0.2 }}
            >
              {mateInitial}
            </motion.span>
          </>
        ) : (
          <>
            <motion.span
              initial={reduced ? false : { x: -82, scale: 0.8, opacity: 0, rotate: -10 }}
              animate={reduced ? { x: 0, scale: 1, opacity: 1 } : { x: [-82, 12, -5, 8, 0], scale: [0.8, 1.06, 0.98, 1.02, 1], opacity: 1, rotate: [-10, 6, -3, 2, 0] }}
              transition={{ duration: 0.85, delay: 0.22, times: [0, 0.42, 0.62, 0.8, 1], ease: [0.22, 1, 0.36, 1] }}
            >
              {meInitial}
            </motion.span>
            <motion.span
              initial={reduced ? false : { x: 0, scale: 0.92, opacity: 0 }}
              animate={reduced ? { x: 0, scale: 1, opacity: 1 } : { x: [0, 0, 12, 7], scale: 1, opacity: 1, rotate: [0, 0, 6, 3] }}
              transition={{ duration: 0.85, delay: 0.16, times: [0, 0.48, 0.68, 1], ease: 'easeOut' }}
            >
              {mateInitial}
            </motion.span>
          </>
        )}
      </div>

      <motion.p
        className="big lime"
        style={{ fontSize: nameSize }}
        initial={reduced ? false : { opacity: 0, scale: 0.8, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 22, delay: isMutual ? 0.38 : 0.56 }}
      >
        {p.mate}
      </motion.p>

      <motion.p
        className="ln"
        style={{ fontSize: 'clamp(22px, 6.5vw, 28px)' }}
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: isMutual ? 0.56 : 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
        You and {p.mate} traded the most replies.
      </motion.p>

      <motion.p
        className="sf"
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: isMutual ? 0.72 : 0.86, ease: [0.22, 1, 0.36, 1] }}
      >
        About {p.exch} back-and-forth exchanges this year.
      </motion.p>

      {p.mateInfo && (
        <motion.p
          className="sf"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: isMutual ? 0.84 : 1.0, ease: [0.22, 1, 0.36, 1] }}
        >
          {p.mateInfo.mentions != null ? `${fmt(p.mateInfo.mentions)} mentions · ` : ''}
          {p.mateInfo.isMutual ? "Totally mutual \u2014 you're each other's #1." : 'A one-sided obsession, honestly.'}
        </motion.p>
      )}

      <motion.p
        style={{ fontSize: '13px', fontWeight: 500, margin: '16px 0 0', color: 'var(--mute)' }}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: isMutual ? 0.98 : 1.14 }}
      >
        Estimated from who answered you, or spoke right after you.
      </motion.p>
    </>
  );
}

// ---------- chat-mate quiz (Selection #2: Suspense Beat) ----------
function MateQuiz({ options, onAnswer }) {
  const reduced = useReducedMotion();
  const [picked, setPicked] = React.useState(null);
  const [revealed, setRevealed] = React.useState(false);
  const timerRef = React.useRef(null);
  const [opts] = React.useState(() => {
    const a = [...(options || [])];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  });

  React.useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  if (!opts.length) return null;
  const correct = opts.find((o) => o.is_top1);

  const handlePick = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (reduced) {
      setRevealed(true);
      if (onAnswer) onAnswer();
      return;
    }
    timerRef.current = setTimeout(() => {
      setRevealed(true);
      if (onAnswer) onAnswer();
    }, 420);
  };

  return (
    <div className="quiz-wrap interactive" onClick={(e) => e.stopPropagation()}>
      <p className="k r" style={{ '--d': '.08s' }}>Quick quiz</p>
      <p className="ln r" style={{ fontSize: '30px', '--d': '.2s' }}>Who was your #1 chat mate?</p>
      <p className="sf r" style={{ marginTop: '6px', '--d': '.3s' }}>Pick your guess to unlock the reveal.</p>
      <div className="quiz-list">
        {opts.map((o, idx) => {
          const locked = picked !== null;
          const isPicked = picked === idx;
          const isChecking = locked && !revealed && isPicked;
          const isRight = revealed && o.is_top1;
          const isWrongPick = revealed && isPicked && !o.is_top1;
          const isDimmed = (locked && !revealed && !isPicked) || (revealed && !isRight && !isWrongPick);
          const cls = `quiz-opt${isRight ? ' right' : isWrongPick ? ' wrong' : ''}`;

          let anim = { opacity: 1, y: 0, x: 0, scale: 1 };
          let trans = { duration: 0.36, delay: locked ? 0 : 0.3 + idx * 0.07, ease: [0.22, 1, 0.36, 1] };

          if (isChecking && !reduced) {
            anim = { opacity: 1, y: 0, x: 0, scale: [1, 1.03, 0.99, 1.02] };
            trans = { duration: 0.42, ease: 'easeInOut' };
          } else if (revealed && !reduced) {
            if (isWrongPick) {
              anim = { opacity: 1, y: 0, x: [0, -9, 9, -6, 6, -2, 0], scale: 1 };
              trans = { duration: 0.44, ease: 'easeOut' };
            } else if (isRight) {
              anim = { opacity: 1, y: 0, x: 0, scale: [1, 1.05, 1] };
              trans = { duration: 0.36, delay: isPicked ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] };
            } else if (isDimmed) {
              anim = { opacity: 0.35, y: 0, x: 0, scale: 0.97 };
              trans = { duration: 0.25, ease: 'easeOut' };
            }
          } else if (isDimmed) {
            anim = { opacity: 0.5, y: 0, x: 0, scale: 0.985 };
            trans = { duration: 0.2, ease: 'easeOut' };
          }

          return (
            <motion.button
              key={idx}
              type="button"
              disabled={locked}
              className={cls}
              style={isChecking ? { borderColor: 'var(--lime)', boxShadow: '0 0 0 2px rgba(223,255,58,0.22)' } : undefined}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={anim}
              transition={trans}
              whileTap={locked || reduced ? undefined : { scale: 0.97 }}
              onClick={(e) => {
                e.stopPropagation();
                handlePick(idx);
              }}
            >
              <span>{o.name}</span>
              {isChecking && <span style={{ color: 'var(--lime)', letterSpacing: '0.1em' }}>…</span>}
              {isRight && (
                <motion.span
                  aria-hidden="true"
                  initial={reduced ? false : { scale: 0, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 18, delay: isPicked ? 0.04 : 0.16 }}
                >
                  ✓
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
      {revealed && (
        <motion.p
          className="sf"
          style={{ marginTop: '16px' }}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {opts[picked].is_top1
            ? 'Correct — your group-chat memory serves you well.'
            : `Close. Your #1 was ${correct ? correct.name : 'someone else'}.`}
        </motion.p>
      )}
    </div>
  );
}

// ---------- year calendar (per-member day series) ----------
function YearCalendar({ days }) {
  const [active, setActive] = React.useState(null);
  const COLS = 18;

  const { max, rows, cells } = React.useMemo(() => {
    if (!days || !days.length) return { max: 1, rows: 0, cells: [] };
    const nums = days.filter((d) => typeof d === 'number');
    const mx = Math.max(...nums, 1);
    const getColor = (v) => {
      if (v === null || v === undefined) return 'rgba(255,255,255,0.07)';
      if (v === 0) return 'rgba(255,255,255,0.14)';
      const t = v / mx;
      if (t < 0.02) return '#14401F';
      if (t < 0.08) return '#1B5E2B';
      if (t < 0.25) return '#19C968';
      if (t < 0.6) return '#4ADE80';
      return '#DFFF3A';
    };
    const built = days.map((v, i) => {
      const dt = new Date(Date.UTC(2026, 0, 1 + i));
      const label = `${MN[dt.getUTCMonth()]} ${dt.getUTCDate()}`;
      const t = typeof v === 'number' && v > 0 ? v / mx : 0;
      const isPeak = t >= 0.6;
      const isMid = t > 0 && !isPeak;
      const baseCls = `cal-cell${isPeak ? ' cal-peak' : isMid ? ' cal-active' : ''}`;
      const stagger = ((i * 37) % 17) * 0.18;
      const dur = (isPeak ? 2.3 : 2.9) + ((i * 13) % 7) * 0.22;
      const inDelay = Math.min(0.55, (i / days.length) * 0.55);
      const style = {
        background: getColor(v),
        ...(isPeak || isMid
          ? { '--in-d': `${inDelay.toFixed(2)}s`, '--pulse-d': `${(inDelay + stagger).toFixed(2)}s`, '--dur': `${dur.toFixed(2)}s` }
          : null),
      };
      const aria = `${label}: ${typeof v === 'number' ? `${fmt(v)} messages` : 'no data'}`;
      return { label, baseCls, style, aria };
    });
    return { max: mx, rows: Math.ceil(days.length / COLS), cells: built };
  }, [days]);

  if (!cells.length) return null;

  const idxFromTarget = (target) => {
    const btn = target && target.closest ? target.closest('button[data-idx]') : null;
    if (!btn) return null;
    const n = Number(btn.dataset.idx);
    return Number.isFinite(n) ? n : null;
  };

  const activeVal = active !== null ? days[active] : null;
  const activeLabel = active !== null && cells[active] ? cells[active].label : '';
  const tipX = active !== null ? Math.min(80, Math.max(20, (((active % COLS) + 0.5) / COLS) * 100)) : 50;
  const tipBottom = active !== null ? ((rows - Math.floor(active / COLS)) / rows) * 100 : 0;

  return (
    <div style={{ marginTop: '16px', width: '100%' }}>
      <div
        className="cal-wrap interactive"
        onMouseLeave={() => setActive(null)}
        onClick={(e) => e.stopPropagation()}
      >
        {active !== null && (
          <div
            className="cal-tip"
            role="status"
            style={{ left: `${tipX}%`, bottom: `calc(${tipBottom}% + 8px)` }}
          >
            <span className="cal-tip-date">{activeLabel}</span>
            <span className="cal-tip-dot" aria-hidden="true">&middot;</span>
            <span className="cal-tip-val">
              {typeof activeVal === 'number'
                ? activeVal === 0
                  ? 'Rest day'
                  : `${fmt(activeVal)} ${activeVal === 1 ? 'msg' : 'msgs'}`
                : 'No data'}
            </span>
          </div>
        )}
        <div
          className="cal-grid"
          onMouseOver={(e) => {
            const idx = idxFromTarget(e.target);
            if (idx !== null) setActive(idx);
          }}
          onFocus={(e) => {
            const idx = idxFromTarget(e.target);
            if (idx !== null) setActive(idx);
          }}
          onBlur={(e) => {
            const idx = idxFromTarget(e.target);
            if (idx !== null) setActive((cur) => (cur === idx ? null : cur));
          }}
          onClick={(e) => {
            e.stopPropagation();
            const idx = idxFromTarget(e.target);
            if (idx !== null) setActive((cur) => (cur === idx ? null : idx));
          }}
        >
          {cells.map((cell, i) => (
            <button
              key={i}
              type="button"
              data-idx={i}
              className={active === i ? `${cell.baseCls} is-sel` : cell.baseCls}
              aria-label={cell.aria}
              style={cell.style}
            />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', fontSize: '11px', fontWeight: 600, opacity: 0.75 }}>
        <span>Less</span>
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'rgba(255,255,255,0.14)' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#14401F' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#19C968' }} />
        <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#DFFF3A' }} />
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
let flexUnwrapped = false;

function drawSummaryCard({ displayName, archetype, stats, msgs, design = 'classic', avatar = null, community = null, yoy = null, personal = null, rank = null }) {
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const name = (displayName || 'Your name').trim() || 'Your name';
  const arch = `The ${archetype || ''}`.trim();
  const list = (stats && stats.length ? stats : []).slice(0, 4);
  const serial = rank ? `NO. ${String(rank).padStart(3, '0')}` : '2026 ED.';
  const LIME = '#DFFF3A', GREEN = '#19C968', MUT = '#9DBBAE';

  const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif';
  const SANS = '"DM Sans", system-ui, sans-serif';

  const fitFont = (weight, start, text, maxW, family = DISPLAY) => {
    let size = start;
    x.font = `${weight} ${size}px ${family}`;
    while (x.measureText(text).width > maxW && size > 24) { size -= 4; x.font = `${weight} ${size}px ${family}`; }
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
  const drawSerialPill = (rightX, topY) => {
    x.save();
    x.font = `800 28px ${DISPLAY}`;
    const tw = x.measureText(serial).width;
    const pw = tw + 44, ph = 54;
    rr(rightX - pw, topY, pw, ph, 27);
    x.fillStyle = 'rgba(223,255,58,0.12)'; x.fill();
    x.strokeStyle = 'rgba(223,255,58,0.45)'; x.lineWidth = 2.5; x.stroke();
    x.fillStyle = LIME;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(serial, rightX - pw / 2, topY + ph / 2 + 2);
    x.restore();
  };
  const drawAvatar = (cx, cy, r) => {
    // outer soft halo
    x.save();
    const halo = x.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.48);
    halo.addColorStop(0, 'rgba(223,255,58,0.28)');
    halo.addColorStop(1, 'rgba(223,255,58,0)');
    x.fillStyle = halo;
    x.beginPath(); x.arc(cx, cy, r * 1.48, 0, Math.PI * 2); x.fill();
    x.restore();

    x.save();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    if (avatar && avatar.complete && avatar.naturalWidth) {
      x.clip();
      const iw = avatar.naturalWidth, ih = avatar.naturalHeight;
      const sc = Math.max((r * 2) / iw, (r * 2) / ih);
      const dw = iw * sc, dh = ih * sc;
      x.drawImage(avatar, cx - dw / 2, cy - dh / 2, dw, dh);
    } else {
      const avBg = x.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 8, cx, cy, r);
      avBg.addColorStop(0, 'rgba(223,255,58,0.28)');
      avBg.addColorStop(1, 'rgba(6,40,31,0.95)');
      x.fillStyle = avBg;
      x.fill();
      x.fillStyle = LIME;
      x.font = `800 ${Math.round(r * 0.6)}px ${DISPLAY}`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(initials(), cx, cy + 4);
      x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    }
    x.restore();
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    x.strokeStyle = LIME; x.lineWidth = 6; x.stroke();
    x.beginPath(); x.arc(cx, cy, r + 14, 0, Math.PI * 2);
    x.strokeStyle = 'rgba(223,255,58,0.2)'; x.lineWidth = 2.5; x.stroke();
  };
  const paintBg = (top, mid, bot, glowCol) => {
    const bg = x.createLinearGradient(0, 0, W * 0.65, H);
    bg.addColorStop(0, top); bg.addColorStop(0.55, mid); bg.addColorStop(1, bot);
    x.fillStyle = bg; x.fillRect(0, 0, W, H);

    // studio lighting pools
    const glow = x.createRadialGradient(W * 0.86, H * 0.1, 40, W * 0.86, H * 0.1, 780);
    glow.addColorStop(0, glowCol); glow.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = glow; x.fillRect(0, 0, W, H);
    const glow2 = x.createRadialGradient(W * 0.08, H * 0.94, 40, W * 0.08, H * 0.94, 740);
    glow2.addColorStop(0, 'rgba(223,255,58,0.26)'); glow2.addColorStop(1, 'rgba(223,255,58,0)');
    x.fillStyle = glow2; x.fillRect(0, 0, W, H);

    // subtle diagonal foil sheen band
    x.save();
    const sheen = x.createLinearGradient(0, H * 0.15, W, H * 0.72);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.46, 'rgba(255,255,255,0.03)');
    sheen.addColorStop(0.52, 'rgba(223,255,58,0.065)');
    sheen.addColorStop(0.58, 'rgba(255,255,255,0.025)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sheen; x.fillRect(0, 0, W, H);
    x.restore();

    // fine metallic micro-dot matrix
    x.save();
    x.fillStyle = 'rgba(255,255,255,0.045)';
    for (let gy = 56; gy < H - 40; gy += 44) {
      for (let gx = 56; gx < W - 40; gx += 44) {
        x.fillRect(gx, gy, 2.5, 2.5);
      }
    }
    x.restore();

    // outlined 26 watermark (right-aligned, fully visible)
    x.font = `800 520px ${DISPLAY}`;
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2.5;
    x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    x.strokeText('26', W - 76, H - 250);
    x.textAlign = 'left';

    // collector's inner hairline frame + lime corner ticks
    const m = 38, cr = 34;
    rr(m, m, W - m * 2, H - m * 2, cr);
    x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; x.stroke();

    const tl = 42;
    x.strokeStyle = 'rgba(223,255,58,0.72)'; x.lineWidth = 5; x.lineCap = 'round';
    // top-left
    x.beginPath(); x.moveTo(m, m + tl); x.lineTo(m, m + cr); x.arcTo(m, m, m + cr, m, cr); x.lineTo(m + tl, m); x.stroke();
    // top-right
    x.beginPath(); x.moveTo(W - m - tl, m); x.lineTo(W - m - cr, m); x.arcTo(W - m, m, W - m, m + cr, cr); x.lineTo(W - m, m + tl); x.stroke();
    // bottom-left
    x.beginPath(); x.moveTo(m, H - m - tl); x.lineTo(m, H - m - cr); x.arcTo(m, H - m, m + cr, H - m, cr); x.lineTo(m + tl, H - m); x.stroke();
    // bottom-right
    x.beginPath(); x.moveTo(W - m - tl, H - m); x.lineTo(W - m - cr, H - m); x.arcTo(W - m, H - m, W - m, H - m - cr, cr); x.lineTo(W - m, H - m - tl); x.stroke();
  };
  const statTiles = (x0, y0, totalW, tileH, gap, center) => {
    const tileW = (totalW - gap) / 2;
    list.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx0 = x0 + col * (tileW + gap);
      const ty0 = y0 + row * (tileH + gap);
      const isHero = idx === 0;
      rr(tx0, ty0, tileW, tileH, 28);
      if (isHero) {
        const hg = x.createLinearGradient(tx0, ty0, tx0 + tileW, ty0 + tileH);
        hg.addColorStop(0, 'rgba(223,255,58,0.14)');
        hg.addColorStop(1, 'rgba(255,255,255,0.04)');
        x.fillStyle = hg;
      } else {
        x.fillStyle = 'rgba(255,255,255,0.045)';
      }
      x.fill();
      x.strokeStyle = isHero ? 'rgba(223,255,58,0.38)' : 'rgba(255,255,255,0.11)';
      x.lineWidth = 2; x.stroke();

      const val = String(st[0] ?? '—');
      const tx = center ? tx0 + tileW / 2 : tx0 + 34;
      x.textAlign = center ? 'center' : 'left';
      fitFont(800, 74, val, tileW - 64);
      x.fillStyle = isHero ? LIME : '#FFFFFF';
      x.fillText(val, tx, ty0 + 102);
      x.font = `700 26px ${SANS}`;
      x.fillStyle = MUT;
      x.fillText(String(st[1] || '').toUpperCase(), tx, ty0 + 152);
      x.textAlign = 'left';
    });
  };

  if (design === 'community') {
    paintBg('#053124', '#04150F', '#060908', 'rgba(25,201,104,0.48)');
    x.fillStyle = MUT;
    x.font = `700 28px ${SANS}`;
    try { x.letterSpacing = '6px'; } catch (e) { /* older canvas */ }
    x.fillText('PYTHON 9JA COMMUNITY', 90, 146);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    drawSerialPill(W - 90, 108);

    x.textAlign = 'center';
    fitFont(800, 92, '2026 WRAPPED', 900);
    x.fillStyle = '#FFFFFF';
    x.fillText('2026 WRAPPED', W / 2, 290);
    drawAvatar(W / 2, 555, 165);
    fitFont(800, 96, name, 900);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, W / 2, 860);
    fitFont(800, 40, arch, 820, DISPLAY);
    const pw = Math.min(900, x.measureText(arch).width + 84);
    rr(W / 2 - pw / 2, 905, pw, 84, 42);
    x.fillStyle = LIME; x.fill();
    x.fillStyle = '#0A0A0A'; x.textBaseline = 'middle';
    x.fillText(arch, W / 2, 949);
    x.textBaseline = 'alphabetic';
    statTiles(90, 1085, 900, 200, 26, true);
    x.fillStyle = 'rgba(255,255,255,0.14)';
    x.fillRect(90, 1690, 900, 2);
    const cm = community && community.msgs ? community.msgs : msgs;
    const cn = community && community.members ? community.members : null;
    const footCopy = `One of ${cn ? fmt(cn) + ' active members · ' : ''}${fmt(cm || 0)} community messages`;
    fitFont(600, 32, footCopy, 900, SANS);
    x.textAlign = 'center';
    x.fillStyle = MUT;
    x.fillText(footCopy, W / 2, 1775);
    x.textAlign = 'left';
  } else if (design === 'poster') {
    paintBg('#041711', '#020907', '#000000', 'rgba(223,255,58,0.34)');
    x.fillStyle = MUT;
    x.font = `700 30px ${SANS}`;
    try { x.letterSpacing = '6px'; } catch (e) { /* older canvas */ }
    x.fillText('PYTHON 9JA · 2026', 90, 148);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    drawSerialPill(W - 90, 108);

    const bigArch = arch.toUpperCase();
    fitFont(800, 170, bigArch, 900);
    x.fillStyle = LIME;
    x.fillText(bigArch, 90, 370);

    x.fillStyle = 'rgba(255,255,255,0.15)';
    x.fillRect(90, 425, 900, 2);

    const first = list[0] || ['—', ''];
    fitFont(800, 300, String(first[0]), 900);
    x.fillStyle = '#FFFFFF';
    x.fillText(String(first[0]), 90, 770);
    x.font = `700 36px ${SANS}`;
    x.fillStyle = MUT;
    try { x.letterSpacing = '5px'; } catch (e) { /* older canvas */ }
    x.fillText(String(first[1] || '').toUpperCase(), 90, 845);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }

    if (yoy && yoy.messages > 0 && typeof personal === 'number') {
      const pctv = Math.round(((personal - yoy.messages) / yoy.messages) * 100);
      const chip = `${fmt(yoy.messages)} in 2025 → ${fmt(personal)} in 2026 (${pctv >= 0 ? '+' : ''}${pctv}%)`;
      fitFont(700, 36, chip, 836, SANS);
      const cw = Math.min(900, x.measureText(chip).width + 64);
      rr(90, 920, cw, 86, 43);
      x.fillStyle = 'rgba(223,255,58,0.12)'; x.fill();
      x.strokeStyle = 'rgba(223,255,58,0.6)'; x.lineWidth = 2.5; x.stroke();
      x.fillStyle = LIME; x.textBaseline = 'middle';
      x.fillText(chip, 122, 965);
      x.textBaseline = 'alphabetic';
    }

    x.fillStyle = 'rgba(255,255,255,0.14)';
    x.fillRect(90, H - 565, 900, 2);

    drawAvatar(W - 220, H - 390, 128);
    fitFont(800, 108, name, 600);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, 90, H - 365);

    x.fillStyle = 'rgba(255,255,255,0.12)';
    x.fillRect(90, H - 205, 900, 2);
    const posterFoot = `Python 9ja 2026 · ${fmt(msgs || 0)} messages`;
    fitFont(600, 30, posterFoot, 680, SANS);
    x.fillStyle = MUT;
    x.fillText(posterFoot, 90, H - 135);
    x.textAlign = 'right';
    x.font = `800 28px ${SANS}`;
    x.fillStyle = GREEN;
    x.fillText('PYTHON 9JA', W - 90, H - 135);
    x.textAlign = 'left';
  } else {
    paintBg('#072C22', '#04150F', '#060908', 'rgba(25,201,104,0.52)');
    x.fillStyle = MUT;
    x.font = `700 30px ${SANS}`;
    try { x.letterSpacing = '6px'; } catch (e) { /* older canvas */ }
    x.fillText('PYTHON 9JA · 2026', 90, 148);
    try { x.letterSpacing = '0px'; } catch (e) { /* older canvas */ }
    drawSerialPill(W - 90, 108);

    fitFont(800, 142, name, 900);
    x.fillStyle = '#FFFFFF';
    x.fillText(name, 90, 345);

    drawAvatar(172, 505, 82);

    fitFont(800, 42, arch, 660, DISPLAY);
    const apw = Math.min(680, x.measureText(arch).width + 64);
    rr(290, 466, apw, 78, 39);
    x.fillStyle = 'rgba(223,255,58,0.12)'; x.fill();
    x.strokeStyle = 'rgba(223,255,58,0.4)'; x.lineWidth = 2.5; x.stroke();
    x.fillStyle = LIME; x.textBaseline = 'middle';
    x.fillText(arch, 322, 507);
    x.textBaseline = 'alphabetic';

    statTiles(90, 740, 900, 230, 30, false);

    x.fillStyle = 'rgba(255,255,255,0.14)';
    x.fillRect(90, H - 205, 900, 2);
    x.font = `600 30px ${SANS}`;
    x.fillStyle = MUT;
    x.fillText(`Python 9ja in 2026 · ${fmt(msgs || 0)} messages`, 90, H - 135);
    x.textAlign = 'right';
    x.font = `800 28px ${SANS}`;
    x.fillStyle = GREEN;
    x.fillText('PYTHON 9JA', W - 90, H - 135);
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
function FlexCard({ member, community, stats, onUnwrap }) {
  const reduced = useReducedMotion();
  const [phase, setPhase] = React.useState(() => (flexUnwrapped ? 'open' : 'sealed'));
  const [showBurst, setShowBurst] = React.useState(false);
  const [taps, setTaps] = React.useState(0);
  const [dragPct, setDragPct] = React.useState(0);
  const [shakeKey, setShakeKey] = React.useState(0);
  const dragRef = React.useRef(null);
  const [name, setName] = React.useState(flexNameOverride || member.name || '');
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const needsName = member.isNamed === false;
  const displayName = needsName ? (name.trim() || 'Your name') : (name.trim() || member.name);
  const [design, setDesign] = React.useState(flexDesign || 'classic');
  const [avatarImg, setAvatarImg] = React.useState(flexAvatar);
  const [avatarUrl, setAvatarUrl] = React.useState(() => (flexAvatar && flexAvatar.src ? flexAvatar.src : ''));
  const fileRef = React.useRef(null);
  const blobUrlRef = React.useRef('');
  const timersRef = React.useRef([]);

  React.useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const triggerOpen = React.useCallback(() => {
    if (phase !== 'sealed') return;
    flexUnwrapped = true;
    setTaps(3);
    setDragPct(0);
    setPhase('ripping');
    if (reduced) {
      if (onUnwrap) onUnwrap();
      setPhase('open');
      return;
    }
    setShowBurst(true);
    const tUnlock = setTimeout(() => { if (onUnwrap) onUnwrap(); }, 460);
    const tDone = setTimeout(() => setPhase('open'), 680);
    const tBurst = setTimeout(() => setShowBurst(false), 1250);
    timersRef.current.push(tUnlock, tDone, tBurst);
  }, [onUnwrap, phase, reduced]);

  const advanceRip = React.useCallback(() => {
    if (phase !== 'sealed') return;
    const nextTaps = taps + 1;
    if (nextTaps >= 3) {
      triggerOpen();
      return;
    }
    setTaps(nextTaps);
    setShakeKey((k) => k + 1);
  }, [phase, taps, triggerOpen]);

  const onPackPointerDown = (e) => {
    if (phase !== 'sealed') return;
    e.stopPropagation();
    dragRef.current = { x0: e.clientX, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  };

  const onPackPointerMove = (e) => {
    if (phase !== 'sealed' || !dragRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - dragRef.current.x0;
    if (Math.abs(dx) > 8) {
      dragRef.current.moved = true;
      const cap = (taps + 1) / 3;
      setDragPct(Math.min(cap, taps / 3 + Math.abs(dx) / 140));
    }
  };

  const onPackPointerUp = (e) => {
    if (phase !== 'sealed' || !dragRef.current) return;
    e.stopPropagation();
    dragRef.current = null;
    setDragPct(0);
    advanceRip();
  };

  const onPackPointerCancel = (e) => {
    e.stopPropagation();
    dragRef.current = null;
    setDragPct(0);
  };

  const ripPct = phase !== 'sealed' ? 1 : Math.min(1, Math.max(taps / 3, dragPct));
  const editionTag = member.rank ? `NO. ${String(member.rank).padStart(3, '0')}` : '2026 ED.';
  const promptText = taps === 0
    ? 'Swipe across or tap 3× to unwrap'
    : taps === 1
      ? 'Keep tearing — 2 more rips'
      : 'Almost out — 1 more rip!';

  React.useEffect(() => {
    if (!sheetOpen) return;
    const onEsc = (e) => { if (e.key === 'Escape') setSheetOpen(false); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [sheetOpen]);

  const pickDesign = (id) => { setDesign(id); flexDesign = id; };
  const onPhoto = (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = url;
      setAvatarImg(img);
      flexAvatar = img;
      setAvatarUrl(url);
    };
    img.src = url;
  };
  const clearPhoto = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = '';
    }
    setAvatarImg(null);
    flexAvatar = null;
    setAvatarUrl('');
  };

  const initials = React.useMemo(() => {
    const parts = (displayName || '').replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '26';
  }, [displayName]);

  const firstStat = (stats && stats[0]) || ['—', ''];
  const yoyPct = member.yoy && member.yoy.messages > 0 && typeof member.n === 'number'
    ? Math.round(((member.n - member.yoy.messages) / member.yoy.messages) * 100)
    : null;

  const avatarEl = (
    <div className="card-avatar" aria-hidden="true">
      {avatarUrl ? <img src={avatarUrl} alt="" /> : initials}
    </div>
  );

  const sheet = sheetOpen && typeof document !== 'undefined'
    ? createPortal(
        <div
          className="wrapp-portal"
          role="dialog"
          aria-modal="true"
          aria-label="Customize summary card"
          onClick={() => setSheetOpen(false)}
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
        >
          <div
            className="wrapp-sheet"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
          >
            <div className="wrapp-sheet-head">
              <h3>Customize your card</h3>
              <button type="button" className="wrapp-sheet-close" aria-label="Close" onClick={() => setSheetOpen(false)}>×</button>
            </div>

            <label className="wrapp-field-label" htmlFor="flex-name">Name on card</label>
            <input
              id="flex-name"
              className="wrapp-input"
              value={name}
              onChange={(e) => { setName(e.target.value); flexNameOverride = e.target.value; }}
              placeholder={needsName ? 'Type your name' : member.name}
              onKeyDown={(e) => e.stopPropagation()}
            />

            <span className="wrapp-field-label">Card style</span>
            <div className="wrapp-chips">
              {[['classic', 'Classic'], ['community', 'Community'], ['poster', 'Poster']].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`wrapp-chip${design === id ? ' active' : ''}`}
                  onClick={() => pickDesign(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <span className="wrapp-field-label">Profile photo (optional)</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="wrapp-photo-btn"
                onClick={() => { if (fileRef.current) fileRef.current.click(); }}
              >
                {avatarUrl ? (
                  <>
                    <img src={avatarUrl} alt="" style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover' }} />
                    <span>Change photo</span>
                  </>
                ) : (
                  <span>Add profile photo</span>
                )}
              </button>
              {avatarUrl && (
                <button
                  type="button"
                  className="wrapp-chip"
                  style={{ flex: 'none', padding: '0 14px' }}
                  onClick={clearPhoto}
                >
                  Remove
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => { onPhoto(e.target.files && e.target.files[0]); e.target.value = ''; }}
            />
            <p style={{ fontSize: '12px', color: 'var(--mute)', margin: '8px 0 0' }}>
              Stays on your device — only drawn into your downloaded PNG.
            </p>

            <button type="button" className="wrapp-sheet-done" onClick={() => setSheetOpen(false)}>
              Done
            </button>
          </div>
        </div>,
        document.body
      )
    : null;

  const isOpen = phase === 'open';
  const isRipping = phase === 'ripping';
  const isSealed = phase === 'sealed';

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rx = useSpring(rxRaw, { stiffness: 260, damping: 22 });
  const ry = useSpring(ryRaw, { stiffness: 260, damping: 22 });
  const glintRef = React.useRef(null);
  const cardDragRef = React.useRef(false);

  const updateGlint = React.useCallback((px, py, op) => {
    const el = glintRef.current;
    if (!el) return;
    if (op <= 0) {
      el.style.opacity = '0';
      return;
    }
    const gx = Math.round(50 + px * 95);
    const gy = Math.round(50 + py * 95);
    el.style.background = `radial-gradient(circle 150px at ${gx}% ${gy}%, rgba(255,255,255,0.24) 0%, rgba(223,255,58,0.16) 38%, transparent 72%)`;
    el.style.opacity = String(op);
  }, []);

  const applyCardPointer = React.useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    const py = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    const maxDeg = e.pointerType === 'touch' ? 28 : 20; // * ±0.5 => ±14deg touch, ±10deg mouse
    rxRaw.set(-py * maxDeg);
    ryRaw.set(px * maxDeg);
    updateGlint(px, py, 1);
  }, [rxRaw, ryRaw, updateGlint]);

  const resetCardTilt = React.useCallback(() => {
    cardDragRef.current = false;
    rxRaw.set(0);
    ryRaw.set(0);
    updateGlint(0, 0, 0);
  }, [rxRaw, ryRaw, updateGlint]);

  const onCardPointerDown = (e) => {
    if (!isOpen) return;
    e.stopPropagation();
    if (reduced) return;
    cardDragRef.current = true;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    applyCardPointer(e);
  };
  const onCardPointerMove = (e) => {
    if (!isOpen || reduced) return;
    if (e.pointerType !== 'mouse' && !cardDragRef.current) return;
    if (cardDragRef.current) e.stopPropagation();
    applyCardPointer(e);
  };
  const onCardPointerUp = (e) => {
    if (!isOpen) return;
    e.stopPropagation();
    resetCardTilt();
  };

  // Subtle gyroscope tilt on supported mobile browsers (e.g. Android Chrome)
  React.useEffect(() => {
    if (!isOpen || reduced || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    if (typeof window.DeviceOrientationEvent.requestPermission === 'function') return;
    let baseBeta = null;
    let baseGamma = null;
    const onOrient = (e) => {
      if (cardDragRef.current || e.beta == null || e.gamma == null) return;
      if (baseBeta === null) {
        baseBeta = e.beta;
        baseGamma = e.gamma;
        return;
      }
      const dGamma = Math.max(-28, Math.min(28, e.gamma - baseGamma));
      const dBeta = Math.max(-28, Math.min(28, e.beta - baseBeta));
      const nx = dGamma / 28; // -1..1
      const ny = dBeta / 28;  // -1..1
      ryRaw.set(nx * 10);
      rxRaw.set(-ny * 10);
      updateGlint(nx * 0.45, ny * 0.45, Math.min(0.85, Math.hypot(nx, ny) * 0.9));
    };
    window.addEventListener('deviceorientation', onOrient, true);
    return () => {
      window.removeEventListener('deviceorientation', onOrient, true);
    };
  }, [isOpen, reduced, rxRaw, ryRaw, updateGlint]);

  const nameSize = (str, base, min) => {
    const len = Array.from(str || '').length;
    if (len <= 10) return base;
    if (len <= 14) return Math.max(min, Math.round(base * 0.84));
    if (len <= 19) return Math.max(min, Math.round(base * 0.7));
    return min;
  };
  const statSize = (val) => {
    const len = Array.from(String(val || '')).length;
    if (len <= 8) return '20px';
    if (len <= 12) return '17px';
    return '15px';
  };

  return (
    <>
      <p className="k r" style={{ '--d': '.08s' }}>
        {isSealed ? 'Unwrap your 2026 card.' : 'Your 2026, summed up.'}
      </p>

      <div className="pack-stage" style={{ perspective: '900px' }}>
        {showBurst && !reduced && typeof document !== 'undefined' && createPortal(
          <div className="pack-burst-portal" aria-hidden="true">
            <motion.div
              className="pack-rays"
              initial={{ scale: 0.45, rotate: 0, opacity: 0 }}
              animate={{ scale: [0.45, 1.18, 1.5], rotate: 54, opacity: [0, 0.95, 0.85, 0] }}
              transition={{ duration: 1.2, times: [0, 0.25, 0.65, 1], ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              className="pack-ring"
              initial={{ scale: 0.45, opacity: 1 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              className="pack-ring pack-ring-outer"
              initial={{ scale: 0.38, opacity: 0.9 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.1, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.div
              className="pack-flash"
              initial={{ scale: 0.35, opacity: 0 }}
              animate={{ scale: [0.35, 1.25], opacity: [0, 0.88, 0] }}
              transition={{ duration: 0.42, times: [0, 0.25, 1], ease: 'easeOut' }}
            />
          </div>,
          document.body
        )}
        <motion.div
          className={`card card-${design}${isOpen ? ' interactive is-open' : ''}`}
          style={isOpen && !reduced ? { rotateX: rx, rotateY: ry } : undefined}
          onClick={(e) => { if (isOpen) e.stopPropagation(); }}
          onTouchStart={(e) => { if (isOpen) e.stopPropagation(); }}
          onTouchEnd={(e) => { if (isOpen) e.stopPropagation(); }}
          onPointerDown={onCardPointerDown}
          onPointerMove={onCardPointerMove}
          onPointerUp={onCardPointerUp}
          onPointerCancel={onCardPointerUp}
          onPointerLeave={resetCardTilt}
          initial={false}
          animate={
            isSealed
              ? { scale: 0.93, y: 12, opacity: 0.2 }
              : isRipping
                ? { scale: [0.93, 1.03, 1], y: [14, -6, 0], opacity: 1 }
                : { scale: 1, y: 0, opacity: 1 }
          }
          transition={
            reduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 320, damping: 24, delay: isRipping ? 0.14 : 0 }
          }
        >
          <div className="card-sheen" aria-hidden="true" />
          <div className="card-glint" ref={glintRef} aria-hidden="true" />
          <div className="card-corners" aria-hidden="true"><i /><i /><i /><i /></div>
          <span className="g" aria-hidden="true">26</span>
          {design === 'community' ? (
            <>
              <div className="card-topbar">
                <small>Python 9ja Community</small>
                <span className="card-serial">{editionTag}</span>
              </div>
              <div className="card-title">2026 WRAPPED</div>
              {avatarEl}
              <b style={{ fontSize: `${nameSize(displayName, 24, 17)}px` }}>{displayName}</b>
              <u>The {member.id}</u>
              <div className="cs">
                {stats.slice(0, 4).map((x, idx) => (
                  <div key={idx}>
                    <strong style={{ fontSize: statSize(x[0]) }}>{x[0]}</strong>
                    <em>{x[1]}</em>
                  </div>
                ))}
              </div>
              <p className="ft">
                <span>One of {community.members ? `${fmt(community.members)} members · ` : ''}{fmt(community.msgs)} msgs</span>
              </p>
            </>
          ) : design === 'poster' ? (
            <>
              <div className="card-topbar">
                <small>Python 9ja · 2026</small>
                <span className="card-serial">{editionTag}</span>
              </div>
              <div className="poster-arch">The {member.id}</div>
              <div className="poster-rule" />
              <div className="poster-big">{firstStat[0]}</div>
              <div className="poster-lab">{firstStat[1]}</div>
              {yoyPct !== null && (
                <span className="poster-yoy">
                  {fmt(member.yoy.messages)} → {fmt(member.n)} ({yoyPct >= 0 ? `+${yoyPct}%` : `${yoyPct}%`})
                </span>
              )}
              <div className="poster-foot">
                <b style={{ fontSize: `${nameSize(displayName, 22, 16)}px` }}>{displayName}</b>
                {avatarEl}
              </div>
              <p className="ft">
                <span>{fmt(community.msgs)} msgs</span>
                <span className="ft-brand">PYTHON 9JA</span>
              </p>
            </>
          ) : (
            <>
              <div className="card-topbar">
                <small>Python 9ja · 2026</small>
                <span className="card-serial">{editionTag}</span>
              </div>
              <b style={{ fontSize: `${nameSize(displayName, 30, 19)}px` }}>{displayName}</b>
              <div className="card-head">
                {avatarEl}
                <u>The {member.id}</u>
              </div>
              <div className="cs">
                {stats.slice(0, 4).map((x, idx) => (
                  <div key={idx}>
                    <strong style={{ fontSize: statSize(x[0]) }}>{x[0]}</strong>
                    <em>{x[1]}</em>
                  </div>
                ))}
              </div>
              <p className="ft">
                <span>{fmt(community.msgs)} msgs in 2026</span>
                <span className="ft-brand">PYTHON 9JA</span>
              </p>
            </>
          )}
        </motion.div>

        {!isOpen && (
          <motion.div
            key={`pack-${shakeKey}`}
            role="button"
            tabIndex={0}
            aria-label={promptText}
            className="pack-wrap interactive"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={onPackPointerDown}
            onPointerMove={onPackPointerMove}
            onPointerUp={onPackPointerUp}
            onPointerCancel={onPackPointerCancel}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                advanceRip();
              }
            }}
            initial={shakeKey > 0 && !reduced ? { x: -5, rotate: -1.4 } : false}
            animate={shakeKey > 0 && !reduced ? { x: [5, -4, 2, 0], rotate: [1.2, -0.8, 0.4, 0] } : { x: 0, rotate: 0 }}
            transition={{ duration: 0.28 }}
          >
            {/* Top foil cap */}
            <motion.div
              className="pack-cap"
              animate={
                isRipping
                  ? { x: 88, y: -155, rotate: 24, opacity: 0 }
                  : { x: ripPct * 6, y: -ripPct * 11, rotate: -ripPct * 7, opacity: 1 }
              }
              transition={
                isRipping
                  ? { duration: 0.54, ease: [0.22, 1, 0.36, 1] }
                  : { type: 'spring', stiffness: 360, damping: 24 }
              }
            >
              <div className="pack-crimp pack-crimp-top" aria-hidden="true" />
              <span className="pack-cap-meta">Python 9ja · 2026</span>
              <span className="pack-cap-ed">{editionTag}</span>
            </motion.div>

            {/* Tear seam + glowing lime crack + pull tab */}
            <div className="pack-seam" aria-hidden="true">
              {!isRipping && <div className="pack-seam-dash" />}
              <motion.div
                className="pack-seam-tear"
                animate={
                  isRipping
                    ? { width: '100%', scaleY: [1, 4.5, 0], opacity: [1, 1, 0] }
                    : { width: `${Math.max(8, ripPct * 100)}%`, scaleY: 1, opacity: ripPct > 0 ? 1 : 0.72 }
                }
                transition={
                  isRipping
                    ? { duration: 0.42, ease: 'easeOut' }
                    : { type: 'spring', stiffness: 420, damping: 28 }
                }
              />
              {!isRipping && (
                <motion.span
                  className="pack-tab"
                  animate={{ left: `${Math.max(10, Math.min(92, ripPct * 100))}%` }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                >
                  »
                </motion.span>
              )}
            </div>

            {/* Bottom foil pouch */}
            <motion.div
              className="pack-pouch"
              animate={
                isRipping
                  ? { y: 120, scale: 0.94, opacity: 0 }
                  : { y: 0, scale: 1, opacity: 1 }
              }
              transition={
                isRipping
                  ? { duration: 0.52, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.2 }
              }
            >
              <div className="pack-sheen" aria-hidden="true" />
              <div className="pack-emblem">
                <span className="pack-26">26</span>
                <span className="pack-title">WRAPPED</span>
                <span className="pack-sub">1 Collectible Card Inside</span>
                {member.isNamed !== false && (
                  <span className="pack-for">Sealed for {member.name}</span>
                )}
              </div>
              <div className="pack-crimp pack-crimp-bot" aria-hidden="true" />
            </motion.div>
          </motion.div>
        )}
      </div>

      {isOpen ? (
        <>
          <motion.div
            className="flex-actions"
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}
          >
            <button
              type="button"
              className="flex-dl"
              onClick={(e) => {
                e.stopPropagation();
                drawSummaryCard({ displayName, archetype: member.id, stats, msgs: community.msgs, design, avatar: avatarImg, community, yoy: member.yoy, personal: member.n, rank: member.rank });
              }}
            >
              ⬇ Download PNG
            </button>
            <button
              type="button"
              className="flex-cust"
              onClick={(e) => { e.stopPropagation(); setSheetOpen(true); }}
            >
              {needsName && !name.trim() ? '✎ Add name / style' : 'Customize'}
            </button>
          </motion.div>
          <p className="flex-hint">
            Style: {design[0].toUpperCase() + design.slice(1)} · Ready to share anywhere.
          </p>
        </>
      ) : (
        <div className="pack-hud">
          <div className="pack-dots" aria-hidden="true">
            {[0, 1, 2].map((idx) => (
              <span key={idx} className={`pack-dot${taps > idx || ripPct >= (idx + 1) / 3 ? ' on' : ''}`} />
            ))}
          </div>
          <p className="pack-cta">{isRipping ? 'Unwrapping…' : promptText}</p>
        </div>
      )}
      {sheet}
    </>
  );
}

// ---------- main component ----------
export function WrappedChapters() {
  const { currentMember, setMemberKey, members, community, ready, error } = useWrapped();
  const router = useRouter();

  // No phone entered yet -> fall back to the start (phone entry) page
  React.useEffect(() => {
    const isDemoQuery = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1';
    if (!sessionStorage.getItem('wrapped_hash') && !isDemoQuery) {
      router.replace('/wrapp/phone');
    }
  }, [router]);
  const bodyRef = React.useRef(null);
  const [i, setI] = React.useState(0);
  const [quizAnswered, setQuizAnswered] = React.useState(false);
  const [packUnwrapped, setPackUnwrapped] = React.useState(false);

  React.useEffect(() => {
    setQuizAnswered(false);
    setPackUnwrapped(false);
    flexUnwrapped = false;
  }, [currentMember.key]);

  const onQuizAnswer = React.useCallback(() => setQuizAnswered(true), []);
  const onPackUnwrap = React.useCallback(() => setPackUnwrapped(true), []);

  const replay = React.useCallback(() => {
    setQuizAnswered(false);
    setPackUnwrapped(false);
    flexUnwrapped = false;
    setI(0);
  }, []);

  const swap = React.useCallback(() => {
    const idx = members.findIndex((m) => m.key === currentMember.key);
    const nextKey = members[(idx + 1) % members.length].key;
    setQuizAnswered(false);
    setPackUnwrapped(false);
    flexUnwrapped = false;
    setMemberKey(nextKey);
    setI(0);
  }, [currentMember.key, members, setMemberKey]);

  const onDownload = React.useCallback(() => {
    const name = (flexNameOverride || '').trim() || currentMember.name;
    const stats = currentMember.flexStats && currentMember.flexStats.length
      ? currentMember.flexStats
      : [[fmt(currentMember.n), 'messages'], [fmt(currentMember.days), 'active days'], [currentMember.id || '—', 'archetype']];
    drawSummaryCard({ displayName: name, archetype: currentMember.id, stats, msgs: community.msgs, design: flexDesign, avatar: flexAvatar, community, yoy: currentMember.yoy, personal: currentMember.n, rank: currentMember.rank });
  }, [currentMember, community]);

  const onTryAnother = React.useCallback(() => {
    flexNameOverride = '';
    flexDesign = 'classic';
    flexAvatar = null;
    flexUnwrapped = false;
    try { sessionStorage.removeItem('wrapped_hash'); } catch (e) { /* ignore */ }
    router.push('/wrapp/phone');
  }, [router]);

  const beats = React.useMemo(
    () => buildBeats(currentMember, community, { onReplay: replay, onSwap: swap, onDownload, onTryAnother, onQuizAnswer, onPackUnwrap, canSwap: members.length > 1 }),
    [currentMember, community, replay, swap, onDownload, onTryAnother, onQuizAnswer, onPackUnwrap]
  );

  const cur = beats[i];
  const quizLocked = !!(cur && cur.gate === 'quiz' && !quizAnswered);
  const packLocked = !!(cur && cur.gate === 'pack' && !packUnwrapped);
  const slideLocked = quizLocked || packLocked;
  const isLastSlide = i >= beats.length - 1;
  const autoActive = !!(ready && !error && cur && !cur.noAuto && !slideLocked && !isLastSlide);
  const slideDuration = (cur && cur.ms) || 6400;

  const [holdPaused, setHoldPaused] = React.useState(false);
  const [tabHidden, setTabHidden] = React.useState(false);
  const elapsedRef = React.useRef(0);
  const holdTimerRef = React.useRef(null);
  const didHoldRef = React.useRef(false);
  const barRefs = React.useRef({});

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

  const setActiveBarDom = React.useCallback((frac) => {
    const range = chapterRanges.get(chapterIdx) || [];
    const el = barRefs.current[chapterIdx];
    if (!el || !range.length) return;
    const pos = range.indexOf(i);
    if (pos < 0) return;
    el.style.transform = `scaleX(${(pos + frac) / range.length})`;
  }, [chapterIdx, chapterRanges, i]);

  React.useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  React.useEffect(() => {
    elapsedRef.current = 0;
    setActiveBarDom(autoActive ? 0 : 1);
  }, [i, currentMember.key, autoActive, setActiveBarDom]);

  React.useEffect(() => {
    if (!autoActive || holdPaused || tabHidden) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, Math.min(200, now - last));
      last = now;
      elapsedRef.current += dt;
      const p = Math.min(1, elapsedRef.current / slideDuration);
      setActiveBarDom(p);
      if (p >= 1) {
        setI((v) => Math.min(v + 1, beats.length - 1));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoActive, holdPaused, tabHidden, slideDuration, beats.length, i, setActiveBarDom]);

  const startHold = () => {
    didHoldRef.current = false;
    clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      didHoldRef.current = true;
      setHoldPaused(true);
    }, 180);
  };
  const endHold = () => {
    clearTimeout(holdTimerRef.current);
    if (didHoldRef.current) setHoldPaused(false);
  };

  const next = React.useCallback(() => {
    if (slideLocked) return;
    setI((v) => Math.min(v + 1, beats.length - 1));
  }, [beats.length, slideLocked]);
  const prev = React.useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  const onZoneClick = (fn) => () => {
    if (didHoldRef.current) {
      didHoldRef.current = false;
      return;
    }
    fn();
  };

  React.useEffect(() => {
    const onKey = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);

  // scale-to-fit for oversized content (re-measures on font load, resize, and counter growth)
  React.useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const fit = body.firstElementChild;
    const inEl = fit && fit.firstElementChild;
    if (!inEl) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        inEl.style.transform = '';
        const fh = fit.clientHeight, fw = fit.clientWidth;
        const ih = inEl.scrollHeight, iw = inEl.scrollWidth;
        if (!fh || !fw || !ih || !iw) return;
        const s = Math.max(0.45, Math.min(1, fh / ih, fw / iw));
        if (Number.isFinite(s) && s < 1) {
          inEl.style.transformOrigin = 'center center';
          inEl.style.transform = `scale(${s})`;
        }
      });
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) { ro.observe(fit); ro.observe(inEl); }
    window.addEventListener('resize', measure);
    let alive = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (alive) measure(); });
    }
    // Re-check once counter finishes ticking up (1100ms)
    const t1 = setTimeout(measure, 250);
    const t2 = setTimeout(measure, 1200);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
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

  const barWidth = (ch) => {
    const range = chapterRanges.get(ch) || [];
    if (!range.length) return 0;
    if (i > range[range.length - 1]) return 100;
    if (range.includes(i)) {
      const pos = range.indexOf(i);
      const frac = autoActive ? Math.min(1, elapsedRef.current / slideDuration) : 1;
      return ((pos + frac) / range.length) * 100;
    }
    return 0;
  };

  if (!ready) {
    return (
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
        <div className="stage night">
          <div className="grain" aria-hidden="true" />
          <div className="col col-center">
            <p className="k r" style={{ '--d': '.08s' }}>Loading your 2026…</p>
            <p className="ln r" style={{ fontSize: '32px', '--d': '.22s' }}>One sec — pulling your story together.</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
        <div className="stage night">
          <div className="grain" aria-hidden="true" />
          <div className="col col-center">
            <span className="pill lime" style={{ marginTop: 0 }}>Connection hiccup</span>
            <p className="ln" style={{ fontSize: '32px' }}>We couldn&rsquo;t load your 2026 Wrapped.</p>
            <p className="sf" style={{ color: 'var(--mute)', fontSize: '16px' }}>
              Check your connection and try again — none of your data is lost.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn btn-lime" type="button" style={{ marginTop: 0 }} onClick={() => window.location.reload()}>
                Try again
              </button>
              <button className="btn btn-ghost" type="button" style={{ marginTop: 0 }} onClick={onTryAnother}>
                Try another number
              </button>
            </div>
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
          <div
            className="bars"
            role="progressbar"
            aria-label="Story progress"
            aria-valuemin={1}
            aria-valuemax={beats.length}
            aria-valuenow={i + 1}
          >
            {chapterKeys.map((ch) => (
              <div key={ch} className="bar">
                <i
                  ref={(el) => { barRefs.current[ch] = el; }}
                  style={{ transform: `scaleX(${barWidth(ch) / 100})` }}
                />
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
          <MusicPlayer chapter={chapterIdx} />
          <div
            className="zl"
            aria-hidden="true"
            onClick={onZoneClick(prev)}
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onPointerLeave={endHold}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />
          <div
            className="zr"
            aria-hidden="true"
            onClick={onZoneClick(next)}
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerCancel={endHold}
            onPointerLeave={endHold}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />
          <div className="body" ref={bodyRef} aria-live="polite">
            <div className="fit">
              <div className="in" key={`${currentMember.key}-${i}`}>{cur ? cur.html : null}</div>
            </div>
          </div>
          {i < beats.length - 1 && !slideLocked && (
            <button className="nx" type="button" aria-label="Next slide" onClick={next}>
              →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
