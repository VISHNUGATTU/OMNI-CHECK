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

// POST /api/auth/candidate-google — Verify Google OAuth and sign candidate into User/Candidate Portal
// Shows all existing, upcoming, and past tests registered to this verified Google email.
// Launching any live test still strictly requires entering the per-test passcode sent via email!
router.post('/candidate-google', async (req, res) => {
  try {
    const { credential, accessToken } = req.body || {};
    const profile = await verifyGoogleCredentials({ credential, accessToken });

    // Indexed lookup of tests scheduled for this verified Google email
    let emailInvites = await CandidateInvite.find({ candidateEmail: profile.email });
    if (!emailInvites || emailInvites.length === 0) {
      const allFallback = await CandidateInvite.find();
      emailInvites = (allFallback || []).filter(
        (inv) => normalizeEmail(inv.candidateEmail) === profile.email
      );
    }
    const nonRevoked = (emailInvites || []).filter((inv) => inv.status !== 'Revoked');
    const hasUpcoming = nonRevoked.some(
      (inv) => inv.status === 'Scheduled' || inv.status === 'Active'
    );

    const candidatePayload = {
      scope: 'candidate',
      role: 'candidate',
      authMethod: 'google_oauth',
      sub: profile.sub || '',
      name: profile.name || profile.email.split('@')[0],
      email: profile.email,
      picture: profile.picture || '',
      inviteId: '',
      passcodeVerified: false,
    };

    const token = signToken(candidatePayload, 60 * 60 * 12); // 12 hours

    return res.json({
      success: true,
      step: 'unlocked',
      portal: 'candidate',
      redirectTo: hasUpcoming ? '/candidate?tab=upcoming' : '/candidate?tab=upcoming',
      token,
      user: {
        ...candidatePayload,
        roleLabel: 'Candidate Portal',
      },
      summary: {
        totalTests: nonRevoked.length,
        upcomingTests: nonRevoked.filter(
          (i) => i.status === 'Scheduled' || i.status === 'Active'
        ).length,
        pastTests: nonRevoked.filter(
          (i) => i.status === 'Completed' || i.status === 'Result Declared'
        ).length,
      },
    });
  } catch (err) {
    console.warn('[Auth/CandidateGoogle] Verification failed:', err.message);
    return res.status(401).json({
      error: 'GOOGLE_AUTH_FAILED',
      message: err.message || 'Could not verify Google account.',
    });
  }
});

