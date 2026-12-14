import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { SkillGroupModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = (await request.json()) as {
      label?: string;
      icon?: string;
      color?: string;
      items?: string[] | string;
    };

    const label = body.label?.trim();
    if (!label) {
      return NextResponse.json(
        { error: 'Category label is required' },
        { status: 400 },
      );
    }

    const items = Array.isArray(body.items)
      ? body.items.map((i) => i.trim()).filter(Boolean)
      : (body.items || '')
          .split(',')
          .map((i) => i.trim())
          .filter(Boolean);

    const skill = await SkillGroupModel.create({
      label,
      icon: body.icon?.trim() || 'fa-code',
      color: body.color?.trim() || 'blue',
      items,
    });

    revalidatePath('/');
    return NextResponse.json({ ok: true, skill });
  } catch (error) {
    console.error('Add skill error:', error);
    return NextResponse.json(
      { error: 'Failed to add skill category' },
      { status: 500 },
    );
  }
}
