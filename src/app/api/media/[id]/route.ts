import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { MediaModel } from '@/lib/schemas';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await context.params;
    const media = await MediaModel.findById(id).lean();
    if (!media || !media.data) {
      return new NextResponse('Not found', { status: 404 });
    }

    const buffer = Buffer.isBuffer(media.data)
      ? media.data
      : Buffer.from((media.data as { buffer: ArrayBuffer }).buffer);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': media.contentType || 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new NextResponse('Invalid media ID', { status: 400 });
  }
}
