import { NextResponse } from 'next/server';
import { storeEvent } from '../../../../lib/recap/events';

export async function POST(request, { params }) {
  const { token } = await params;
  const body = await request.json();
  const { eventType, chapter } = body;

  const event = await storeEvent(token, eventType, chapter ?? null);
  return NextResponse.json(event);
}