// Strict 2-Step Portal Verification (Zero Clashes, Zero Guest Access):
// Step 1 (passcode only):
//   - HR_PORTAL_PASSCODE -> immediately unlocks HR Command Centre (/hr?view=launch)
//   - Valid non-revoked CandidateInvite passcode -> returns { step: 'require_email' } (no PII leaked)
//   - Invalid/revoked passcode -> 401
// Step 2 (passcode + registered email):
//   - Verifies email strictly matches the HR-scheduled CandidateInvite (or has >= 1 scheduled/completed test)
//   - Option A: Candidates with completed/declared tests can log back in to view My Tests & Results (cannot retake)
//   - Any user without a matching HR-scheduled test is strictly blocked (403)
async function handlePortalUnlock(req, res) {
  try {
    const submitted = String(req.body?.passcode || '').trim();
    const submittedEmail = normalizeEmail(req.body?.email || '');
    const hrOnlyMode = String(req.body?.portalMode || '').toLowerCase() === 'hr' || req.path === '/hr-unlock';

    if (!submitted) {
      return res.status(400).json({
        error: 'PASSCODE_REQUIRED',
        message: hrOnlyMode
          ? 'Please enter the HR Portal password.'
          : 'Please enter your access passcode.',
      });
    }

    const configuredHrPasscode = (process.env.HR_PORTAL_PASSCODE || '').trim();
    const configuredCandidatePasscode = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim();

    // 1. HR Passcode -> instant HR Command Centre access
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
        step: 'unlocked',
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

    // If explicitly signing into HR Portal, NEVER fall through to candidate passcodes
    if (hrOnlyMode) {
      return res.status(401).json({
        error: 'INVALID_HR_PASSCODE',
        message: 'Invalid HR Portal password. Please enter the authorized HR passcode.',
      });
    }

    // 2. Indexed lookup for per-candidate passcode (avoids full 10k-row scans during concurrent exam logins!)
    const normalizedCode = submitted.toUpperCase();
    let codeMatches = await CandidateInvite.find({ passcode: normalizedCode });
    if ((!codeMatches || codeMatches.length === 0) && submitted !== normalizedCode) {
      codeMatches = await CandidateInvite.find({ passcode: submitted });
    }
    const matchedInvite = (codeMatches || []).find(
      (inv) =>
        inv.passcode &&
        String(inv.passcode).trim().toUpperCase() === normalizedCode
    );

    const isStaticCandidateCode =
      Boolean(configuredCandidatePasscode) &&
      safeCompareSecret(submitted, configuredCandidatePasscode);

    if (!matchedInvite && !isStaticCandidateCode) {
      return res.status(401).json({
        error: 'INVALID_PASSCODE',
        message: 'Invalid passcode. Please check the passcode sent by HR.',
      });
    }

    if (matchedInvite && matchedInvite.status === 'Revoked') {
      return res.status(401).json({
        error: 'PASSCODE_REVOKED',
        message: 'This passcode has been revoked by HR. Please contact your recruiter.',
      });
    }

    // STEP 1 RESPONSE: Passcode is valid -> prompt candidate to confirm their registered email (no PII revealed)
    if (!submittedEmail) {
      return res.json({
        success: true,
        step: 'require_email',
        portal: 'candidate',
        message: 'Passcode verified. Please enter the email address registered by HR for your test.',
      });
    }

    if (!submittedEmail.includes('@')) {
      return res.status(400).json({
        error: 'INVALID_EMAIL',
        message: 'Please enter a valid registered email address.',
      });
    }

    // STEP 2 VERIFICATION: Match registered email strictly against HR-scheduled invites
    if (matchedInvite) {
      const registeredEmail = normalizeEmail(matchedInvite.candidateEmail);
      if (!registeredEmail || registeredEmail !== submittedEmail) {
        return res.status(403).json({
          error: 'EMAIL_MISMATCH',
          message:
            'This email is not registered for this passcode. Only the scheduled candidate can access this test.',
        });
      }

      const inviteId = matchedInvite._id || matchedInvite.id;
      const emailRows = (await CandidateInvite.find({ candidateEmail: registeredEmail })) || [matchedInvite];
      const candidateInvites = emailRows.filter(
        (inv) =>
          inv.status !== 'Revoked' &&
          normalizeEmail(inv.candidateEmail) === registeredEmail
      );
      const hasUpcoming = candidateInvites.some(
        (inv) => inv.status === 'Scheduled' || inv.status === 'Active'
      );

      const portalType = matchedInvite.portalType === 'interview' ? 'interview' : 'assessment';
      const redirectTo = hasUpcoming ? '/candidate?tab=upcoming' : '/candidate?tab=history';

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
        phone: matchedInvite.phone || '',
        department: matchedInvite.department || '',
        targetRole: matchedInvite.role || 'Software Engineer',
        allowedRoles: Array.isArray(matchedInvite.allowedRoles) ? matchedInvite.allowedRoles : [],
        instructions: matchedInvite.notes || '',
        portalType,
        mode: matchedInvite.mode || 'hiring',
        scheduledFor: matchedInvite.scheduledFor || '',
        passcodeVerified: true,
      };

      const token = signToken(candidatePayload, 60 * 60 * 8);

      return res.json({
        success: true,
        step: 'unlocked',
        portal: 'candidate',
        redirectTo,
        token,
        user: {
          ...candidatePayload,
          roleLabel: 'Candidate Portal',
        },
      });
    }

    // Static fallback passcode: STILL strictly requires at least 1 HR-scheduled test for this email (indexed query)
    let rawEmailInvites = await CandidateInvite.find({ candidateEmail: submittedEmail });
    if (!rawEmailInvites || rawEmailInvites.length === 0) {
      const allFallback = await CandidateInvite.find();
      rawEmailInvites = (allFallback || []).filter(
        (inv) => normalizeEmail(inv.candidateEmail) === submittedEmail
      );
    }
    const emailInvites = (rawEmailInvites || [])
      .filter(
        (inv) =>
          inv.status !== 'Revoked' &&
          normalizeEmail(inv.candidateEmail) === submittedEmail
      )
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    if (emailInvites.length === 0) {
      return res.status(403).json({
        error: 'NO_SCHEDULED_TEST',
        message:
          'No scheduled or completed tests found for this email address. Only candidates scheduled by HR can enter.',
      });
    }

    const latest = emailInvites[0];
    const hasUpcoming = emailInvites.some(
      (inv) => inv.status === 'Scheduled' || inv.status === 'Active'
    );
    const candidatePayload = {
      scope: 'candidate',
      role: 'candidate',
      inviteId: String(latest._id || latest.id),
      campaignId: latest.campaignId || '',
      campaignTitle: latest.campaignTitle || '',
      candidateId: latest.candidateId || '',
      employeeId: latest.employeeId || '',
      name: latest.candidateName || submittedEmail.split('@')[0],
      email: submittedEmail,
      phone: latest.phone || '',
      department: latest.department || '',
      targetRole: latest.role || '',
      allowedRoles: Array.isArray(latest.allowedRoles) ? latest.allowedRoles : [],
      instructions: latest.notes || '',
      portalType: latest.portalType || 'assessment',
      mode: latest.mode || 'hiring',
      scheduledFor: latest.scheduledFor || '',
    };

    const token = signToken(candidatePayload, 60 * 60 * 8);
    return res.json({
      success: true,
      step: 'unlocked',
      portal: 'candidate',
      redirectTo: hasUpcoming ? '/candidate?tab=upcoming' : '/candidate?tab=history',
      token,
      user: {
        ...candidatePayload,
        roleLabel: 'Candidate Portal',
      },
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
            picture: req.candidateUser.picture || '',
            authMethod: req.candidateUser.authMethod || 'passcode',
            passcodeVerified: Boolean(req.candidateUser.passcodeVerified || req.candidateUser.inviteId),
            targetRole: req.candidateUser.targetRole || '',
            allowedRoles: req.candidateUser.allowedRoles || [],
            instructions: req.candidateUser.instructions || '',
            portalType: req.candidateUser.portalType || 'assessment',
            mode: req.candidateUser.mode || '',
            scheduledFor: req.candidateUser.scheduledFor || '',
            role: 'candidate',
            roleLabel: 'Candidate Portal',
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
