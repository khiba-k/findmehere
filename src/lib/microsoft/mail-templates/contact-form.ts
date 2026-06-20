interface Params {
  ownerName: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}

export function buildContactFormEmail(p: Params): { subject: string; html: string } {
  const emailSubject = `New message from ${p.senderName}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="background:#1A1A2E;padding:24px 32px;text-align:center;">
            <span style="font-size:18px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">Find<span style="color:#FF0064;">Me</span>Here</span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#FF0064;text-transform:uppercase;letter-spacing:1px;">Contact Form</p>
            <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#1A1A2E;line-height:1.3;">New message for you, ${p.ownerName}</h1>

            <!-- Sender info -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#E0F2FE;border-radius:12px;margin-bottom:20px;">
              <tr><td style="padding:20px 24px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:60px;vertical-align:top;">From</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.senderName}</td></tr>
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:60px;vertical-align:top;">Email</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.senderEmail}</td></tr>
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:60px;vertical-align:top;">Subject</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.subject}</td></tr>
                </table>
              </td></tr>
            </table>

            <!-- Message body -->
            <div style="background:#f9f9f9;border-radius:12px;padding:20px 24px;border-left:3px solid #E0F2FE;">
              <p style="margin:0;font-size:14px;color:#1A1A2E;line-height:1.6;white-space:pre-wrap;">${p.message}</p>
            </div>

            <p style="margin:24px 0 0;font-size:13px;color:#1A1A2E;opacity:0.5;">Reply directly to <a href="mailto:${p.senderEmail}" style="color:#FF0064;">${p.senderEmail}</a> to respond.</p>
          </td>
        </tr>

        ${footer()}
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject: emailSubject, html };
}

function footer(): string {
  return `<tr>
    <td style="background:#f9f9f9;padding:20px 32px;text-align:center;border-top:1px solid #f0f0f0;">
      <p style="margin:0;font-size:11px;color:#9ca3af;">Sent via <strong style="color:#1A1A2E;">FindMeHere</strong> · Someone submitted this through the contact form on your public page.</p>
    </td>
  </tr>`;
}
