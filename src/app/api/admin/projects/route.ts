import fs from 'fs';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import path from 'path';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ProjectModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const formData = await request.formData();
    const title = (formData.get('title') as string | null)?.trim() || 'Untitled Project';
    const category = (formData.get('category') as string | null)?.trim() || 'Web App';
    const description = (formData.get('description') as string | null)?.trim() || '';
    const liveUrl = (formData.get('liveUrl') as string | null)?.trim() || '#';
    const githubUrl = (formData.get('githubUrl') as string | null)?.trim() || '#';
    const tagsRaw = (formData.get('tags') as string | null) || '';
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    let imagePath = '/images/digicoders_academy.jpg';
    const imageFile = formData.get('image') as File | null;
    if (imageFile && imageFile.size > 0) {
      const ext = path.extname(imageFile.name) || '.png';
      const uploadDir = path.join(process.cwd(), 'public', 'images', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const fileName = `proj-${Date.now()}${ext}`;
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      fs.writeFileSync(path.join(uploadDir, fileName), buffer);
      imagePath = `/images/uploads/${fileName}`;
    }

    const project = await ProjectModel.create({
      title,
      category,
      description,
      image: imagePath,
      liveUrl,
      githubUrl,
      tags,
    });

    revalidatePath('/');
    return NextResponse.json({ ok: true, project });
  } catch (error) {
    console.error('Add project error:', error);
    return NextResponse.json({ error: 'Failed to add project' }, { status: 500 });
  }
}
