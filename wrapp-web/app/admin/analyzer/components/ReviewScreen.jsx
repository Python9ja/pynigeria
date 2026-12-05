'use client';

import { useState } from 'react';

export default function ReviewScreen({ stats, records, onExport, onBack }) {
  const [spotChecks, setSpotChecks] = useState([]);
  const [optOutConfirmed, setOptOutConfirmed] = useState(false);
  const [dateRangeConfirmed, setDateRangeConfirmed] = useState(false);

  const linesCheck = stats.lines === (stats.headers + stats.continuationLines + stats.orphanLines);
  const headersCheck = stats.headers === (stats.messages + stats.system);
  const outOfOrderCheck = (stats.outOfOrderOverDay ?? 0) === 0;
  const invalidDatesCheck = (stats.invalidDates ?? 0) === 0;

  const warnings = [];
  if (!linesCheck) warnings.push('Line count reconciliation failed.');
  if (!headersCheck) warnings.push('Header count reconciliation failed.');
  if (!outOfOrderCheck) warnings.push(`Out of order by >1 day: ${stats.outOfOrderOverDay}. Check date order or merged exports.`);
  if ((stats.empty || 0) > 0) warnings.push(`Empty messages: ${stats.empty}. Check a few on the phone.`);
  if (!invalidDatesCheck) warnings.push(`Invalid dates: ${stats.invalidDates}. Some lines look like headers but aren't real dates.`);

  const allChecksPass = linesCheck && headersCheck && outOfOrderCheck && spotChecks.length >= 20;

  const generateSpotChecks = () => {
    if (records.length < 20) {
      setSpotChecks(records.map((r, i) => ({ index: i, record: r, verified: false })));
      return;
    }
    const shuffled = [...records].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 20);
    setSpotChecks(selected.map((r, i) => ({ index: records.indexOf(r), record: r, verified: false })));
  };

  const toggleSpotCheck = (index) => {
    setSpotChecks(prev => prev.map((sc, i) => (i === index ? { ...sc, verified: !sc.verified } : sc)));
  };

  const handleExport = () => {
    if (!allChecksPass) {
      alert('Cannot export: not all checks pass.');
      return;
    }

    const recordsByMember = {};
    for (const record of records) {
      if (!recordsByMember[record.senderKey]) {
        recordsByMember[record.senderKey] = { senderKey: record.senderKey, records: [] };
      }
      recordsByMember[record.senderKey].records.push(record);
    }

    const exportData = {
      schema: 'py9.recap/1',
      edition: 2026,
      metricVersion: '1.0',
      period: { start: stats.firstDate, end: stats.lastDate },
      members: Object.entries(recordsByMember).map(([key, memberData]) => ({
        senderKey: key,
        messagesTotal: memberData.records.filter(r => r.kind === 'text').length,
        mediaShared: memberData.records.filter(r => r.kind === 'media').length,
        deleted: memberData.records.filter(r => r.kind === 'deleted').length,
        poll: memberData.records.filter(r => r.kind === 'poll').length,
        empty: memberData.records.filter(r => r.kind === 'empty').length,
      })),
      stats,
      spotChecks: spotChecks.map(sc => ({ index: sc.index, verified: sc.verified })),
      optOutConfirmed,
      dateRangeConfirmed,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `python9ja-recap-${stats.firstDate}-${stats.lastDate}.json`;
    a.click();

    onExport?.(exportData);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Review</h2>

      <div className="bg-[#293548] p-4 rounded">
        <h3 className="text-lg font-bold mb-2">Reconciliation</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-[#9DBB70]">Total lines:</span> {stats.lines}</div>
          <div><span className="text-[#9DBB70]">Headers:</span> {stats.headers}</div>
          <div><span className="text-[#9DBB70]">Messages:</span> {stats.messages}</div>
          <div><span className="text-[#9DBB70]">System:</span> {stats.system}</div>
          <div><span className="text-[#9DBB70]">Continuation:</span> {stats.continuationLines}</div>
          <div><span className="text-[#9DBB70]">Orphan:</span> {stats.orphanLines}</div>
        </div>
        <div className="mt-2 text-sm">
          <span className={linesCheck ? 'text-[#9DBB70]' : 'text-[#F47721]'}>
            {linesCheck ? '✅' : '❌'} Lines = headers + continuation + orphan
          </span>
        </div>
        <div className="text-sm">
          <span className={headersCheck ? 'text-[#9DBB70]' : 'text-[#F47721]'}>
            {headersCheck ? '✅' : '❌'} Headers = messages + system
          </span>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="bg-[#F47721] bg-opacity-10 border border-[#F47721] p-4 rounded">
          <h3 className="text-lg font-bold text-[#F47721] mb-2">Warnings</h3>
          <ul className="space-y-1">
            {warnings.map((w, i) => (
              <li key={i} className="text-sm text-[#F47721]">⚠️ {w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-[#293548] p-4 rounded">
        <h3 className="text-lg font-bold mb-2">Date Range</h3>
        <p className="text-sm mb-2">Export range: {stats.firstDate} to {stats.lastDate}</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={dateRangeConfirmed} onChange={() => setDateRangeConfirmed(!dateRangeConfirmed)} />
          <span>Confirm date range matches chosen period</span>
        </label>
      </div>

      <div className="bg-[#293548] p-4 rounded">
        <h3 className="text-lg font-bold mb-2">Opt-outs</h3>
        <p className="text-sm mb-2">Opted-out senders are excluded from all metrics.</p>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={optOutConfirmed} onChange={() => setOptOutConfirmed(!optOutConfirmed)} />
          <span>Confirm opt-outs are excluded</span>
        </label>
      </div>

      <div className="bg-[#293548] p-4 rounded">
        <h3 className="text-lg font-bold mb-2">Spot Checks (20 random)</h3>
        {!spotChecks.length && (
          <button onClick={generateSpotChecks} className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold mb-4">
            Generate Spot Checks
          </button>
        )}
        {spotChecks.length > 0 && (
          <ul className="space-y-2">
            {spotChecks.map((sc, i) => (
              <li key={i} className="bg-[#101827] p-3 rounded flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#9DBB70]">Line {sc.index}</span>
                  <p className="text-sm">{sc.record.text || '(no text)'}</p>
                </div>
                <button
                  onClick={() => toggleSpotCheck(i)}
                  className={`px-2 py-1 rounded text-xs ${sc.verified ? 'bg-[#9DBB70] text-[#101827]' : 'bg-[#293548] text-[#F3F0E8]'}`}
                >
                  {sc.verified ? '✅ Verified' : '❌ Not verified'}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-[#9DBB70] mt-2">Verified: {spotChecks.filter(sc => sc.verified).length} / 20</p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleExport}
          disabled={!allChecksPass}
          className={`px-4 py-2 rounded text-sm font-bold ${allChecksPass ? 'bg-[#F47721] text-[#101827]' : 'bg-[#293548] text-[#9DBB70] cursor-not-allowed'}`}
        >
          Export JSON
        </button>
        <button onClick={onBack} className="px-4 py-2 bg-[#293548] text-[#F3F0E8] rounded text-sm">
          Back to Steps
        </button>
      </div>
    </div>
  );
}
