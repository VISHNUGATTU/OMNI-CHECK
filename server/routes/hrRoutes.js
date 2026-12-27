const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const multer = require('multer');
const xlsx = require('xlsx');
const fs = require('fs');

const {
  JobRequirement,
  AssessmentCampaign,
  CandidateAssessment,
  CandidateInvite,
} = require('../models/schemas');
const supabase = require('../config/supabase');
const interviewEngine = require('../services/interviewEngine');
const documentParser = require('../services/documentParser');
const llmService = require('../services/llmService');
const {
  generateCandidatePasscode,
  buildTestLink,
  sendCandidatePasscodeEmail,
  sendCandidateResultEmail,
} = require('../services/emailService');
const { UPLOADS_DIR, IS_SERVERLESS, ensureDir } = require('../utils/runtimePaths');
const { requireHrAuth, requireCandidateOrHrAuth } = require('../middleware/authMiddleware');
const {
  MODES,
  DEFAULT_MODE,
  disperseTopics,
  getDefaultTopicsConfig,
  saveModeTopicsConfig,
} = require('../data/modesConfig');
const { computeOverallScore } = require('../utils/scoreCalculator');

ensureDir(UPLOADS_DIR);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureDir(UPLOADS_DIR);
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 15 * 1024 * 1024 } });
const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function generateUniqueCandidateId() {
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CAND-${ts}${rand}`;
}

async function allocateUniqueCandidatePasscode(reservedSet = new Set()) {
  const hrPass = (process.env.HR_PORTAL_PASSCODE || '').trim().toUpperCase();
  const staticCandPass = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim().toUpperCase();
  const existingInvites = await CandidateInvite.find();
  const existingCodes = new Set(
    (existingInvites || []).map((inv) => String(inv.passcode || '').trim().toUpperCase())
  );

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const code = generateCandidatePasscode();
    const upper = code.toUpperCase();
    if (
      upper !== hrPass &&
      upper !== staticCandPass &&
      !existingCodes.has(upper) &&
      !reservedSet.has(upper)
    ) {
      reservedSet.add(upper);
      return code;
    }
  }
  const fallback = `${generateCandidatePasscode()}-${Date.now().toString().slice(-3)}`;
  reservedSet.add(fallback.toUpperCase());
  return fallback;
}

function normalizeModeKey(rawMode, fallback = DEFAULT_MODE) {
  const val = String(rawMode || '').trim().toLowerCase();
  if (!val) return MODES[fallback] ? fallback : DEFAULT_MODE;
  if (MODES[val]) return val;
  if (/layoff|lay off|restruct|impact|separat/i.test(val)) return 'layoff';
  if (/retain|retention|burnout|engage/i.test(val)) return 'retention';
  if (/\bhiring\b|recruit/i.test(val)) return 'hiring';
  if (/assess|appraisal|perf|skill|college|campus/i.test(val)) return 'assessment';
  if (/hire|sde|interview/i.test(val)) return 'hiring';
  return MODES[fallback] ? fallback : DEFAULT_MODE;
}

function getFuzzyColumnVal(row, aliases) {
  if (!row || typeof row !== 'object') return '';
  for (const alias of aliases) {
    const cleanAlias = alias.toLowerCase().replace(/[\s_\-.\/]/g, '');
    for (const key of Object.keys(row)) {
      const cleanKey = String(key).toLowerCase().replace(/[\s_\-.\/]/g, '');
      if (cleanKey === cleanAlias) {
        return String(row[key] !== undefined && row[key] !== null ? row[key] : '').trim();
      }
    }
  }
  return '';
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

// =========================================================================
// 1. HR ASSESSMENT CAMPAIGNS (DRIVE SETUP, EXCEL PARSE, BULK LINK DISPATCH)
// =========================================================================

// List all HR campaigns with live invite status counts
router.get('/campaigns', requireHrAuth, async (req, res) => {
  try {
    const [campaigns, invites] = await Promise.all([
      AssessmentCampaign.find(),
      CandidateInvite.find(),
    ]);

    const enriched = (campaigns || []).map((c) => {
      const cid = String(c._id || c.id);
      const linked = (invites || []).filter((inv) => String(inv.campaignId || '') === cid);
      return {
        ...c,
        stats: {
          total: linked.length,
          scheduled: linked.filter((i) => i.status === 'Scheduled').length,
          active: linked.filter((i) => i.status === 'Active').length,
          completed: linked.filter((i) => i.status === 'Completed').length,
          declared: linked.filter((i) => i.status === 'Result Declared').length,
          emailsSent: linked.filter((i) => i.emailSent).length,
        },
      };
    });

    return res.json({ campaigns: enriched });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Close or Reopen an HR Drive / Role so HR can declutter active views while keeping closed roles filterable
router.patch('/campaigns/:id/status', requireHrAuth, async (req, res) => {
  try {
    const campaign = await AssessmentCampaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ error: 'Drive / Role not found.' });
    }

    const requested = String(req.body?.status || '').trim();
    const normalizedStatus =
      requested.toLowerCase() === 'closed' || requested.toLowerCase() === 'archived'
        ? 'Closed'
        : requested.toLowerCase() === 'active' || requested.toLowerCase() === 'open'
        ? 'Active'
        : '';

    if (!normalizedStatus) {
      return res.status(400).json({ error: 'Status must be either "Closed" or "Active".' });
    }

    const updated = await AssessmentCampaign.findByIdAndUpdate(String(campaign._id || campaign.id), {
      status: normalizedStatus,
      closedAt: normalizedStatus === 'Closed' ? new Date().toISOString() : null,
    });

    return res.json({
      success: true,
      campaign: updated || { ...campaign, status: normalizedStatus },
    });
  } catch (err) {
    console.error('[HR/CampaignStatus] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// Download dynamic Excel template pre-populated with HR's Drive Title, Mode & Selected Roles
router.get('/campaigns/template', requireHrAuth, (req, res) => {
  try {
    const title = String(req.query.title || 'SDE-1 Dec 2026').trim();
    const mode = normalizeModeKey(req.query.mode, 'hiring');
    const rolesParam = String(req.query.roles || '').trim();
    const roleList = rolesParam
      ? rolesParam.split(',').map((r) => r.trim()).filter(Boolean)
      : ['Full Stack Developer', 'Data Analyst', 'Backend Developer'];

    const wb = xlsx.utils.book_new();
    const sampleRows = [
      {
        'Campaign Title': title,
        'Mode': mode,
        'Candidate Name': 'Aarav Mehta',
        'Email': 'aarav.mehta@example.com',
        'Phone': '+91 98765 43210',
        'Role': roleList[0] || 'Full Stack Developer',
        'Candidate ID': 'CAND-1001',
        'Scheduled Time': '2026-12-30 10:00',
        'Work History': '3 years React, Node.js, PostgreSQL SaaS platforms',
        'Manager Review': 'Strong architecture ownership and clean PR velocity',
      },
      {
        'Campaign Title': title,
        'Mode': mode,
        'Candidate Name': 'Diya Nair',
        'Email': 'diya.nair@example.com',
        'Phone': '+91 91234 56789',
        'Role': roleList[1] || roleList[0] || 'Data Analyst',
        'Candidate ID': 'CAND-1002',
        'Scheduled Time': '2026-12-30 11:30',
        'Work History': '2.5 years Python, SQL, PowerBI analytics pipelines',
        'Manager Review': 'Detail-oriented analytical thinker with fast execution',
      },
    ];

    const ws = xlsx.utils.json_to_sheet(sampleRows);
    xlsx.utils.book_append_sheet(wb, ws, 'CandidateSchedule');
    const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const safeFilename = `${title.replace(/[^a-zA-Z0-9_-]+/g, '_')}_Candidate_Template.xlsx`;
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate campaign Excel template.' });
  }
});

// Parse uploaded Candidate Excel / CSV file and return clean preview rows
router.post('/campaigns/parse-excel', requireHrAuth, memoryUpload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an Excel (.xlsx, .xls) or CSV file.' });
    }

    const defaultTitle = String(req.body?.defaultTitle || '').trim();
    const defaultMode = normalizeModeKey(req.body?.defaultMode, 'hiring');
    const defaultRole = String(req.body?.defaultRole || 'Full Stack Developer').trim();

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return res.status(400).json({ error: 'The uploaded file has no worksheet.' });
    }

    const rawRows = xlsx.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: '' });
    if (!rawRows || rawRows.length === 0) {
      return res.status(400).json({ error: 'The uploaded worksheet contains no candidate rows.' });
    }

    const candidates = [];
    const invalidRows = [];

    rawRows.forEach((row, idx) => {
      const candidateName = getFuzzyColumnVal(row, [
        'candidatename',
        'employeename',
        'name',
        'fullname',
        'candidate',
      ]);
      const candidateEmail = getFuzzyColumnVal(row, [
        'email',
        'candidateemail',
        'mail',
        'mailid',
        'emailid',
        'emailaddress',
      ]).toLowerCase();
      const phone = getFuzzyColumnVal(row, [
        'phone',
        'phno',
        'phonenumber',
        'mobile',
        'mobileno',
        'contact',
        'whatsapp',
      ]);
      const role =
        getFuzzyColumnVal(row, ['role', 'jobrole', 'position', 'designation', 'appliedrole']) ||
        defaultRole;
      const rowModeRaw = getFuzzyColumnVal(row, ['mode', 'assessmentmode', 'testmode', 'testtype']);
      const mode = normalizeModeKey(rowModeRaw, defaultMode);
      const campaignTitle =
        getFuzzyColumnVal(row, ['campaigntitle', 'title', 'drivetitle', 'testtitle', 'assessmenttitle']) ||
        defaultTitle;
      const employeeId = getFuzzyColumnVal(row, [
        'candidateid',
        'employeeid',
        'empid',
        'id',
        'eid',
      ]);
      const scheduledFor = getFuzzyColumnVal(row, [
        'scheduledtime',
        'scheduledfor',
        'slot',
        'date',
        'testdate',
      ]);
      const workHistory = getFuzzyColumnVal(row, [
        'workhistory',
        'employeehistory',
        'history',
        'experience',
      ]);
      const managerFeedback = getFuzzyColumnVal(row, [
        'managerreview',
        'personalreview',
        'feedback',
        'notes',
        'review',
      ]);

      if (!candidateName || !candidateEmail || !candidateEmail.includes('@')) {
        invalidRows.push({
          rowNumber: idx + 2,
          candidateName,
          candidateEmail,
          reason: !candidateName
            ? 'Missing Candidate Name'
            : 'Missing or invalid Email address',
        });
        return;
      }

      candidates.push({
        candidateName,
        candidateEmail,
        phone,
        role,
        mode,
        campaignTitle,
        employeeId: employeeId || '',
        scheduledFor,
        workHistory,
        managerFeedback,
      });
    });

    return res.json({
      success: true,
      filename: req.file.originalname,
      totalRows: rawRows.length,
      validCount: candidates.length,
      invalidCount: invalidRows.length,
      candidates,
      invalidRows,
    });
  } catch (err) {
    console.error('[HR/ParseExcel] Error:', err.message);
    return res.status(500).json({ error: err.message || 'Failed to parse Excel roster.' });
  }
});

// Create Campaign + Generate Unique Test Links & Passcodes + Bulk Email All Candidates
router.post('/campaigns/dispatch', requireHrAuth, async (req, res) => {
  try {
    const {
      title,
      mode = 'hiring',
      roles = [],
      instructions = '',
      topicsConfig = null,
      candidates = [],
    } = req.body || {};

    const cleanTitle = String(title || '').trim();
    const cleanInstructions = String(instructions || '').trim();
    if (!cleanTitle) {
      return res.status(400).json({ error: 'Campaign / Assessment Title is required (e.g. SDE-1 Dec 2026).' });
    }
    if (!cleanInstructions) {
      return res.status(400).json({ error: 'Candidate instructions are mandatory before launching a test drive.' });
    }
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({ error: 'Upload an Excel roster or add at least one candidate to dispatch.' });
    }

    const safeMode = normalizeModeKey(mode, 'hiring');
    const cleanRoles = Array.isArray(roles)
      ? roles.map((r) => String(r || '').trim()).filter(Boolean)
      : [];

    // AI automatically computes the zero-latency dispersed topic sequence
    const effectiveTopicsConfig =
      topicsConfig && typeof topicsConfig === 'object' && Object.keys(topicsConfig).length > 0
        ? topicsConfig
        : getDefaultTopicsConfig(safeMode);
    const dispersedTopics = disperseTopics(effectiveTopicsConfig);
    const mcqCount = dispersedTopics.filter((t) => t.includes('coding_mcq')).length;

    // Persist active topics config for this mode too so runtime stays synchronized
    try {
      saveModeTopicsConfig(safeMode, effectiveTopicsConfig);
    } catch (syncErr) {
      console.warn('[Campaign/Dispatch] Non-fatal mode config sync notice:', syncErr.message);
    }

    const campaign = await AssessmentCampaign.create({
      title: cleanTitle,
      mode: safeMode,
      roles: cleanRoles,
      instructions: String(instructions || '').trim(),
      topicsConfig: effectiveTopicsConfig,
      dispersedTopics,
      totalQuestions: dispersedTopics.length,
      mcqCount,
      conversationalCount: dispersedTopics.length - mcqCount,
      candidateCount: candidates.length,
      emailsSentCount: 0,
      status: 'Active',
    });

    const campaignId = String(campaign._id || campaign.id);
    const existingInvites = (await CandidateInvite.find()) || [];
    const existingCodesSet = new Set(
      existingInvites.map((inv) => String(inv.passcode || '').trim().toUpperCase()).filter(Boolean)
    );
    const hrPassUpper = (process.env.HR_PORTAL_PASSCODE || '').trim().toUpperCase();
    const staticCandUpper = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim().toUpperCase();

    const validRows = candidates
      .map((row) => ({
        row: row || {},
        cName: String(row?.candidateName || row?.name || '').trim(),
        cEmail: String(row?.candidateEmail || row?.email || '').trim().toLowerCase(),
      }))
      .filter((x) => x.cName && x.cEmail && x.cEmail.includes('@'));

    // Pre-allocate all unique passcodes synchronously (O(1) collision-free under concurrent waves)
    const preparedJobs = validRows.map(({ row, cName, cEmail }) => {
      const rowMode = normalizeModeKey(row.mode, safeMode);
      const rowTitle = String(row.campaignTitle || cleanTitle).trim();
      const rowRole =
        String(row.role || '').trim() || cleanRoles[0] || 'Full Stack Developer';
      const rowEmpId = String(row.employeeId || '').trim() || generateUniqueCandidateId();
      const rowTopicsConfig =
        rowMode === safeMode ? effectiveTopicsConfig : getDefaultTopicsConfig(rowMode);
      const rowDispersed =
        rowMode === safeMode ? dispersedTopics : disperseTopics(rowTopicsConfig);
      const passcode = nextUniquePasscodeFromSet(existingCodesSet, hrPassUpper, staticCandUpper);
      const testLink = buildTestLink(passcode);
      return { row, cName, cEmail, rowMode, rowTitle, rowRole, rowEmpId, rowTopicsConfig, rowDispersed, passcode, testLink };
    });

    const createdInvites = [];
    let emailsSent = 0;
    let emailsFailed = 0;

    const processRow = async (job) => {
      const { row, cName, cEmail, rowMode, rowTitle, rowRole, rowEmpId, rowTopicsConfig, rowDispersed, passcode, testLink } = job;
      if (row.workHistory || row.managerFeedback || rowEmpId) {
        try {
          await supabase.from('employees').upsert(
            {
              id: rowEmpId,
              name: cName,
              role: rowRole,
              hr_work_history: row.workHistory || null,
              hr_feedback: row.managerFeedback || null,
            },
            { onConflict: 'id' }
          );
        } catch {
          // Non-fatal if Supabase is offline
        }
      }

      const emailResult = await sendCandidatePasscodeEmail({
        toEmail: cEmail,
        candidateName: cName,
        passcode,
        campaignTitle: rowTitle,
        role: rowRole,
        portalType: 'assessment',
        mode: rowMode,
        scheduledFor: row.scheduledFor || '',
        notes: String(instructions || row.notes || '').trim(),
      });

      if (emailResult.sent) emailsSent += 1;
      else emailsFailed += 1;

      const invite = await CandidateInvite.create({
        campaignId,
        campaignTitle: rowTitle,
        passcode,
        testLink,
        candidateName: cName,
        candidateEmail: cEmail,
        phone: String(row.phone || '').trim(),
        employeeId: rowEmpId,
        role: rowRole,
        allowedRoles: cleanRoles,
        portalType: 'assessment',
        mode: rowMode,
        topicsConfig: rowTopicsConfig,
        dispersedTopics: rowDispersed,
        scheduledFor: String(row.scheduledFor || '').trim(),
        notes: String(instructions || row.notes || '').trim(),
        workHistory: String(row.workHistory || '').trim(),
        managerFeedback: String(row.managerFeedback || '').trim(),
        emailSent: Boolean(emailResult.sent),
        emailProvider: emailResult.provider || '',
        emailError: emailResult.sent ? '' : emailResult.reason || '',
        emailSentAt: emailResult.sent ? new Date().toISOString() : null,
        status: 'Scheduled',
      });

      createdInvites.push({ ...invite, emailResult });
    };

    const DISPATCH_BATCH = 6;
    for (let i = 0; i < preparedJobs.length; i += DISPATCH_BATCH) {
      await Promise.allSettled(preparedJobs.slice(i, i + DISPATCH_BATCH).map((job) => processRow(job)));
    }

    const updatedCampaign = await AssessmentCampaign.findByIdAndUpdate(campaignId, {
      candidateCount: createdInvites.length,
      emailsSentCount: emailsSent,
    });

    return res.status(201).json({
      success: true,
      campaign: updatedCampaign || campaign,
      invites: createdInvites,
      summary: {
        total: createdInvites.length,
        emailsSent,
        emailsFailed,
      },
    });
  } catch (err) {
    console.error('[HR/CampaignDispatch] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// Append another Excel batch of candidates under the SAME existing Drive / Campaign Title
router.post('/campaigns/:id/add-candidates', requireHrAuth, async (req, res) => {
  try {
    const campaign = await AssessmentCampaign.findById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ error: 'Drive / Campaign not found.' });
    }
    if (campaign.status === 'Closed' || campaign.status === 'Archived') {
      return res.status(400).json({
        error: 'This role/drive is currently closed. Reopen it first before scheduling additional candidates.',
      });
    }

    const candidates = Array.isArray(req.body?.candidates) ? req.body.candidates : [];
    if (candidates.length === 0) {
      return res.status(400).json({ error: 'Upload an Excel roster with at least one valid candidate.' });
    }

    const campaignId = String(campaign._id || campaign.id);
    const safeMode = normalizeModeKey(campaign.mode, 'hiring');
    const cleanRoles = Array.isArray(campaign.roles) ? campaign.roles : [];
    const effectiveTopicsConfig =
      campaign.topicsConfig && Object.keys(campaign.topicsConfig).length > 0
        ? campaign.topicsConfig
        : getDefaultTopicsConfig(safeMode);
    const dispersedTopics =
      Array.isArray(campaign.dispersedTopics) && campaign.dispersedTopics.length > 0
        ? campaign.dispersedTopics
        : disperseTopics(effectiveTopicsConfig);

    const existingInvites = (await CandidateInvite.find()) || [];
    const existingCodesSet = new Set(
      existingInvites.map((inv) => String(inv.passcode || '').trim().toUpperCase()).filter(Boolean)
    );
    const hrPassUpper = (process.env.HR_PORTAL_PASSCODE || '').trim().toUpperCase();
    const staticCandUpper = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim().toUpperCase();

    const validRows = candidates
      .map((row) => ({
        row: row || {},
        cName: String(row?.candidateName || row?.name || '').trim(),
        cEmail: String(row?.candidateEmail || row?.email || '').trim().toLowerCase(),
      }))
      .filter((x) => x.cName && x.cEmail && x.cEmail.includes('@'));

    const preparedJobs = validRows.map(({ row, cName, cEmail }) => {
      const rowRole =
        String(row.role || '').trim() || cleanRoles[0] || 'Full Stack Developer';
      const rowEmpId = String(row.employeeId || '').trim() || generateUniqueCandidateId();
      const passcode = nextUniquePasscodeFromSet(existingCodesSet, hrPassUpper, staticCandUpper);
      const testLink = buildTestLink(passcode);
      return { row, cName, cEmail, rowRole, rowEmpId, passcode, testLink };
    });

    const createdInvites = [];
    let emailsSent = 0;
    let emailsFailed = 0;

    const processRow = async (job) => {
      const { row, cName, cEmail, rowRole, rowEmpId, passcode, testLink } = job;
      if (row.workHistory || row.managerFeedback || rowEmpId) {
        try {
          await supabase.from('employees').upsert(
            {
              id: rowEmpId,
              name: cName,
              role: rowRole,
              hr_work_history: row.workHistory || null,
              hr_feedback: row.managerFeedback || null,
            },
            { onConflict: 'id' }
          );
        } catch {
          // Non-fatal if Supabase is offline
        }
      }

      const emailResult = await sendCandidatePasscodeEmail({
        toEmail: cEmail,
        candidateName: cName,
        passcode,
        campaignTitle: campaign.title,
        role: rowRole,
        portalType: 'assessment',
        mode: safeMode,
        scheduledFor: row.scheduledFor || '',
        notes: campaign.instructions || row.notes || '',
      });

      if (emailResult.sent) emailsSent += 1;
      else emailsFailed += 1;

      const invite = await CandidateInvite.create({
        campaignId,
        campaignTitle: campaign.title,
        passcode,
        testLink,
        candidateName: cName,
        candidateEmail: cEmail,
        phone: String(row.phone || '').trim(),
        employeeId: rowEmpId,
        role: rowRole,
        allowedRoles: cleanRoles,
        portalType: 'assessment',
        mode: safeMode,
        topicsConfig: effectiveTopicsConfig,
        dispersedTopics,
        scheduledFor: String(row.scheduledFor || '').trim(),
        notes: campaign.instructions || row.notes || '',
        workHistory: String(row.workHistory || '').trim(),
        managerFeedback: String(row.managerFeedback || '').trim(),
        emailSent: Boolean(emailResult.sent),
        emailProvider: emailResult.provider || '',
        emailError: emailResult.sent ? '' : emailResult.reason || '',
        emailSentAt: emailResult.sent ? new Date().toISOString() : null,
        status: 'Scheduled',
      });

      createdInvites.push({ ...invite, emailResult });
    };

    const APPEND_BATCH = 6;
    for (let i = 0; i < preparedJobs.length; i += APPEND_BATCH) {
      await Promise.allSettled(preparedJobs.slice(i, i + APPEND_BATCH).map((job) => processRow(job)));
    }

    const updatedCampaign = await AssessmentCampaign.atomicUpdate(campaignId, {
      $inc: {
        candidateCount: createdInvites.length,
        emailsSentCount: emailsSent,
      },
    });

    return res.status(201).json({
      success: true,
      campaign: updatedCampaign || campaign,
      invites: createdInvites,
      summary: {
        total: createdInvites.length,
        emailsSent,
        emailsFailed,
      },
    });
  } catch (err) {
    console.error('[HR/AddCandidates] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// Declare HR Final Result for a Candidate, Auto-Schedule Promoted Hiring Drive (Full-Cycle), & Email Decision Automatically
router.post('/invites/:id/declare-result', requireHrAuth, async (req, res) => {
  try {
    const invite = await CandidateInvite.findById(req.params.id);
    if (!invite) {
      return res.status(404).json({ error: 'Candidate invite not found.' });
    }

    const rawDecision = String(req.body?.hrDecision || '').trim();
    const hrRemarks = String(req.body?.hrRemarks || '').trim();
    const workStatusDecision = String(req.body?.workStatusDecision || '').trim();
    const promoteToCampaignId = String(req.body?.promoteToCampaignId || '').trim();
    const promoteRole = String(req.body?.promoteRole || '').trim();

    if (!rawDecision) {
      return res.status(400).json({ error: 'Please choose an official HR decision before declaring.' });
    }

    const inviteMode = String(invite.mode || 'hiring').toLowerCase();
    const isPassDecision =
      /^pass\b|qualified|shortlist|selected|advance/i.test(rawDecision) &&
      !/fail|not qualified|not selected/i.test(rawDecision);

    let hrDecision = rawDecision;
    let promotedHiringTest = null;
    let promotedInviteRecord = null;
    let promotionUpdateFields = {};

    // Full-Cycle Workflow: When an Assessment candidate PASSES and HR picks an existing Hiring Mode drive,
    // automatically schedule them into that Hiring Drive with a fresh unique passcode & direct launch link!
    if (inviteMode === 'assessment' && isPassDecision && promoteToCampaignId) {
      const targetCampaign = await AssessmentCampaign.findById(promoteToCampaignId);
      if (!targetCampaign) {
        return res.status(404).json({ error: 'Selected Hiring Mode drive was not found.' });
      }
      if (String(targetCampaign.mode || '').toLowerCase() !== 'hiring') {
        return res.status(400).json({ error: 'Target promotion drive must be a Hiring Mode drive.' });
      }

      const targetCampaignId = String(targetCampaign._id || targetCampaign.id);
      const targetRoles = Array.isArray(targetCampaign.roles) ? targetCampaign.roles : [];
      const assignedHiringRole =
        promoteRole ||
        (targetRoles.includes(invite.role) ? invite.role : targetRoles[0]) ||
        invite.role ||
        'Software Engineer';

      // Reuse existing promoted invite if HR is re-sending for the exact same Hiring Drive
      let existingPromoted = null;
      if (invite.promotedToCampaignId === targetCampaignId && invite.promotedInviteId) {
        existingPromoted = await CandidateInvite.findById(invite.promotedInviteId).catch(() => null);
      }

      if (existingPromoted && existingPromoted.status !== 'Revoked') {
        promotedInviteRecord = existingPromoted;
        promotedHiringTest = {
          campaignId: targetCampaignId,
          campaignTitle: targetCampaign.title,
          role: existingPromoted.role || assignedHiringRole,
          passcode: existingPromoted.passcode,
          testLink: existingPromoted.testLink || buildTestLink(existingPromoted.passcode),
          instructions: targetCampaign.instructions || '',
        };
      } else {
        const hiringPasscode = await allocateUniqueCandidatePasscode();
        const hiringTestLink = buildTestLink(hiringPasscode);
        const hiringTopicsConfig =
          targetCampaign.topicsConfig && Object.keys(targetCampaign.topicsConfig).length > 0
            ? targetCampaign.topicsConfig
            : getDefaultTopicsConfig('hiring');
        const hiringDispersed =
          Array.isArray(targetCampaign.dispersedTopics) && targetCampaign.dispersedTopics.length > 0
            ? targetCampaign.dispersedTopics
            : disperseTopics(hiringTopicsConfig);

        promotedInviteRecord = await CandidateInvite.create({
          campaignId: targetCampaignId,
          campaignTitle: targetCampaign.title,
          passcode: hiringPasscode,
          testLink: hiringTestLink,
          candidateName: invite.candidateName,
          candidateEmail: invite.candidateEmail,
          phone: invite.phone || '',
          employeeId: invite.employeeId || `CAND-${Date.now().toString().slice(-5)}`,
          role: assignedHiringRole,
          allowedRoles: targetRoles,
          portalType: 'assessment',
          mode: 'hiring',
          topicsConfig: hiringTopicsConfig,
          dispersedTopics: hiringDispersed,
          notes: targetCampaign.instructions || '',
          emailSent: true,
          emailSentAt: new Date().toISOString(),
          status: 'Scheduled',
        });

        await AssessmentCampaign.atomicUpdate(targetCampaignId, {
          $inc: { candidateCount: 1, emailsSentCount: 1 },
        }).catch(() => {});

        promotedHiringTest = {
          campaignId: targetCampaignId,
          campaignTitle: targetCampaign.title,
          role: assignedHiringRole,
          passcode: hiringPasscode,
          testLink: hiringTestLink,
          instructions: targetCampaign.instructions || '',
        };
      }

      if (!hrDecision.toLowerCase().includes(targetCampaign.title.toLowerCase())) {
        hrDecision = `Pass — Advanced to ${targetCampaign.title}`;
      }

      promotionUpdateFields = {
        promotedToCampaignId: targetCampaignId,
        promotedToCampaignTitle: targetCampaign.title,
        promotedInviteId: String(promotedInviteRecord._id || promotedInviteRecord.id),
        promotedPasscode: promotedHiringTest.passcode,
      };
    }

    const emailResult = await sendCandidateResultEmail({
      toEmail: invite.candidateEmail,
      candidateName: invite.candidateName,
      campaignTitle: invite.campaignTitle || '',
      role: invite.role || '',
      mode: inviteMode,
      hrDecision,
      workStatusDecision,
      hrRemarks,
      promotedHiringTest,
    });

    if (promotedInviteRecord && !emailResult.sent) {
      await CandidateInvite.findByIdAndUpdate(
        String(promotedInviteRecord._id || promotedInviteRecord.id),
        {
          emailSent: false,
          emailError: emailResult.reason || '',
        }
      ).catch(() => {});
    }

    const updated = await CandidateInvite.findByIdAndUpdate(req.params.id, {
      hrDecision,
      workStatusDecision,
      hrRemarks,
      ...promotionUpdateFields,
      resultDeclaredAt: new Date().toISOString(),
      resultEmailSent: Boolean(emailResult.sent),
      resultEmailProvider: emailResult.provider || '',
      resultEmailError: emailResult.sent ? '' : emailResult.reason || '',
      status: 'Result Declared',
    });

    return res.json({
      success: true,
      invite: updated,
      promotedInvite: promotedInviteRecord,
      emailResult,
    });
  } catch (err) {
    console.error('[HR/DeclareResult] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// Helper: Fast O(1) unique passcode generation against an already-loaded Set (built for 1,000-10,000 bulk batches)
function nextUniquePasscodeFromSet(existingCodesSet, hrPassUpper, staticCandUpper) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = generateCandidatePasscode();
    const upper = code.toUpperCase();
    if (
      upper !== hrPassUpper &&
      upper !== staticCandUpper &&
      !existingCodesSet.has(upper)
    ) {
      existingCodesSet.add(upper);
      return code;
    }
  }
  const fallback = `${generateCandidatePasscode()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
  existingCodesSet.add(fallback.toUpperCase());
  return fallback;
}

// Bulk Declare Results & Mass-Dispatch Emails / Next-Phase Hiring Links (10,000-Candidate Scale, Chunk-Safe)
router.post('/campaigns/:id/bulk-declare', requireHrAuth, async (req, res) => {
  try {
    const campaignIdParam = String(req.params.id || '').trim();
    const {
      mode: requestedMode = 'hiring',
      thresholdScore = null,
      selectedInviteIds = [],
      rejectedInviteIds = [],
      selectedDecision = '',
      rejectedDecision = '',
      selectedWorkStatus = '',
      rejectedWorkStatus = '',
      selectedRemarks = '',
      rejectedRemarks = '',
      promoteToCampaignId = '',
      promoteRole = '',
      sendRejectedEmails = false,
    } = req.body || {};

    const cleanSelectedIds = Array.isArray(selectedInviteIds)
      ? [...new Set(selectedInviteIds.map((id) => String(id || '').trim()).filter(Boolean))]
      : [];
    const selectedSet = new Set(cleanSelectedIds);
    const cleanRejectedIds = Array.isArray(rejectedInviteIds)
      ? [
          ...new Set(
            rejectedInviteIds
              .map((id) => String(id || '').trim())
              .filter((id) => id && !selectedSet.has(id))
          ),
        ]
      : [];

    if (cleanSelectedIds.length === 0 && cleanRejectedIds.length === 0) {
      return res.status(400).json({
        error: 'No candidates provided to declare results.',
      });
    }

    // Load source campaign (if this isn't a standalone direct-invite bucket)
    const sourceCampaign =
      campaignIdParam && !campaignIdParam.startsWith('title::')
        ? await AssessmentCampaign.findById(campaignIdParam).catch(() => null)
        : null;
    const driveMode = normalizeModeKey(sourceCampaign?.mode || requestedMode, 'hiring');

    // Load target Hiring Drive ONCE if promoting Assessment passers
    let targetHiringCampaign = null;
    let targetHiringId = '';
    let targetHiringRoles = [];
    let targetHiringTopics = null;
    let targetHiringDispersed = null;

    if (driveMode === 'assessment' && promoteToCampaignId && cleanSelectedIds.length > 0) {
      targetHiringCampaign = await AssessmentCampaign.findById(String(promoteToCampaignId).trim());
      if (!targetHiringCampaign) {
        return res.status(404).json({ error: 'Selected Hiring Mode drive was not found.' });
      }
      if (String(targetHiringCampaign.mode || '').toLowerCase() !== 'hiring') {
        return res.status(400).json({ error: 'Target promotion drive must be a Hiring Mode drive.' });
      }
      targetHiringId = String(targetHiringCampaign._id || targetHiringCampaign.id);
      targetHiringRoles = Array.isArray(targetHiringCampaign.roles) ? targetHiringCampaign.roles : [];
      targetHiringTopics =
        targetHiringCampaign.topicsConfig && Object.keys(targetHiringCampaign.topicsConfig).length > 0
          ? targetHiringCampaign.topicsConfig
          : getDefaultTopicsConfig('hiring');
      targetHiringDispersed =
        Array.isArray(targetHiringCampaign.dispersedTopics) &&
        targetHiringCampaign.dispersedTopics.length > 0
          ? targetHiringCampaign.dispersedTopics
          : disperseTopics(targetHiringTopics);
    }

    // Single DB read for all invites -> O(1) lookup map + O(1) passcode collision set
    const allInvites = (await CandidateInvite.find()) || [];
    const inviteById = new Map();
    const existingCodesSet = new Set();
    allInvites.forEach((inv) => {
      const idStr = String(inv._id || inv.id);
      inviteById.set(idStr, inv);
      if (inv.passcode) existingCodesSet.add(String(inv.passcode).trim().toUpperCase());
    });

    const hrPassUpper = (process.env.HR_PORTAL_PASSCODE || '').trim().toUpperCase();
    const staticCandUpper = (process.env.CANDIDATE_PORTAL_PASSCODE || '').trim().toUpperCase();

    let processedSelected = 0;
    let processedRejected = 0;
    let newlyPromotedCount = 0;
    let newlyPromotedEmailsSent = 0;
    let emailsSent = 0;
    let emailsFailed = 0;
    const failureSamples = [];

    const effectiveSelectedDecision =
      String(selectedDecision || '').trim() ||
      (driveMode === 'assessment'
        ? 'Pass'
        : driveMode === 'retention'
        ? 'Can Continue Working — Retained'
        : driveMode === 'layoff'
        ? 'Can Still Work — Position Retained'
        : 'Pass — Selected');

    const effectiveRejectedDecision =
      String(rejectedDecision || '').trim() ||
      (driveMode === 'assessment'
        ? 'Fail'
        : driveMode === 'retention'
        ? 'Cannot Continue Working — Separation Initiated'
        : driveMode === 'layoff'
        ? 'Cannot Continue Working — Role Laid Off'
        : 'Fail — Not Selected');

    const processSelectedOne = async (invId) => {
      const invite = inviteById.get(invId);
      if (!invite || invite.status === 'Revoked') return;

      let finalDecision = effectiveSelectedDecision;
      let promotedHiringTest = null;
      let promotedInviteRecord = null;
      let wasNewlyPromoted = false;
      let promotionUpdateFields = {};

      if (driveMode === 'assessment' && targetHiringCampaign) {
        const assignedHiringRole =
          String(promoteRole || '').trim() ||
          (targetHiringRoles.includes(invite.role) ? invite.role : targetHiringRoles[0]) ||
          invite.role ||
          'Software Engineer';

        const existingPromoted =
          invite.promotedToCampaignId === targetHiringId && invite.promotedInviteId
            ? inviteById.get(String(invite.promotedInviteId)) || null
            : null;

        if (existingPromoted && existingPromoted.status !== 'Revoked') {
          promotedInviteRecord = existingPromoted;
          promotedHiringTest = {
            campaignId: targetHiringId,
            campaignTitle: targetHiringCampaign.title,
            role: existingPromoted.role || assignedHiringRole,
            passcode: existingPromoted.passcode,
            testLink: existingPromoted.testLink || buildTestLink(existingPromoted.passcode),
            instructions: targetHiringCampaign.instructions || '',
          };
        } else {
          const hiringPasscode = nextUniquePasscodeFromSet(
            existingCodesSet,
            hrPassUpper,
            staticCandUpper
          );
          const hiringTestLink = buildTestLink(hiringPasscode);

          promotedInviteRecord = await CandidateInvite.create({
            campaignId: targetHiringId,
            campaignTitle: targetHiringCampaign.title,
            passcode: hiringPasscode,
            testLink: hiringTestLink,
            candidateName: invite.candidateName,
            candidateEmail: invite.candidateEmail,
            phone: invite.phone || '',
            employeeId: invite.employeeId || `CAND-${Date.now().toString().slice(-5)}`,
            role: assignedHiringRole,
            allowedRoles: targetHiringRoles,
            portalType: 'assessment',
            mode: 'hiring',
            topicsConfig: targetHiringTopics,
            dispersedTopics: targetHiringDispersed,
            notes: targetHiringCampaign.instructions || '',
            emailSent: true,
            emailSentAt: new Date().toISOString(),
            status: 'Scheduled',
          });
          newlyPromotedCount += 1;
          wasNewlyPromoted = true;

          promotedHiringTest = {
            campaignId: targetHiringId,
            campaignTitle: targetHiringCampaign.title,
            role: assignedHiringRole,
            passcode: hiringPasscode,
            testLink: hiringTestLink,
            instructions: targetHiringCampaign.instructions || '',
          };
        }

        if (!finalDecision.toLowerCase().includes(targetHiringCampaign.title.toLowerCase())) {
          finalDecision = `Pass — Advanced to ${targetHiringCampaign.title}`;
        }

        promotionUpdateFields = {
          promotedToCampaignId: targetHiringId,
          promotedToCampaignTitle: targetHiringCampaign.title,
          promotedInviteId: String(promotedInviteRecord._id || promotedInviteRecord.id),
          promotedPasscode: promotedHiringTest.passcode,
        };
      }

      const emailResult = await sendCandidateResultEmail({
        toEmail: invite.candidateEmail,
        candidateName: invite.candidateName,
        campaignTitle: invite.campaignTitle || sourceCampaign?.title || '',
        role: invite.role || '',
        mode: driveMode,
        hrDecision: finalDecision,
        workStatusDecision: String(selectedWorkStatus || '').trim(),
        hrRemarks: String(selectedRemarks || '').trim(),
        promotedHiringTest,
      });

      if (emailResult.sent) {
        emailsSent += 1;
        if (wasNewlyPromoted) newlyPromotedEmailsSent += 1;
      } else {
        emailsFailed += 1;
        if (failureSamples.length < 5) {
          failureSamples.push(`${invite.candidateEmail}: ${emailResult.reason || 'send failed'}`);
        }
        if (promotedInviteRecord) {
          await CandidateInvite.findByIdAndUpdate(
            String(promotedInviteRecord._id || promotedInviteRecord.id),
            { emailSent: false, emailError: emailResult.reason || '' }
          ).catch(() => {});
        }
      }

      await CandidateInvite.findByIdAndUpdate(invId, {
        hrDecision: finalDecision,
        workStatusDecision: String(selectedWorkStatus || '').trim(),
        hrRemarks: String(selectedRemarks || '').trim(),
        ...promotionUpdateFields,
        resultDeclaredAt: new Date().toISOString(),
        resultEmailSent: Boolean(emailResult.sent),
        resultEmailProvider: emailResult.provider || '',
        resultEmailError: emailResult.sent ? '' : emailResult.reason || '',
        status: 'Result Declared',
      });
      processedSelected += 1;
    };

    const processRejectedOne = async (invId) => {
      const invite = inviteById.get(invId);
      if (!invite || invite.status === 'Revoked') return;

      let emailResult = { sent: false, provider: '', reason: '' };
      if (sendRejectedEmails) {
        emailResult = await sendCandidateResultEmail({
          toEmail: invite.candidateEmail,
          candidateName: invite.candidateName,
          campaignTitle: invite.campaignTitle || sourceCampaign?.title || '',
          role: invite.role || '',
          mode: driveMode,
          hrDecision: effectiveRejectedDecision,
          workStatusDecision: String(rejectedWorkStatus || '').trim(),
          hrRemarks: String(rejectedRemarks || '').trim(),
        });

        if (emailResult.sent) {
          emailsSent += 1;
        } else {
          emailsFailed += 1;
          if (failureSamples.length < 5) {
            failureSamples.push(`${invite.candidateEmail}: ${emailResult.reason || 'send failed'}`);
          }
        }
      }

      // ALWAYS mark rejected/below-cutoff candidates as Result Declared (fixes all-rejected stuck status bug)
      await CandidateInvite.findByIdAndUpdate(invId, {
        hrDecision: effectiveRejectedDecision,
        workStatusDecision: String(rejectedWorkStatus || '').trim(),
        hrRemarks: String(rejectedRemarks || '').trim(),
        resultDeclaredAt: new Date().toISOString(),
        resultEmailSent: Boolean(emailResult.sent),
        resultEmailProvider: emailResult.provider || '',
        resultEmailError: sendRejectedEmails && !emailResult.sent ? emailResult.reason || '' : '',
        status: 'Result Declared',
      });
      processedRejected += 1;
    };

    // Execute in controlled concurrent waves (6 at a time) so SMTP/Resend never gets throttled
    const BATCH_SIZE = 6;
    for (let i = 0; i < cleanSelectedIds.length; i += BATCH_SIZE) {
      const wave = cleanSelectedIds.slice(i, i + BATCH_SIZE);
      await Promise.allSettled(wave.map((id) => processSelectedOne(id)));
    }

    if (cleanRejectedIds.length > 0) {
      for (let i = 0; i < cleanRejectedIds.length; i += BATCH_SIZE) {
        const wave = cleanRejectedIds.slice(i, i + BATCH_SIZE);
        await Promise.allSettled(wave.map((id) => processRejectedOne(id)));
      }
    }

    // Persist locked cutoff score metadata on source campaign & atomically increment promoted counts on target Hiring drive
    if (sourceCampaign) {
      await AssessmentCampaign.findByIdAndUpdate(String(sourceCampaign._id || sourceCampaign.id), {
        ...(thresholdScore !== null && thresholdScore !== undefined
          ? { cutoffScore: Number(thresholdScore) }
          : {}),
        resultsLocked: true,
        resultsLockedAt: new Date().toISOString(),
      }).catch(() => {});
    }

    if (targetHiringCampaign && newlyPromotedCount > 0) {
      await AssessmentCampaign.atomicUpdate(targetHiringId, {
        $inc: {
          candidateCount: newlyPromotedCount,
          emailsSentCount: newlyPromotedEmailsSent,
        },
      }).catch(() => {});
    }

    return res.json({
      success: true,
      summary: {
        processedSelected,
        processedRejected,
        newlyPromotedCount,
        promotedCampaignTitle: targetHiringCampaign?.title || '',
        emailsSent,
        emailsFailed,
        failureSamples,
      },
    });
  } catch (err) {
    console.error('[HR/BulkDeclare] Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// --- 2. SINGLE SCHEDULE CANDIDATE TEST & AUTO-EMAIL PASSCODE (HR ONLY) ---
router.post('/schedule-invite', requireHrAuth, async (req, res) => {
  try {
    const {
      campaignId = '',
      campaignTitle = '',
      candidateName,
      candidateEmail,
      phone = '',
      employeeId,
      role,
      department,
      portalType = 'assessment',
      mode = 'hiring',
      jobId = '',
      scheduledFor = '',
      notes = '',
      topicsConfig = null,
    } = req.body || {};

    const cleanName = String(candidateName || '').trim();
    const cleanEmail = String(candidateEmail || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return res.status(400).json({
        error: 'Candidate full name and valid email address are required to dispatch a passcode.',
      });
    }

    const safePortalType = portalType === 'interview' ? 'interview' : 'assessment';
    const safeMode = normalizeModeKey(mode, DEFAULT_MODE);
    const passcode = await allocateUniqueCandidatePasscode();
    const testLink = buildTestLink(passcode);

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

    const effectiveTopics =
      topicsConfig && typeof topicsConfig === 'object'
        ? topicsConfig
        : getDefaultTopicsConfig(safeMode);
    const dispersed = disperseTopics(effectiveTopics);

    const emailResult = await sendCandidatePasscodeEmail({
      toEmail: cleanEmail,
      candidateName: cleanName,
      passcode,
      campaignTitle,
      role: resolvedRole,
      portalType: safePortalType,
      mode: safeMode,
      scheduledFor,
      notes,
    });

    const resolvedEmployeeId =
      String(employeeId || '').trim() || `CAND-${Date.now().toString().slice(-5)}`;

    const invite = await CandidateInvite.create({
      campaignId: String(campaignId || ''),
      campaignTitle: String(campaignTitle || '').trim(),
      passcode,
      testLink,
      candidateName: cleanName,
      candidateEmail: cleanEmail,
      phone: String(phone || '').trim(),
      employeeId: resolvedEmployeeId,
      role: resolvedRole,
      department: department || 'Engineering',
      portalType: safePortalType,
      candidateId: createdCandidate ? String(createdCandidate._id || createdCandidate.id) : '',
      jobId: jobId || '',
      mode: safeMode,
      topicsConfig: effectiveTopics,
      dispersedTopics: dispersed,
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
    // Ensure every submitted invite (including legacy records) always has a calibrated 0-100 overallScore for ranking
    const enriched = (invites || []).map((inv) => {
      const hasSubmitted =
        inv.status === 'Completed' || inv.status === 'Result Declared' || Boolean(inv.aiDecision);
      if (!hasSubmitted) return inv;
      if (typeof inv.overallScore === 'number' && !Number.isNaN(inv.overallScore)) {
        return {
          ...inv,
          aiPassFail: inv.aiPassFail || (inv.overallScore >= 60 ? 'Pass' : 'Fail'),
        };
      }
      const computed = computeOverallScore({
        metrics: inv.metrics,
        mode: inv.mode || 'hiring',
        codingMcqScore: inv.codingMcqScore,
        scoreBreakdown: inv.scoreBreakdown,
        aiDecision: inv.aiDecision,
      });
      return {
        ...inv,
        overallScore: computed.overallScore,
        aiPassFail: computed.aiPassFail,
      };
    });
    return res.json({ invites: enriched });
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
      campaignTitle: invite.campaignTitle || '',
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

// --- 3. JOB REQUISITIONS (HR ONLY) ---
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
      jdText: finalJdText.trim(),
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

// --- 4. CANDIDATE ENROLLMENT & RESUME UPLOAD (HR ONLY — AUTO-GENERATES & EMAILS PASSCODE) ---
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
    const testLink = buildTestLink(passcode);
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
          content: `Hello ${employeeName}. I am your OMNI-CHECK AI Senior Technical Interviewer for the ${jobRoleTitle} position. Please ensure your microphone and camera are active. Whenever you are ready, say hello to begin our evaluation.`,
        },
      ],
    });

    let emailResult = { sent: false, provider: null, reason: 'No candidate email provided.' };
    if (cleanEmail && cleanEmail.includes('@')) {
      emailResult = await sendCandidatePasscodeEmail({
        toEmail: cleanEmail,
        candidateName: employeeName,
        passcode,
        campaignTitle: `${jobRoleTitle} Live Interview`,
        role: jobRoleTitle,
        portalType: 'interview',
        mode: 'hiring',
        scheduledFor: scheduledFor || '',
        notes: notes || '',
      });
    }

    const candId = String(candidate._id || candidate.id);
    const invite = await CandidateInvite.create({
      campaignTitle: `${jobRoleTitle} Live Interview`,
      passcode,
      testLink,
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
      testLink,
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
      systemPrompt: 'You extract technical skills accurately. Return JSON only.',
    });

    const skills = extractedData?.skills || ['JavaScript', 'Node.js', 'React'];
    const experienceYears = extractedData?.experienceYears || 2;

    const updated = await CandidateAssessment.findByIdAndUpdate(req.params.id, {
      resumeText: finalResumeText.trim(),
      skills,
      experienceYears,
      status: 'Ready for Interview',
    });

    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 5. CANDIDATE LIST (HR ONLY) & SINGLE PROFILE (CANDIDATE OR HR) ---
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

// --- 6. INTERACTIVE INTERVIEW TURN (CANDIDATE OR HR) ---
router.post('/candidates/:id/message', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const { userMessage } = req.body;
    const candidate = await CandidateAssessment.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const cleanedText = await interviewEngine.cleanTranscript({
      rawText: userMessage,
      candidate,
    });

    const history = candidate.chatHistory || [];
    history.push({ role: 'user', content: cleanedText, timestamp: new Date() });

    const userTurnCount = history.filter((m) => m.role === 'user').length;

    const nextQ = await interviewEngine.getNextQuestion({
      candidate,
      chatHistory: history,
      currentTurn: userTurnCount + 1,
    });

    history.push({ role: 'assistant', content: nextQ.question, timestamp: new Date() });

    const updated = await CandidateAssessment.findByIdAndUpdate(req.params.id, {
      chatHistory: history,
      status: userTurnCount >= 15 ? 'Completed' : 'In Progress',
      honeypotTriggered: nextQ.isHoneypot || candidate.honeypotTriggered,
    });

    return res.json({
      candidate: updated,
      cleanedText,
      reply: nextQ.question,
      milestone: nextQ.milestone,
      turn: userTurnCount + 1,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 7. PROCTORING TELEMETRY (CANDIDATE OR HR) ---
router.post('/candidates/:id/proctor-alert', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const { category, description, riskWeight } = req.body;
    const alert = await interviewEngine.logProctorAlert(req.params.id, {
      category,
      description,
      riskWeight: riskWeight || 5,
    });
    return res.json({ success: true, alert });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 8. TRIGGER DEEP EVALUATION & QA REPORT (CANDIDATE OR HR) ---
router.post('/candidates/:id/evaluate', requireCandidateOrHrAuth, ensureOwnCandidateAccess, async (req, res) => {
  try {
    const evaluated = await interviewEngine.evaluateCandidate(req.params.id);
    const inviteId = req.candidateUser?.inviteId || evaluated?.inviteId;
    if (inviteId) {
      await CandidateInvite.findByIdAndUpdate(inviteId, {
        status: 'Completed',
        aiDecision: evaluated?.hrDecision || 'Evaluated',
        scoreSummary: evaluated?.decisionSummary || '',
        scoreBreakdown: evaluated?.competencyScores || null,
        completedAt: new Date().toISOString(),
      }).catch(() => {});
    }
    return res.json({ success: true, candidate: evaluated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// --- 9. MILESTONES METADATA (CANDIDATE OR HR) ---
router.get('/milestones', requireCandidateOrHrAuth, (req, res) => {
  return res.json(interviewEngine.getMilestones());
});

module.exports = router;
