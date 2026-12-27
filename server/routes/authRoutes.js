const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

const { ComplianceUsage, CandidateInvite } = require('../models/schemas');
const { signToken, safeCompareSecret } = require('../utils/authToken');
const { attachAuthContext } = require('../middleware/authMiddleware');

const FREE_COMPLIANCE_LIMIT = 1;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function buildQuotaSnapshot(usageRecord, isHrAdmin = false) {
  if (isHrAdmin) {
    return {
      used: usageRecord?.usageCount || 0,
      limit: null,
      remaining: null,
      canRun: true,
      unlimited: true,
      isPaid: true,
    };
  }
  const used = Number(usageRecord?.usageCount || 0);
  const limit = Number(usageRecord?.maxFreeRuns || FREE_COMPLIANCE_LIMIT);
  const isPaid = Boolean(usageRecord?.isPaid);
  const remaining = isPaid ? null : Math.max(0, limit - used);
  return {
    used,
    limit,
    remaining,
    canRun: isPaid || used < limit,
    unlimited: isPaid,
    isPaid,
  };
}

async function getOrCreateUsage(profile) {
  const email = normalizeEmail(profile.email);
  const existingList = await ComplianceUsage.find({ email });
  if (existingList && existingList.length > 0) {
    const existing = existingList[0];
    if (profile.name && profile.name !== existing.name) {
      return await ComplianceUsage.findByIdAndUpdate(existing._id || existing.id, {
        name: profile.name,
        picture: profile.picture || existing.picture,
        googleSub: profile.sub || existing.googleSub,
      });
    }
    return existing;
  }

  return await ComplianceUsage.create({
    googleSub: profile.sub || '',
    email,
    name: profile.name || email.split('@')[0],
    picture: profile.picture || '',
    usageCount: 0,
    maxFreeRuns: FREE_COMPLIANCE_LIMIT,
    isPaid: false,
    investigationIds: [],
  });
}

async function verifyGoogleCredentials({ credential, accessToken }) {
  const expectedClientId = (process.env.GOOGLE_CLIENT_ID || '').trim();

  if (credential) {
    const resp = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );
    const data = await resp.json();
    if (!resp.ok || !data.email) {
      throw new Error(data.error_description || 'Invalid Google ID token.');
    }
    if (expectedClientId && data.aud !== expectedClientId) {
      throw new Error('Google token audience does not match this application.');
    }
    if (data.email_verified !== 'true' && data.email_verified !== true) {
      throw new Error('Google account email is not verified.');
    }
    return {
      sub: data.sub,
      email: normalizeEmail(data.email),
      name: data.name || data.given_name || data.email.split('@')[0],
      picture: data.picture || '',
    };
  }

  if (accessToken) {
    const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await resp.json();
    if (!resp.ok || !data.email) {
      throw new Error('Invalid Google OAuth access token.');
    }
    if (data.email_verified === false) {
      throw new Error('Google account email is not verified.');
    }
    return {
      sub: data.sub,
      email: normalizeEmail(data.email),
      name: data.name || data.given_name || data.email.split('@')[0],
      picture: data.picture || '',
    };
  }

  throw new Error('Google credential is required.');
}

// POST /api/auth/google — Verify Google Sign-In and issue compliance user token
router.post('/google', async (req, res) => {
  try {
    const { credential, accessToken } = req.body || {};
    const profile = await verifyGoogleCredentials({ credential, accessToken });
    const usage = await getOrCreateUsage(profile);

    const token = signToken(
      {
        scope: 'compliance_user',
        sub: profile.sub,
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
      },
      60 * 60 * 24 * 7 // 7 days
    );

    return res.json({
      success: true,
      token,
      user: {
        sub: profile.sub,
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        role: 'compliance_user',
        roleLabel: 'Open-Source Compliance',
      },
      quota: buildQuotaSnapshot(usage, false),
    });
  } catch (err) {
    console.warn('[Auth/Google] Verification failed:', err.message);
    return res.status(401).json({
      error: 'GOOGLE_AUTH_FAILED',
      message: err.message || 'Could not verify Google account.',
    });
  }
});

