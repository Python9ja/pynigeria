'use client';

import { useState, useCallback } from 'react';
import { unzipFile } from '../../../../lib/parse/unzip.js';

export default function FileUploader({ onFilesSelected }) {
  const [files, setFiles] = useState([]);
  const [groupLabels, setGroupLabels] = useState({});
  const [periodStart, setPeriodStart] = useState('2026-01-01');
  const [cutoffDate, setCutoffDate] = useState('2026-12-15');

  const handleFileChange = useCallback(async (e) => {
    const selected = Array.from(e.target.files);
    const parsed = [];

    for (const file of selected) {
      const ext = file.name.split('.').pop().toLowerCase();

      if (ext === 'zip') {
        try {
          const unzipped = await unzipFile(file);
          for (const zipFile of unzipped) {
            if (zipFile.name.endsWith('.txt')) {
              const content = await zipFile.text();
              parsed.push({ name: `${file.name}/${zipFile.name}`, content, type: 'zip-entry' });
            }
          }
        } catch (err) {
          console.error(`Failed to unzip ${file.name}:`, err);
        }
      } else if (ext === 'txt') {
        const content = await file.text();
        parsed.push({ name: file.name, content, type: 'direct' });
      }
    }

    setFiles(parsed);
    const labels = {};
    parsed.forEach((f, i) => {
      labels[f.name] = f.name.replace('.txt', '').replace(/[\\/\\-_]/g, ' ');
    });
    setGroupLabels(labels);
    onFilesSelected?.(parsed);
  }, [onFilesSelected]);

  const updateLabel = (name, label) => {
    setGroupLabels(prev => ({ ...prev, [name]: label }));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">
          Upload WhatsApp exports (.txt or .zip, one per group)
        </label>
        <input
          type="file"
          multiple
          accept=".txt,.zip"
          onChange={handleFileChange}
          className="block w-full text-sm text-[#F3F0E8] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-[#F47721] file:text-[#101827] hover:file:bg-[#E56B1A]"
        />
      </div>

      {periodStart && cutoffDate && (
        <div className="flex gap-4 text-sm">
          <div>
            <label className="block text-xs text-[#9DBB70]">Period start</label>
            <input type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} className="px-2 py-1 bg-[#293548] text-[#F3F0E8] rounded" />
          </div>
          <div>
            <label className="block text-xs text-[#9DBB70]">Cutoff date</label>
            <input type="date" value={cutoffDate} onChange={(e) => setCutoffDate(e.target.value)} className="px-2 py-1 bg-[#293548] text-[#F3F0E8] rounded" />
          </div>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-[#9DBB70] mb-2">Files ({files.length})</h3>
          <ul className="space-y-2">
            {files.map((file, i) => (
              <li key={i} className="bg-[#293548] p-3 rounded">
                <div className="flex items-center justify-between">
                  <span className="text-sm">{file.name}</span>
                  <span className="text-xs text-[#9DBB70]">
                    {file.type === 'zip-entry' ? 'ZIP entry' : 'Direct upload'}
                  </span>
                </div>
                <input
                  type="text"
                  value={groupLabels[file.name] || ''}
                  onChange={(e) => updateLabel(file.name, e.target.value)}
                  placeholder="Group label"
                  className="mt-1 px-2 py-1 bg-[#101827] text-[#F3F0E8] rounded text-sm w-full"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
