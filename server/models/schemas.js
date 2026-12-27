const mongoose = require('mongoose');
const { ResilientCollection } = require('../config/db');

// --- Investigation Schema ---
const InvestigationSchema = new mongoose.Schema({
  ownerEmail: { type: String, index: true, default: '' },
  title: { type: String, default: 'Compliance Investigation' },
  objective: { type: String, required: true },
  rulebookText: { type: String, default: '' },
  targetDocuments: [{
    filename: String,
    fileType: String,
    extractedChars: Number
  }],
  targetUrls: [String],
  extractedFacts: { type: mongoose.Schema.Types.Mixed, default: {} },
  compiledRules: { type: mongoose.Schema.Types.Mixed, default: [] },
  unparsedStatements: { type: mongoose.Schema.Types.Mixed, default: [] },
  ruleEngineResult: {
    status: { type: String, enum: ['compliant', 'violation', 'indeterminate', 'needs_review', 'pending'], default: 'pending' },
    summary: String,
    complianceScore: Number,
    ruleEvaluations: mongoose.Schema.Types.Mixed,
    indeterminateReasons: [String]
  },
  evidenceGraph: {
    nodes: [{ id: String, label: String, type: String, properties: mongoose.Schema.Types.Mixed }],
    edges: [{ id: String, source: String, target: String, relation: String, properties: mongoose.Schema.Types.Mixed }]
  },
  metrics: {
    latencyMs: Number,
    rulesCount: Number,
    documentsCount: Number,
    conflictsDetected: Number
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// --- Job Requirement Schema ---
const JobRequirementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  department: { type: String, default: 'Engineering' },
  jdText: { type: String, required: true },
  skillsRequired: [String],
  experienceRange: String,
  status: { type: String, default: 'Active' },
  createdAt: { type: Date, default: Date.now }
});

// --- Candidate Assessment Schema ---
const CandidateAssessmentSchema = new mongoose.Schema({
  employeeName: { type: String, required: true },
  email: { type: String },
  jobRoleId: { type: String },
  jobRoleTitle: { type: String, default: 'Software Engineer' },
  department: { type: String, default: 'Engineering' },
  status: { type: String, default: 'Enrolled' }, // Enrolled, Ready for Interview, In Progress, Completed, Evaluated
  resumeText: { type: String, default: '' },
  skills: [String],
  experienceYears: Number,
  mode: { type: String, default: 'hiring' },
  
  // Real-time interview chat history
  chatHistory: [{
    role: { type: String, enum: ['system', 'assistant', 'user'] },
    content: String,
    timestamp: { type: Date, default: Date.now }
  }],
  
  // Proctoring telemetry
  proctoringStatus: { type: String, default: 'Clean' }, // Clean, Warning, Flagged
  proctoringEvents: [{
    category: String,
    description: String,
    riskWeight: Number,
    timestamp: { type: Date, default: Date.now }
  }],
  
  // Honeypot test tracking
  honeypotTriggered: { type: Boolean, default: false },
  honeypotBluffed: { type: Boolean, default: false },
  
  // AI Competency Evaluation
  overallSuitability: { type: Number, default: 0 },
  competencyScores: {
    Communication: { type: Number, default: 0 },
    Technical: { type: Number, default: 0 },
    ProblemSolving: { type: Number, default: 0 },
    Integrity: { type: Number, default: 0 }
  },
  hrDecision: { type: String, default: 'Pending' }, // Recommend Hire, Hold for Review, Do Not Hire
  decisionSummary: String,
  qaReport: [{
    question: String,
    candidateAnswer: String,
    idealAnswer: String,
    scoreOutOf10: Number,
    critique: String
  }],
  passcode: { type: String, default: '' },
  inviteId: { type: String, default: '' },
  pdfReportPath: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// --- Assessment Campaign / HR Drive Schema ---
const AssessmentCampaignSchema = new mongoose.Schema({
  title: { type: String, required: true },
  mode: { type: String, enum: ['hiring', 'assessment', 'retention', 'layoff'], default: 'hiring' },
  roles: [String],
  instructions: { type: String, default: '' },
  topicsConfig: { type: mongoose.Schema.Types.Mixed, default: {} },
  dispersedTopics: [String],
  totalQuestions: { type: Number, default: 8 },
  mcqCount: { type: Number, default: 2 },
  conversationalCount: { type: Number, default: 6 },
  candidateCount: { type: Number, default: 0 },
  emailsSentCount: { type: Number, default: 0 },
  cutoffScore: { type: Number, default: null },
  resultsLocked: { type: Boolean, default: false },
  resultsLockedAt: { type: Date },
  status: { type: String, enum: ['Active', 'Closed', 'Completed', 'Archived'], default: 'Active' },
  closedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// --- Candidate Scheduled Test Invite Schema (Unique Per-Candidate Passcode & Result Lifecycle) ---
const CandidateInviteSchema = new mongoose.Schema({
  campaignId: { type: String, index: true, default: '' },
  campaignTitle: { type: String, default: '' },
  passcode: { type: String, required: true, index: true },
  testLink: { type: String, default: '' },
  candidateName: { type: String, required: true },
  candidateEmail: { type: String, required: true, index: true },
  phone: { type: String, default: '' },
  employeeId: { type: String, default: '' },
  role: { type: String, default: 'Software Engineer' },
  allowedRoles: [String],
  department: { type: String, default: 'Engineering' },
  portalType: { type: String, enum: ['assessment', 'interview'], default: 'assessment' },
  candidateId: { type: String, default: '' },
  jobId: { type: String, default: '' },
  mode: { type: String, default: 'hiring' },
  topicsConfig: { type: mongoose.Schema.Types.Mixed, default: null },
  dispersedTopics: [String],
  scheduledFor: { type: String, default: '' },
  notes: { type: String, default: '' },
  workHistory: { type: String, default: '' },
  managerFeedback: { type: String, default: '' },
  profileDetails: { type: mongoose.Schema.Types.Mixed, default: null },
  emailSent: { type: Boolean, default: false },
  emailProvider: { type: String, default: '' },
  emailError: { type: String, default: '' },
  emailSentAt: { type: Date },
  // Post-assessment score analysis & AI decision
  assessmentId: { type: String, default: '' },
  overallScore: { type: Number, default: null },
  aiPassFail: { type: String, default: '' },
  aiDecision: { type: String, default: '' },
  scoreSummary: { type: String, default: '' },
  codingMcqScore: { type: String, default: '' },
  scoreBreakdown: { type: mongoose.Schema.Types.Mixed, default: null },
  metrics: { type: mongoose.Schema.Types.Mixed, default: null },
  reportFile: { type: String, default: '' },
  reportUrl: { type: String, default: '' },
  downloadUrl: { type: String, default: '' },
  // Proctoring telemetry captured during candidate assessment
  integrityScore: { type: Number, default: 100 },
  proctoringStatus: { type: String, default: 'Clean' },
  proctoringEvents: [{
    category: String,
    description: String,
    riskWeight: Number,
    timestamp: { type: Date, default: Date.now },
  }],
  // HR Final Result Declaration, Full-Cycle Promotion & Email
  hrDecision: { type: String, default: '' },
  workStatusDecision: { type: String, default: '' },
  hrRemarks: { type: String, default: '' },
  promotedToCampaignId: { type: String, default: '' },
  promotedToCampaignTitle: { type: String, default: '' },
  promotedInviteId: { type: String, default: '' },
  promotedPasscode: { type: String, default: '' },
  resultDeclaredAt: { type: Date },
  resultEmailSent: { type: Boolean, default: false },
  resultEmailProvider: { type: String, default: '' },
  resultEmailError: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Scheduled', 'Active', 'Completed', 'Result Declared', 'Revoked'],
    default: 'Scheduled',
  },
  usedAt: { type: Date },
  completedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// --- Activity Log Schema ---
const ActivityLogSchema = new mongoose.Schema({
  candidateId: { type: String, index: true },
  eventCategory: { type: String, index: true },
  description: String,
  riskWeight: { type: Number, default: 1 },
  timestamp: { type: Date, default: Date.now }
});

// --- Compliance Free-Trial Usage Schema (1 Free Run per Google Account) ---
const ComplianceUsageSchema = new mongoose.Schema({
  googleSub: { type: String, index: true, default: '' },
  email: { type: String, required: true, index: true },
  name: { type: String, default: '' },
  picture: { type: String, default: '' },
  usageCount: { type: Number, default: 0 },
  maxFreeRuns: { type: Number, default: 1 },
  isPaid: { type: Boolean, default: false },
  investigationIds: [String],
  lastRunAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

let MongooseInvestigation,
  MongooseJob,
  MongooseCampaign,
  MongooseCandidate,
  MongooseCandidateInvite,
  MongooseActivityLog,
  MongooseComplianceUsage;

try {
  MongooseInvestigation = mongoose.model('Investigation', InvestigationSchema);
  MongooseJob = mongoose.model('JobRequirement', JobRequirementSchema);
  MongooseCampaign = mongoose.model('AssessmentCampaign', AssessmentCampaignSchema);
  MongooseCandidate = mongoose.model('CandidateAssessment', CandidateAssessmentSchema);
  MongooseCandidateInvite = mongoose.model('CandidateInvite', CandidateInviteSchema);
  MongooseActivityLog = mongoose.model('ActivityLog', ActivityLogSchema);
  MongooseComplianceUsage = mongoose.model('ComplianceUsage', ComplianceUsageSchema);
} catch (e) {
  // If model already registered
  MongooseInvestigation = mongoose.model('Investigation');
  MongooseJob = mongoose.model('JobRequirement');
  MongooseCampaign = mongoose.model('AssessmentCampaign');
  MongooseCandidate = mongoose.model('CandidateAssessment');
  MongooseCandidateInvite = mongoose.model('CandidateInvite');
  MongooseActivityLog = mongoose.model('ActivityLog');
  MongooseComplianceUsage = mongoose.model('ComplianceUsage');
}

module.exports = {
  Investigation: new ResilientCollection('investigations', MongooseInvestigation),
  JobRequirement: new ResilientCollection('jobs', MongooseJob),
  AssessmentCampaign: new ResilientCollection('campaigns', MongooseCampaign),
  CandidateAssessment: new ResilientCollection('candidates', MongooseCandidate),
  CandidateInvite: new ResilientCollection('candidateInvites', MongooseCandidateInvite),
  ActivityLog: new ResilientCollection('activityLogs', MongooseActivityLog),
  ComplianceUsage: new ResilientCollection('complianceUsages', MongooseComplianceUsage)
};

