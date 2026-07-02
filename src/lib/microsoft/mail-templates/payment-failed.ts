interface Params {
  ownerName: string;
  gracePeriodEndsAt: string;
}

export function buildPaymentFailedEmail(p: Params): { subject: string; html: string } {
  const subject = `Your FindMeHere payment failed`;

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
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#FF0064;text-transform:uppercase;letter-spacing:1px;">Action required</p>
            <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#1A1A2E;line-height:1.3;">Hi ${p.ownerName},</h1>
            <p style="margin:0 0 8px;font-size:15px;color:#1A1A2E;opacity:0.7;">Your last payment failed and we were unable to renew your subscription.</p>
            <p style="margin:0 0 28px;font-size:15px;color:#1A1A2E;opacity:0.7;">Your page will remain active until <strong>${p.gracePeriodEndsAt}</strong>. Please update your payment details before then to avoid any interruption.</p>

            <a href="${process.env.NEXT_PUBLIC_APP_URL}/billing" style="display:inline-block;background:#FF0064;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 28px;border-radius:10px;">Update payment details</a>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html };
}
