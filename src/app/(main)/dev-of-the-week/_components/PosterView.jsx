"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import "../poster.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--dotw-font" });

// Put your logo in /public and set this, e.g. "/python9ja-logo.png". null = built-in placeholder.
const LOGO_SRC = null;

const ICONS = {
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  laptop: '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  whatsapp: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z"/>',
  x: '<path d="M4 4l16 16M20 4L4 20"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
};

const Icon = ({ name }) => (
  <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[name] ?? "" }} />
);

// Builds the @font-face CSS for the poster's own fonts (as data URLs) so html-to-image
// never has to scan the page's stylesheets (cross-origin ones throw a SecurityError).
async function buildFontCss(node) {
  const toDataUrl = async (url) => {
    const blob = await (await fetch(url)).blob();
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
  };
  const unq = (v) => v.trim().replace(/^["']|["']$/g, "").toLowerCase();
  const families = getComputedStyle(node).fontFamily.split(",").map(unq);
  const chunks = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules;
    try { rules = Array.from(sheet.cssRules); } catch { continue; } // cross-origin sheet: skip it
    for (const rule of rules) {
      if (rule.type !== CSSRule.FONT_FACE_RULE) continue;
      if (!families.includes(unq(rule.style.getPropertyValue("font-family")))) continue;
      let css = rule.cssText;
      const base = sheet.href || document.baseURI;
      for (const m of [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)]) {
        if (m[1].startsWith("data:")) continue;
        try { css = css.replace(m[0], `url(${await toDataUrl(new URL(m[1], base).href)})`); } catch {}
      }
      chunks.push(css);
    }
  }
  return chunks.join("\n");
}

function shrink(test, get, set, min) {
  let v = get();
  while (test() && v > min) { v -= 0.5; set(v); }
}

