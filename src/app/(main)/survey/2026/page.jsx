"use client";
import React, { useState, createContext, useContext } from "react";
import Link from "next/link";
import {
  META, HERO, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, EXTRA,
} from "./data";

/* ── Swiss dual-mode ── */
const PAGE = "#070E08";
const ACCENTS = {
  moss: { light: "#4F7A17", dark: "#8DC63F" },
  blue: { light: "#1E5F9E", dark: "#5AA9E6" },
  rust: { light: "#C05621", dark: "#E8965A" },
  plum: { light: "#6D4C9F", dark: "#B39DDB" },
  crimson: { light: "#B3364B", dark: "#E8708A" },
  teal: { light: "#0F766E", dark: "#3FC1B0" },
};
const BG_LIGHT = {
  moss: "#F2F6EC", blue: "#EDF3F9", rust: "#FBF1E8", plum: "#F1EEF7",
  crimson: "#F9EFF1", teal: "#EAF4F2",
};
const BG_DARK = {
  moss: "#0C170B", blue: "#0B141D", rust: "#191009", plum: "#120E1B",
  crimson: "#180C10", teal: "#0A1515",
};
function themeFor(key, mode) {
  if (mode === "light") return {
    bg: BG_LIGHT[key], accent: ACCENTS[key].light,
    text: "#141D14", sub: "#4A5A4E", faint: "#7A8A80",
    line: "rgba(17,20,17,0.30)", box: "rgba(17,20,17,0.50)",
    track: "rgba(17,20,17,0.08)", panel: "rgba(17,20,17,0.03)",
    grays: ["#111411", "#6B7370", "#9AA19D", "#C9CFC9", "#4A5A4E", "#8FAF6A", "#B5B8B0", "#44503C"],
  };
  return {
    bg: BG_DARK[key], accent: ACCENTS[key].dark,
    text: "#F0FFF0", sub: "#A8BFA8", faint: "#6F8570",
    line: "rgba(240,255,240,0.25)", box: "rgba(240,255,240,0.45)",
    track: "rgba(240,255,240,0.08)", panel: "rgba(240,255,240,0.03)",
    grays: ["#F0FFF0", "#9AA19D", "#6B7370", "#C9CFC9", "#4A5A4E", "#8FAF6A", "#B5B8B0", "#3A4440"],
  };
}
const SECTION_MODE = {
  "sec-01": "dark", "sec-02": "light", "sec-03": "dark", "sec-04": "light",
  "sec-05": "dark", "sec-06": "light", "sec-07": "dark", "sec-08": "light",
  "sec-09": "dark", "sec-10": "light", "sec-11": "dark", "sec-12": "light",
  "sec-13": "dark", "sec-14": "light", "sec-15": "dark", "sec-16": "light",
};
const ACCENT_KEYS = ["moss", "blue", "rust", "plum", "crimson", "teal"];
const accentKeyFor = id => ACCENT_KEYS[(parseInt(id.replace("sec-", ""), 10) - 1) % 6] || "moss";

const ThemeCtx = createContext(themeFor("moss", "dark"));
const useT = () => useContext(ThemeCtx);

const TOC = [
  { id: "intro", num: "00", title: "Introduction" },
  { id: "sec-01", num: "01", title: "Who Are We?" },
  { id: "sec-02", num: "02", title: "Learning Without a Map" },
  { id: "sec-03", num: "03", title: "From Learning to Earning" },
  { id: "sec-04", num: "04", title: "Experience Doesn't Guarantee a Job" },
  { id: "sec-05", num: "05", title: "The Opportunity Gap" },
  { id: "sec-06", num: "06", title: "Where the Money Is" },
  { id: "sec-07", num: "07", title: "Remote Is No Longer Strange" },
  { id: "sec-08", num: "08", title: "The AI Developer Has Arrived" },
  { id: "sec-09", num: "09", title: "What Are We Building With?" },
  { id: "sec-10", num: "10", title: "From Frameworks to Engineering" },
  { id: "sec-11", num: "11", title: "What's Overrated?" },
  { id: "sec-12", num: "12", title: "The Skills Hiding in Plain Sight" },
  { id: "sec-13", num: "13", title: "Building in the Real World" },
  { id: "sec-14", num: "14", title: "What the Community Wants" },
  { id: "sec-15", num: "15", title: "The Python9ja Developer" },
  { id: "sec-16", num: "16", title: "What Comes Next?" },
  { id: "methodology", num: "A", title: "Methodology" },
];

