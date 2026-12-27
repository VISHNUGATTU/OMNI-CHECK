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

function getFrontendOrigin() {
  return (process.env.FRONTEND_URL || 'https://omnicheckai.vercel.app')
    .trim()
    .replace(/\/+$/, '');
}

function buildTestLink(passcode) {
  const base = getFrontendOrigin();
  return `${base}/portal?code=${encodeURIComponent(String(passcode || '').trim())}`;
}

const MODE_DISPLAY_LABELS = {
  hiring: 'Hiring Assessment',
  assessment: 'Technical Assessment',
  retention: 'Talent Retention & Engagement Review',
  layoff: 'Workforce Alignment & Impact Evaluation',
};

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function dispatchRawEmail({ to, subject, text, html }) {
  const recipient = String(to || '').trim();
  if (!recipient || !recipient.includes('@')) {
    return { sent: false, provider: null, reason: 'No valid candidate email provided.' };
  }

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
          text,
          html,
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

  // Option 2: Nodemailer SMTP (Gmail App Password, Outlook, Brevo, Zoho, etc.)
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (!smtpUser || !smtpPass) {
    return {
      sent: false,
      provider: 'smtp',
      reason: 'Email delivery not configured yet (set SMTP_USER & SMTP_PASS or RESEND_API_KEY in server env).',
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
      text,
      html,
    });

    return { sent: true, provider: 'smtp', messageId: info.messageId };
  } catch (err) {
    console.warn('[EmailService] Failed sending email:', err.message);
    return { sent: false, provider: 'smtp', reason: err.message };
  }
}

