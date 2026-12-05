const BRAND = {
  name: 'SourceSense',
  color: '#FAC600',
  dark: '#1A1A1A',
  muted: '#6B7280',
  border: '#E5E7EB',
  bg: '#F5F5F5',
};

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function verifyEmailTemplate(
  name: string,
  code: string,
  expiresInMin = 10,
) {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(code);
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>Verify your email address</title>
</head>
<body style="margin:0;padding:0;background-color:${BRAND.bg};">
  <!-- Preheader (inbox preview text) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Your verification code is ${safeCode}. It expires in ${expiresInMin} minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BRAND.bg};">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
               style="max-width:560px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid ${BRAND.border};">

          <!-- Header -->
          <tr>
            <td align="center" style="background-color:${BRAND.color};padding:28px 24px;">
              <span style="font-family:Arial,Helvetica,sans-serif;font-size:24px;font-weight:700;color:${BRAND.dark};letter-spacing:0.5px;">
                ${BRAND.name}
              </span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 8px 32px;font-family:Arial,Helvetica,sans-serif;color:${BRAND.dark};">
              <h1 style="margin:0 0 16px 0;font-size:22px;line-height:28px;font-weight:700;">
                Verify your email address
              </h1>
              <p style="margin:0 0 12px 0;font-size:16px;line-height:24px;">Hi ${safeName},</p>
              <p style="margin:0;font-size:16px;line-height:24px;color:#374151;">
                Thanks for signing up. Enter the code below to verify your email address and finish setting up your account.
              </p>
            </td>
          </tr>

          <!-- Code box -->
          <tr>
            <td align="center" style="padding:24px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center"
                      style="background-color:#FFF8D6;border:2px dashed ${BRAND.color};border-radius:10px;padding:16px 36px;">
                    <span style="font-family:'Courier New',Courier,monospace;font-size:34px;line-height:40px;font-weight:700;letter-spacing:8px;color:${BRAND.dark};">
                      ${safeCode}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Expiry + safety note -->
          <tr>
            <td style="padding:0 32px 32px 32px;font-family:Arial,Helvetica,sans-serif;">
              <p style="margin:0 0 12px 0;font-size:14px;line-height:22px;color:#374151;">
                This code expires in <strong>${expiresInMin} minutes</strong>.
              </p>
              <p style="margin:0;font-size:14px;line-height:22px;color:${BRAND.muted};">
                If you didn't create an account, you can safely ignore this email. Never share this code with anyone.
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:0 32px;"><div style="height:1px;background-color:${BRAND.border};line-height:1px;font-size:1px;">&nbsp;</div></td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:20px 32px 28px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:${BRAND.muted};">
              &copy; ${year} ${BRAND.name}. All rights reserved.<br />
              This is an automated message, please do not reply.
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
