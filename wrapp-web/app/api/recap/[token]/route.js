import { NextResponse } from 'next/server';
import { getRecapRecord } from '../../../../lib/recap/getRecapRecord';

export async function GET(request, { params }) {
  const { token } = await params;
  const record = await getRecapRecord(token);
  if (!record) {
    return new NextResponse('Record not found', { status: 404 });
  }
  return NextResponse.json(record);
}
