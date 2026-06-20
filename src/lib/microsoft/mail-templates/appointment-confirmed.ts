interface Params {
  bookerName: string;
  ownerName: string;
  serviceName: string;
  date: string;
  time: string;
  meetingType: 'virtual' | 'inperson' | 'both';
  location?: string;
  meetLink?: string;
}

export function buildAppointmentConfirmedEmail(p: Params): { subject: string; html: string } {
  const subject = `Your appointment with ${p.ownerName} is confirmed`;

  const locationBlock =
    p.meetingType === 'virtual' && p.meetLink
      ? `<tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">Join link</td>
         <td style="padding:5px 0;"><a href="${p.meetLink}" style="font-size:13px;color:#FF0064;font-weight:500;">${p.meetLink}</a></td></tr>`
      : p.location
      ? `<tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">Location</td>
         <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.location}</td></tr>`
      : '';

  const joinButton =
    p.meetingType === 'virtual' && p.meetLink
      ? `<tr><td style="padding-top:24px;">
           <a href="${p.meetLink}" style="display:inline-block;background:#FF0064;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 28px;border-radius:10px;">Join meeting</a>
         </td></tr>`
      : '';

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
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#FF0064;text-transform:uppercase;letter-spacing:1px;">Confirmed</p>
            <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#1A1A2E;line-height:1.3;">You're all set, ${p.bookerName}!</h1>
            <p style="margin:0 0 24px;font-size:15px;color:#1A1A2E;opacity:0.7;">${p.ownerName} has confirmed your appointment. Here are your details:</p>

            <!-- Details card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#E0F2FE;border-radius:12px;margin-bottom:4px;">
              <tr><td style="padding:20px 24px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">Service</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.serviceName}</td></tr>
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">Date</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.date}</td></tr>
                  <tr><td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">Time</td>
                      <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${p.time}</td></tr>
                  ${locationBlock}
                  ${joinButton}
                </table>
              </td></tr>
            </table>
          </td>
        </tr>

        ${footer()}
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html };
}

function footer(): string {
  return `<tr>
    <td style="background:#f9f9f9;padding:20px 32px;text-align:center;border-top:1px solid #f0f0f0;">
      <p style="margin:0;font-size:11px;color:#9ca3af;">Sent via <strong style="color:#1A1A2E;">FindMeHere</strong> · This confirmation was generated automatically.</p>
    </td>
  </tr>`;
}
