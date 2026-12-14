import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { ProfileModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = (await request.json()) as Record<string, string>;
    const profile = await ProfileModel.findOne();
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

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
    await profile.save();

    return NextResponse.json({ ok: true, profile });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
