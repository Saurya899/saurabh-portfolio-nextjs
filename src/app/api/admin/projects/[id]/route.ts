import fs from 'fs';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import path from 'path';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ProjectModel } from '@/lib/schemas';

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await context.params;
    const project = await ProjectModel.findById(id);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const formData = await request.formData();
    const title = (formData.get('title') as string | null)?.trim();
    const category = (formData.get('category') as string | null)?.trim();
    const description = (formData.get('description') as string | null)?.trim();
    const liveUrl = (formData.get('liveUrl') as string | null)?.trim();
    const githubUrl = (formData.get('githubUrl') as string | null)?.trim();
    const tagsRaw = (formData.get('tags') as string | null) ?? '';

    if (title) project.title = title;
    if (category) project.category = category;
    if (description !== undefined) project.description = description;
    if (liveUrl) project.liveUrl = liveUrl;
    if (githubUrl) project.githubUrl = githubUrl;
    project.tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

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
      project.image = `/images/uploads/${fileName}`;
    }

    await project.save();
    revalidatePath('/');
    return NextResponse.json({ ok: true, project });
  } catch (error) {
    console.error('Update project error:', error);
    return NextResponse.json(
      { error: 'Failed to update project' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await context.params;
    await ProjectModel.findByIdAndDelete(id);
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete project error:', error);
    return NextResponse.json(
      { error: 'Failed to delete project' },
      { status: 500 },
    );
  }
}