/* ── One floating bar: brand + menu ── */
function FloatingBar() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 60 }}>
      <div style={{
        display: "flex", alignItems: "stretch",
        background: "rgba(7,14,8,0.88)", border: "1px solid rgba(240,255,240,0.45)",
        backdropFilter: "blur(8px)",
      }}>
        <Link href="/" aria-label="Python9ja home"
          style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 18px", textDecoration: "none" }}>
          <span style={{ width: 10, height: 10, background: "#8DC63F", display: "inline-block" }} />
          <span style={{ color: "#F0FFF0", fontWeight: 800, fontSize: 13.5, letterSpacing: "0.05em" }}>Python9ja</span>
        </Link>
        <div style={{ width: 1, background: "rgba(240,255,240,0.3)" }} />
        <button onClick={() => setOpen(o => !o)} aria-label="Jump to section"
          style={{ padding: "11px 15px", background: "none", border: "none", color: "#F0FFF0", fontSize: 14, cursor: "pointer" }}>
          <i className={`fas ${open ? "fa-times" : "fa-bars"}`} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", right: 0, width: 272, maxHeight: "72vh",
          overflowY: "auto", background: "#0B130B", border: "1px solid rgba(240,255,240,0.45)",
          padding: "8px", boxShadow: "8px 8px 0 rgba(0,0,0,0.6)",
        }}>
          {TOC.map(t => (
            <a key={t.id} href={`#${t.id}`} onClick={() => setOpen(false)}
              style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "8px 10px", textDecoration: "none", color: "#F0FFF0", fontSize: 13.5 }}>
              <span style={{ color: ACCENTS[accentKeyFor(t.id)]?.dark || "#8DC63F", fontWeight: 800, fontSize: 11, minWidth: 18 }}>{t.num}</span>
              {t.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

const inOrder = (items, labels) =>
  labels.map(l => items.find(i => i.label === l)).filter(Boolean);

/* ── Chapter strip: a color-coded map of every section, using the same accent
   system the report runs on. Stands in for a hero photo — no external asset needed. ── */
function ChapterStrip() {
  const chapters = TOC.slice(1);
  return (
    <div>
      <div style={{ display: "flex", height: 72, border: "1px solid rgba(240,255,240,0.45)" }}>
        {chapters.map(c => (
          <a key={c.id} href={`#${c.id}`} title={c.title}
            style={{
              flex: 1, minWidth: 0, background: ACCENTS[accentKeyFor(c.id)]?.dark || "#8DC63F",
              display: "flex", alignItems: "flex-end", padding: "6px 5px", textDecoration: "none",
            }}>
            <span style={{ fontSize: 10, fontWeight: 800, color: "#070E08", letterSpacing: "-0.02em" }}>{c.num}</span>
          </a>
        ))}
      </div>
      <p style={{ fontSize: 12, color: "#6F8570", margin: "12px 0 0", lineHeight: 1.6 }}>
        {chapters.length} chapters, one color each — tap any block to jump there.
      </p>
    </div>
  );
}

/* ── Narrative atoms ── */
const Hi = ({ children }) => {
  const t = useT();
  return <span style={{ color: t.accent }}>{children}</span>;
};
const Shout = ({ children }) => {
  const t = useT();
  return <p style={{ fontSize: "clamp(26px, 4.5vw, 38px)", fontWeight: 800, lineHeight: 1.2, color: t.text, letterSpacing: "-0.8px", margin: "34px 0", maxWidth: 720 }}>{children}</p>;
};
const Quote = ({ from = "data", children }) => {
  const t = useT();
  return (
    <div style={{ borderLeft: `3px solid ${from === "data" ? t.accent : t.text}`, padding: "4px 0 4px 18px", margin: "26px 0", maxWidth: 620 }}>
      <span style={{
        display: "block", fontSize: 10.5, letterSpacing: "0.2em", textTransform: "uppercase",
        fontWeight: 800, color: from === "data" ? t.accent : t.faint, marginBottom: 8,
      }}>{from === "data" ? "The data says" : "Sound familiar?"}</span>
      <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.7, color: t.sub, fontStyle: "italic" }}>{children}</p>
    </div>
  );
};
const Callout = ({ children }) => {
  const t = useT();
  return <div style={{ borderLeft: `3px solid ${t.accent}`, paddingLeft: 18, margin: "26px 0", fontSize: 15, lineHeight: 1.75, color: t.sub, maxWidth: 680 }}>{children}</div>;
};
const Lede = ({ children }) => {
  const t = useT();
  return <p style={{ fontSize: 16, lineHeight: 1.75, color: t.sub, maxWidth: 660, margin: "14px 0 26px" }}>{children}</p>;
};
const RankRow = ({ label, pct }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, padding: "7px 0", borderBottom: `1px solid ${t.line}` }}>
      <span style={{ color: t.text }}>{label}</span>
      <strong style={{ color: t.accent, fontVariantNumeric: "tabular-nums" }}>{pct}%</strong>
    </div>
  );
};
const RankGroup = ({ title, children }) => {
  const t = useT();
  return (
    <div>
      <p style={{ fontSize: 11.5, color: t.faint, margin: "0 0 10px", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 800 }}>{title}</p>
      {children}
    </div>
  );
};

