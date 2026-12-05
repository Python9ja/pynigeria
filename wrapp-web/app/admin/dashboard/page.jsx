// app/admin/dashboard/page.jsx
// Admin dashboard for view tracking — staff login only.

'use client';

import { useState, useEffect } from 'react';
import ArchiveFrame from '../../../components/archive/ArchiveFrame';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const mockData = {
        totalMembers: 150,
        byStatus: { notOpened: 45, opened: 78, completed: 22, cardShared: 12 },
        opensOverTime: [
          { date: '2026-01-01', count: 12 },
          { date: '2026-01-02', count: 25 },
          { date: '2026-01-03', count: 40 },
          { date: '2026-01-04', count: 55 },
          { date: '2026-01-05', count: 78 },
        ],
        membersNotOpened: [
          { memberNo: 12, displayName: 'Bot1', lastOpened: null, furthestChapter: null },
          { memberNo: 34, displayName: 'Bot2', lastOpened: null, furthestChapter: null },
          { memberNo: 56, displayName: 'Inactive Member', lastOpened: null, furthestChapter: null },
        ],
        allMembers: [
          { memberNo: 1, displayName: 'Ada', lastOpened: '2026-01-03T14:30:00Z', furthestChapter: 5, status: 'completed' },
          { memberNo: 2, displayName: 'Tunde', lastOpened: '2026-01-02T10:15:00Z', furthestChapter: 3, status: 'opened' },
          { memberNo: 3, displayName: 'Chioma', lastOpened: '2026-01-01T09:00:00Z', furthestChapter: 1, status: 'opened' },
          { memberNo: 4, displayName: 'Emeka', lastOpened: null, furthestChapter: null, status: 'notOpened' },
        ],
      };
      setData(mockData);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (loading) return <ArchiveFrame><div className="text-center text-[#9DBB70]">Loading dashboard...</div></ArchiveFrame>;
  if (error) return <ArchiveFrame><div className="text-center text-[#F47721]">Error: {error}</div></ArchiveFrame>;

  return (
    <ArchiveFrame>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard — View Tracking</h1>
        <p className="text-sm text-[#9DBB70]">Python9ja Code Archive · Edition {data?.edition || 2026}</p>
      </header>

      <main className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#293548] p-4 rounded">
            <p className="text-sm text-[#9DBB70]">Total Members</p>
            <p className="text-3xl font-bold">{data?.totalMembers || 0}</p>
          </div>
          <div className="bg-[#293548] p-4 rounded">
            <p className="text-sm text-[#9DBB70]">Not Opened</p>
            <p className="text-3xl font-bold text-[#F47721]">{data?.byStatus?.notOpened || 0}</p>
          </div>
          <div className="bg-[#293548] p-4 rounded">
            <p className="text-sm text-[#9DBB70]">Opened</p>
            <p className="text-3xl font-bold text-[#9DBB70]">{data?.byStatus?.opened || 0}</p>
          </div>
          <div className="bg-[#293548] p-4 rounded">
            <p className="text-sm text-[#9DBB70]">Completed</p>
            <p className="text-3xl font-bold text-[#F47721]">{data?.byStatus?.completed || 0}</p>
          </div>
        </div>

        <div className="bg-[#293548] p-4 rounded">
          <h2 className="text-lg font-bold mb-4">Opens Over Time</h2>
          <div className="h-48 flex items-end gap-2">
            {data?.opensOverTime?.map((entry, i) => {
              const maxCount = Math.max(...data.opensOverTime.map(e => e.count));
              const height = (entry.count / maxCount) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <span className="text-xs text-[#9DBB70] mb-1">{entry.count}</span>
                  <div className="w-full bg-[#F47721] rounded-t" style={{ height: `${height}%` }} />
                  <span className="text-xs text-[#9DBB70] mt-1">{new Date(entry.date).getDate()}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#293548] p-4 rounded">
          <h2 className="text-lg font-bold mb-2">Members Not Opened Yet ({data?.byStatus?.notOpened || 0})</h2>
          {data?.membersNotOpened?.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#9DBB70] border-b border-[#9DBB70]">
                  <th className="text-left p-2">Member No</th>
                  <th className="text-left p-2">Display Name</th>
                  <th className="text-left p-2">Last Opened</th>
                  <th className="text-left p-2">Furthest Chapter</th>
                </tr>
              </thead>
              <tbody>
                {data.membersNotOpened.map((member, i) => (
                  <tr key={i} className="border-b border-[#101827]">
                    <td className="p-2 font-mono">{member.memberNo}</td>
                    <td className="p-2">{member.displayName}</td>
                    <td className="p-2 text-[#9DBB70]">Never</td>
                    <td className="p-2 text-[#9DBB70]">—</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-[#9DBB70]">All members have opened their recap!</p>
          )}
        </div>

        <div className="bg-[#293548] p-4 rounded">
          <h2 className="text-lg font-bold mb-2">All Members</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#9DBB70] border-b border-[#9DBB70]">
                <th className="text-left p-2">Member No</th>
                <th className="text-left p-2">Display Name</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Last Opened</th>
                <th className="text-left p-2">Furthest Chapter</th>
              </tr>
            </thead>
            <tbody>
              {data?.allMembers?.map((member, i) => (
                <tr key={i} className="border-b border-[#101827]">
                  <td className="p-2 font-mono">{member.memberNo}</td>
                  <td className="p-2">{member.displayName}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      member.status === 'completed' ? 'bg-[#9DBB70] text-[#101827]' :
                      member.status === 'opened' ? 'bg-[#F47721] text-[#101827]' :
                      'bg-[#293548] text-[#9DBB70]'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="p-2 text-[#9DBB70]">{member.lastOpened ? new Date(member.lastOpened).toLocaleDateString() : 'Never'}</td>
                  <td className="p-2 text-[#9DBB70]">{member.furthestChapter || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#101827] p-4 rounded border border-[#9DBB70]">
          <h3 className="text-sm font-bold text-[#F47721] mb-2">Privacy Rules</h3>
          <ul className="text-xs text-[#9DBB70] space-y-1">
            <li>• Event data is visible to staff only. Never shown to other members.</li>
            <li>• No IP addresses or device fingerprints are stored.</li>
            <li>• Event rows are deleted after 90 days.</li>
            <li>• First party only. No Google Analytics or ad pixels.</li>
          </ul>
        </div>
      </main>
    </ArchiveFrame>
  );
}
