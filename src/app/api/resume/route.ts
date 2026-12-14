import fs from 'fs';
import { NextResponse } from 'next/server';
import path from 'path';
import { connectDB } from '@/lib/mongodb';
import { ResumeMetaModel } from '@/lib/schemas';

export async function GET(request: Request) {
  try {
    await connectDB();
    const meta = await ResumeMetaModel.findOne().lean();
    const filename = meta?.filename || 'Saurabh_Kumar_Resume.pdf';

    const { searchParams } = new URL(request.url);
    const isDownload = searchParams.get('download') === '1';
    const disposition = isDownload
      ? `attachment; filename="${filename}"`
      : `inline; filename="${filename}"`;

    if (meta?.data) {
      const buffer = Buffer.isBuffer(meta.data)
        ? meta.data
        : Buffer.from((meta.data as { buffer: ArrayBuffer }).buffer);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          'Content-Type': meta.contentType || 'application/pdf',
          'Content-Disposition': disposition,
          'Cache-Control': 'no-cache',
        },
      });
    }

    const fallbackPath = path.join(process.cwd(), 'public', 'resume.pdf');
    if (fs.existsSync(fallbackPath)) {
      const fileBuffer = fs.readFileSync(fallbackPath);
      return new NextResponse(new Uint8Array(fileBuffer), {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': disposition,
          'Cache-Control': 'no-cache',
        },
      });
    }

    return new NextResponse('Resume not found', { status: 404 });
  } catch (error) {
    console.error('Serve resume error:', error);
    return new NextResponse('Server error', { status: 500 });
  }
}
