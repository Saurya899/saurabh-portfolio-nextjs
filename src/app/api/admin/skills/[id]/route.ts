import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { SkillGroupModel } from '@/lib/schemas';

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
    const body = (await request.json()) as {
      label?: string;
      icon?: string;
      color?: string;
      items?: string[] | string;
    };

    const skill = await SkillGroupModel.findById(id);
    if (!skill) {
      return NextResponse.json(
        { error: 'Skill category not found' },
        { status: 404 },
      );
    }

    if (body.label?.trim()) skill.label = body.label.trim();
    if (body.icon?.trim()) skill.icon = body.icon.trim();
    if (body.color?.trim()) skill.color = body.color.trim();

    if (body.items !== undefined) {
      skill.items = Array.isArray(body.items)
        ? body.items.map((i) => i.trim()).filter(Boolean)
        : body.items
            .split(',')
            .map((i) => i.trim())
            .filter(Boolean);
    }

    await skill.save();
    revalidatePath('/');
    return NextResponse.json({ ok: true, skill });
  } catch (error) {
    console.error('Update skill error:', error);
    return NextResponse.json(
      { error: 'Failed to update skill category' },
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
    await SkillGroupModel.findByIdAndDelete(id);
    revalidatePath('/');
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Delete skill error:', error);
    return NextResponse.json(
      { error: 'Failed to delete skill category' },
      { status: 500 },
    );
  }
}