// Unified Dual-Passcode Handler (Zero Clashes + Strict Email-to-Passcode Candidate Binding):
// 1. HR_PORTAL_PASSCODE -> scope: 'hr_admin' -> HR works only (/hr?view=launch)
// 2. Scheduled CandidateInvite passcode + EXACT registered candidate email -> scope: 'candidate' -> Candidate Portal (/candidate)
//    - If entered with a DIFFERENT email than the invite's registered candidateEmail -> strictly rejected (never exposes another candidate's test!)
//    - Allows completed / result-declared candidates to sign back in to inspect My Tests & Results
// 3. Optional static CANDIDATE_PORTAL_PASSCODE fallback (requires valid email; shows only tests belonging to that email)
async function handlePortalUnlock(req, res) {
  try {
    const submitted = String(req.body?.passcode || '').trim();
    const submittedEmail = normalizeEmail(req.body?.email || '');

    if (!submitted) {
      return res.status(400).json({
        error: 'PASSCODE_REQUIRED',
        message: 'Please enter the passcode sent by HR.',
      });
    }

    const configuredHrPasscode = (process.env.HR_PORTAL_PASSCODE || '').trim();
    const configuredCandidatePasscode = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim();

    // 1. Check HR Passcode first
    if (configuredHrPasscode && safeCompareSecret(submitted, configuredHrPasscode)) {
      const token = signToken(
        {
          scope: 'hr_admin',
          role: 'hr_admin',
          name: 'HR Admin',
          email: 'hr-admin@omnicheck.ai',
        },
        60 * 60 * 12 // 12 hours
      );

      return res.json({
        success: true,
        portal: 'hr',
        redirectTo: '/hr?view=launch',
        token,
        user: {
          name: 'HR Admin',
          email: 'hr-admin@omnicheck.ai',
          role: 'hr_admin',
          roleLabel: 'HR Admin',
        },
      });
    }

    // For Candidate Portal access, registered email is strictly mandatory
    if (!submittedEmail || !submittedEmail.includes('@')) {
      return res.status(400).json({
        error: 'CANDIDATE_EMAIL_REQUIRED',
        message: 'Please enter the email address registered for your test along with your HR passcode.',
      });
    }

    // 2. Check scheduled per-candidate passcodes from DB (case-insensitive normalized)
    const normalizedCode = submitted.toUpperCase();
    const allInvites = await CandidateInvite.find();
    const matchedInvite = (allInvites || []).find(
      (inv) =>
        inv.passcode &&
        String(inv.passcode).trim().toUpperCase() === normalizedCode
    );

    if (matchedInvite) {
      if (matchedInvite.status === 'Revoked') {
        return res.status(401).json({
          error: 'PASSCODE_REVOKED',
          message: 'This passcode has been revoked by HR. Please contact your recruiter.',
        });
      }

      // STRICT IDENTITY CHECK: Registered email MUST match the invite's candidateEmail
      const registeredEmail = normalizeEmail(matchedInvite.candidateEmail);
      if (!registeredEmail || registeredEmail !== submittedEmail) {
        return res.status(403).json({
          error: 'EMAIL_MISMATCH',
          message:
            'No scheduled test found for this email address and passcode. Please sign in with the exact email registered by HR.',
        });
      }

      const inviteId = matchedInvite._id || matchedInvite.id;
      const isAlreadyFinished =
        matchedInvite.status === 'Completed' || matchedInvite.status === 'Result Declared';

      const portalType = matchedInvite.portalType === 'interview' ? 'interview' : 'assessment';
      const redirectTo = isAlreadyFinished ? '/candidate?tab=history' : '/candidate?tab=upcoming';

      const candidatePayload = {
        scope: 'candidate',
        role: 'candidate',
        inviteId: String(inviteId),
        campaignId: matchedInvite.campaignId || '',
        campaignTitle: matchedInvite.campaignTitle || '',
        candidateId: matchedInvite.candidateId || '',
        employeeId: matchedInvite.employeeId || `CAND-${String(inviteId).slice(-6).toUpperCase()}`,
        name: matchedInvite.candidateName || 'Candidate',
        email: registeredEmail,
        targetRole: matchedInvite.role || 'Software Engineer',
        allowedRoles: Array.isArray(matchedInvite.allowedRoles) ? matchedInvite.allowedRoles : [],
        instructions: matchedInvite.notes || '',
        portalType,
        mode: matchedInvite.mode || 'hiring',
        scheduledFor: matchedInvite.scheduledFor || '',
      };

      const token = signToken(candidatePayload, 60 * 60 * 8); // 8 hours

      return res.json({
        success: true,
        portal: 'candidate',
        redirectTo,
        token,
        user: {
          ...candidatePayload,
          roleLabel: 'Candidate Portal',
        },
      });
    }

    // 3. Check optional static CANDIDATE_PORTAL_PASSCODE fallback (scoped strictly to submittedEmail)
    if (
      configuredCandidatePasscode &&
      safeCompareSecret(submitted, configuredCandidatePasscode)
    ) {
      const candidatePayload = {
        scope: 'candidate',
        role: 'candidate',
        inviteId: '',
        campaignId: '',
        campaignTitle: '',
        candidateId: '',
        employeeId: '',
        name: submittedEmail.split('@')[0],
        email: submittedEmail,
        targetRole: '',
        allowedRoles: [],
        instructions: '',
        portalType: 'assessment',
        mode: '',
        scheduledFor: '',
      };
      const token = signToken(candidatePayload, 60 * 60 * 8);
      return res.json({
        success: true,
        portal: 'candidate',
        redirectTo: '/candidate?tab=upcoming',
        token,
        user: {
          ...candidatePayload,
          roleLabel: 'Candidate Portal',
        },
      });
    }

    return res.status(401).json({
      error: 'INVALID_PASSCODE',
      message: 'Invalid email or passcode. Please check the invitation email sent by HR.',
    });
  } catch (err) {
    console.error('[Auth/PortalUnlock] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
}

router.post('/portal-unlock', handlePortalUnlock);
router.post('/hr-unlock', handlePortalUnlock);

// GET /api/auth/session — Validate active Google, HR, and Candidate tokens
router.get('/session', attachAuthContext, async (req, res) => {
  try {
    let quota = null;
    if (req.hrAdmin) {
      quota = buildQuotaSnapshot(null, true);
    } else if (req.complianceUser?.email) {
      const list = await ComplianceUsage.find({ email: normalizeEmail(req.complianceUser.email) });
      quota = buildQuotaSnapshot(list[0] || null, false);
    }

    const emailConfigured = Boolean(
      (process.env.RESEND_API_KEY || '').trim() ||
        ((process.env.SMTP_USER || '').trim() && (process.env.SMTP_PASS || '').trim())
    );

    return res.json({
      complianceAuthenticated: Boolean(req.complianceUser),
      complianceUser: req.complianceUser
        ? {
            sub: req.complianceUser.sub,
            email: req.complianceUser.email,
            name: req.complianceUser.name,
            picture: req.complianceUser.picture,
            role: 'compliance_user',
            roleLabel: 'Open-Source Compliance',
          }
        : null,
      complianceQuota: quota,
      hrAuthenticated: Boolean(req.hrAdmin),
      hrUser: req.hrAdmin
        ? {
            name: req.hrAdmin.name,
            email: req.hrAdmin.email,
            role: 'hr_admin',
            roleLabel: 'HR Admin',
          }
        : null,
      candidateAuthenticated: Boolean(req.candidateUser),
      candidateUser: req.candidateUser
        ? {
            inviteId: req.candidateUser.inviteId || '',
            campaignId: req.candidateUser.campaignId || '',
            campaignTitle: req.candidateUser.campaignTitle || '',
            candidateId: req.candidateUser.candidateId || '',
            employeeId: req.candidateUser.employeeId || '',
            name: req.candidateUser.name || 'Candidate',
            email: req.candidateUser.email || '',
            targetRole: req.candidateUser.targetRole || '',
            allowedRoles: req.candidateUser.allowedRoles || [],
            instructions: req.candidateUser.instructions || '',
            portalType: req.candidateUser.portalType || 'assessment',
            mode: req.candidateUser.mode || '',
            scheduledFor: req.candidateUser.scheduledFor || '',
            role: 'candidate',
            roleLabel:
              req.candidateUser.portalType === 'interview'
                ? 'Candidate Interview'
                : 'Candidate Assessment',
          }
        : null,
      config: {
        googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim() || null,
        hrPasscodeConfigured: Boolean((process.env.HR_PORTAL_PASSCODE || '').trim()),
        candidatePasscodeConfigured: Boolean((process.env.CANDIDATE_PORTAL_PASSCODE || '').trim()),
        emailConfigured,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
module.exports.buildQuotaSnapshot = buildQuotaSnapshot;
module.exports.getOrCreateUsage = getOrCreateUsage;
module.exports.FREE_COMPLIANCE_LIMIT = FREE_COMPLIANCE_LIMIT;
