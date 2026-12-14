import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getSessionUser,
  hashPassword,
  SESSION_COOKIE,
} from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { AdminModel } from '@/lib/schemas';

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const { currentPassword, newEmail, newPassword } =
      (await request.json()) as {
        currentPassword?: string;
        newEmail?: string;
        newPassword?: string;
      };

    const admin = await AdminModel.findOne();
    if (
      !admin ||
      !currentPassword ||
      hashPassword(currentPassword) !== admin.passwordHash
    ) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 400 },
      );
    }

    if (newEmail?.trim()) {
      admin.email = newEmail.trim();
    }
    if (newPassword?.trim()) {
      admin.passwordHash = hashPassword(newPassword.trim());
    }
    await admin.save();

    const response = NextResponse.json({ ok: true, email: admin.email });
    response.cookies.set(SESSION_COOKIE, createSessionToken(admin.email), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch (error) {
    console.error('Credentials update error:', error);
    return NextResponse.json(
      { error: 'Failed to update credentials' },
      { status: 500 },
    );
  }
}
