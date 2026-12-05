import { NextResponse } from 'next/server';
import { getRecapRecord } from '../../../../lib/recap/getRecapRecord';

export async function POST(request) {
  try {
    const { token } = await request.json();
    const record = await getRecapRecord(token);
    if (!record) return new NextResponse('Not found', { status: 404 });
    return NextResponse.json({ ok: true, token, record });
  } catch (e) {
    return new NextResponse('Server error', { status: 500 });
  }
}
