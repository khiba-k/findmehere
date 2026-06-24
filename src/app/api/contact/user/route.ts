import type { NextRequest } from 'next/server';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { sendEmail } from '@/lib/microsoft/mail.services';
import { buildContactFormEmail } from '@/lib/microsoft/mail-templates/contact-form';
import type { User } from '@/types/user.types';

const FROM = 'info@findmehere.co.za';

export async function POST(request: NextRequest) {
  try {
    const { ownerUid, senderName, senderEmail, senderPhone, subject, message } = (await request.json()) as {
      ownerUid: string;
      senderName: string;
      senderEmail: string;
      senderPhone?: string;
      subject: string;
      message: string;
    };

    if (!ownerUid?.trim() || !senderName?.trim() || !senderEmail?.trim() || !subject?.trim() || !message?.trim()) {
      return Response.json({ error: 'All fields are required' }, { status: 400 });
    }

    const ownerSnap = await getDoc(doc(db, 'users', ownerUid));
    if (!ownerSnap.exists()) {
      return Response.json({ error: 'Owner not found' }, { status: 404 });
    }

    const owner = ownerSnap.data() as User;

    const { subject: emailSubject, html } = buildContactFormEmail({
      ownerName: owner.displayName,
      senderName: senderName.trim(),
      senderEmail: senderEmail.trim(),
      senderPhone: senderPhone?.trim() || undefined,
      subject: subject.trim(),
      message: message.trim(),
    });

    await sendEmail({ to: owner.email, subject: emailSubject, html, from: FROM });

    return Response.json({ success: true });
  } catch (err) {
    console.error('[contact/user] Error:', err);
    return Response.json({ error: 'Failed to send message' }, { status: 500 });
  }
}
