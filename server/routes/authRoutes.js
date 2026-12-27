const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

const { ComplianceUsage } = require('../models/schemas');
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
    // Refresh latest Google profile metadata if changed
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

// POST /api/auth/hr-unlock — Verify secret HR_PORTAL_PASSCODE stored only in server .env
router.post('/hr-unlock', (req, res) => {
  const configuredPasscode = (process.env.HR_PORTAL_PASSCODE || '').trim();
  if (!configuredPasscode) {
    return res.status(503).json({
      error: 'HR_PASSCODE_NOT_CONFIGURED',
      message: 'HR Portal passcode is not configured on the server yet. Set HR_PORTAL_PASSCODE in environment variables.',
    });
  }

  const submitted = String(req.body?.passcode || '').trim();
  if (!submitted || !safeCompareSecret(submitted, configuredPasscode)) {
    return res.status(401).json({
      error: 'INVALID_HR_PASSCODE',
      message: 'Incorrect HR Portal passcode. Contact the owner via Call, Mail, or WhatsApp to request access.',
    });
  }

  const token = signToken(
    {
      scope: 'hr_admin',
      role: 'hr_admin',
      name: 'HR Portal Admin',
      email: 'hr-admin@omnicheck.ai',
    },
    60 * 60 * 12 // 12 hours
  );

  return res.json({
    success: true,
    token,
    user: {
      name: 'HR Portal Admin',
      email: 'hr-admin@omnicheck.ai',
      role: 'hr_admin',
      roleLabel: 'HR Portal Admin',
    },
  });
});

// GET /api/auth/session — Validate active Google & HR tokens and return current compliance quota
router.get('/session', attachAuthContext, async (req, res) => {
  try {
    let quota = null;
    if (req.hrAdmin) {
      quota = buildQuotaSnapshot(null, true);
    } else if (req.complianceUser?.email) {
      const list = await ComplianceUsage.find({ email: normalizeEmail(req.complianceUser.email) });
      quota = buildQuotaSnapshot(list[0] || null, false);
    }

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
            roleLabel: 'HR Portal Admin',
          }
        : null,
      config: {
        googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim() || null,
        hrPasscodeConfigured: Boolean((process.env.HR_PORTAL_PASSCODE || '').trim()),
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
