const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');

const { JobRequirement, CandidateAssessment, CandidateInvite } = require('../models/schemas');
const interviewEngine = require('../services/interviewEngine');
const documentParser = require('../services/documentParser');
const llmService = require('../services/llmService');
const { generateCandidatePasscode, sendCandidatePasscodeEmail } = require('../services/emailService');
const { UPLOADS_DIR, IS_SERVERLESS, ensureDir } = require('../utils/runtimePaths');
const { requireHrAuth, requireCandidateOrHrAuth } = require('../middleware/authMiddleware');
const { MODES, DEFAULT_MODE } = require('../data/modesConfig');

ensureDir(UPLOADS_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(UPLOADS_DIR);
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`);
  }
});

const upload = multer({ storage, limits: { fileSize: 15 * 1024 * 1024 } });

async function allocateUniqueCandidatePasscode() {
  const hrPass = (process.env.HR_PORTAL_PASSCODE || '').trim().toUpperCase();
  const staticCandPass = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim().toUpperCase();
  const existingInvites = await CandidateInvite.find();
  const existingCodes = new Set(
    (existingInvites || []).map((inv) => String(inv.passcode || '').trim().toUpperCase())
  );

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const code = generateCandidatePasscode();
    const upper = code.toUpperCase();
    if (upper !== hrPass && upper !== staticCandPass && !existingCodes.has(upper)) {
      return code;
    }
  }
  return `${generateCandidatePasscode()}-${Date.now().toString().slice(-3)}`;
}

function ensureOwnCandidateAccess(req, res, next) {
  if (req.hrAdmin) return next();
  if (
    req.candidateUser &&
    req.candidateUser.candidateId &&
    String(req.candidateUser.candidateId) !== String(req.params.id)
  ) {
    return res.status(403).json({
      error: 'FORBIDDEN_CANDIDATE_SESSION',
      message: 'Your passcode only grants access to your own scheduled interview.',
    });
  }
  return next();
}

// --- 1. JOB REQUISITIONS (HR ONLY) ---
router.post('/jobs', requireHrAuth, upload.single('jdFile'), async (req, res) => {
  try {
    const { title, department, jdText } = req.body;
    let finalJdText = jdText || '';

    if (req.file) {
      const parsed = await documentParser.parseFile(req.file.path, req.file.originalname);
      finalJdText = parsed.text + '\n' + finalJdText;
      if (IS_SERVERLESS && fs.existsSync(req.file.path)) {
        fs.unlink(req.file.path, () => {});
      }
    }

    if (!title || !finalJdText.trim()) {
      return res.status(400).json({ error: 'Job title and description are required.' });
    }

    const job = await JobRequirement.create({
      title,
      department: department || 'Engineering',
      jdText: finalJdText.trim()
    });

    return res.status(201).json(job);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/jobs', requireHrAuth, async (req, res) => {
  try {
    const jobs = await JobRequirement.find();
    return res.json(jobs);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 2. SCHEDULE CANDIDATE TEST & AUTO-EMAIL UNIQUE PASSCODE (HR ONLY) ---
router.post('/schedule-invite', requireHrAuth, async (req, res) => {
  try {
    const {
      candidateName,
      candidateEmail,
      employeeId,
      role,
      department,
      portalType = 'assessment',
      mode = 'hiring',
      jobId = '',
      scheduledFor = '',
      notes = '',
    } = req.body || {};

    const cleanName = String(candidateName || '').trim();
    const cleanEmail = String(candidateEmail || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({
        error: 'Candidate full name and valid email address are required to dispatch a passcode.',
      });
    }

    const safePortalType = portalType === 'interview' ? 'interview' : 'assessment';
    const safeMode = MODES[mode] ? mode : DEFAULT_MODE;
    const passcode = await allocateUniqueCandidatePasscode();

    let resolvedRole = String(role || '').trim() || 'Software Engineer';
    let jdText = '';
    if (jobId) {
      const job = await JobRequirement.findById(jobId);
      if (job) {
        resolvedRole = job.title || resolvedRole;
        jdText = job.jdText || '';
      }
    }

    let createdCandidate = null;
    if (safePortalType === 'interview') {
      createdCandidate = await CandidateAssessment.create({
        employeeName: cleanName,
        email: cleanEmail,
        jobRoleId: jobId || '',
        jobRoleTitle: resolvedRole,
        department: department || 'Engineering',
        jdText,
        passcode,
        status: 'Scheduled',
        chatHistory: [
          {
            role: 'assistant',
            content: `Hello ${cleanName}. I am your OMNI-CHECK AI Senior Technical Interviewer for the ${resolvedRole} position. Please ensure your microphone and camera are active. Whenever you are ready, say hello to begin our evaluation.`,
          },
        ],
      });
    }

    const emailResult = await sendCandidatePasscodeEmail({
      toEmail: cleanEmail,
      candidateName: cleanName,
      passcode,
      role: resolvedRole,
      portalType: safePortalType,
      mode: safeMode,
      scheduledFor,
      notes,
    });

    const resolvedEmployeeId =
      String(employeeId || '').trim() || `CAND-${Date.now().toString().slice(-5)}`;

    const invite = await CandidateInvite.create({
      passcode,
      candidateName: cleanName,
      candidateEmail: cleanEmail,
      employeeId: resolvedEmployeeId,
      role: resolvedRole,
      department: department || 'Engineering',
      portalType: safePortalType,
      candidateId: createdCandidate ? String(createdCandidate._id || createdCandidate.id) : '',
      jobId: jobId || '',
      mode: safeMode,
      scheduledFor: String(scheduledFor || '').trim(),
      notes: String(notes || '').trim(),
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || '',
      emailError: emailResult.sent ? '' : emailResult.reason || '',
      emailSentAt: emailResult.sent ? new Date().toISOString() : null,
      status: 'Scheduled',
    });

    if (createdCandidate) {
      const candId = createdCandidate._id || createdCandidate.id;
      await CandidateAssessment.findByIdAndUpdate(candId, {
        inviteId: String(invite._id || invite.id),
      });
    }

    return res.status(201).json({
      success: true,
      invite,
      candidate: createdCandidate,
      emailResult,
    });
  } catch (err) {
    console.error('[HR/ScheduleInvite] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

router.get('/invites', requireHrAuth, async (req, res) => {
  try {
    const invites = await CandidateInvite.find();
    return res.json({ invites: invites || [] });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/invites/:id/resend', requireHrAuth, async (req, res) => {
  try {
    const invite = await CandidateInvite.findById(req.params.id);
    if (!invite) {
      return res.status(404).json({ error: 'Scheduled invite not found.' });
    }
    if (invite.status === 'Revoked') {
      return res.status(400).json({ error: 'Cannot resend a revoked passcode.' });
    }

    const emailResult = await sendCandidatePasscodeEmail({
      toEmail: invite.candidateEmail,
      candidateName: invite.candidateName,
      passcode: invite.passcode,
      role: invite.role,
      portalType: invite.portalType,
      mode: invite.mode,
      scheduledFor: invite.scheduledFor,
      notes: invite.notes,
    });

    const updated = await CandidateInvite.findByIdAndUpdate(req.params.id, {
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || invite.emailProvider || '',
      emailError: emailResult.sent ? '' : emailResult.reason || '',
      emailSentAt: emailResult.sent ? new Date().toISOString() : invite.emailSentAt,
    });

    return res.json({
      success: true,
      invite: updated,
      emailResult,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/invites/:id', requireHrAuth, async (req, res) => {
  try {
    const invite = await CandidateInvite.findById(req.params.id);
    if (!invite) {
      return res.status(404).json({ error: 'Scheduled invite not found.' });
    }

    const updated = await CandidateInvite.findByIdAndUpdate(req.params.id, {
      status: 'Revoked',
    });

    return res.json({ success: true, invite: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 3. CANDIDATE ENROLLMENT & RESUME UPLOAD (HR ONLY — AUTO-GENERATES & EMAILS PASSCODE) ---
router.post('/enroll', requireHrAuth, async (req, res) => {
  try {
    const { employeeName, email, jobId, department, scheduledFor, notes } = req.body;
    if (!employeeName) {
      return res.status(400).json({ error: 'Candidate name is required.' });
    }

    let jobRoleTitle = 'Software Engineer';
    let jdText = '';
    if (jobId) {
      const job = await JobRequirement.findById(jobId);
      if (job) {
        jobRoleTitle = job.title;
        jdText = job.jdText;
      }
    }

    const passcode = await allocateUniqueCandidatePasscode();
    const cleanEmail = String(email || '').trim().toLowerCase();

    const candidate = await CandidateAssessment.create({
      employeeName,
      email: cleanEmail,
      jobRoleId: jobId || '',
      jobRoleTitle,
      department: department || 'Engineering',
      jdText,
      passcode,
      status: 'Enrolled',
      chatHistory: [
        {
          role: 'assistant',
          content: `Hello ${employeeName}. I am your OMNI-CHECK AI Senior Technical Interviewer for the ${jobRoleTitle} position. Please ensure your microphone and camera are active. Whenever you are ready, say hello to begin our evaluation.`
        }
      ]
    });

    let emailResult = { sent: false, provider: null, reason: 'No candidate email provided.' };
    if (cleanEmail && cleanEmail.includes('@')) {
      emailResult = await sendCandidatePasscodeEmail({
        toEmail: cleanEmail,
        candidateName: employeeName,
        passcode,
        role: jobRoleTitle,
        portalType: 'interview',
        mode: 'hiring',
        scheduledFor: scheduledFor || '',
        notes: notes || '',
      });
    }

    const candId = String(candidate._id || candidate.id);
    const invite = await CandidateInvite.create({
      passcode,
      candidateName: employeeName,
      candidateEmail: cleanEmail || 'manual-share@omnicheck.local',
      employeeId: `INT-${candId.slice(-6).toUpperCase()}`,
      role: jobRoleTitle,
      department: department || 'Engineering',
      portalType: 'interview',
      candidateId: candId,
      jobId: jobId || '',
      mode: 'hiring',
      scheduledFor: String(scheduledFor || '').trim(),
      notes: String(notes || '').trim(),
      emailSent: Boolean(emailResult.sent),
      emailProvider: emailResult.provider || '',
      emailError: emailResult.sent ? '' : emailResult.reason || '',
      emailSentAt: emailResult.sent ? new Date().toISOString() : null,
      status: 'Scheduled',
    });

    await CandidateAssessment.findByIdAndUpdate(candId, {
      inviteId: String(invite._id || invite.id),
    });

    return res.status(201).json({
      ...candidate,
      passcode,
      inviteId: String(invite._id || invite.id),
      invite,
      emailResult,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/candidates/:id/resume', requireHrAuth, upload.single('resumeFile'), async (req, res) => {
  try {
    const candidate = await CandidateAssessment.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    let finalResumeText = req.body.resumeText || '';
    if (req.file) {
      const parsed = await documentParser.parseFile(req.file.path, req.file.originalname);
      finalResumeText = parsed.text + '\n' + finalResumeText;
      if (IS_SERVERLESS && fs.existsSync(req.file.path)) {
        fs.unlink(req.file.path, () => {});
      }
    }

    const extractionPrompt = `Extract key technical skills and total years of engineering experience from this candidate resume:\n"""${finalResumeText.slice(0, 3000)}"""\nReturn valid JSON: {"skills": ["skill1", "skill2"], "experienceYears": number}`;
    const extractedData = await llmService.generateJSON({
      prompt: extractionPrompt,
      systemPrompt: 'You extract technical skills accurately. Return JSON only.'
    });

    const skills = extractedData?.skills || ['JavaScript', 'Node.js', 'React'];
    const experienceYears = extractedData?.experienceYears || 2;

    const updated = await CandidateAssessment.findByIdAndUpdate(req.params.id, {
      resumeText: finalResumeText.trim(),
      skills,
      experienceYears,
      status: 'Ready for Interview'
    });

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 4. CANDIDATE LIST (HR ONLY) & SINGLE PROFILE (CANDIDATE OR HR) ---
router.get('/candidates', requireHrAuth, async (req, res) => {
  try {
    const candidates = await CandidateAssessment.find();
    return res.json(candidates);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/candidates/:id', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const candidate = await CandidateAssessment.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found.' });
    return res.json(candidate);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 5. INTERACTIVE INTERVIEW TURN (CANDIDATE OR HR) ---
router.post('/candidates/:id/message', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const { userMessage } = req.body;
    const candidate = await CandidateAssessment.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const cleanedText = await interviewEngine.cleanTranscript({
      rawText: userMessage,
      candidate
    });

    const history = candidate.chatHistory || [];
    history.push({ role: 'user', content: cleanedText, timestamp: new Date() });

    const userTurnCount = history.filter(m => m.role === 'user').length;

    const nextQ = await interviewEngine.getNextQuestion({
      candidate,
      chatHistory: history,
      currentTurn: userTurnCount + 1
    });

    history.push({ role: 'assistant', content: nextQ.question, timestamp: new Date() });

    const updated = await CandidateAssessment.findByIdAndUpdate(req.params.id, {
      chatHistory: history,
      status: userTurnCount >= 15 ? 'Completed' : 'In Progress',
      honeypotTriggered: nextQ.isHoneypot || candidate.honeypotTriggered
    });

    return res.json({
      candidate: updated,
      cleanedText,
      reply: nextQ.question,
      milestone: nextQ.milestone,
      turn: userTurnCount + 1
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 6. PROCTORING TELEMETRY (CANDIDATE OR HR) ---
router.post('/candidates/:id/proctor-alert', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const { category, description, riskWeight } = req.body;
    const alert = await interviewEngine.logProctorAlert(req.params.id, {
      category,
      description,
      riskWeight: riskWeight || 5
    });
    return res.json({ success: true, alert });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 7. TRIGGER DEEP EVALUATION & QA REPORT (CANDIDATE OR HR) ---
router.post('/candidates/:id/evaluate', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const evaluated = await interviewEngine.evaluateCandidate(req.params.id);
    const inviteId = req.candidateUser?.inviteId || evaluated?.inviteId;
    if (inviteId) {
      await CandidateInvite.findByIdAndUpdate(inviteId, {
        status: 'Completed',
        completedAt: new Date().toISOString(),
      }).catch(() => {});
    }
    return res.json({ success: true, candidate: evaluated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 8. MILESTONES METADATA (CANDIDATE OR HR) ---
router.get('/milestones', requireCandidateOrHrAuth, (req, res) => {
  return res.json(interviewEngine.getMilestones());
});

module.exports = router;
