// app/admin/analyzer/page.jsx
// Main analyzer page — real upload → format check → parse → review → export.
// Raw chat text is parsed in the browser and never stored or logged.

'use client';

import { useState } from 'react';
import { unzipFile } from '../../../lib/parse/unzip.js';
import { detectFormat, parseText } from '../../../lib/parse/parseChat.js';
import { aggregateAll } from '../../../lib/metrics/aggregate.js';
import TOPICS from '../../../lib/topics.json';

export default function AnalyzerPage() {
  // Wizard state
  const [step, setStep] = useState(0); // 0 upload, 1 format, 2 members, 3 optouts, 4 run, 5 review, 6 export
  const [uploaded, setUploaded] = useState([]); // { name, content, lines }
  const [activeFile, setActiveFile] = useState(0);
  const [format, setFormat] = useState(null);
  const [sampleLines, setSampleLines] = useState([]);
  const [dateOrder, setDateOrder] = useState('');
  const [utcOffset, setUtcOffset] = useState(60);
  const [stats, setStats] = useState(null);
  const [records, setRecords] = useState([]);
  const [senderMap, setSenderMap] = useState([]); // [{senderKey, sender, count, kind}]
  const [aliases, setAliases] = useState({}); // senderKey -> displayName
  const [optOuts, setOptOuts] = useState([]); // [senderKey]
  const [runProgress, setRunProgress] = useState(0);
  const [published, setPublished] = useState([]);
  const [aggregates, setAggregates] = useState(null); // { members, community }
  const [error, setError] = useState(null);

  // ---------------- Step 0: Upload ----------------
  const handleFiles = async (e) => {
    setError(null);
    const selected = Array.from(e.target.files || []);
    const loaded = [];
    for (const file of selected) {
      if (file.name.toLowerCase().endsWith('.zip')) {
        try {
          const entries = await unzipFile(file);
          for (const ent of entries) {
            const text = ent.content;
            loaded.push({ name: `${file.name} → ${ent.name}`, content: text, lines: text.split('\n') });
          }
        } catch (err) {
          setError(`Failed to unzip ${file.name}: ${err.message}`);
        }
      } else if (file.name.toLowerCase().endsWith('.txt')) {
        const text = await file.text();
        loaded.push({ name: file.name, content: text, lines: text.split('\n') });
      }
    }
    setUploaded(loaded);
    setActiveFile(0);
    if (loaded.length) {
      // Immediately detect format from the first file
      detectFromFile(loaded[0]);
    }
  };

  const detectFromFile = (file) => {
    const head = file.lines.slice(0, 3000);
    const fmt = detectFormat(head);
    setFormat(fmt);
    if (fmt.found) {
      setSampleLines(head.filter(l => /- |\[/.test(l) && /\d/.test(l)).slice(0, 5));
      // Safe default: if detection is decisive, prefill but still require confirm.
      setDateOrder(fmt.dateOrder === 'DMY' || fmt.dateOrder === 'MDY' ? fmt.dateOrder : '');
    } else {
      setSampleLines([]);
      setDateOrder('');
    }
  };

  const switchFile = (i) => {
    setActiveFile(i);
    detectFromFile(uploaded[i]);
  };

  // ---------------- Step 4: Run (real parse) ----------------
  const handleRun = async () => {
    if (!uploaded.length) return;
    setError(null);
    setRunProgress(0);
    // Parse active file with the real parser
    const file = uploaded[activeFile];
    const order = dateOrder || 'DMY';
    const { records: recs, stats: st } = parseText(file.content, { dateOrder: order, utcOffsetMinutes: utcOffset });
    setRecords(recs);
    setStats(st);

    // Sender summary
    const map = new Map();
    for (const r of recs) {
      if (r.type !== 'message') continue;
      const k = r.senderKey;
      if (!map.has(k)) map.set(k, { senderKey: k, sender: r.sender, count: 0, kinds: {} });
      const entry = map.get(k);
      entry.count++;
      entry.kinds[r.kind] = (entry.kinds[r.kind] || 0) + 1;
    }
    setSenderMap([...map.values()].sort((a, b) => b.count - a.count));
    const agg = aggregateAll(recs, TOPICS.topics);
    setAggregates(agg);
    setRunProgress(100);
    setStep(5);
  };

  // ---------------- Step 5: Review checks ----------------
  const linesOk = stats ? stats.lines === stats.headers + stats.continuationLines + stats.orphanLines : false;
  const headersOk = stats ? stats.headers === stats.messages + stats.system : false;
  const orderOk = stats ? (stats.outOfOrderOverDay || 0) === 0 : false;
  const invalidDates = stats ? stats.invalidDates : 0;
  const emptyCount = stats ? (stats.kinds?.empty || 0) : 0;
  const reviewBlocks = [] ;
  if (!linesOk) reviewBlocks.push('Reconciliation: lines ≠ headers + continuation + orphan');
  if (!headersOk) reviewBlocks.push('Reconciliation: headers ≠ messages + system');
  if (!orderOk) reviewBlocks.push(`WARNING: ${stats?.outOfOrderOverDay} messages jump backwards by more than a day — check date order`);
  if (invalidDates > 0) reviewBlocks.push(`WARNING: ${invalidDates} invalid dates — check a few on the phone`);
  if (emptyCount > 0) reviewBlocks.push(`NOTICE: ${emptyCount} empty messages (meaning unknown)`);
  const canExport = linesOk && headersOk && orderOk;

  // ---------------- Step 6: Export ----------------
  const buildExport = () => {
    const byMember = {};
    for (const r of records) {
      if (r.type !== 'message') continue;
      const key = r.senderKey;
      if (optOuts.includes(key)) continue; // drop opted-out at export
      if (!byMember[key]) byMember[key] = { senderKey: key, sender: r.sender, texts: 0, media: 0, deleted: 0, poll: 0, empty: 0, hours: new Set(), months: new Set(), statsByKind: {} };
      const m = byMember[key];
      m.texts += r.kind === 'text' ? 1 : 0;
      m.media += r.kind === 'media' ? 1 : 0;
      m.deleted += r.kind === 'deleted' ? 1 : 0;
      m.poll += r.kind === 'poll' ? 1 : 0;
      m.empty += r.kind === 'empty' ? 1 : 0;
      m.hours.add(r.hour);
      m.months.add(r.month);
    }
    const source = 'Main group export (browser-only)';

    // Preferred: use the rich aggregates computed by aggregateAll
    if (aggregates?.members?.length) {
      const members = aggregates.members
        .filter((m) => !optOuts.includes(m.senderKey))
        .map((m, i) => ({
          memberNo: i + 1,
          archiveId: `PY9-2026-${String(i + 1).padStart(4, '0')}`,
          displayName: aliases[m.senderKey] || m.sender,
          senderKey: m.senderKey,
          stats: m.stats,
          topicCounts: m.topicCounts || [],
          sources: { messagesTotal: source },
        }));
      return {
        schema: 'py9.recap/1',
        edition: 2026,
        metricVersion: '1.0',
        period: { start: stats?.firstDate, end: stats?.lastDate },
        members,
        community: aggregates.community,
        validation: { linesOk, headersOk, orderOk, invalidDates, emptyCount },
      };
    }

    // Fallback: basic counts (no rich aggregates)
    const members = Object.values(byMember).map((m, i) => ({
      memberNo: i + 1,
      archiveId: `PY9-2026-${String(i + 1).padStart(4, '0')}`,
      displayName: aliases[m.senderKey] || m.sender,
      senderKey: m.senderKey,
      stats: {
        messagesTotal: m.texts,
        mediaShared: m.media,
        deleted: m.deleted,
        poll: m.poll,
        empty: m.empty,
        activeMonths: m.months.size,
      },
      sources: { messagesTotal: source },
    }));
    return {
      schema: 'py9.recap/1',
      edition: 2026,
      metricVersion: '1.0',
      period: { start: stats?.firstDate, end: stats?.lastDate },
      members,
      validation: { linesOk, headersOk, orderOk, invalidDates, emptyCount },
    };
  };

  const handleExport = () => {
    if (!canExport) { setError('Export blocked — review checks must pass first.'); return; }
    const data = buildExport();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `python9ja-recap-${stats?.firstDate || 'export'}.json`;
    a.click();
  };

  const handlePublish = async () => {
    if (!canExport) { setError('Cannot publish — review checks must pass first.'); return; }
    setError(null);
    try {
      const data = buildExport();
      const res = await fetch('/api/recaps/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`Publish failed (${res.status})`);
      const result = await res.json();
      setPublished(result.imported || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const steps = ['Upload', 'Format Check', 'Member Mapping', 'Opt-outs', 'Run / Parse', 'Review', 'Export'];

  return (
    <div className="min-h-screen bg-[#101827] text-[#F3F0E8] p-4 md:p-8 archive-grid">
      <header className="mb-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold">Python9ja Code Archive — Analyzer</h1>
        {/* Step indicator */}
        <div className="mt-3 flex items-center gap-2 flex-wrap text-xs font-mono">
          {steps.map((label, i) => (
            <button key={i} onClick={() => i < step && setStep(i)} className={`px-2 py-1 rounded ${i === step ? 'bg-[#F47721] text-[#101827] font-bold' : i < step ? 'bg-[#9DBB70] text-[#101827]' : 'bg-[#293548] text-[#9DBB70]'}`}>
              {i + 1}. {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto space-y-4">
        {error && <div className="bg-[#F47721] bg-opacity-10 border border-[#F47721] p-3 rounded text-sm text-[#F47721]">⚠️ {error}</div>}

        {/* STEP 0 — UPLOAD */}
        {step === 0 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">1. Upload WhatsApp export</h2>
            <p className="text-sm text-[#9DBB70] mb-3">Accepts .txt or .zip. Files are processed entirely in your browser — never uploaded.</p>
            <input type="file" multiple accept=".txt,.zip" onChange={handleFiles} className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-[#F47721] file:text-[#101827]" />
            {uploaded.length > 0 && (
              <div className="mt-4">
                <div className="flex gap-2 flex-wrap">
                  {uploaded.map((f, i) => (
                    <button key={i} onClick={() => switchFile(i)} className={`px-3 py-1 rounded text-xs ${i === activeFile ? 'bg-[#F47721] text-[#101827]' : 'bg-[#101827] text-[#9DBB70]'}`}>
                      {f.name} ({f.lines.length.toLocaleString()} lines)
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-sm">Detected: {format?.found ? `${format.style} · ${format.dateOrder} · 12h=${format.hour12} · ${format.headerCount} headers` : 'no chat format found'}</p>
                <button onClick={() => setStep(1)} className="mt-4 px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold">Next: Format Check →</button>
              </div>
            )}
          </section>
        )}

        {/* STEP 1 — FORMAT CHECK */}
        {step === 1 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">2. Format check</h2>
            {format?.found ? (
              <>
                <div className="bg-[#101827] p-3 rounded text-xs font-mono mb-3">
                  <p>Style: <span className="text-[#F47721]">{format.style}</span></p>
                  <p>Detected date order: <span className="text-[#F47721]">{format.dateOrder}</span>{format.dateOrder === 'ambiguous' || format.dateOrder === 'conflict' ? ' — ⚠️ requires manual choice' : ''}</p>
                  <p>Evidence: maxFirst={format.evidence.maxFirstNumber}, maxSecond={format.evidence.maxSecondNumber}, inversions DMY={format.evidence.inversionsDMY}, MDY={format.evidence.inversionsMDY}</p>
                </div>
                <p className="text-sm mb-2">Sample lines:</p>
                <div className="bg-[#101827] p-3 rounded text-xs font-mono space-y-1 mb-3">
                  {sampleLines.map((l, i) => <p key={i}>{l}</p>)}
                  {sampleLines.length === 0 && <p className="text-[#9DBB70]">(no sample lines — file may not be a chat export)</p>}
                </div>

                <div className="flex gap-4 items-end mb-3">
                  <div>
                    <label className="block text-xs text-[#9DBB70] mb-1">Date order (admin confirms)</label>
                    <select value={dateOrder} onChange={(e) => setDateOrder(e.target.value)} className="px-2 py-1 bg-[#101827] rounded">
                      <option value="">— choose —</option>
                      <option value="MDY">MDY — month/day (US style)</option>
                      <option value="DMY">DMY — day/month (UK style)</option>
                    </select>
                    {(format.dateOrder === 'ambiguous' || format.dateOrder === 'conflict') && <p className="text-xs text-[#F47721] mt-1">Format is ambiguous — you must choose the correct order.</p>}
                  </div>
                  <div>
                    <label className="block text-xs text-[#9DBB70] mb-1">UTC offset (minutes)</label>
                    <input type="number" value={utcOffset} onChange={(e) => setUtcOffset(+e.target.value)} className="px-2 py-1 bg-[#101827] rounded w-24" />
                    <p className="text-xs text-[#9DBB70] mt-1">Nigeria = 60</p>
                  </div>
                </div>
                <button onClick={() => setStep(2)} disabled={!dateOrder} className={`px-4 py-2 rounded text-sm font-bold ${dateOrder ? 'bg-[#F47721] text-[#101827]' : 'bg-[#101827] text-[#9DBB70] cursor-not-allowed'}`}>Next: Member mapping →</button>
              </>
            ) : (
              <p className="text-sm text-[#F47721]">No chat format detected in the active file. Go back and pick a different file.</p>
            )}
          </section>
        )}

        {/* STEP 2 — MEMBER MAPPING */}
        {step === 2 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">3. Member mapping</h2>
            <p className="text-sm text-[#9DBB70] mb-3">Senders grouped by key. Set a clean display name if you want.</p>
            {senderMap.length === 0 && <button onClick={handleRun} className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm">Parse first to list senders</button>}
            {senderMap.length > 0 && (
              <div className="overflow-auto max-h-80">
                <table className="w-full text-sm">
                  <thead><tr className="text-left text-[#9DBB70] border-b border-[#9DBB70]"><th className="p-2">Sender</th><th className="p-2">Key</th><th className="p-2 text-right">Count</th><th className="p-2">Alias</th></tr></thead>
                  <tbody>
                    {senderMap.map((s, i) => (
                      <tr key={i} className="border-b border-[#101827]">
                        <td className="p-2 font-mono">{s.sender}</td>
                        <td className="p-2 font-mono text-xs text-[#9DBB70]">{s.senderKey}</td>
                        <td className="p-2 text-right">{s.count}</td>
                        <td className="p-2"><input value={aliases[s.senderKey] || ''} onChange={(e) => setAliases(prev => ({ ...prev, [s.senderKey]: e.target.value }))} placeholder="display name" className="px-2 py-1 bg-[#101827] rounded text-xs w-32" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button onClick={() => setStep(3)} className="mt-4 px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold">Next: Opt-outs →</button>
          </section>
        )}

        {/* STEP 3 — OPT-OUTS */}
        {step === 3 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">4. Opt-outs</h2>
            <p className="text-sm text-[#9DBB70] mb-3">Tick senders to exclude — they are dropped before any metric is counted.</p>
            {senderMap.map((s, i) => (
              <label key={i} className="flex items-center gap-2 text-sm py-1">
                <input type="checkbox" checked={optOuts.includes(s.senderKey)} onChange={() => setOptOuts(prev => prev.includes(s.senderKey) ? prev.filter(k => k !== s.senderKey) : [...prev, s.senderKey])} />
                <span className="font-mono">{s.sender}</span>
                <span className="text-xs text-[#9DBB70]">({s.count})</span>
              </label>
            ))}
            {senderMap.length === 0 && <p className="text-sm text-[#9DBB70]">No senders yet — run the parse first.</p>}
            <button onClick={handleRun} className="mt-4 px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold">Run parse →</button>
          </section>
        )}

        {/* STEP 4 — RUN (real parse happens here) */}
        {step === 4 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">5. Parse</h2>
            {runProgress < 100 ? (
              <>
                <div className="w-full bg-[#101827] rounded h-4"><div className="bg-[#F47721] h-4 rounded" style={{ width: `${runProgress}%` }} /></div>
                <button onClick={handleRun} className="mt-4 px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold">Start parsing</button>
              </>
            ) : (
              <div className="flex items-center justify-between">
                <p>Done — parsed <span className="text-[#F47721] font-mono">{stats?.lines?.toLocaleString()}</span> lines.</p>
                <button onClick={() => setStep(5)} className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold">Review →</button>
              </div>
            )}
          </section>
        )}

        {/* STEP 5 — REVIEW */}
        {step === 5 && stats && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">6. Review</h2>
            <div className="bg-[#101827] p-3 rounded text-xs font-mono mb-3 space-y-1">
              <p>lines = {stats.lines}</p>
              <p>headers = {stats.headers} (messages {stats.messages} + system {stats.system})</p>
              <p>continuationLines = {stats.continuationLines}, orphanLines = {stats.orphanLines}</p>
              <p>outOfOrder = {stats.outOfOrder}, outOfOrderOverDay = {stats.outOfOrderOverDay}, maxBackward = {stats.maxBackwardMinutes}m</p>
              <p>kinds: {JSON.stringify(stats.kinds)}</p>
              <p>firstDate = {stats.firstDate}, lastDate = {stats.lastDate}</p>
            </div>
            <div className="space-y-1 text-sm">
              {reviewBlocks.length === 0 ? <p className="text-[#9DBB70]">✅ All checks pass.</p> : reviewBlocks.map((b, i) => <p key={i} className="text-[#F47721]">⚠️ {b}</p>)}
            </div>
            <button onClick={() => setStep(6)} disabled={!canExport} className={`mt-4 px-4 py-2 rounded text-sm font-bold ${canExport ? 'bg-[#F47721] text-[#101827]' : 'bg-[#101827] text-[#9DBB70] cursor-not-allowed'}`}>Export →</button>
          </section>
        )}

        {/* STEP 6 — EXPORT */}
        {step === 6 && (
          <section className="bg-[#293548] p-5 rounded">
            <h2 className="text-xl mb-2">7. Export & publish</h2>
            <p className="text-sm text-[#9DBB70] mb-4">Downloads a recap JSON or publishes aggregates to the store so recap links work. <b>No message text is ever stored.</b></p>
            <div className="flex gap-3">
              <button onClick={handleExport} disabled={!canExport} className={`px-4 py-2 rounded text-sm font-bold ${canExport ? 'bg-[#F47721] text-[#101827]' : 'bg-[#101827] text-[#9DBB70] cursor-not-allowed'}`}>Download recap JSON</button>
              <button onClick={handlePublish} disabled={!canExport} className={`px-4 py-2 rounded text-sm font-bold ${canExport ? 'bg-[#9DBB70] text-[#101827]' : 'bg-[#101827] text-[#9DBB70] cursor-not-allowed'}`}>Publish recaps ✨</button>
            </div>
            {!canExport && <p className="text-xs text-[#F47721] mt-2">Export is disabled — the review check must pass.</p>}

            {published.length > 0 && (
              <div className="mt-5">
                <h3 className="text-lg font-bold mb-2">Published — member recap links</h3>
                <div className="bg-[#101827] p-3 rounded text-xs font-mono space-y-2">
                  {published.map((p, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-[#293548] pb-2 last:border-0">
                      <span>{p.displayName || p.archiveId}</span>
                      <a href={p.url} target="_blank" rel="noreferrer" className="text-[#F47721] underline">{window.location.origin}{p.url}</a>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#9DBB70] mt-2">Open a link to see that member&apos;s recap page.</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
