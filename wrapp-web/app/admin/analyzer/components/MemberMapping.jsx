'use client';

import { useState } from 'react';

export default function MemberMapping({ senderStats, onMappingComplete }) {
  const [groups, setGroups] = useState([]);
  const [registerCSV, setRegisterCSV] = useState(null);
  const [members, setMembers] = useState([]);
  const [aliases, setAliases] = useState({});

  const handleCSVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').filter(l => l.trim());
      const headers = lines[0]?.split(',').map(h => h.trim());

      const parsed = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const obj = {};
        headers.forEach((header, i) => {
          obj[header] = values[i] || '';
        });
        return obj;
      });

      setRegisterCSV(parsed);
      onMappingComplete?.({ members: parsed, aliases });
    };
    reader.readAsText(file);
  };

  const createGroup = (senderKey) => {
    setGroups(prev => [...prev, {
      name: senderKey,
      members: [senderKey],
      displayName: senderStats?.find(s => s.senderKey === senderKey)?.display || senderKey,
    }]);
  };

  const addToGroup = (groupId, senderKey) => {
    setGroups(prev =>
      prev.map(g =>
        g.name === groupId ? { ...g, members: [...g.members, senderKey] } : g
      )
    );
  };

  const updateGroupDisplayName = (groupId, displayName) => {
    setGroups(prev =>
      prev.map(g =>
        g.name === groupId ? { ...g, displayName } : g
      )
    );
  };

  const finalizeMapping = () => {
    const mapping = groups.map(g => ({
      memberNo: g.members.length,
      archiveId: `PY9-2026-${String(g.members.length).padStart(4, '0')}`,
      displayName: g.displayName,
      senderKeys: g.members,
    }));

    setMembers(mapping);
    onMappingComplete?.({ members: mapping, aliases });
  };

  const allSenders = senderStats?.filter(s =>
    !groups.some(g => g.members.includes(s.senderKey))
  ) || [];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-2">Sender List</h3>
        <p className="text-sm text-[#9DBB70] mb-4">Merge aliases for the same member.</p>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-[#9DBB70] border-b border-[#9DBB70]">
              <th className="text-left p-2">Display Name</th>
              <th className="text-left p-2">Sender Key</th>
              <th className="text-left p-2">Messages</th>
              <th className="text-left p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {allSenders.map((sender, i) => (
              <tr key={i} className="border-b border-[#293548]">
                <td className="p-2 font-mono">{sender.display}</td>
                <td className="p-2 font-mono text-xs">{sender.senderKey}</td>
                <td className="p-2">{sender.count}</td>
                <td className="p-2">
                  <button
                    onClick={() => createGroup(sender.senderKey)}
                    className="px-2 py-1 bg-[#9DBB70] text-[#101827] rounded text-xs"
                  >
                    Create group
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {groups.length > 0 && (
        <div>
          <h3 className="text-lg font-bold mb-2">Member Groups</h3>
          <div className="space-y-3">
            {groups.map((group, i) => (
              <div key={i} className="bg-[#293548] p-4 rounded">
                <div className="flex items-center justify-between mb-2">
                  <input
                    type="text"
                    value={group.displayName}
                    onChange={(e) => updateGroupDisplayName(group.name, e.target.value)}
                    className="px-2 py-1 bg-[#101827] text-[#F3F0E8] rounded w-48"
                    placeholder="Member name"
                  />
                  <span className="text-xs text-[#9DBB70]">
                    {group.members.length} sender keys
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.members.map((key, j) => (
                    <span key={j} className="px-2 py-1 bg-[#101827] rounded text-xs font-mono text-[#9DBB70]">
                      {key}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold mb-2">Member Register CSV (optional)</h3>
        <p className="text-sm text-[#9DBB70] mb-2">Upload a CSV with member_no, name, phone (masked).</p>
        <input
          type="file"
          accept=".csv"
          onChange={handleCSVUpload}
          className="block w-full text-sm text-[#F3F0E8] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-[#F47721] file:text-[#101827]"
        />
        {registerCSV && (
          <div className="mt-2 bg-[#293548] p-2 rounded text-xs">
            <p>Loaded {registerCSV.length} members from CSV.</p>
          </div>
        )}
      </div>

      {groups.length > 0 && (
        <button
          onClick={finalizeMapping}
          className="px-4 py-2 bg-[#F47721] text-[#101827] rounded text-sm font-bold"
        >
          Finalize Member Mapping
        </button>
      )}
    </div>
  );
}