function buildInviteEmailHtml({
  candidateName,
  passcode,
  campaignTitle,
  role,
  portalType,
  mode,
  scheduledFor,
  testLink,
  notes,
}) {
  const modeLabel = MODE_DISPLAY_LABELS[mode] || 'Technical Assessment';
  const sessionLabel =
    portalType === 'interview' ? 'Live Proctored AI Interview' : modeLabel;
  const driveLine = campaignTitle ? `${campaignTitle} — ${sessionLabel}` : sessionLabel;

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#141311;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;background:#FAF9F6;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#141311,#059669,#D97706);"></td>
          </tr>
          <tr>
            <td style="padding:32px 32px 24px;">
              <div style="font-family:Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;color:#059669;text-transform:uppercase;">
                OMNI-CHECK • ${escapeHtml(driveLine)}
              </div>
              <h1 style="margin:10px 0 8px;font-size:23px;line-height:1.25;color:#141311;">
                Your Assessment Link &amp; Passcode Are Ready
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.6;color:#57534E;">
                Hello <strong style="color:#141311;">${escapeHtml(candidateName || 'Candidate')}</strong>, you have been scheduled for <strong style="color:#141311;">${escapeHtml(campaignTitle || sessionLabel)}</strong>${role ? ` for the role of <strong style="color:#141311;">${escapeHtml(role)}</strong>` : ''}.
              </p>

              <div style="margin:24px 0;padding:22px;border-radius:16px;background:#FAF9F6;border:1.5px solid #D1FAE5;text-align:center;">
                <div style="font-family:Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.16em;color:#065F46;text-transform:uppercase;">
                  PERSONAL TEST PASSCODE
                </div>
                <div style="margin-top:10px;font-family:Consolas,'Courier New',monospace;font-size:28px;font-weight:800;letter-spacing:0.14em;color:#141311;">
                  ${escapeHtml(passcode)}
                </div>
                ${scheduledFor ? `<div style="margin-top:8px;font-size:12px;color:#57534E;">Scheduled Window: <strong>${escapeHtml(scheduledFor)}</strong></div>` : ''}
              </div>

              ${notes ? `<div style="margin:0 0 22px;padding:14px 16px;border-radius:12px;background:#FFFBEB;border:1px solid #FDE68A;font-size:13px;line-height:1.55;color:#92400E;"><strong>HR Instructions:</strong><br/>${escapeHtml(notes).replace(/\n/g, '<br/>')}</div>` : ''}

              <div style="text-align:center;margin:24px 0 14px;">
                <a href="${escapeHtml(testLink)}" style="display:inline-block;padding:14px 30px;border-radius:12px;background:#141311;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;">
                  Launch My Assessment &rarr;
                </a>
              </div>

              <p style="margin:16px 0 0;font-size:12px;color:#78716C;line-height:1.6;">
                Direct Link: <a href="${escapeHtml(testLink)}" style="color:#059669;word-break:break-all;">${escapeHtml(testLink)}</a><br/>
                Sign in with Google using this email address to view your scheduled tests, then enter the personal test passcode above to start your live test.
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
  campaignTitle = '',
  role,
  portalType = 'assessment',
  mode = 'hiring',
  scheduledFor = '',
  notes = '',
}) {
  const testLink = buildTestLink(passcode);
  const modeLabel = MODE_DISPLAY_LABELS[mode] || 'Technical Assessment';
  const sessionLabel =
    portalType === 'interview' ? 'Live AI Interview' : modeLabel;
  const titlePrefix = campaignTitle ? `[${campaignTitle}] ` : '';
  const subject = `${titlePrefix}Your OMNI-CHECK ${sessionLabel} Link & Passcode (${passcode})`;

  const textBody = [
    `Hello ${candidateName || 'Candidate'},`,
    '',
    `You have been scheduled for ${campaignTitle || sessionLabel}${role ? ` (${role})` : ''} on OMNI-CHECK.`,
    scheduledFor ? `Scheduled Time: ${scheduledFor}` : null,
    `Test Link: ${testLink}`,
    `Personal Passcode: ${passcode}`,
    notes ? `\nHR Instructions:\n${notes}` : null,
    '',
    'Open the portal link above, sign in with Google using this registered email, and enter your personal passcode to start the live test.',
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = buildInviteEmailHtml({
    candidateName,
    passcode,
    campaignTitle,
    role,
    portalType,
    mode,
    scheduledFor,
    testLink,
    notes,
  });

  const result = await dispatchRawEmail({
    to: toEmail,
    subject,
    text: textBody,
    html: htmlBody,
  });

  return { ...result, testLink };
}

function resolveDecisionEmailCopy({
  mode,
  hrDecision,
  workStatusDecision = '',
  candidateName,
  campaignTitle,
  role,
  hrRemarks,
  promotedHiringTest = null,
}) {
  const normDecision = String(hrDecision || '').toLowerCase();
  const normWorkStatus = String(workStatusDecision || '').toLowerCase();
  const normMode = String(mode || 'hiring').toLowerCase();
  const driveRef = campaignTitle ? `"${campaignTitle}"` : 'your recent evaluation';
  const roleRef = role ? ` for the ${role} role` : '';

  const isNegative =
    /\bfail\b|not selected|not qualified|cannot continue|do not|laid off|lay off|separat|terminat|redundant|exit|high attrition/i.test(
      `${normDecision} ${normWorkStatus}`
    );
  const isPositive =
    (/\bpass\b|selected|shortlist|qualified|passed|hire|fast-track|retain|essential|can continue|can still work/i.test(
      `${normDecision} ${normWorkStatus}`
    ) || Boolean(promotedHiringTest)) && !isNegative;

  let accentColor = '#D97706';
  let badgeBg = '#FFFBEB';
  let badgeBorder = '#FDE68A';
  let badgeText = '#92400E';

  if (isPositive) {
    accentColor = '#059669';
    badgeBg = '#ECFDF5';
    badgeBorder = '#A7F3D0';
    badgeText = '#065F46';
  } else if (isNegative) {
    accentColor = '#E11D48';
    badgeBg = '#FFF1F2';
    badgeBorder = '#FECDD3';
    badgeText = '#9F1239';
  }

  let subject = `Official Result Update — ${campaignTitle || 'OMNI-CHECK Evaluation'}`;
  let headline = `Evaluation Outcome: ${hrDecision}`;
  let bodyIntro = `Following HR review of your completed assessment for ${driveRef}${roleRef}, your official status has been finalized as: ${hrDecision}.`;

  if (normMode === 'hiring') {
    if (isPositive) {
      subject = `Congratulations! You Passed & Are Selected — ${campaignTitle || role || 'OMNI-CHECK'}`;
      headline = `Congratulations — You Have Been Selected!`;
      bodyIntro = `We are delighted to inform you that after reviewing your hiring evaluation for ${driveRef}${roleRef}, our hiring team has officially selected you to move forward. Our HR team will connect with you shortly regarding onboarding and next steps.`;
    } else if (isNegative) {
      subject = `Hiring Result Update — ${campaignTitle || role || 'OMNI-CHECK'}`;
      headline = `Update on Your Hiring Application`;
      bodyIntro = `Thank you for investing your time and effort in ${driveRef}${roleRef}. After careful review by our hiring panel, you were not selected to move forward in this round. We appreciate your participation and encourage you to stay connected for future openings.`;
    } else {
      subject = `Application Status Update — ${campaignTitle || role || 'OMNI-CHECK'}`;
      headline = `Your Application Is Under Final Review`;
      bodyIntro = `Thank you for completing ${driveRef}${roleRef}. Our hiring committee has placed your candidacy on hold while finalizing role allocations and will update you promptly with next steps.`;
    }
  } else if (normMode === 'assessment') {
    if (promotedHiringTest) {
      subject = `Congratulations! You Passed ${campaignTitle || 'Assessment'} — Next Round: ${promotedHiringTest.campaignTitle}`;
      headline = `You Passed! Your Hiring Round Is Scheduled`;
      bodyIntro = `Congratulations! You passed ${driveRef}${roleRef}. Based on your performance, HR has officially advanced you to the next stage: "${promotedHiringTest.campaignTitle}" (${promotedHiringTest.role}). Use the personal passcode and launch link below to start your scheduled Hiring Assessment.`;
    } else if (isPositive) {
      subject = `Congratulations! You Passed — ${campaignTitle || 'OMNI-CHECK Assessment'}`;
      headline = `Assessment Result: Passed`;
      bodyIntro = `Congratulations! Following HR review of your technical assessment under ${driveRef}${roleRef}, you have passed this round (${hrDecision}). Our team will follow up shortly with your next-round schedule.`;
    } else if (isNegative) {
      subject = `Assessment Result Update — ${campaignTitle || 'OMNI-CHECK'}`;
      headline = `Assessment Result: Not Qualified`;
      bodyIntro = `Thank you for completing ${driveRef}${roleRef}. After careful review of your assessment score and performance, you did not qualify in this round (${hrDecision}). We appreciate your effort and encourage you to participate in upcoming drives.`;
    } else {
      subject = `Assessment Status Update — ${hrDecision} (${campaignTitle || 'OMNI-CHECK'})`;
      headline = `Assessment Status: ${hrDecision}`;
      bodyIntro = `Thank you for completing ${driveRef}${roleRef}. Your assessment result is currently marked as ${hrDecision}, and our team will notify you promptly with any further updates.`;
    }
  } else if (normMode === 'retention') {
    if (isNegative) {
      subject = `Important Employment & Retention Status Notice — ${campaignTitle || 'OMNI-CHECK'}`;
      headline = `Employment Status Notice: Separation / Exit Initiated`;
      bodyIntro = `Following completion and HR review of ${driveRef}${roleRef}, HR has updated your employment status to: ${hrDecision}. Please review the HR remarks below carefully; People Operations will contact you directly with transition timelines and next steps.`;
    } else {
      subject = `Employment & Retention Status Confirmed — ${campaignTitle || 'OMNI-CHECK'}`;
      headline = `Confirmed: Continuing in Your Role (${hrDecision})`;
      bodyIntro = `Thank you for completing ${driveRef}${roleRef}. HR has confirmed that you will continue working with the organization under the finalized status: ${hrDecision}. Please review HR's remarks and action plan below.`;
    }
  } else if (normMode === 'layoff') {
    if (isNegative) {
      subject = `Important Workforce Restructuring Notice — ${campaignTitle || 'OMNI-CHECK'}`;
      headline = `Workforce Restructuring Notice: Role Impacted`;
      bodyIntro = `Following the workforce restructuring review under ${driveRef}${roleRef}, we regret to inform you that your role has been impacted (${hrDecision}) and you will not be continuing in this position. HR will reach out directly to guide you through severance, transition support, and offboarding timelines.`;
    } else if (/reassign|redeploy/i.test(normDecision)) {
      subject = `Workforce Alignment Update — Continuing via Internal Reassignment (${campaignTitle || 'OMNI-CHECK'})`;
      headline = `Continuing With Company — Internal Reassignment`;
      bodyIntro = `Following ${driveRef}${roleRef}, HR has confirmed that you can continue working with the organization via internal reassignment / redeployment (${hrDecision}). HR will schedule a meeting with you shortly to finalize your new team placement.`;
    } else {
      subject = `Workforce Alignment Confirmed — Position Retained (${campaignTitle || 'OMNI-CHECK'})`;
      headline = `Position Retained — Continuing in Your Role`;
      bodyIntro = `Following completion of ${driveRef}${roleRef}, HR and leadership have confirmed that your position is retained and you will continue working in your role (${hrDecision}). Thank you for your continued dedication and impact.`;
    }
  }

  const remarksClean = String(hrRemarks || '').trim();
  const workStatusLine = workStatusDecision ? `Employment Continuation Status: ${workStatusDecision}` : null;

  const textBody = [
    `Hello ${candidateName || 'Candidate'},`,
    '',
    bodyIntro,
    '',
    `Official HR Decision: ${hrDecision}`,
    workStatusLine,
    campaignTitle ? `Completed Drive: ${campaignTitle}` : null,
    role ? `Role: ${role}` : null,
    promotedHiringTest
      ? [
          '',
          `--- NEXT STAGE: SCHEDULED HIRING DRIVE ---`,
          `Hiring Drive: ${promotedHiringTest.campaignTitle}`,
          `Assigned Role: ${promotedHiringTest.role}`,
          `Personal Hiring Passcode: ${promotedHiringTest.passcode}`,
          `Direct Launch Link: ${promotedHiringTest.testLink}`,
          promotedHiringTest.instructions ? `Hiring Instructions: ${promotedHiringTest.instructions}` : null,
        ]
          .filter(Boolean)
          .join('\n')
      : null,
    remarksClean ? `\nHR Message & Next Steps:\n${remarksClean}` : null,
    '',
    'Regards,',
    'HR Team • OMNI-CHECK',
  ]
    .filter(Boolean)
    .join('\n');

  const promotedHtmlBlock = promotedHiringTest
    ? `
              <div style="margin:22px 0;padding:20px;border-radius:16px;background:#ECFDF5;border:1.5px solid #A7F3D0;">
                <div style="font-family:Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.16em;color:#065F46;text-transform:uppercase;">
                  NEXT STAGE SCHEDULED • HIRING MODE DRIVE
                </div>
                <div style="margin-top:6px;font-size:18px;font-weight:800;color:#141311;">
                  ${escapeHtml(promotedHiringTest.campaignTitle)}
                </div>
                <div style="margin-top:4px;font-size:12px;color:#57534E;">
                  Assigned Role: <strong style="color:#141311;">${escapeHtml(promotedHiringTest.role)}</strong>
                </div>
                <div style="margin:14px 0;padding:12px 16px;border-radius:12px;background:#FFFFFF;border:1px dashed #059669;text-align:center;">
                  <div style="font-family:Consolas,monospace;font-size:10px;color:#57534E;text-transform:uppercase;letter-spacing:0.14em;">
                    PERSONAL HIRING PASSCODE
                  </div>
                  <div style="margin-top:4px;font-family:Consolas,monospace;font-size:22px;font-weight:800;letter-spacing:0.18em;color:#065F46;">
                    ${escapeHtml(promotedHiringTest.passcode)}
                  </div>
                </div>
                ${
                  promotedHiringTest.instructions
                    ? `<div style="margin:10px 0 14px;font-size:12px;line-height:1.55;color:#292524;"><strong>HR Instructions:</strong> ${escapeHtml(promotedHiringTest.instructions)}</div>`
                    : ''
                }
                <div style="text-align:center;">
                  <a href="${escapeHtml(promotedHiringTest.testLink)}" style="display:inline-block;padding:12px 24px;border-radius:12px;background:#059669;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;">
                    Launch My Hiring Assessment →
                  </a>
                </div>
              </div>`
    : '';

  const htmlBody = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#FAF9F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#141311;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;background:#FAF9F6;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#FFFFFF;border:1px solid #E7E4DC;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="height:6px;background:${accentColor};"></td>
          </tr>
          <tr>
            <td style="padding:32px 32px 24px;">
              <div style="font-family:Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.14em;color:${accentColor};text-transform:uppercase;">
                OMNI-CHECK • OFFICIAL HR RESULT DECLARATION
              </div>
              <h1 style="margin:10px 0 12px;font-size:23px;line-height:1.25;color:#141311;">
                ${escapeHtml(headline)}
              </h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#57534E;">
                Hello <strong style="color:#141311;">${escapeHtml(candidateName || 'Candidate')}</strong>,<br/><br/>
                ${escapeHtml(bodyIntro)}
              </p>

              <div style="margin:20px 0;padding:18px 20px;border-radius:14px;background:${badgeBg};border:1.5px solid ${badgeBorder};text-align:center;">
                <div style="font-family:Consolas,monospace;font-size:10px;font-weight:700;letter-spacing:0.16em;color:${badgeText};text-transform:uppercase;">
                  DECLARED OUTCOME
                </div>
                <div style="margin-top:6px;font-size:20px;font-weight:800;color:${badgeText};">
                  ${escapeHtml(hrDecision)}
                </div>
                ${workStatusDecision ? `<div style="margin-top:6px;font-family:Consolas,monospace;font-size:11px;font-weight:700;color:${badgeText};">${escapeHtml(workStatusDecision)}</div>` : ''}
                ${campaignTitle ? `<div style="margin-top:6px;font-size:12px;color:#57534E;">Drive: <strong>${escapeHtml(campaignTitle)}</strong>${role ? ` • ${escapeHtml(role)}` : ''}</div>` : ''}
              </div>

              ${promotedHtmlBlock}

              ${remarksClean ? `<div style="margin:18px 0 0;padding:14px 16px;border-radius:12px;background:#FAF9F6;border:1px solid #E7E4DC;font-size:13px;line-height:1.6;color:#292524;"><strong>HR Message &amp; Next Steps:</strong><br/>${escapeHtml(remarksClean).replace(/\n/g, '<br/>')}</div>` : ''}

              <p style="margin:22px 0 0;font-size:13px;color:#57534E;">
                Best regards,<br/>
                <strong style="color:#141311;">HR Governance Team • OMNI-CHECK</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 32px;background:#FAF9F6;border-top:1px solid #E7E4DC;font-size:11px;color:#78716C;text-align:center;">
              &copy; ${new Date().getFullYear()} OMNI-CHECK. Official Result Notification.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return { subject, textBody, htmlBody };
}

async function sendCandidateResultEmail({
  toEmail,
  candidateName,
  campaignTitle = '',
  role = '',
  mode = 'hiring',
  hrDecision,
  workStatusDecision = '',
  hrRemarks = '',
  promotedHiringTest = null,
}) {
  const { subject, textBody, htmlBody } = resolveDecisionEmailCopy({
    mode,
    hrDecision,
    workStatusDecision,
    candidateName,
    campaignTitle,
    role,
    hrRemarks,
    promotedHiringTest,
  });

  return dispatchRawEmail({
    to: toEmail,
    subject,
    text: textBody,
    html: htmlBody,
  });
}

module.exports = {
  generateCandidatePasscode,
  buildTestLink,
  sendCandidatePasscodeEmail,
  sendCandidateResultEmail,
};
