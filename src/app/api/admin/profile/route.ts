import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { MediaModel, ProfileModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const profile = await ProfileModel.findOne();
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const getField = (key: string) =>
        (formData.get(key) as string | null)?.trim();

      Object.assign(profile, {
        name: getField('name') || profile.name,
        role: getField('role') || profile.role,
        tagline: getField('tagline') ?? profile.tagline,
        bio: getField('bio') ?? profile.bio,
        email: getField('email') ?? profile.email,
        phone: getField('phone') ?? profile.phone,
        location: getField('location') ?? profile.location,
        github: getField('github') ?? profile.github,
        linkedin: getField('linkedin') ?? profile.linkedin,
        experienceYears: getField('experienceYears') || profile.experienceYears,
        projectsCount: getField('projectsCount') || profile.projectsCount,
      });

      const avatarFile = formData.get('avatar') as File | null;
      if (avatarFile && avatarFile.size > 0) {
        const buffer = Buffer.from(await avatarFile.arrayBuffer());
        const media = await MediaModel.create({
          filename: avatarFile.name || `profile-${Date.now()}.png`,
          contentType: avatarFile.type || 'image/png',
          data: buffer,
        });
        profile.avatar = `/api/media/${media._id}`;
      }
    } else {
      const body = (await request.json()) as Record<string, string>;
      Object.assign(profile, {
        name: body.name?.trim() || profile.name,
        role: body.role?.trim() || profile.role,
        tagline: body.tagline?.trim() ?? profile.tagline,
        bio: body.bio?.trim() ?? profile.bio,
        email: body.email?.trim() ?? profile.email,
        phone: body.phone?.trim() ?? profile.phone,
        location: body.location?.trim() ?? profile.location,
        github: body.github?.trim() ?? profile.github,
        linkedin: body.linkedin?.trim() ?? profile.linkedin,
        experienceYears: body.experienceYears?.trim() || profile.experienceYears,
        projectsCount: body.projectsCount?.trim() || profile.projectsCount,
      });
    }

    await profile.save();
    revalidatePath('/');

    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
