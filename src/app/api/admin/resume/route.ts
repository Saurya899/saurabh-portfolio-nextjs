import fs from 'fs';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import path from 'path';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ResumeMetaModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const formData = await request.formData();
    const filenameInput = (formData.get('filename') as string | null)?.trim();
    const file = formData.get('file') as File | null;

    if (file && file.size > 0) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      fs.writeFileSync(path.join(process.cwd(), 'public', 'resume.pdf'), buffer);
    }

    let meta = await ResumeMetaModel.findOne();
    if (!meta) {
      meta = await ResumeMetaModel.create({
        filename: 'Saurabh_Kumar_Resume.pdf',
      });
    }

    if (filenameInput) {
      meta.filename = filenameInput.endsWith('.pdf')
        ? filenameInput
        : `${filenameInput}.pdf`;
      await meta.save();
    }

    revalidatePath('/');
    return NextResponse.json({ ok: true, filename: meta.filename });
  } catch (error) {
    console.error('Resume update error:', error);
    return NextResponse.json(
      { error: 'Failed to update resume' },
      { status: 500 },
    );
  }
}
