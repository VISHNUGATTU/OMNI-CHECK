// Calibrated 0-100 AI Overall Score & Pass/Fail Calculator across all 4 OMNI-CHECK modes.
// Used during post-assessment evaluation and to rank already-submitted invites cleanly.

function clamp(num, min, max) {
  return Math.min(max, Math.max(min, num));
}

function parseNumericScore10(val) {
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return clamp(val, 0, 10);
  }
  const m = String(val || '').match(/(\d+(?:\.\d+)?)\s*(?:\/\s*10)?/);
  if (m) {
    return clamp(parseFloat(m[1]), 0, 10);
  }
  return null;
}

function parseMcqPercent(codingMcqScore, codingMcqDetails) {
  if (Array.isArray(codingMcqDetails) && codingMcqDetails.length > 0) {
    const correct = codingMcqDetails.filter((d) => d && d.isCorrect).length;
    return (correct / codingMcqDetails.length) * 100;
  }
  const str = String(codingMcqScore || '');
  const pctMatch = str.match(/(\d+(?:\.\d+)?)\s*%/);
  if (pctMatch) {
    return clamp(parseFloat(pctMatch[1]), 0, 100);
  }
  const fracMatch = str.match(/(\d+)\s*\/\s*(\d+)/);
  if (fracMatch && Number(fracMatch[2]) > 0) {
    return clamp((Number(fracMatch[1]) / Number(fracMatch[2])) * 100, 0, 100);
  }
  return null;
}

function decisionTierBaseline(mode, decisionText = '') {
  const d = String(decisionText || '').toLowerCase();
  if (!d) return null;

  if (mode === 'hiring') {
    if (/strong hire/i.test(d)) return 94;
    if (/do not hire|reject|not selected/i.test(d)) return 22;
    if (/conditional/i.test(d)) return 66;
    if (/hold/i.test(d)) return 48;
    if (/hire|selected/i.test(d)) return 82;
  }
  if (mode === 'assessment') {
    if (/distinction|promote|fast-track/i.test(d)) return 94;
    if (/not qualified|do not retain|pip|fail/i.test(d)) return 22;
    if (/waitlist|hold|coaching/i.test(d)) return 52;
    if (/shortlist/i.test(d)) return 74;
    if (/qualified|passed|exceeds|meets/i.test(d)) return 82;
  }
  if (mode === 'layoff') {
    if (/must retain|core essential/i.test(d)) return 92;
    if (/do not retain|separation|redundant|laid off/i.test(d)) return 24;
    if (/reassign|redeploy|hold/i.test(d)) return 54;
    if (/retain/i.test(d)) return 78;
  }
  if (mode === 'retention') {
    if (/priority retain|fast-track/i.test(d)) return 90;
    if (/do not retain|flag for review/i.test(d)) return 25;
    if (/intervention|hold|flight risk/i.test(d)) return 50;
    if (/retain/i.test(d)) return 78;
  }
  return null;
}

