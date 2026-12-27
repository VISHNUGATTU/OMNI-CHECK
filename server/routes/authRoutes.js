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

// Unified Dual-Passcode Handler (Zero Clashes):
// 1. HR_PORTAL_PASSCODE -> scope: 'hr_admin' -> HR works only (/hr)
// 2. Scheduled CandidateInvite passcode (emailed to candidate) -> scope: 'candidate' -> Candidate UI only
// 3. Optional static CANDIDATE_PORTAL_PASSCODE env fallback -> scope: 'candidate' -> Candidate UI only
async function handlePortalUnlock(req, res) {
  try {
    const submitted = String(req.body?.passcode || '').trim();
    if (!submitted) {
      return res.status(400).json({
        error: 'PASSCODE_REQUIRED',
        message: 'Please enter your passcode to continue.',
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
        redirectTo: '/hr',
        token,
        user: {
          name: 'HR Admin',
          email: 'hr-admin@omnicheck.ai',
          role: 'hr_admin',
          roleLabel: 'HR Admin',
        },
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
          message: 'This candidate passcode has been revoked by HR. Please contact your recruiter.',
        });
      }
      if (matchedInvite.status === 'Completed' || matchedInvite.status === 'Result Declared') {
        return res.status(401).json({
          error: 'ASSESSMENT_ALREADY_COMPLETED',
          message:
            matchedInvite.status === 'Result Declared'
              ? 'This assessment is complete and HR has already declared the final result (check your email).'
              : 'This scheduled assessment has already been completed and submitted to HR.',
        });
      }

      const inviteId = matchedInvite._id || matchedInvite.id;
      await CandidateInvite.findByIdAndUpdate(inviteId, {
        status: 'Active',
        usedAt: new Date().toISOString(),
      });

      const portalType = matchedInvite.portalType === 'interview' ? 'interview' : 'assessment';
      const redirectTo =
        portalType === 'interview' && matchedInvite.candidateId
          ? `/interview/${matchedInvite.candidateId}`
          : `/employee${matchedInvite.mode ? `?mode=${encodeURIComponent(matchedInvite.mode)}` : ''}`;

      const candidatePayload = {
        scope: 'candidate',
        role: 'candidate',
        inviteId: String(inviteId),
        campaignId: matchedInvite.campaignId || '',
        campaignTitle: matchedInvite.campaignTitle || '',
        candidateId: matchedInvite.candidateId || '',
        employeeId: matchedInvite.employeeId || `CAND-${String(inviteId).slice(-6).toUpperCase()}`,
        name: matchedInvite.candidateName || 'Candidate',
        email: matchedInvite.candidateEmail || '',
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
          roleLabel: portalType === 'interview' ? 'Candidate Interview' : 'Candidate Assessment',
        },
      });
    }

    // 3. Check optional static CANDIDATE_PORTAL_PASSCODE fallback
    if (
      configuredCandidatePasscode &&
      safeCompareSecret(submitted, configuredCandidatePasscode)
    ) {
      const candidatePayload = {
        scope: 'candidate',
        role: 'candidate',
        inviteId: '',
        candidateId: '',
        employeeId: '',
        name: 'Candidate',
        email: '',
        targetRole: '',
        portalType: 'assessment',
        mode: '',
        scheduledFor: '',
      };
      const token = signToken(candidatePayload, 60 * 60 * 8);
      return res.json({
        success: true,
        portal: 'candidate',
        redirectTo: '/employee',
        token,
        user: {
          ...candidatePayload,
          roleLabel: 'Candidate Assessment',
        },
      });
    }

    return res.status(401).json({
      error: 'INVALID_PASSCODE',
      message: 'Invalid passcode. Please check the passcode sent to your email or contact the administrator.',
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
