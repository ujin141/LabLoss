import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get('path');
  const secret = req.nextUrl.searchParams.get('secret');

  if (secret !== process.env.REVALIDATE_SECRET) {
    return new NextResponse('Invalid token', { status: 401 });
  }

  if (path) {
    revalidatePath(path);
    return new NextResponse(`Revalidated ${path}`, { status: 200 });
  }

  return new NextResponse('Missing path', { status: 400 });
}
