import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM || "Linkly <security@linkly.sh>";
const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://app.linkly.app";

const resend = resendApiKey ? new Resend(resendApiKey) : null;

const brandStyles = `
  <style>
    @media only screen and (max-width: 620px) {
      .email-shell { padding: 20px 12px !important; }
      .email-card { padding: 24px 20px !important; }
      .code { letter-spacing: 5px !important; font-size: 30px !important; }
    }
  </style>
`;

export function buildOtpEmailHtml({
  email,
  code,
}: {
  email: string;
  code: string;
}) {
  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify your Linkly email</title>
    ${brandStyles}
  </head>
  <body style="margin:0;padding:0;background:linear-gradient(180deg,#f7f7f3 0%,#f0f3eb 100%);font-family:Arial,Helvetica,sans-serif;color:#111814;">
    <div style="padding:40px 20px;" class="email-shell">
      <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e9e9e2;border-radius:24px;overflow:hidden;box-shadow:0 10px 40px rgba(17,24,20,0.06);">
        <div style="padding:28px 28px 0 28px;">
          <div style="margin-bottom:18px; font-size:13px; line-height:1.6; letter-spacing:0.12em; text-transform:uppercase; color:#4f6124; font-weight:700; font-family:Arial,Helvetica,sans-serif;">
            Linkly
          </div>
        </div>

        <div style="padding:8px 28px 28px 28px;" class="email-card">
          <h1 style="margin:0 0 10px 0;font-size:32px;line-height:1.2;font-weight:800;letter-spacing:-0.06em;color:#111814;font-family:Arial,Helvetica,sans-serif;">
            Verify your email address
          </h1>

          <p style="margin:0 0 26px 0;font-size:15px;line-height:1.7;color:#5f675f;font-family:Arial,Helvetica,sans-serif;">
            Use the code below to confirm <strong style="color:#111814;">${email}</strong> and secure your Linkly account.
          </p>

          <div style="background:linear-gradient(180deg,#f7f9f2 0%,#edf3e7 100%);border:1px solid #dfe9cf;border-radius:18px;padding:26px 18px;text-align:center;">
            <div class="code" style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:38px;line-height:1;font-weight:800;letter-spacing:10px;color:#111814;">
              ${code}
            </div>
          </div>

          <p style="margin:18px 0 0 0;font-size:13px;line-height:1.6;color:#6e756d;font-family:Arial,Helvetica,sans-serif;">
            This code expires in <strong style="color:#111814;">10 minutes</strong> and can be used once.
          </p>

          <div style="margin-top:26px;padding:14px 16px;border-radius:12px;background:#fff7e8;border:1px solid #f0d5a0;">
            <strong style="color:#8a4d00; font-size:13px;font-family:Arial,Helvetica,sans-serif;">Important:</strong>
            <span style="color:#5f675f; font-size:13px;font-family:Arial,Helvetica,sans-serif;"> Never share this code. Linkly will never ask for your verification code by message or phone.</span>
          </div>
        </div>

        <div style="padding:20px 28px 28px 28px;border-top:1px solid #edf0e9;background:#fbfbf8;">
          <div style="font-size:12px;line-height:1.7;color:#7a8179;text-align:center;font-family:Arial,Helvetica,sans-serif;">
            © ${new Date().getFullYear()} Linkly | Make every link count.
          </div>
        </div>
      </div>
    </div>
  </body>
</html>
    `;
}

export async function sendOtpEmail({
  email,
  code,
}: {
  email: string;
  code: string;
}): Promise<{ success: boolean; error?: string }> {
  // If Resend API key is not yet configured, log clearly for local development/testing
  if (!resend) {
    console.log(
      `\n==============================\n[LINKLY EMAIL VERIFICATION OTP (DEV MODE)]\nTo: ${email}\nVerification Code: ${code}\nValid for 10 minutes.\n==============================\n`
    );
    return { success: true };
  }

  try {
    const html = buildOtpEmailHtml({ email, code });

    await resend.emails.send({
      from: emailFrom,
      to: email,
      subject: `Verify your Linkly account • ${code}`,
      html,
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to send OTP email via Resend:", error);
    return { success: false, error: (error as Error).message };
  }
}
