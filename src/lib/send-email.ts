import nodemailer from "nodemailer";

function smtpConfig() {
  const user =
    process.env.SMTP_USER?.trim() ||
    process.env.Sorder_EMAIL?.trim() ||
    process.env.SNIPORDER_EMAIL?.trim() ||
    "";
  const pass =
    process.env.SMTP_PASS?.trim() ||
    process.env.Snip_pass?.trim() ||
    process.env.SNIPORDER_SMTP_PASS?.trim() ||
    "";
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT ?? "587");
  const from =
    process.env.SMTP_FROM?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    user ||
    "noreply@sniporder.com";

  return { user, pass, host, port, from, configured: Boolean(user && pass) };
}

export function isEmailDeliveryConfigured(): boolean {
  return smtpConfig().configured;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildActivationEmailContent(name: string, code: string) {
  const safeName = escapeHtml(name.trim() || "there");
  const year = new Date().getFullYear();

  const subject = "Your Verification OTP";
  const text = `Hello ${name || "there"}!

Thank you for choosing Sniporder!
To ensure the security of your account, we need to verify your email address.

Your One-Time Password (OTP) for verification is: ${code}

This code expires in 15 minutes.

If this wasn't you, kindly disregard this email or reach out to our Sniporder support.

© All Rights Reserved, ${year}, Sniporder`;

  const html = `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${subject}</title>
  </head>
  <body style="margin:0;padding:0;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f4f6;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
            <tr>
              <td style="padding:40px 36px 24px;text-align:center;">
                <p style="margin:0;font-size:34px;line-height:1.1;font-weight:800;color:#111827;letter-spacing:-0.02em;">Sniporder</p>
              </td>
            </tr>
            <tr>
              <td style="padding:0 36px 32px;">
                <p style="margin:0 0 18px;font-size:16px;line-height:1.6;color:#374151;">Hello ${safeName} !</p>
                <p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#374151;">
                  Thank you for choosing <strong>Sniporder</strong>!<br />
                  To ensure the security of your account, we need to verify your email address.
                </p>
                <p style="margin:0 0 28px;font-size:16px;line-height:1.7;color:#374151;">
                  Your One-Time Password (OTP) for verification is:
                </p>
                <p style="margin:0 0 28px;font-size:42px;line-height:1;font-weight:800;letter-spacing:0.08em;color:#111827;text-align:center;">
                  ${code}
                </p>
                <p style="margin:0;font-size:15px;line-height:1.7;color:#6b7280;">
                  If this wasn't you, kindly disregard this email or reach out to our
                  <strong>Sniporder support</strong>.
                </p>
                <p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#9ca3af;">
                  This code expires in 15 minutes.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px 28px;border-top:1px solid #e5e7eb;text-align:center;">
                <p style="margin:0;font-size:13px;line-height:1.6;color:#9ca3af;">
                  © All Rights Reserved, ${year}, Sniporder
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text, html };
}

export async function sendActivationEmail(to: string, code: string, name: string) {
  const { user, pass, host, port, from, configured } = smtpConfig();
  const { subject, text, html } = buildActivationEmailContent(name, code);

  if (!configured) {
    console.info(`[email:dev] Activation code for ${to}: ${code}`);
    return { devMode: true as const };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({ from, to, subject, text, html });
    return { devMode: false as const };
  } catch (err) {
    // In local/dev environments it's common to have placeholder SMTP creds.
    // Don't block signup — fall back to console-delivered codes.
    if (process.env.NODE_ENV !== "production") {
      console.error("[email:dev] SMTP send failed; falling back to console code.", err);
      console.info(`[email:dev] Activation code for ${to}: ${code}`);
      return { devMode: true as const };
    }
    throw err;
  }
}