/* ── Charts ── */
const StatList = ({ items, max }) => {
  const t = useT();
  const top = max ? items.slice(0, max) : items;
  const peak = Math.max(...top.map(i => i.pct), 1);
  return (
    <div style={{ display: "grid", gap: 18 }}>
      {top.map((it, i) => (
        <div key={it.label}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, gap: 12 }}>
            <span style={{ fontSize: 14, color: t.text }}>{it.label}</span>
            <strong style={{ color: t.accent, fontSize: 15, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{it.pct}%</strong>
          </div>
          <div style={{ background: t.track, height: 8 }}>
            <div className="growW" style={{ width: `${(it.pct / peak) * 100}%`, height: "100%", background: t.accent, animationDelay: `${i * 60}ms` }} />
          </div>
        </div>
      ))}
    </div>
  );
};
const Ring = ({ items, center, sub, size = 150, thick = 26 }) => {
  const t = useT();
  const pal = [t.accent, t.text, ...t.grays];
  const segments = items.filter(i => i.pct > 0);
  const r = (size - thick) / 2;
  const cx = size / 2;
  const circumference = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="swissIn" style={{ display: "flex", alignItems: "center", gap: 26, flexWrap: "wrap" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0, transform: "rotate(-90deg)" }}>
        {segments.map((it, i) => {
          const dash = (it.pct / 100) * circumference;
          const priorLen = (acc / 100) * circumference;
          acc += it.pct;
          return (
            <circle key={it.label} cx={cx} cy={cx} r={r} fill="none"
              stroke={pal[i % pal.length]} strokeWidth={thick}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-priorLen} />
          );
        })}
      </svg>
      {/* the number IS the typography — it dominates the card */}
      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontSize: "clamp(44px, 7vw, 68px)", fontWeight: 800, color: t.accent, lineHeight: 0.95, letterSpacing: "-2px", fontVariantNumeric: "tabular-nums" }}>{center}</div>
        {sub && <div style={{ fontSize: 12.5, color: t.faint, marginTop: 6, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 }}>{sub}</div>}
        <div style={{ display: "grid", gap: 7, marginTop: 16 }}>
          {items.filter(i => i.pct > 0).map((it, i) => (
            <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5 }}>
              <span style={{ width: 9, height: 9, background: pal[i % pal.length], flexShrink: 0 }} />
              <span style={{ color: t.text, flex: 1 }}>{it.label}</span>
              <strong style={{ color: t.accent, fontVariantNumeric: "tabular-nums" }}>{it.pct}%</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
const StackBar = ({ items, height = 36 }) => {
  const t = useT();
  const pal = [t.accent, t.text, ...t.grays];
  const sum = items.reduce((a, b) => a + b.count, 0) || 1;
  return (
    <div>
      <div className="growW" style={{ display: "flex", height, overflow: "hidden", gap: 2, transformOrigin: "left" }}>
        {items.map((it, i) => (
          <div key={it.label} title={`${it.label} — ${it.pct}%`}
            style={{ width: `${(it.count / sum) * 100}%`, background: pal[i % pal.length], minWidth: 6 }} />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", marginTop: 14 }}>
        {items.map((it, i) => (
          <div key={it.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
            <span style={{ width: 10, height: 10, background: pal[i % pal.length], flexShrink: 0 }} />
            <span style={{ color: t.text }}>{it.label}</span>
            <strong style={{ color: t.accent, fontVariantNumeric: "tabular-nums" }}>{it.pct}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
};
const Tiles = ({ items }) => {
  const t = useT();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
      {items.map(it => (
        <div key={it.label} style={{ border: `1px solid ${t.box}`, padding: "14px 14px 12px", background: t.panel }}>
          <div style={{ fontSize: 32, fontWeight: 800, color: t.accent, lineHeight: 1, letterSpacing: "-1px", fontVariantNumeric: "tabular-nums" }}>
            {it.pct}<span style={{ fontSize: 16, fontWeight: 800 }}>%</span>
          </div>
          <div style={{ fontSize: 12, color: t.sub, marginTop: 7, lineHeight: 1.4 }}>{it.label}</div>
        </div>
      ))}
    </div>
  );
};

/* Boxed stat turned into typography: the number owns the grid */
const BigStat = ({ value, label, sub }) => {
  const t = useT();
  return (
    <div className="swissIn">
      <div style={{ fontSize: "clamp(60px, 9vw, 104px)", fontWeight: 800, color: t.accent, lineHeight: 0.9, letterSpacing: "-3px", fontVariantNumeric: "tabular-nums", wordBreak: "break-all" }}>{value}</div>
      <div style={{ fontSize: 13, color: t.text, marginTop: 12, lineHeight: 1.5, fontWeight: 700 }}>{label}</div>
      {sub && <div style={{ fontSize: 11.5, color: t.faint, marginTop: 4 }}>{sub}</div>}
    </div>
  );
};
const Grid = ({ children, min = 240 }) => (
  <div style={{ display: "grid", gap: 26, gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}>{children}</div>
);
const ChartCard = ({ title, note, children }) => {
  const t = useT();
  return (
    <div style={{ marginBottom: 30 }}>
      <div style={{ borderBottom: `1px solid ${t.line}`, paddingBottom: 8, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
        <h3 style={{ margin: 0, fontSize: 12.5, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: t.text, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 9, height: 9, background: t.accent, display: "inline-block" }} />
          {title}
        </h3>
        {note && <span style={{ fontSize: 11.5, color: t.faint }}>{note}</span>}
      </div>
      {children}
    </div>
  );
};
const Head = ({ num, title }) => {
  const t = useT();
  return (
    <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
      <span style={{ fontSize: 14, fontWeight: 800, color: t.accent, minWidth: 30 }}>{num}</span>
      <h2 style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 42px)", fontWeight: 800, color: t.text, letterSpacing: "-0.8px" }}>{title}</h2>
    </div>
  );
};

/* ── Section: always expanded (navigation via Contents & floating menu) ── */
function Fold({ id, num, title, insight, lede, children }) {
  const mode = SECTION_MODE[id] || "dark";
  const theme = themeFor(accentKeyFor(id), mode);
  return (
    <ThemeCtx.Provider value={theme}>
      <section id={id} style={{ borderTop: `2px solid ${theme.line}`, background: theme.bg, scrollMarginTop: 88 }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "48px 24px 0" }}>
          <div>
            <div style={{ fontSize: "clamp(40px, 7vw, 72px)", fontWeight: 800, color: theme.accent, letterSpacing: "-2px", lineHeight: 0.9 }}>{num}</div>
            <h2 style={{ margin: "8px 0 0", fontSize: "clamp(34px, 6vw, 52px)", fontWeight: 800, color: theme.text, letterSpacing: "-1.2px", lineHeight: 1.02 }}>{title}</h2>
            <p style={{ margin: "14px 0 0", fontSize: 14.5, color: theme.sub, lineHeight: 1.55, display: "flex", gap: 9, alignItems: "baseline" }}>
              <span style={{ width: 9, height: 9, background: theme.accent, flexShrink: 0, display: "inline-block" }} />
              {insight}
            </p>
          </div>
          <div style={{ paddingTop: 24 }}>
            {lede && <Lede>{lede}</Lede>}
          </div>
        </div>
        <div style={{ paddingBottom: 60 }}>
          <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 24px" }}>
            {children}
          </div>
        </div>
      </section>
    </ThemeCtx.Provider>
  );
}
const Band = ({ id, num, title, lede, accentKey, mode, children }) => {
  const theme = themeFor(accentKey, mode);
  return (
    <ThemeCtx.Provider value={theme}>
      <section id={id} style={{ borderTop: `2px solid ${theme.line}`, background: theme.bg, scrollMarginTop: 88 }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "56px 24px 64px" }}>
          <Head num={num} title={title} />
          {lede && <p style={{ margin: "10px 0 0", fontSize: 14, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 700, color: theme.accent }}>{lede}</p>}
          {children}
        </div>
      </section>
    </ThemeCtx.Provider>
  );
};

const INC_ORDER = ["Under ₦100k", "₦100k – ₦300k", "₦300k – ₦600k", "₦600k – ₦1M", "Above ₦1M"];

export default function Survey2026Page() {
  const topEarners = S6.byEmploymentAbove1M.reduce((a, b) => a + b.count, 0) || 1;
  const topEarnersSrc = S6.bySourceAbove1M.reduce((a, b) => a + b.count, 0) || 1;
  const heroThemes = ["moss", "blue", "rust", "plum"].map(k => themeFor(k, "dark"));

  return (
    <main style={{ background: PAGE, minHeight: "100vh", color: "#F0FFF0" }}>
      <style dangerouslySetInnerHTML={{ __html: `
        html{scroll-behavior:smooth}
        @keyframes swissIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @keyframes growW{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        .swissIn{animation:swissIn .5s ease both}
        .growW{transform-origin:left;animation:growW .8s cubic-bezier(.2,.7,.3,1) both}
      `}} />
      <FloatingBar />

      {/* ── HERO as a Swiss book cover ── */}
      <header style={{ background: BG_DARK.moss, borderBottom: "2px solid rgba(240,255,240,0.25)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "88px 24px 0" }}>
          <div style={{ borderTop: "2px solid rgba(240,255,240,0.9)", paddingTop: 18 }}>
            <p style={{ fontSize: 12, letterSpacing: "0.3em", textTransform: "uppercase", color: "#A8BFA8", fontWeight: 800, margin: 0 }}>
              Python9ja · Developer Survey
            </p>
          </div>

          <h1 style={{ fontSize: "clamp(60px, 11vw, 128px)", fontWeight: 800, margin: "44px 0 0", lineHeight: 0.94, letterSpacing: "-3px", color: "#F0FFF0" }}>
            Developer<br />Survey<br /><span style={{ color: "#5AA9E6" }}>2026</span>
          </h1>

          <p style={{ fontSize: 20, color: "#A8BFA8", margin: "36px 0 10px", maxWidth: 560, lineHeight: 1.55 }}>
            {META.total} responses. One community. A lot to unpack.
          </p>
          <p style={{ fontSize: 14.5, color: "#6F8570", margin: "0 0 44px", maxWidth: 520, lineHeight: 1.7, fontStyle: "italic" }}>
            This isn't a spreadsheet. It's a mirror. Some of what follows will feel like your own story.
          </p>

          {/* stats line — small, monochrome, book-cover back matter */}
          <div style={{ borderTop: "1px solid rgba(240,255,240,0.3)", borderBottom: "1px solid rgba(240,255,240,0.3)" }}>
            <div style={{ display: "flex", flexWrap: "wrap" }}>
              {HERO.map((h, i) => (
                <div key={h.label} style={{
                  flex: "1 1 150px", padding: "16px 18px",
                  borderRight: i < HERO.length - 1 ? "1px solid rgba(240,255,240,0.2)" : "none",
                }}>
                  <div style={{ fontSize: 21, fontWeight: 800, color: "#F0FFF0", fontVariantNumeric: "tabular-nums" }}>{h.value}</div>
                  <div style={{ fontSize: 11, color: "#8FA391", marginTop: 4, lineHeight: 1.4 }}>{h.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 40 }} />
          <ChapterStrip />
          <p style={{ fontSize: 12, color: "#6F8570", margin: "16px 0 0" }}>Field period: {META.period}</p>
        </div>
        <div style={{ height: 64 }} />
      </header>

      {/* ── INTRODUCTION (light) ── */}
      <Band id="intro" num="00" title="Introduction" lede="A Snapshot of Our Developer Community" accentKey="moss" mode="light">
        <IntroText />
        <div style={{ height: 38 }} />
        <h3 id="toc" style={{ margin: "0 0 6px", fontSize: 12.5, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#141D14", scrollMarginTop: 88 }}>Contents</h3>
        <p style={{ margin: "0 0 16px", fontSize: 12.5, color: "#7A8A80" }}>Jump straight to any section.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 8 }}>
          {TOC.slice(1).map(t => (
            <a key={t.id} href={`#${t.id}`}
              style={{ display: "flex", gap: 10, alignItems: "baseline", textDecoration: "none", border: "1px solid rgba(17,20,17,0.5)", padding: "10px 14px", color: "#141D14", fontSize: 13.5, background: "rgba(255,255,255,0.5)" }}>
              <span style={{ color: ACCENTS[accentKeyFor(t.id)]?.light || "#4F7A17", fontWeight: 800, fontSize: 11 }}>{t.num}</span>
              {t.title}
            </a>
          ))}
        </div>
      </Band>

      {/* ── 01 (dark) · visual-led ── */}
      <Fold id="sec-01" num="01" title="Who Are We?"
        insight="68.3% have three or more years in tech. This is an experienced community, not a room of beginners."
        lede="Skills and salaries get the attention. First, the people.">
        <Grid>
          <ChartCard title="What best describes you?">
            <Ring items={S1.describes} center="38.3%" sub="mid-level devs lead" />
          </ChartCard>
          <ChartCard title="Years of experience in tech">
            <StackBar items={S1.experience} />
          </ChartCard>
        </Grid>
        <Shout>This is not a community of newcomers. <Hi>It never was.</Hi></Shout>
        <Callout>
          More than two-thirds have spent at least three years in tech, spread across roles,
          stacks and career paths you won't always see on a résumé.
        </Callout>
        <Grid>
          <ChartCard title="Primary role / stack">
            <StatList items={S1.stack} />
          </ChartCard>
          <div style={{ display: "grid", gap: 28, alignContent: "start" }}>
            <ChartCard title="Gender">
              <Ring items={S1.gender} center="8.3%" sub="female" size={120} thick={24} />
            </ChartCard>
            <ChartCard title="Based in (top states)">
              <Tiles items={S1.states} />
            </ChartCard>
          </div>
        </Grid>
        <Quote from="reader">
          Sixth year of tech. Still on a low-spec laptop, still pushing. If that's you, you're in
          good company.
        </Quote>
      </Fold>

      {/* ── 02 (light) · text-led ── */}
      <Fold id="sec-02" num="02" title="Learning Without a Map"
        insight="76.7% are self-taught. Mentorship — not tutorials — was the missing piece."
        lede="How did we get here? For most of us: free docs, late nights, and trial and error.">
        <Shout>Self-taught isn't the exception here. <Hi>It's the norm.</Hi></Shout>
        <Quote from="data">
          Nobody said "I couldn't find tutorials." They said nobody showed them the way.
        </Quote>
        <Callout>Information was never the problem. Knowing what to do with it was.</Callout>
        <ChartCard title="How did you primarily learn to code?">
          <StackBar items={S2.learn} />
        </ChartCard>
        <ChartCard title="Biggest challenge when starting out" note="themes grouped from free-text + option answers">
          <StatList items={S2.challenges} />
        </ChartCard>
      </Fold>

      {/* ── 03 (dark) · text-led ── */}
      <Fold id="sec-03" num="03" title="From Learning to Earning"
        insight="67.6% waited a year or more for their first paid gig."
        lede="Learning to code is exciting. Getting paid for it is a different story.">
        <Shout>Two out of three waited <Hi>a year or more</Hi> for their first yes.</Shout>
        <Quote from="reader">"When is this going to pay off?" — asked at 2am, more than once.</Quote>
        <Callout>
          The gap between being able to build and being paid to build is the hardest stretch of
          the journey. Experience alone doesn't close it.
        </Callout>
        <ChartCard title="Time to first paid tech job or gig" note="of those who answered — read left to right">
          <StackBar items={S3.items} />
        </ChartCard>
      </Fold>

      {/* ── 04 (light) · data-led ── */}
      <Fold id="sec-04" num="04" title="Experience Doesn't Guarantee a Job"
        insight="38.3% are currently not employed in tech. The real path is messier than the brochure."
        lede="Years of experience, and still a large share of the community builds outside a formal job.">
        <Grid min={230}>
          <BigStat value={S4.notEmployed.value} label={S4.notEmployed.label} sub="of all respondents" />
        </Grid>
        <div style={{ height: 24 }} />
        <ChartCard title="Current employment status in tech">
          <Ring items={S4.employment} center="61.7%" sub="employed in some form" />
        </ChartCard>
        <Quote from="data">
          Freelancing. Contracts. Side gigs. Remote roles. "Employed" wears many costumes here —
          some without a monthly payslip.
        </Quote>
        <Shout>Being good was never the problem. <Hi>Being hired is.</Hi></Shout>
        <Callout>
          Learn → experience → job → everything is fine. That's the brochure. The real path is
          messier, and it's part of why this community exists.
        </Callout>
      </Fold>

      {/* ── 05 (dark) · data-led ── */}
      <Fold id="sec-05" num="05" title="The Opportunity Gap"
        insight="88.3% are actively looking or open to the right offer. Access, not talent, is the bottleneck."
        lede="If it isn't talent, what is it? We asked directly.">
        <Grid min={230}>
          <BigStat value={S5.openYes.value} label={S5.openYes.label} sub="actively looking + open to the right offer" />
        </Grid>
        <div style={{ height: 24 }} />
        <ChartCard title="Biggest blocker in your tech career right now?" note="themes grouped from free-text + option answers">
          <StatList items={S5.blockers} />
        </ChartCard>
        <ChartCard title="Open to new job opportunities?">
          <StackBar items={S5.open} />
        </ChartCard>
        <Quote from="reader">"Okay, be honest. What's actually blocking us?"</Quote>
        <Quote from="data">
          Not your skills. Connections, pay and openings lead the list. Skill gaps show up too,
          but they aren't the headline. The door is the problem, not the people knocking on it.
        </Quote>
        <Shout>The gap isn't talent. <Hi>It's access.</Hi></Shout>
        <Callout>
          Nearly nine in ten are ready today. The willingness was never missing. The doors are.
        </Callout>
      </Fold>

      {/* ── 06 (light) · data-led ── */}
      <Fold id="sec-06" num="06" title="Where the Money Is"
        insight="59.5% earn under ₦300k monthly. Foreign remote work dominates the top of the ladder."
        lede="Income, without the highlight reel. Here is what those who shared their earnings reported.">
        <Grid min={230}>
          <BigStat value={S6.below300.value} label={S6.below300.label} sub="of those who shared income" />
          <BigStat value={S6.above1M.value} label={S6.above1M.label} sub="of those who shared income" />
        </Grid>
        <div style={{ height: 24 }} />
        <ChartCard title="Monthly income ladder" note="from under ₦100k to over ₦1M">
          <StackBar items={inOrder(S6.income, INC_ORDER)} />
        </ChartCard>
        <Grid>
          <ChartCard title="Main source of tech income">
            <StatList items={S6.source} />
          </ChartCard>
          <ChartCard title="Who earns above ₦1M?" note="share of the respondents earning above ₦1M">
            <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
              <RankGroup title="By employment">
                {S6.byEmploymentAbove1M.map(x => (
                  <RankRow key={x.label} label={x.label} pct={Math.round(100 * x.count / topEarners)} />
                ))}
              </RankGroup>
              <RankGroup title="By income source">
                {S6.bySourceAbove1M.map(x => (
                  <RankRow key={x.label} label={x.label} pct={Math.round(100 * x.count / topEarnersSrc)} />
                ))}
              </RankGroup>
            </div>
          </ChartCard>
        </Grid>
        <Shout>Most earn under ₦300k. Some earn over ₦1M. <Hi>The difference isn't talent — it's access.</Hi></Shout>
        <Callout>
          The top earners overwhelmingly work for foreign companies, remotely. Freelancing — the
          promised land of the bootcamp ads — carries the bottom of the ladder, not the top.
          Skill is the ticket. Market access is the prize.
        </Callout>
      </Fold>

      {/* ── 07 (dark) · visual-led ── */}
      <Fold id="sec-07" num="07" title="Remote Is No Longer Strange"
        insight="75.7% work fully remote. The office didn't come back — and nobody waited for it."
        lede="Working from home stopped being a luxury here. It became the default.">
        <ChartCard title="Current work arrangement">
          <Ring items={S7.arrangement} center={S7.remote.value} sub="fully remote" />
        </ChartCard>
        <Shout>The office didn't come back. <Hi>We didn't wait for it.</Hi></Shout>
        <Quote from="reader">
          Three in four work from anywhere. Your competition is no longer the developer in your
          city — it's the world.
        </Quote>
        <Callout>
          Remote means access to companies, clients and opportunities far beyond your location.
          It also means a much bigger market.
        </Callout>
      </Fold>

      {/* ── 08 (light) · data-led ── */}
      <Fold id="sec-08" num="08" title="The AI Developer Has Arrived"
        insight="AI is already core to the workflow — 71.7% use Claude, 70% ChatGPT."
        lede="While the internet debated whether AI would replace developers, this community quietly started using it daily.">
        <Grid min={230}>
          <BigStat value="71.7%" label="use Claude" />
          <BigStat value="70.0%" label="use ChatGPT" />
          <BigStat value={`${S8.avg}×`} label="average tools per respondent" />
        </Grid>
        <div style={{ height: 24 }} />
        <ChartCard title="AI tools used in workflow" note="multiple selections allowed">
          <StatList items={S8.tools} />
        </ChartCard>
        <Shout>AI isn't coming. <Hi>It's already in the workflow.</Hi></Shout>
        <Quote from="data">
          Debugging, research, learning, documentation, brainstorming — and a twist: the same
          people leaning on AI worry it might shrink their job pool.
        </Quote>
      </Fold>

      {/* ── 09 (dark) · visual-led ── */}
      <Fold id="sec-09" num="09" title="What Are We Building With?"
        insight="Python leads at 71.7%, but the toolbox is wide — JavaScript 60%, SQL 50%."
        lede="Python runs deep here. The toolbox is wider than one language.">
        <Grid min={230}>
          <BigStat value="71.7%" label="use Python" />
          <BigStat value="60.0%" label="use JavaScript" />
          <BigStat value="50.0%" label="use SQL" />
        </Grid>
        <div style={{ height: 24 }} />
        <ChartCard title="Programming languages used regularly" note="multiple selections allowed">
          <StatList items={S9.languages} max={6} />
        </ChartCard>
        <ChartCard title="Also in the toolbox" note="smaller language communities in the survey">
          <Tiles items={S9.languages.slice(6)} />
        </ChartCard>
        <Callout>
          Full-stack, data/AI/ML, backend, frontend, security, mobile — this community is defined
          by what it builds, not by one stack.
        </Callout>
      </Fold>

      {/* ── 10 (light) · text-led ── */}
      <Fold id="sec-10" num="10" title="From Frameworks to Engineering"
        insight="The learning agenda shifted from frameworks to engineering: system design, cloud, testing."
        lede="The learning agenda changed. The question is no longer which framework to pick up next.">
        <Shout>From tools to engineering: <Hi>"how do I build things properly?"</Hi></Shout>
        <Callout>
          System design. Cloud. DevOps. Data engineering. Security. Testing. Database design.
          A community moving from consuming tutorials to engineering real systems.
        </Callout>
        <ChartCard title="Currently learning / trying to improve" note="themes grouped from free-text responses">
          <StatList items={S10.learning} />
        </ChartCard>
      </Fold>

      {/* ── 11 (dark) · text-led ── */}
      <Fold id="sec-11" num="11" title="What's Overrated?"
        insight="The overrated debate is really about hype, not technology."
        lede="Ask what's overrated and the room argues. The disagreement is the finding.">
        <Quote from="reader">"So — is the thing I spent six months learning on this list?"</Quote>
        <Callout>
          The theme was never "this technology is bad." It was hype — chasing what's loud instead
          of what's useful.
        </Callout>
        <ChartCard title="Skill or technology that is overrated in Nigeria's dev space" note="themes grouped from free-text answers">
          <StatList items={S11.overrated} />
        </ChartCard>
      </Fold>

      {/* ── 12 (light) · text-led ── */}
      <Fold id="sec-12" num="12" title="The Skills Hiding in Plain Sight"
        insight="The underrated list is the fundamentals: system design, testing, databases."
        lede="Flip the question and the answers get quieter, older, more interesting.">
        <Shout>The shiny tools change. <Hi>The engineering problems don't.</Hi></Shout>
        <Callout>
          System design. Testing. Databases. Automation. None of it is new — and it keeps paying
          the bills.
        </Callout>
        <ChartCard title="Underrated and deserving more attention" note="themes grouped from free-text answers">
          <StatList items={S12.underrated} max={9} />
        </ChartCard>
      </Fold>

      {/* ── 13 (dark) · visual-led ── */}
      <Fold id="sec-13" num="13" title="Building in the Real World"
        insight="Power, internet and devices shape productivity as much as code does."
        lede="Tutorials never mention it: sometimes the hardest bug is not in your code.">
        <ChartCard title="Real-world frictions mentioned across responses" note="themes across blockers, biggest problems & final thoughts">
          <Tiles items={S13.realities} />
        </ChartCard>
        <Quote from="reader">"NEPA don take light" — the most expensive line you'll write today.</Quote>
        <Shout>The environment around the laptop matters as much as <Hi>what's inside it.</Hi></Shout>
        <Callout>
          A slow connection and a power outage are not programming problems, yet both decide
          whether work happens at all.
        </Callout>
      </Fold>

      {/* ── 14 (light) · text-led ── */}
      <Fold id="sec-14" num="14" title="What the Community Wants"
        insight="The community asks for people — mentorship, connection, doors — not more content."
        lede="We left space for anything at the end of the survey. Nobody asked for more tutorials.">
        <Shout>They asked for <Hi>people.</Hi> Mentorship. Connection. A door opener.</Shout>
        <ChartCard title="In their own words" note="selected verbatim responses">
          <div style={{ display: "grid", gap: 14 }}>
            {S14.quotes.map(q => (
              <blockquote key={q} style={{
                margin: 0, padding: "10px 14px", fontSize: 14, lineHeight: 1.6, color: "#4A5A4E",
                borderLeft: "2px solid rgba(17,20,17,0.3)", fontStyle: "italic",
              }}>“{q}”</blockquote>
            ))}
          </div>
        </ChartCard>
        <ChartCard title="Themes from final thoughts" note="from those who left closing comments">
          <StatList items={S14.wants} />
        </ChartCard>
        <Callout>
          That's what a developer community actually is: infrastructure. People who open doors
          and explain what documentation can't.
        </Callout>
      </Fold>

      {/* ── 15 (dark) · visual-led ── */}
      <Fold id="sec-15" num="15" title="The Python9ja Developer"
        insight="Self-taught, experienced, AI-fluent, remote-first — and still looking for better paths."
        lede="So who is the Python9ja developer in 2026? You've met them already.">
        <Grid min={210}>
          {HERO.map((h, i) => (
            <ThemeCtx.Provider key={h.label} value={heroThemes[i]}>
              <BigStat value={h.value} label={h.label} />
            </ThemeCtx.Provider>
          ))}
        </Grid>
        <div style={{ height: 24 }} />
        <Grid>
          <ChartCard title="Primary coding device">
            <StackBar items={EXTRA.device} />
          </ChartCard>
          <ChartCard title="Do you apply your main stack at work?">
            <Ring items={EXTRA.applyStack} center="54.2%" sub="yes, fully" />
          </ChartCard>
        </Grid>
        <ChartCard title="How they heard about the survey">
          <StackBar items={EXTRA.heard} height={28} />
        </ChartCard>
        <Callout>
          Self-taught. Experienced. AI-fluent. Remote-first. Still looking for the next
          opportunity — and asking for one thing: a better path from learning, to building, to
          earning.
        </Callout>
      </Fold>

      {/* ── 16 (light) · text-led ── */}
      <Fold id="sec-16" num="16" title="What Comes Next?"
        insight="A snapshot, not a verdict. Next year it should be bigger — with your voice in it."
        lede="The community will grow, the tools will change, and next year the questions should too.">
        <Shout>This snapshot is ours. <Hi>Next year, it should have your voice in it.</Hi></Shout>
        <Callout>
          Maybe next year we take the pulse of the entire Nigerian developer ecosystem. For now:
          one community, telling the truth about the journey.
        </Callout>
        <div style={{ margin: "36px 0 8px" }}>
          <Link href="/community" style={{
            display: "inline-block", background: "#111411", color: "#F0FFF0",
            fontWeight: 700, padding: "15px 28px", fontSize: 14, textDecoration: "none", letterSpacing: "0.04em",
          }}>
            Meet the community →
          </Link>
        </div>
      </Fold>

      {/* ── METHODOLOGY (dark) ── */}
      <Band id="methodology" num="A" title="Methodology" lede="How this survey was run, and how to read it responsibly" accentKey="teal" mode="dark">
        <div style={{ display: "grid", gap: 14, maxWidth: 720 }}>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.8, color: "#A8BFA8" }}>
            The Python9ja Developer Survey 2026 was conducted online within the Python9ja
            community. The survey received {META.total} responses. Responses were collected
            voluntarily through an online questionnaire. Participants answered questions covering
            their background, learning journey, employment, income, technology usage, AI adoption,
            career challenges, and views on the developer ecosystem.
          </p>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.8, color: "#A8BFA8" }}>
            Percentages were calculated based on the number of valid responses to each question.
            Because some questions were optional or only shown to respondents based on previous
            answers, not every question has the same denominator.
          </p>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.8, color: "#A8BFA8" }}>
            Multiple-choice questions that allowed respondents to select more than one option were
            calculated based on the number of respondents selecting each option. As a result,
            percentages for these questions may add up to more than 100%.
          </p>
        </div>
        <Callout>
          <strong style={{ color: "#F0FFF0" }}>A note on interpretation.</strong> This report
          describes the Python9ja developer community represented by the survey responses. It
          should not be interpreted as a statistically representative survey of all developers in
          Nigeria. The results reflect the people who chose to participate and therefore may not
          perfectly represent the wider developer population.
        </Callout>
      </Band>

      {/* ── FOOTER ── */}
      <footer style={{ background: "#040904" }}>
        <div style={{ maxWidth: 980, margin: "0 auto", padding: "48px 24px", display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#F0FFF0" }}>Python9ja Developer Survey 2026</p>
            <p style={{ margin: "10px 0 0", fontSize: 12, letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 700 }}>
              <span style={{ color: "#8DC63F" }}>Learn</span> · <span style={{ color: "#5AA9E6" }}>Build</span> · <span style={{ color: "#E8965A" }}>Connect</span> · <span style={{ color: "#B39DDB" }}>Grow</span>
            </p>
          </div>
          <p style={{ margin: 0, fontSize: 12, color: "#6F8570" }}>
            {META.period} · All figures are percentages of survey respondents
          </p>
        </div>
      </footer>
    </main>
  );
}

function IntroText() {
  const t = useT();
  return (
    <div style={{ fontSize: 15.5, lineHeight: 1.9, color: t.sub, maxWidth: 700, display: "grid", gap: 16 }}>
      <p style={{ margin: 0, fontSize: 18, color: t.text }}>Every developer community has a story.</p>
      <p style={{ margin: 0 }}>
        There are the people just starting out, the ones who have been building for years,
        those trying to land their first opportunity, those working remotely, those freelancing,
        and those figuring out what comes next.
      </p>
      <p style={{ margin: 0 }}>But how much do we actually know about the people within our own community?</p>
      <p style={{ margin: 0, color: t.text }}>The Python9ja Developer Survey 2026 was created to find out.</p>
      <p style={{ margin: 0 }}>
        We asked members of the Python9ja community about their learning journeys, experience,
        work, income, technologies, use of AI, career challenges, and their views on where the
        developer ecosystem is heading.
      </p>
      <p style={{ margin: 0 }}>
        The result is not meant to be a ranking, a competition, or a definitive picture of
        every developer in Nigeria. It is something simpler.
      </p>
      <p style={{ margin: 0, fontSize: 18, color: t.text }}>A snapshot of where our community stands today.</p>
      <p style={{ margin: 0 }}>
        Across the responses, some things were expected. Others were not. There are patterns
        in how developers learn, surprising differences in how they work and earn, a growing
        relationship with AI, and recurring challenges that have little to do with writing code.
      </p>
      <p style={{ margin: 0, color: t.text }}>This report explores those patterns. Not just the numbers, but the stories behind them.</p>
    </div>
  );
}
