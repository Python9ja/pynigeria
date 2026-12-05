// app/api/recaps/list/route.js
// GET: list published recap records (aggregates only) — used by the admin panel.

import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const STORE_FILE = path.join(process.cwd(), 'data', 'recaps.json');

export async function GET() {
  try {
    const raw = await fs.readFile(STORE_FILE, 'utf8');
    const store = JSON.parse(raw || '{}');
    const list = Object.entries(store).map(([token, rec]) => ({
      token,
      archiveId: rec?.member?.archiveId ?? null,
      displayName: rec?.member?.displayName ?? null,
      memberNo: rec?.member?.memberNo ?? null,
      messagesTotal: rec?.stats?.messagesTotal ?? 0,
      activeMonths: rec?.stats?.activeMonths ?? 0,
      url: `/r/${token}`,
    }));
    return NextResponse.json({ ok: true, count: list.length, recaps: list });
  } catch {
    return NextResponse.json({ ok: true, count: 0, recaps: [] });
  }
}
