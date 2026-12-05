// Usage: node scripts/build-devs.mjs responses.csv [photosFolder]
// Reads the Google Form CSV -> app/dev-of-the-week/data/devs.json and copies photos to public/devs/
import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

const [csvPath, photosDir = "photos"] = process.argv.slice(2);
if (!csvPath) { console.error("Usage: node scripts/build-devs.mjs responses.csv [photosFolder]"); process.exit(1); }

const COLS = {
  name: "your name", role: "current role", stack: "tech stack", link: "github, portfolio", phone: "whatsapp",
  os: "which os", theme: "dark mode", focus: "long term projects",
  q1: "how did you get started", q3: "one thing you wish", q4: "hoping to achieve", q5: "enjoy most",
  q6: "favorite tool", q10: "advice", q11: "delete from existence", q12: "ai wars", q13: "soundtrack",
  q14: "keeps you motivated", q15: "terrible code", q16: "outside of coding",
};
const ORDERED = [
  ["How did you get started with programming?", "q1"], ["What is your tech stack?", "stack"],
  ["What is one thing you wish you knew when you first started coding?", "q3"],
  ["What are you hoping to achieve in your career as a developer?", "q4"],
  ["What do you enjoy most about programming?", "q5"], ["What is your favourite tool or software for coding?", "q6"],
  ["Which OS do you prefer?", "os"], ["Dark mode or light mode?", "theme"],
  ["Long term projects or short term projects?", "focus"],
  ["What advice would you give to someone just starting their journey in tech?", "q10"],
  ["What programming language would you delete from existence if you could?", "q11"],
  ["The AI wars: Which team are you on?", "q12"], ["What's your coding soundtrack?", "q13"],
  ["What keeps you motivated?", "q14"], ["Any terrible code confession?", "q15"],
  ["Outside of coding, what is something people in the community might be surprised to know about you?", "q16"],
];

const clean = (s) => (s ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dev";

const records = parse(fs.readFileSync(csvPath, "utf8"), { columns: true, skip_empty_lines: true, bom: true, relax_column_count: true });
const headers = Object.keys(records[0] ?? {});
const pick = (row, key) => { const h = headers.find((x) => x.toLowerCase().includes(COLS[key])); return h ? clean(row[h]) : ""; };

const tidyPhone = (p) => {
  const d = p.replace(/\D/g, "");
  if (!d) return "";
  if (p.trim().startsWith("+")) return "+" + d;
  if (d.startsWith("234")) return "+" + d;
  if (d.startsWith("0") && d.length === 11) return "+234" + d.slice(1);
  return p;
};
const shortSide = (v, n = 40) => {
  v = v.split(/(?<=[.!?])\s/)[0].replace(/\.$/, "");
  return v.length <= n ? v : v.slice(0, n).replace(/\s+\S*$/, "").replace(/[,;:-]+$/, "") + "…";
};
const tidyPref = (v) => (v && v === v.toUpperCase() ? v.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : v);
const linkInfo = (raw) => {
  if (!raw) return null;
  let u = raw.trim().replace(/^https?:\/\/(www\.)?/, "").split("?")[0].replace(/\/$/, "");
  const low = u.toLowerCase();
  let label;
  if (low.includes("linkedin.com")) label = "LinkedIn";
  else if (low.includes("github.com")) label = "GitHub";
  else if (!u.includes(".")) { label = "GitHub"; u = "github.com/" + u.replace(/^[@/]+/, ""); }
  else label = "Portfolio";
  return { icon: "link", label, value: u, link: true };
};
const shortQuote = (t, n = 140) => (t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "").replace(/[,;:-]+$/, "") + "…");

const allFiles = fs.existsSync(photosDir) ? fs.readdirSync(photosDir).filter((f) => !f.startsWith(".")) : [];
if (!fs.existsSync(photosDir)) console.warn(`! Photos folder "${photosDir}" not found (looked in ${path.resolve(photosDir)})`);
const photoFiles = allFiles.filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
const unsupported = allFiles.filter((f) => !/\.(jpe?g|png|webp)$/i.test(f));
const usedFiles = new Set();
const noPhoto = [];
let sharp = null;
try { sharp = (await import("sharp")).default; } catch {}
fs.mkdirSync("public/devs", { recursive: true });

// A photo matches if its filename contains the full name, or every word of the name (any order).
function findPhoto(...names) {
  // tries the full name first, then the shortened (first two names) version
  const score = (f) => {
    const stem = norm(path.parse(f).name);
    let best = 0;
    for (const name of names) {
      const full = norm(name);
      const words = name.split(/\s+/).map(norm).filter((w) => w.length >= 3);
      if (full && stem.includes(full)) best = Math.max(best, 2);
      else if (words.length && words.every((w) => stem.includes(w))) best = Math.max(best, 1);
    }
    return best;
  };
  return photoFiles.map((f) => [f, score(f)]).filter(([, sc]) => sc).sort((a, b) => b[1] - a[1])[0]?.[0];
}

