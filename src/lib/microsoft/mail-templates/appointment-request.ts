interface Params {
  ownerName: string;
  bookerName: string;
  bookerEmail: string;
  bookerPhone?: string;
  serviceName: string;
  date: string;
  time: string;
  confirmUrl: string;
  declineUrl: string;
}

export function buildAppointmentRequestEmail(p: Params): { subject: string; html: string } {
  const subject = `New appointment request from ${p.bookerName}`;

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
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#FF0064;text-transform:uppercase;letter-spacing:1px;">Appointment Request</p>
            <h1 style="margin:0 0 24px;font-size:22px;font-weight:700;color:#1A1A2E;line-height:1.3;">You have a new booking request</h1>
            <p style="margin:0 0 24px;font-size:15px;color:#1A1A2E;opacity:0.7;">Hi ${p.ownerName}, someone wants to book an appointment with you. Review the details below and confirm or decline.</p>

            <!-- Details card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#E0F2FE;border-radius:12px;margin-bottom:28px;">
              <tr><td style="padding:20px 24px;">
                ${row('Service', p.serviceName)}
                ${row('Date', p.date)}
                ${row('Time', p.time)}
                ${row('From', p.bookerName)}
                ${row('Email', p.bookerEmail)}
                ${p.bookerPhone ? row('Phone', p.bookerPhone) : ''}
              </td></tr>
            </table>

            <!-- Action buttons -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:8px;" width="50%">
                  <a href="${p.confirmUrl}" style="display:block;text-align:center;background:#FF0064;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 20px;border-radius:10px;">Confirm</a>
                </td>
                <td style="padding-left:8px;" width="50%">
                  <a href="${p.declineUrl}" style="display:block;text-align:center;background:#ffffff;color:#1A1A2E;text-decoration:none;font-size:14px;font-weight:600;padding:14px 20px;border-radius:10px;border:1.5px solid #e5e7eb;">Decline</a>
                </td>
              </tr>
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

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:5px 0;font-size:12px;font-weight:600;color:#1A1A2E;opacity:0.45;width:90px;vertical-align:top;">${label}</td>
    <td style="padding:5px 0;font-size:13px;color:#1A1A2E;font-weight:500;">${value}</td>
  </tr>`;
}

function footer(): string {
  return `<tr>
    <td style="background:#f9f9f9;padding:20px 32px;text-align:center;border-top:1px solid #f0f0f0;">
      <p style="margin:0;font-size:11px;color:#9ca3af;">Sent via <strong style="color:#1A1A2E;">FindMeHere</strong> · You're receiving this because someone booked through your public page.</p>
    </td>
  </tr>`;
}