export default function PosterView({ dev, prev = null, next = null }) {
  const router = useRouter();
  const posterRef = useRef(null);
  const nameRef = useRef(null);
  const roleRef = useRef(null);
  const quoteRef = useRef(null);
  const colA = useRef(null);
  const colB = useRef(null);
  const fontCssRef = useRef(null);
  const fileRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [busy, setBusy] = useState(false);
  const [cutState, setCutState] = useState(null); // measured column split (null = not measured yet)
  const [photoSrc, setPhotoSrc] = useState(null);
  const [photoMissing, setPhotoMissing] = useState(false);
  const [uploaded, setUploaded] = useState(null);   // photo picked on this page (never stored anywhere)
  const [photoPos, setPhotoPos] = useState(20);     // vertical framing, 0 = top, 100 = bottom
  const [photoError, setPhotoError] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

  // Load the photo ourselves (as a data URL) so a missing/slow image can never break the PNG export.
  useEffect(() => {
    let dead = false;
    setPhotoSrc(null); setPhotoMissing(false); setError(""); setPreview(null);
    if (!dev.photo) return;
    (async () => {
      try {
        const res = await fetch(dev.photo);
        if (!res.ok) throw new Error("not found");
        const blob = await res.blob();
        const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
        if (!dead) setPhotoSrc(url);
      } catch { if (!dead) setPhotoMissing(true); }
    })();
    return () => { dead = true; };
  }, [dev.photo]);

  // Left / right arrow keys move between devs.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft" && prev) router.push(`/dev-of-the-week/${prev.slug}`);
      if (e.key === "ArrowRight" && next) router.push(`/dev-of-the-week/${next.slug}`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, router]);

  useEffect(() => {
    const f = () => setScale(Math.min(1, (window.innerWidth - 16) / 1024));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  // Auto-fit text so long answers never overflow the fixed poster.
  useLayoutEffect(() => {
    let dead = false;
    (async () => {
      try { await document.fonts.ready; } catch {}
      if (dead) return;
      const n = nameRef.current, r = roleRef.current;
      [n, r, colA.current, colB.current].forEach((el) => { el.style.fontSize = ""; });
      [colA.current, colB.current].forEach((c) => { c.style.gap = ""; c.style.paddingTop = ""; });
      r.style.letterSpacing = ""; r.style.top = "";
      if (quoteRef.current) quoteRef.current.style.fontSize = "";
      const px = (el) => parseFloat(getComputedStyle(el).fontSize);
      shrink(() => [...n.children].some((c) => c.scrollWidth > 340), () => px(n), (v) => (n.style.fontSize = v + "px"), 44);
      // Role: sits right under the name and wraps onto up to 2 lines. Long roles get a slightly smaller size / tighter spacing.
      r.style.top = n.offsetTop + n.offsetHeight + 12 + "px";
      for (const [size, spacing] of [[19, 0.36], [17, 0.24], [15.5, 0.16], [14, 0.1], [13, 0.06]]) {
        r.style.fontSize = size + "px"; r.style.letterSpacing = spacing + "em";
        const lineH = parseFloat(getComputedStyle(r).lineHeight) || size * 1.35;
        if (r.scrollHeight <= lineH * 2 + 2 && r.scrollWidth <= r.clientWidth) break;
      }
      // If the role + quote would touch, make the quote text a little smaller.
      const q = quoteRef.current;
      if (q) shrink(() => r.offsetTop + r.offsetHeight + 10 > q.offsetTop, () => px(q), (v) => (q.style.fontSize = v + "px"), 14);
      // Both columns share one font size: start big (short answers grow to fill the poster), shrink until everything fits (never below 15px).
      const cols = [colA.current, colB.current];
      const setCols = (v) => cols.forEach((c) => (c.style.fontSize = v + "px"));
      let fs = 23;
      setCols(fs);
      while (cols.some((c) => c.scrollHeight > c.clientHeight + 1) && fs > 15) { fs -= 0.5; setCols(fs); }
      // Same gap in both columns: as large as the fuller column allows (16-40px), extra space stays at the bottom.
      const gapFor = (c) => {
        const kids = [...c.children];
        if (kids.length < 2) return 40;
        return (c.clientHeight - kids.reduce((a, e) => a + e.offsetHeight, 0)) / (kids.length - 1);
      };
      const gap = Math.max(16, Math.min(64, Math.floor(Math.min(gapFor(cols[0]), gapFor(cols[1])))));
      cols.forEach((c) => (c.style.gap = gap + "px"));
      // Still room left (very short answers)? Centre the content vertically, keeping both columns aligned at the top.
      const leftover = Math.min(...cols.map((c) => c.clientHeight - [...c.children].reduce((a, e) => a + e.offsetHeight, 0) - gap * Math.max(0, c.children.length - 1)));
      if (leftover > 8) cols.forEach((c) => (c.style.paddingTop = Math.floor(leftover / 2) + "px"));
      // First pass only: measure the real height of every item and pick the split that balances the columns.
      if (cutState === null && dev.qa.length > 1) {
        const hs = [...posterRef.current.querySelectorAll(".qa")].map((e) => e.offsetHeight + 16);
        let best = estCut, bestMax = Infinity;
        for (let i = 1; i < hs.length; i++) {
          const l = hs.slice(0, i).reduce((a, b) => a + b, 0), r = hs.slice(i).reduce((a, b) => a + b, 0);
          if (Math.max(l, r) < bestMax) { bestMax = Math.max(l, r); best = i; }
        }
        if (best !== estCut) { setCutState(best); return; } // re-runs this effect with the new split
      }
      posterRef.current.dataset.ready = "1";
    })();
    return () => { dead = true; };
  }, [dev, cutState]);

  const render = async () => {
    const { toPng } = await import("html-to-image");
    if (fontCssRef.current == null) {
      try { fontCssRef.current = await buildFontCss(posterRef.current); } catch { fontCssRef.current = ""; }
    }
    const base = { pixelRatio: 2, width: 1024, height: 1536, cacheBust: true, style: { transform: "none" }, fontEmbedCSS: fontCssRef.current };
    try {
      await toPng(posterRef.current, base); // first pass warms up images
      return await toPng(posterRef.current, base);
    } catch {
      return await toPng(posterRef.current, { ...base, pixelRatio: 1.5 }); // lighter retry for phones
    }
  };

  const download = async () => {
    setBusy(true); setError("");
    try {
      const url = await render();
      setPreview(url);
      const a = document.createElement("a");
      a.download = `dev-of-the-week-${dev.slug}.png`;
      a.href = url;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (e) {
      setError("Couldn't create the PNG: " + (e?.message || e?.type || "unknown error"));
    } finally { setBusy(false); }
  };

  const share = async () => {
    setBusy(true); setError("");
    try {
      const url = await render();
      setPreview(url);
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], `dev-of-the-week-${dev.slug}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    } catch (e) {
      if (e?.name !== "AbortError") setError("Couldn't share the poster: " + (e?.message || "unknown error"));
    } finally { setBusy(false); }
  };

  // Photo upload: read in the browser, shrink, fix phone rotation. Shown on the poster and included in the PNG.
  const onPickFile = async (file) => {
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) { setPhotoError("Please choose an image file (JPG, PNG or WebP)."); return; }
    try {
      let bmp;
      try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
      catch { bmp = await createImageBitmap(file); }
      const sc = Math.min(1, 1100 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close?.();
      setUploaded(c.toDataURL("image/jpeg", 0.92));
      setPhotoPos(20);
    } catch {
      setPhotoError("Couldn't read that image. If it is a HEIC photo, convert it to JPG first.");
    }
  };

  const shortName = dev.name.split(/\s+/).filter(Boolean).slice(0, 2).join(" ");
  const [first, last] = (() => {
    const p = shortName.split(" ");
    return p.length > 1 ? [p.slice(0, -1).join(" "), p[p.length - 1]] : [dev.name, ""];
  })();
  const initials = shortName.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  // Starting guess for the column split (replaced by real measurements right after first paint).
  const est = (x) => 22 * Math.ceil(x.q.length / 38) + 23 * Math.ceil(x.a.length / 46) + 16;
  let estCut = Math.ceil(dev.qa.length / 2), estBest = Infinity;
  for (let i = 1; i < dev.qa.length; i++) {
    const l = dev.qa.slice(0, i).reduce((n, x) => n + est(x), 0);
    const r = dev.qa.slice(i).reduce((n, x) => n + est(x), 0);
    if (Math.max(l, r) < estBest) { estBest = Math.max(l, r); estCut = i; }
  }
  const cut = cutState ?? estCut;
  const items = dev.qa.map((x, i) => ({ ...x, n: i + 1 }));
  const Q = ({ x }) => (
    <div className="qa"><div className="num">{String(x.n).padStart(2, "0")}</div><div><h3>{x.q}</h3><p>{x.a}</p></div></div>
  );

  return (
    <div className={`dotw-wrap ${jakarta.variable}`}>
      <div className="dotw-bar">
      <div className="dotw-photo">
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { onPickFile(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => fileRef.current?.click()}>{uploaded || photoSrc ? "Replace photo" : "Upload photo"}</button>
        {uploaded && <button type="button" onClick={() => { setUploaded(null); setPhotoPos(20); }}>Remove</button>}
        {(uploaded || photoSrc) && (
          <label>Move photo
            <input type="range" min="0" max="100" value={photoPos} onChange={(e) => setPhotoPos(Number(e.target.value))} />
          </label>
        )}
      </div>
      <div className="dotw-actions">
        {prev ? <Link className="nav" href={`/dev-of-the-week/${prev.slug}`} title={prev.name}>&larr; Previous</Link> : <span className="nav off">&larr; Previous</span>}
        <button onClick={download} disabled={busy}>{busy ? "Preparing…" : "Download PNG"}</button>
        <button className="alt" onClick={share} disabled={busy}>Share</button>
        {next ? <Link className="nav" href={`/dev-of-the-week/${next.slug}`} title={next.name}>Next &rarr;</Link> : <span className="nav off">Next &rarr;</span>}
      </div>
      </div>
      <p className="dotw-tip">Tip: click the photo on the poster to upload one.</p>
      {photoError && <p className="dotw-warn">{photoError}</p>}
      {error && <p className="dotw-warn">{error}</p>}
      {photoMissing && !uploaded && <p className="dotw-warn">Photo not found: {dev.photo}. Add it to the photos folder and run the build script again.</p>}
      {(prev || next) && <p className="dotw-hint">{prev ? `← ${prev.name}` : ""}{prev && next ? "  |  " : ""}{next ? `${next.name} →` : ""}</p>}
      <div style={{ width: 1024 * scale, height: 1536 * scale }}>
        <div ref={posterRef} className="dotw" style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <div className="abs kicker">DEV OF THE WEEK</div>
          <div className="abs name" ref={nameRef}><div className="l1">{first}</div>{last && <div className="l2">{last}</div>}</div>
          <div className="abs role" ref={roleRef}>{dev.role}</div>
          {dev.quote && (
            <div className="abs quote" ref={quoteRef}>{dev.quote}<div className="attr"><i />{shortName}</div></div>
          )}
          <div className="abs photo" onClick={() => fileRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onPickFile(e.dataTransfer.files?.[0]); }}>
            <div className="bar" />
            {(uploaded ?? photoSrc) ? <img src={uploaded ?? photoSrc} alt={shortName} style={{ objectPosition: `50% ${photoPos}%` }} /> : <div className="ph">{initials}</div>}
          </div>
          <div className="abs side">
            {dev.side.map((r) => (
              <div className="row" key={r.label}>
                <Icon name={r.icon} />
                <div className="t"><b>{r.label}</b><span className={r.link ? "lnk" : ""}>{r.value}</span></div>
              </div>
            ))}
          </div>
          <div className="abs rule" /><div className="abs vrule" />
          <div className="abs col a" ref={colA}>{items.slice(0, cut).map((x) => <Q key={x.n} x={x} />)}</div>
          <div className="abs col b" ref={colB}>{items.slice(cut).map((x) => <Q key={x.n} x={x} />)}</div>
          <div className="abs foot">
            <div className="brand">
              {LOGO_SRC ? <img src={LOGO_SRC} alt="Python9ja" /> : (
                <svg width="46" height="46" viewBox="0 0 48 48"><path fill="#4b8bbe" d="M24 4c-9 0-8 4-8 4v5h8v2H12S4 14 4 24s7 9 7 9h4v-5s0-7 7-7h8s6 0 6-6V10s1-6-12-6zm-4 4a2 2 0 110 4 2 2 0 010-4z" /><path fill="#ffd43b" d="M24 44c9 0 8-4 8-4v-5h-8v-2h12s8 1 8-9-7-9-7-9h-4v5s0 7-7 7h-8s-6 0-6 6v7s-1 6 12 6zm4-4a2 2 0 110-4 2 2 0 010 4z" /></svg>
              )}
              <span>Python9ja</span>
            </div>
            <div className="tag">Real People. Real Code. <b>Nigeria.</b></div>
            <div className="soc">
              <div className="ic"><Icon name="whatsapp" /><Icon name="x" /><Icon name="linkedin" /><Icon name="github" /></div>
              <div className="join">Join the community <b>&rarr;</b></div>
            </div>
          </div>
        </div>
      </div>
      {preview && (
        <div className="dotw-preview">
          <p>If the download didn&apos;t start, press and hold the image below and choose Save / Download.</p>
          <img src={preview} alt={`${shortName} poster`} />
        </div>
      )}
    </div>
  );
}
