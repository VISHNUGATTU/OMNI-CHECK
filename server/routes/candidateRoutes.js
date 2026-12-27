const express = require('express');
const router = express.Router();

const { CandidateInvite } = require('../models/schemas');
const { requireCandidateAuth } = require('../middleware/authMiddleware');
const { signToken, safeCompareSecret } = require('../utils/authToken');

function normalizeEmail(val) {
  return String(val || '').trim().toLowerCase();
}

function sanitizeInviteForCandidate(inv) {
  const isDeclared = inv.status === 'Result Declared';
  return {
    id: String(inv._id || inv.id),
    campaignId: inv.campaignId || '',
    campaignTitle: inv.campaignTitle || `${(inv.mode || 'hiring').toUpperCase()} Assessment`,
    candidateName: inv.candidateName || '',
    candidateEmail: inv.candidateEmail || '',
    employeeId: inv.employeeId || '',
    role: inv.role || 'Software Engineer',
    allowedRoles: Array.isArray(inv.allowedRoles) ? inv.allowedRoles : [],
    portalType: inv.portalType || 'assessment',
    candidateId: inv.candidateId || '',
    mode: inv.mode || 'hiring',
    scheduledFor: inv.scheduledFor || '',
    instructions: inv.notes || '',
    totalQuestions: Array.isArray(inv.dispersedTopics) ? inv.dispersedTopics.length : 8,
    status: inv.status || 'Scheduled',
    // Strictly hide internal HR AI scores/PDFs; show ONLY official declared HR results + MCQ accuracy
    codingMcqScore: inv.status === 'Completed' || isDeclared ? inv.codingMcqScore || '' : '',
    overallScore: isDeclared && typeof inv.overallScore === 'number' ? inv.overallScore : null,
    hrDecision: isDeclared ? inv.hrDecision || '' : '',
    workStatusDecision: isDeclared ? inv.workStatusDecision || '' : '',
    promotedToCampaignTitle: isDeclared ? inv.promotedToCampaignTitle || '' : '',
    hrRemarks: isDeclared ? inv.hrRemarks || '' : '',
    resultDeclaredAt: isDeclared ? inv.resultDeclaredAt || null : null,
    integrityScore: typeof inv.integrityScore === 'number' ? inv.integrityScore : 100,
    proctoringStatus: inv.proctoringStatus || 'Clean',
    proctorAlertCount: Array.isArray(inv.proctoringEvents) ? inv.proctoringEvents.length : 0,
    usedAt: inv.usedAt || null,
    completedAt: inv.completedAt || null,
    createdAt: inv.createdAt || null,
  };
}

// All routes strictly require a verified Candidate session bound to an email
router.use(requireCandidateAuth);

