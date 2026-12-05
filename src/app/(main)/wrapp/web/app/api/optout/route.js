import { NextResponse } from 'next/server';
import { addOptOuts } from '../../../lib/optout';

export async function POST(request) {
  const { optOuts } = await request.json();
  if (!Array.isArray(optOuts)) {
    return new NextResponse('Invalid payload', { status: 400 });
  }
  const result = addOptOuts(optOuts);
  return NextResponse.json({ ok: true, added: result });
}
