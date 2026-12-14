import { NextResponse } from 'next/server';
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE,
} from '@/lib/auth';
import { ensureSeeded } from '@/lib/portfolio';
import { AdminModel } from '@/lib/schemas';

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const { email, password } = (await request.json()) as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 },
      );
    }

    const admin = await AdminModel.findOne().lean();
    if (
      !admin ||
      admin.email.toLowerCase() !== email.trim().toLowerCase() ||
      admin.passwordHash !== hashPassword(password)
    ) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 },
      );
    }

    const token = createSessionToken(admin.email);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
