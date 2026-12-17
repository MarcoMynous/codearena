import nodemailer from "nodemailer";

function createTransport() {
  const host = process.env.SMTP_HOST || "localhost";
  const port = Number(process.env.SMTP_PORT || "1025");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  });
}

export async function sendMagicLinkEmail(params: {
  email: string;
  url: string;
}): Promise<void> {
  const from = process.env.SMTP_FROM || "CodeArena <noreply@codearena.dev>";
  const transporter = createTransport();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:32px 16px;background:#F7F6F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E0;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:28px 28px 20px;border-bottom:1px solid #EFECE6;">
        <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#111111;">
          <span style="color:#F97316;">◆</span> CodeArena
        </div>
        <div style="font-size:12px;color:#71717A;margin-top:4px;font-family:monospace;">PASSWORDLESS MAGIC LINK</div>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;">
        <h1 style="margin:0 0 10px;font-size:22px;line-height:1.25;color:#111111;">Sign in to CodeArena</h1>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#3F3F46;">
          Click the button below to sign in as <strong>${params.email}</strong>. This single-use link expires in 10 minutes.
        </p>
        <a href="${params.url}" style="display:inline-block;background:#F97316;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:10px;">
          Sign in to CodeArena &rarr;
        </a>
        <p style="margin:22px 0 0;font-size:12px;line-height:1.5;color:#71717A;">
          If you didn't request this link, you can safely ignore this email.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from,
    to: params.email,
    subject: "Your CodeArena Sign-In Link",
    text: `Sign in to CodeArena using this single-use link: ${params.url}`,
    html,
  });
}