function computeOverallScore({
  metrics = null,
  mode = 'hiring',
  codingMcqScore = '',
  scoreBreakdown = null,
  aiDecision = '',
  qualityAudit = null,
}) {
  const normMode = String(mode || metrics?.mode || 'hiring').toLowerCase();
  const m = metrics && typeof metrics === 'object' ? metrics : {};
  const breakdown = scoreBreakdown && typeof scoreBreakdown === 'object' ? scoreBreakdown : {};

  const decisionStr =
    aiDecision ||
    m.executiveDecision ||
    m.hiringRecommendation?.decision ||
    m.performanceRating?.decision ||
    m.performanceRating?.rating ||
    m.retentionPriority?.priority ||
    m.retentionDecision?.decision ||
    '';

  const mcqPct = parseMcqPercent(codingMcqScore || m.codingMcqScore, m.codingMcqDetails);
  const tierBase = decisionTierBaseline(normMode, decisionStr);

  const weightedParts = [];
  const addPart = (score100, weight) => {
    if (typeof score100 === 'number' && !Number.isNaN(score100)) {
      weightedParts.push({ value: clamp(score100, 0, 100), weight });
    }
  };

  if (normMode === 'assessment') {
    const perf = parseNumericScore10(m.performanceRating?.score ?? breakdown['Performance Rating']);
    const exec = parseNumericScore10(m.executionEfficiency?.score ?? breakdown['Execution Efficiency']);
    const own = parseNumericScore10(m.projectImpact?.ownershipScore ?? breakdown['Project Ownership']);
    const collab = parseNumericScore10(m.collaboration?.score ?? breakdown['Collaboration']);
    if (perf !== null) addPart(perf * 10, 0.30);
    if (exec !== null) addPart(exec * 10, 0.20);
    if (own !== null) addPart(own * 10, 0.10);
    if (collab !== null) addPart(collab * 10, 0.10);
    if (mcqPct !== null) addPart(mcqPct, 0.30);
    if (tierBase !== null && weightedParts.length === 0) addPart(tierBase, 1.0);
  } else if (normMode === 'hiring') {
    const cred = parseNumericScore10(m.resumeVerification?.credibilityScore ?? breakdown['Resume Credibility']);
    const collab = parseNumericScore10(m.collaboration?.score ?? breakdown['Collaboration']);
    if (cred !== null) addPart(cred * 10, 0.32);
    if (collab !== null) addPart(collab * 10, 0.20);
    if (tierBase !== null) addPart(tierBase, 0.23);
    if (mcqPct !== null) addPart(mcqPct, 0.25);
  } else if (normMode === 'layoff') {
    const crit = parseNumericScore10(m.criticalityAssessment?.score ?? breakdown['Role Criticality']);
    const impact = parseNumericScore10(m.businessImpact?.directImpactScore ?? breakdown['Business Impact']);
    const vers = parseNumericScore10(m.versatility?.score ?? breakdown['Versatility']);
    if (crit !== null) addPart(crit * 10, 0.35);
    if (impact !== null) addPart(impact * 10, 0.30);
    if (vers !== null) addPart(vers * 10, 0.20);
    if (mcqPct !== null) addPart(mcqPct, 0.15);
    else if (tierBase !== null) addPart(tierBase, 0.15);
  } else {
    // Retention mode
    const eng = parseNumericScore10(m.engagement?.score ?? m.engagementScore ?? breakdown['Engagement']);
    const collab = parseNumericScore10(m.collaboration?.score ?? breakdown['Collaboration']);
    const burnout = parseNumericScore10(m.burnout?.score ?? m.burnoutScore ?? breakdown['Burnout Risk']);
    if (eng !== null) addPart(eng * 10, 0.32);
    if (collab !== null) addPart(collab * 10, 0.20);
    // Low burnout (1) = healthier sustainability (100), high burnout (10) = 10
    if (burnout !== null) addPart(clamp((11 - burnout) * 10, 10, 100), 0.23);
    if (mcqPct !== null) addPart(mcqPct, 0.25);
    else if (tierBase !== null) addPart(tierBase, 0.25);
  }

  let rawScore = 50;
  if (weightedParts.length > 0) {
    const totalW = weightedParts.reduce((acc, p) => acc + p.weight, 0);
    rawScore = weightedParts.reduce((acc, p) => acc + p.value * p.weight, 0) / totalW;
  } else if (tierBase !== null) {
    rawScore = tierBase;
  }

  // Strict rubbish / reject caps so low-effort or rejected attempts never outrank genuine answers
  const isExplicitReject = /do not hire|not qualified|do not retain|separation|redundant|pip|flag for review|not selected|laid off/i.test(
    decisionStr
  );
  if (qualityAudit && qualityAudit.rubbishRatio >= 0.5) {
    rawScore = Math.min(rawScore, 22);
  } else if (qualityAudit && qualityAudit.rubbishRatio > 0) {
    rawScore = Math.min(rawScore - qualityAudit.rubbishRatio * 28, 58);
  } else if (isExplicitReject) {
    rawScore = Math.min(rawScore, 34);
  }

  const overallScore = Math.round(clamp(rawScore, 0, 100));
  const aiPassFail = overallScore >= 60 && !isExplicitReject ? 'Pass' : 'Fail';

  return { overallScore, aiPassFail };
}

module.exports = { computeOverallScore };
