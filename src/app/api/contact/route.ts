import { NextResponse } from 'next/server';
import { sendContactEmail } from '@/lib/mailer';
import { connectDB } from '@/lib/mongodb';
import { ContactModel } from '@/lib/schemas';

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      subject?: string;
      message?: string;
      source?: 'enquiry' | 'footer';
    };

    const name = body.name?.trim() || '';
    const phone = body.phone?.trim() || '';
    const email = body.email?.trim() || '';
    const message = body.message?.trim() || '';
    const isEnquiryModal = body.source === 'enquiry';

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 },
      );
    }

    if (isEnquiryModal) {
      if (!INDIAN_PHONE_REGEX.test(phone)) {
        return NextResponse.json(
          {
            error:
              'Phone number must be exactly 10 digits starting with 6, 7, 8, or 9',
          },
          { status: 400 },
        );
      }
    } else {
      if (!email || !message) {
        return NextResponse.json(
          { error: 'Please fill in all required fields' },
          { status: 400 },
        );
      }
    }

    const subject =
      body.subject?.trim() ||
      (isEnquiryModal ? 'Quick Enquiry (Modal)' : 'Portfolio Inquiry');

    await ContactModel.create({
      name,
      phone,
      email,
      subject,
      message,
      read: false,
    });

    try {
      await sendContactEmail({
        name,
        phone,
        email,
        subject,
        message,
        source: isEnquiryModal ? 'Enquiry Modal' : 'Contact Form',
      });
    } catch (mailError) {
      console.error('Nodemailer error (contact saved to DB):', mailError);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json(
      { error: 'Failed to submit message' },
      { status: 500 },
    );
  }
}
