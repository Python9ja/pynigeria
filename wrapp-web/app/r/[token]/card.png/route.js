import { ImageResponse } from 'next/og';
import { getRecapRecord } from '../../../../lib/recap/getRecapRecord';

export async function GET(request, { params }) {
  const { token } = await params;
  const { searchParams } = request.nextUrl;
  const size = searchParams.get('size') || 'status';

  const record = await getRecapRecord(token);
  if (!record) return new Response('Record not found', { status: 404 });

  const width = 1080;
  const height = size === 'status' ? 1920 : 1080;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#101827',
        }}
      >
        <div style={{ display: 'flex', color: '#F47721', fontSize: 40, fontWeight: 700 }}>
          PYTHON9JA CODE ARCHIVE
        </div>
        <div style={{ display: 'flex', color: '#9DBB70', fontSize: 24, marginTop: 20 }}>
          Edition {record.edition}
        </div>
        <div style={{ display: 'flex', color: '#F3F0E8', fontSize: 60, fontWeight: 700, marginTop: 40 }}>
          {record.member.displayName}
        </div>
        <div style={{ display: 'flex', color: '#F47721', fontSize: 28, marginTop: 12 }}>
          {record.identity.primary}
        </div>
        <div style={{ display: 'flex', color: '#9DBB70', fontSize: 24, marginTop: 40 }}>
          {record.stats.messagesTotal} messages · {record.stats.activeMonths} months active
        </div>
        <div style={{ display: 'flex', color: '#9DBB70', fontSize: 16, marginTop: 60 }}>
          {record.member.archiveId}
        </div>
      </div>
    ),
    { width, height }
  );
}
