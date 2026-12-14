import nodemailer from 'nodemailer';

interface ContactEmailPayload {
  name: string;
  phone?: string;
  email?: string;
  subject: string;
  message?: string;
  source: 'Enquiry Modal' | 'Contact Form';
}

export async function sendContactEmail(
  payload: ContactEmailPayload,
): Promise<void> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const to = process.env.MAIL_TO || 'saurabhkumarssp@gmail.com';

  // Skip sending if SMTP credentials are not configured yet
  if (
    !user ||
    !pass ||
    user === 'your-email@gmail.com' ||
    pass === 'your-app-password'
  ) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const submittedAt = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:28px 16px;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 50%,#0f172a 100%);font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;">
      <tr>
        <td>
          <!-- Frosted Glass Card -->
          <div style="background:rgba(255,255,255,0.94);border:1px solid rgba(255,255,255,0.6);border-radius:24px;overflow:hidden;box-shadow:0 24px 60px rgba(15,23,42,0.45);">
            
            <!-- Header Banner -->
            <div style="background:linear-gradient(135deg,#2563eb 0%,#4f46e5 100%);padding:28px 30px;color:#ffffff;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.28);color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;padding:5px 12px;border-radius:999px;">
                      ${payload.source}
                    </span>
                    <h1 style="margin:12px 0 4px;font-size:22px;font-weight:800;line-height:1.25;">
                      New Portfolio Inquiry
                    </h1>
                    <p style="margin:0;font-size:13px;color:#dbeafe;">
                      Received on ${submittedAt}
                    </p>
                  </td>
                </tr>
              </table>
            </div>

            <!-- Body Content -->
            <div style="padding:28px 30px;">
              <!-- Info Grid Table -->
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0 10px;">
                <tr>
                  <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Sender Name</div>
                    <div style="font-size:15px;font-weight:700;color:#0f172a;margin-top:3px;">${payload.name}</div>
                  </td>
                </tr>
                ${
                  payload.phone
                    ? `<tr>
                  <td style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:12px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#047857;">Mobile Number</div>
                    <div style="font-size:15px;font-weight:700;margin-top:3px;">
                      <a href="tel:${payload.phone}" style="color:#065f46;text-decoration:none;">+91 ${payload.phone}</a>
                    </div>
                  </td>
                </tr>`
                    : ''
                }
                ${
                  payload.email
                    ? `<tr>
                  <td style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:12px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#1d4ed8;">Email Address</div>
                    <div style="font-size:15px;font-weight:700;margin-top:3px;">
                      <a href="mailto:${payload.email}" style="color:#1e40af;text-decoration:none;">${payload.email}</a>
                    </div>
                  </td>
                </tr>`
                    : ''
                }
                <tr>
                  <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Subject</div>
                    <div style="font-size:14px;font-weight:600;color:#1e293b;margin-top:3px;">${payload.subject}</div>
                  </td>
                </tr>
                <tr>
                  <td style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:14px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.6px;color:#64748b;">Message</div>
                    <div style="font-size:14px;line-height:1.6;color:#334155;margin-top:6px;">
                      ${payload.message ? payload.message.replace(/\n/g, '<br/>') : '<span style="color:#94a3b8;font-style:italic;">No message provided.</span>'}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Action Buttons -->
              <div style="margin-top:22px;text-align:center;">
                ${
                  payload.phone
                    ? `<a href="tel:${payload.phone}" style="display:inline-block;background:#10b981;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:11px 22px;border-radius:12px;margin:4px;">Call ${payload.phone}</a>`
                    : ''
                }
                ${
                  payload.email
                    ? `<a href="mailto:${payload.email}" style="display:inline-block;background:#2563eb;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:11px 22px;border-radius:12px;margin:4px;">Reply via Email</a>`
                    : ''
                }
              </div>
            </div>

            <!-- Footer -->
            <div style="background:#f1f5f9;padding:16px 30px;text-align:center;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;color:#64748b;">
                Sent automatically from <strong>Saurabh Kumar Portfolio</strong>
              </p>
            </div>
          </div>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  await transporter.sendMail({
    from: `"Saurabh Kumar Portfolio" <${user}>`,
    to,
    subject: `[${payload.source}] ${payload.subject} — ${payload.name}`,
    html,
  });
}