async function copyPhoto(name, s, fullName = name) {
  const f = findPhoto(fullName, name);
  if (!f) { noPhoto.push(name); return null; }
  usedFiles.add(f);
  const out = `public/devs/${s}.jpg`;
  try {
    if (sharp) await sharp(path.join(photosDir, f)).rotate().resize({ width: 900, withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(out);
    else fs.copyFileSync(path.join(photosDir, f), out);
  } catch (e) {
    console.warn(`! Could not read photo "${f}" for ${name}: ${e.message}`);
    noPhoto.push(name); return null;
  }
  return `/devs/${s}.jpg`;
}

// ---------- text clean-up + layout budget ----------
const SIDE_KEYS = new Set(["os", "theme", "focus"]);          // already shown in the side panel
const SHORT_Q = {                                              // shorter wording = fewer wrapped lines
  q11: "What programming language would you delete from existence?",
  q16: "Outside of coding, what would surprise people about you?",
};
const MAX_EACH = 230;      // longest single answer (characters)
const MAX_STACK = 150;
const BUDGET = 1900;       // total answer characters that fit at a readable size
const QUOTE_MAX = 150;

const tidyText = (t) => {
  t = (t || "")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")  // emojis render inconsistently in PNGs
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!t) return "";
  t = t[0].toUpperCase() + t.slice(1);
  if (t.length >= 60 && !/[.!?…"')]$/.test(t)) t += ".";
  return t;
};

// Cut at a sentence end when possible, otherwise at a word with "…"
const smartTrim = (t, max) => {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (sentenceEnd >= max * 0.55) return cut.slice(0, sentenceEnd + 1);
  let out = cut.replace(/\s+\S*$/, "").replace(/[,;:\-–—]+$/, "");
  const DANGLING = /\s+(and|or|but|the|a|an|to|of|in|on|at|with|for|from|by|as|my|i|is|are|that|which|like)$/i;
  while (DANGLING.test(out)) out = out.replace(DANGLING, "").replace(/[,;:\-–—]+$/, "");
  return out + "…";
};

function buildQA(v) {
  let items = ORDERED.filter(([, k]) => v[k] && !SIDE_KEYS.has(k)).map(([q, k]) => ({ k, q: SHORT_Q[k] ?? q, a: tidyText(v[k]) }));
  // The quote comes from the advice answer (fallback: the "wish you knew" answer).
  // If the whole answer fits in the quote it is removed from the list so nothing is repeated.
  let quote = "";
  const QUOTE_FROM = ["q10", "q3", "q5", "q14", "q4"];
  const complete = QUOTE_FROM.map((k) => [k, tidyText(v[k])]).filter(([, t]) => t.length >= 15 && t.length <= QUOTE_MAX);
  const best = complete.find(([, t]) => t.length >= 40) ?? complete.sort((a, b) => b[1].length - a[1].length)[0];
  if (best) {                                      // a complete answer: use it as the quote and drop it from the list
    quote = best[1];
    items = items.filter((x) => x.k !== best[0]);
  } else {                                         // nothing short enough: trim the first available answer (it stays in the list)
    const k = QUOTE_FROM.find((kk) => tidyText(v[kk]));
    if (k) quote = smartTrim(tidyText(v[k]), QUOTE_MAX);
  }
  for (const x of items) x.a = smartTrim(x.a, x.k === "stack" ? MAX_STACK : MAX_EACH);
  let total = items.reduce((n, x) => n + x.a.length, 0);
  while (total > BUDGET) {                       // shave the longest answers until everything fits
    const longest = items.reduce((m, x) => (x.a.length > m.a.length ? x : m), items[0]);
    if (!longest || longest.a.length <= 70) break;
    longest.a = smartTrim(longest.a, Math.floor(longest.a.length * 0.85));
    total = items.reduce((n, x) => n + x.a.length, 0);
  }
  return { quote, qa: items.map(({ q, a }) => ({ q, a })) };
}

const bySlug = new Map();
for (const row of records) {
  const fullName = pick(row, "name");
  if (!fullName) continue;
  // Only the first two names go on the poster (bigger text, less clutter)
  const name = fullName.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
  const v = Object.fromEntries(Object.keys(COLS).map((k) => [k, pick(row, k)]));
  v.os = shortSide(tidyPref(v.os)); v.theme = shortSide(tidyPref(v.theme)); v.focus = shortSide(v.focus);
  const side = [];
  const li = linkInfo(v.link); if (li) side.push(li);
  const ph = tidyPhone(v.phone); if (ph) side.push({ icon: "phone", label: "WhatsApp Number", value: ph });
  if (v.os) side.push({ icon: "laptop", label: "Preferred OS", value: v.os });
  if (v.theme) side.push({ icon: /light/i.test(v.theme) && !/dark/i.test(v.theme) ? "sun" : "moon", label: "Theme", value: v.theme });
  if (v.focus) side.push({ icon: "box", label: "Project Focus", value: v.focus });
  const s = slug(fullName);
  bySlug.delete(s); // a newer row for the same person replaces the older one
  const { quote, qa } = buildQA(v);
  bySlug.set(s, { slug: s, name, role: v.role, quote, photo: await copyPhoto(name, s, fullName), side, qa });
}
const out = [...bySlug.values()];
fs.writeFileSync("app/(main)/dev-of-the-week/data/devs.json", JSON.stringify(out, null, 2));
console.log(`Wrote ${out.length} devs (${out.filter((d) => d.photo).length} with photos).`);
if (unsupported.length) console.log(`\n! Skipped files that are not .jpg/.jpeg/.png/.webp (convert them, e.g. HEIC -> JPG):\n  ` + unsupported.join("\n  "));
const unused = photoFiles.filter((f) => !usedFiles.has(f));
if (unused.length) console.log(`\n! Photos that matched nobody (check the name in the filename):\n  ` + unused.join("\n  "));
const needing = noPhoto.filter((n) => out.some((d) => d.name === n));
if (needing.length && photoFiles.length) console.log(`\nDevs with no photo found:\n  ` + needing.join("\n  "));