// GET /api/candidate/my-tests — Indexed email lookup (scales cleanly under 10,000+ invites & concurrent users!)
router.get('/my-tests', async (req, res) => {
  try {
    const candidateEmail = normalizeEmail(req.candidateUser.email);
    let matchedInvites = await CandidateInvite.find({ candidateEmail });
    if (!matchedInvites || matchedInvites.length === 0) {
      // Fallback only for any legacy mixed-case email rows
      const allInvites = await CandidateInvite.find();
      matchedInvites = (allInvites || []).filter(
        (inv) => normalizeEmail(inv.candidateEmail) === candidateEmail
      );
    }

    const myInvites = (matchedInvites || [])
      .filter((inv) => inv.status !== 'Revoked')
      .sort((a, b) => {
        const tA = new Date(a.createdAt || 0).getTime();
        const tB = new Date(b.createdAt || 0).getTime();
        return tB - tA; // Latest to oldest
      })
      .map(sanitizeInviteForCandidate);

    const live = myInvites.filter((i) => i.status === 'Active');
    const upcoming = myInvites.filter(
      (i) => i.status === 'Scheduled' || i.status === 'Active'
    );
    const completed = myInvites.filter(
      (i) => i.status === 'Completed' || i.status === 'Result Declared'
    );

    return res.json({
      candidate: {
        name: req.candidateUser.name,
        email: candidateEmail,
        picture: req.candidateUser.picture || '',
      },
      live,
      upcoming,
      completed,
      tests: myInvites,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/candidate/tests/:inviteId/launch — Strictly verifies BOTH email ownership AND the per-test email passcode!
router.post('/tests/:inviteId/launch', async (req, res) => {
  try {
    const candidateEmail = normalizeEmail(req.candidateUser.email);
    const invite = await CandidateInvite.findById(req.params.inviteId);

    if (!invite || normalizeEmail(invite.candidateEmail) !== candidateEmail) {
      return res.status(403).json({
        error: 'FORBIDDEN_TEST_ACCESS',
        message: 'This test is not assigned to your registered Google email address.',
      });
    }

    if (invite.status === 'Revoked') {
      return res.status(400).json({ error: 'This test invite has been revoked by HR.' });
    }
    if (invite.status === 'Completed' || invite.status === 'Result Declared') {
      return res.status(400).json({
        error: 'This assessment has already been submitted and cannot be retaken.',
      });
    }

    // Strict per-test passcode verification (sent via email by HR)
    const submittedPasscode = String(req.body?.passcode || '').trim().toUpperCase();
    const expectedPasscode = String(invite.passcode || '').trim().toUpperCase();
    if (!submittedPasscode) {
      return res.status(400).json({
        error: 'PASSCODE_REQUIRED',
        message: 'Please enter the personal test passcode sent to your email to start this live test.',
      });
    }
    if (!expectedPasscode || !safeCompareSecret(submittedPasscode, expectedPasscode)) {
      return res.status(401).json({
        error: 'INVALID_TEST_PASSCODE',
        message: 'Incorrect passcode. Please enter the exact passcode sent to your email for this test.',
      });
    }

    const inviteId = String(invite._id || invite.id);
    await CandidateInvite.findByIdAndUpdate(inviteId, {
      status: 'Active',
      usedAt: invite.usedAt || new Date().toISOString(),
    });

    const portalType = invite.portalType === 'interview' ? 'interview' : 'assessment';
    const redirectTo =
      portalType === 'interview' && invite.candidateId
        ? `/interview/${invite.candidateId}`
        : `/employee?mode=${encodeURIComponent(invite.mode || 'hiring')}`;

    const refreshedPayload = {
      scope: 'candidate',
      role: 'candidate',
      authMethod: req.candidateUser.authMethod || 'google_oauth',
      passcodeVerified: true,
      picture: req.candidateUser.picture || '',
      inviteId,
      campaignId: invite.campaignId || '',
      campaignTitle: invite.campaignTitle || '',
      candidateId: invite.candidateId || '',
      employeeId: invite.employeeId || `CAND-${inviteId.slice(-6).toUpperCase()}`,
      name: invite.candidateName || req.candidateUser.name || 'Candidate',
      email: candidateEmail,
      phone: invite.phone || '',
      department: invite.department || '',
      targetRole: invite.role || 'Software Engineer',
      allowedRoles: Array.isArray(invite.allowedRoles) ? invite.allowedRoles : [],
      instructions: invite.notes || '',
      portalType,
      mode: invite.mode || 'hiring',
      scheduledFor: invite.scheduledFor || '',
    };

    const token = signToken(refreshedPayload, 60 * 60 * 8);

    return res.json({
      success: true,
      token,
      redirectTo,
      user: {
        ...refreshedPayload,
        roleLabel: 'Candidate Portal',
      },
      test: sanitizeInviteForCandidate({ ...invite, status: 'Active' }),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/candidate/tests/:inviteId/proctor-event — Logs real-time webcam/tab/copy proctoring telemetry
router.post('/tests/:inviteId/proctor-event', async (req, res) => {
  try {
    const candidateEmail = normalizeEmail(req.candidateUser.email);
    const invite = await CandidateInvite.findById(req.params.inviteId);

    if (!invite || normalizeEmail(invite.candidateEmail) !== candidateEmail) {
      return res.status(403).json({ error: 'Unauthorized proctoring session.' });
    }

    const category = String(req.body?.category || 'PROCTOR_ALERT').slice(0, 60);
    const description = String(req.body?.description || 'Proctoring event detected').slice(0, 240);
    const riskWeight = Math.min(25, Math.max(1, Number(req.body?.riskWeight) || 5));

    // Atomic $push prevents lost proctoring alerts when tab-switch + window-blur fire concurrently!
    const eventEntry = {
      category,
      description,
      riskWeight,
      timestamp: new Date().toISOString(),
    };
    const pushedDoc = await CandidateInvite.atomicUpdate(req.params.inviteId, {
      $push: { proctoringEvents: eventEntry },
    });

    const events = Array.isArray(pushedDoc?.proctoringEvents)
      ? pushedDoc.proctoringEvents
      : [...(invite.proctoringEvents || []), eventEntry];
    const totalRisk = events.reduce((acc, ev) => acc + (Number(ev.riskWeight) || 5), 0);
    const integrityScore = Math.max(0, 100 - totalRisk);
    const proctoringStatus =
      integrityScore >= 85 ? 'Clean' : integrityScore >= 60 ? 'Warning' : 'Flagged';

    await CandidateInvite.findByIdAndUpdate(req.params.inviteId, {
      integrityScore,
      proctoringStatus,
    });

    return res.json({
      success: true,
      integrityScore,
      proctoringStatus,
      alertCount: events.length,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
