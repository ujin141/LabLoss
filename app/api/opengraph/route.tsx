import { ImageResponse } from '@vercel/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get('title') || 'LabLoss';
  const description = searchParams.get('description') || 'No signals. Only evidence.';
  const logoUrl = `${new URL(req.url).origin}/brand/labloss-mark.png`;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          backgroundColor: '#0E0E0F',
          padding: '56px',
          color: '#F2F2F2',
          fontSize: 32,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <img src={logoUrl} width={140} height={140} alt="LabLoss" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{title}</div>
          <div style={{ fontSize: 28, color: '#A3A3AD' }}>{description}</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid #2B2B31',
            paddingTop: '16px',
            fontSize: 20,
            color: '#A3A3AD',
          }}
        >
          <span>RESEARCH TERMINAL</span>
          <span>labloss.app</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
