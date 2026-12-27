const crypto = require('crypto');

function generateCandidatePasscode() {
  const digits = String(crypto.randomInt(1000, 9999));
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[crypto.randomInt(0, alphabet.length)];
  }
  return `OC-${digits}-${suffix}`;
}

function buildInviteEmailHtml({
  candidateName,
  passcode,
  role,
  portalType,
  mode,
  scheduledFor,
  portalUrl,
  notes,
}) {
  const sessionLabel =
    portalType === 'interview'
      ? 'Live Proctored AI Interview'
      : `Adaptive Technical Assessment${mode ? ` (${String(mode).toUpperCase()})` : ''}`;

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#141311;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;background:#FAF9F6;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#141311,#059669,#D97706);"></td>
          </tr>
          <tr>
            <td style="padding:32px 32px 24px;">
              <div style="font-family:Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;color:#059669;text-transform:uppercase;">
                OMNI-CHECK ASSESSMENT INVITATION
              </div>
              <h1 style="margin:10px 0 8px;font-size:24px;line-height:1.25;color:#141311;">
                Your ${sessionLabel} is Scheduled
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#57534E;">
                Hello <strong style="color:#141311;">${candidateName || 'Candidate'}</strong>, you have been invited to complete your <strong>${role || 'Technical Evaluation'}</strong> on OMNI-CHECK.
              </p>

              <div style="margin:24px 0;padding:20px;border-radius:16px;background:#FAF9F6;border:1.5px solid #D1FAE5;text-align:center;">
                <div style="font-family:Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.16em;color:#065F46;text-transform:uppercase;">
                  YOUR PERSONAL CANDIDATE PASSCODE
                </div>
                <div style="margin-top:10px;font-family:Consolas,'Courier New',monospace;font-size:28px;font-weight:800;letter-spacing:0.14em;color:#141311;">
                  ${passcode}
                </div>
                ${scheduledFor ? `<div style="margin-top:8px;font-size:12px;color:#57534E;">Scheduled: <strong>${scheduledFor}</strong></div>` : ''}
              </div>

              ${notes ? `<p style="margin:0 0 20px;padding:12px 14px;border-radius:12px;background:#FFFBEB;border:1px solid #FDE68A;font-size:13px;color:#92400E;"><strong>Instructions:</strong> ${notes}</p>` : ''}

              <div style="text-align:center;margin:24px 0 12px;">
                <a href="${portalUrl}" style="display:inline-block;padding:14px 28px;border-radius:12px;background:#141311;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">
                  Open Candidate Portal &rarr;
                </a>
              </div>

              <p style="margin:18px 0 0;font-size:12px;color:#78716C;line-height:1.6;">
                Visit <a href="${portalUrl}" style="color:#059669;">${portalUrl}</a> and enter the passcode above. This passcode grants direct access only to your scheduled assessment.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background:#FAF9F6;border-top:1px solid #E7E4DC;font-size:11px;color:#78716C;text-align:center;">
              &copy; ${new Date().getFullYear()} OMNI-CHECK. Automated Assessment Dispatch.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

async function sendCandidatePasscodeEmail({
  toEmail,
  candidateName,
  passcode,
  role,
  portalType = 'assessment',
  mode = 'hiring',
  scheduledFor = '',
  notes = '',
}) {
  const recipient = String(toEmail || '').trim();
  if (!recipient || !recipient.includes('@')) {
    return { sent: false, provider: null, reason: 'No valid candidate email provided.' };
  }

  const baseFrontend = (process.env.FRONTEND_URL || 'https://omnicheckai.vercel.app')
    .trim()
    .replace(/\/+$/, '');
  const portalUrl = `${baseFrontend}/portal`;

  const sessionLabel =
    portalType === 'interview' ? 'Live AI Interview' : 'Technical Assessment';
  const subject = `Your OMNI-CHECK ${sessionLabel} Passcode (${passcode})`;
  const textBody = [
    `Hello ${candidateName || 'Candidate'},`,
    '',
    `Your OMNI-CHECK ${sessionLabel} for ${role || 'Technical Evaluation'} has been scheduled.`,
    scheduledFor ? `Scheduled Time: ${scheduledFor}` : null,
    `Candidate Passcode: ${passcode}`,
    `Portal Link: ${portalUrl}`,
    notes ? `Notes: ${notes}` : null,
    '',
    'Open the portal link above and enter your passcode to begin.',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = buildInviteEmailHtml({
    candidateName,
    passcode,
    role,
    portalType,
    mode,
    scheduledFor,
    portalUrl,
    notes,
  });

  // Option 1: Resend API if RESEND_API_KEY is configured
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fetch = require('node-fetch');
      const fromAddr = (process.env.SMTP_FROM || 'OMNI-CHECK <onboarding@resend.dev>').trim();
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [recipient],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      const data = await resp.json();
      if (resp.ok) {
        return { sent: true, provider: 'resend', messageId: data.id };
      }
      return { sent: false, provider: 'resend', reason: data.message || 'Resend API rejected email.' };
    } catch (err) {
      return { sent: false, provider: 'resend', reason: err.message };
    }
  }

  // Option 2: Nodemailer SMTP (works with Gmail App Password, Outlook, Brevo, Zoho, etc.)
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (!smtpUser || !smtpPass) {
    return {
      sent: false,
      provider: 'smtp',
      reason: 'Email delivery not configured yet (set SMTP_USER & SMTP_PASS or RESEND_API_KEY in server env). Passcode generated cleanly.',
    };
  }

  try {
    const nodemailer = require('nodemailer');
    const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user: smtpUser, pass: smtpPass },
    });

    const fromAddr = (process.env.SMTP_FROM || `OMNI-CHECK <${smtpUser}>`).trim();
    const info = await transporter.sendMail({
      from: fromAddr,
      to: recipient,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return { sent: true, provider: 'smtp', messageId: info.messageId };
  } catch (err) {
    console.warn('[EmailService] Failed sending candidate passcode email:', err.message);
    return { sent: false, provider: 'smtp', reason: err.message };
  }
}

module.exports = {
  generateCandidatePasscode,
  sendCandidatePasscodeEmail,
};
