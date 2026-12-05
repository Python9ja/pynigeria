// app/api/django/recap-status/route.js
// Mock of Django endpoint: GET /api/admin/recap-status (staff auth)

import { NextResponse } from 'next/server';

export async function GET() {
  const mockMembers = [
    { memberNo: 1, displayName: 'Ada', lastOpened: '2026-01-03T14:30:00Z', furthestChapter: 5, status: 'completed' },
    { memberNo: 2, displayName: 'Tunde', lastOpened: '2026-01-02T10:15:00Z', furthestChapter: 3, status: 'opened' },
    { memberNo: 3, displayName: 'Chioma', lastOpened: null, furthestChapter: null, status: 'notOpened' },
  ];

  return NextResponse.json({
    totalMembers: mockMembers.length,
    byStatus: {
      notOpened: mockMembers.filter(m => m.status === 'notOpened').length,
      opened: mockMembers.filter(m => m.status === 'opened').length,
      completed: mockMembers.filter(m => m.status === 'completed').length,
      cardShared: 0,
    },
    membersNotOpened: mockMembers.filter(m => m.status === 'notOpened'),
    members: mockMembers,
  });
}
