import type { NextRequest } from 'next/server';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildFindMeHereContactEmail } from '@/lib/microsoft/mail-templates/findmehere-contact';

const FROM = 'info@findmehere.co.za';
const TO = 'info@findmehere.co.za';

export async function POST(request: NextRequest) {
  try {
    const { name, email, message } = (await request.json()) as {
      name: string;
      email: string;
      message: string;
    };

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return Response.json({ error: 'name, email and message are required' }, { status: 400 });
    }

    const { subject, html } = buildFindMeHereContactEmail({
      senderName: name.trim(),
      senderEmail: email.trim(),
      message: message.trim(),
    });

    await sendEmail({ to: TO, subject, html, from: FROM });

    return Response.json({ success: true });
  } catch (err) {
    console.error('[contact] Error:', err);
    return Response.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
