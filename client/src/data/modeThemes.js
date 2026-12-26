// Frontend Theme & Configuration Definitions for Unified Modes (100% Pure Light Palette — Zero Blue)

export const MODE_THEMES = {
  hiring: {
    id: 'hiring',
    name: 'Hiring Mode',
    shortTitle: 'Hiring',
    badge: 'Candidate Hiring',
    tagline: 'Candidate Evaluation — Focus on Resume, Technical Competencies & Collaboration',
    description:
      'Tailored for interviewing job candidates. Evaluates verified resume projects, depth in core technical benchmarks, real-world problem-solving under constraints, and collaborative execution. Attrition, retention, and burnout questions are excluded.',
    notice:
      'Hiring Mode Active: Questions are strictly anchored in your resume achievements, core technical competencies, and collaborative execution. No attrition or burnout questions will be asked.',
    portalTitle: 'Talent Candidate Evaluation Portal',
    portalSubtitle:
      'Pre-employment technical assessment. Verify your practical experience, core role benchmarks, and collaborative problem solving.',
    idLabel: 'Candidate ID / Application # *',
    idPlaceholder: 'e.g. CAND-101 or APP-402',
    roleLabel: 'Applied Position / Target Role *',
    resumeLabel: 'Upload Candidate Resume (PDF) — Primary Source for Interview Questions *',
    submitButtonText: 'Start Candidate Hiring Assessment',
    evaluatingText: 'Compiling Candidate Hiring Report & Scorecard...',
    completedTitle: 'Candidate Interview Completed',
    completedSubtitle: 'Your technical responses and resume project verifications have been recorded.',
    completedDestination: 'Sent to Recruitment & Hiring Committee',
    colors: {
      primary: '#059669',
      secondary: '#065F46',
      gradientBg: 'from-emerald-50/70 via-[#FAF9F6] to-amber-50/30',
      containerBorder: 'border-emerald-200',
      badgeBg: 'bg-emerald-50',
      badgeText: 'text-emerald-800',
      badgeBorder: 'border-emerald-200',
      focusRing: 'focus:ring-emerald-500 focus:border-emerald-600',
      button: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald',
      buttonDisabled: 'bg-emerald-300',
      accentBox: 'bg-emerald-50/70 border-emerald-200 text-emerald-950',
      pillBg: 'bg-emerald-50',
      pillText: 'text-emerald-800',
      pillBorder: 'border-emerald-200',
      progressFill: 'bg-emerald-600',
      loadingSpinner: 'border-emerald-600',
    },
  },

  assessment: {
    id: 'assessment',
    name: 'Assessment Mode',
    shortTitle: 'Assessment',
    badge: 'Work Skills Appraisal',
    tagline: 'Work Skills & Performance — Focus on Day-to-Day Execution & Technical Mastery',
    description:
      'Tailored for existing employee periodic evaluations. Focuses on day-to-day role execution, software/system quality, delivery velocity, cross-team coordination, and structured upskilling roadmap. Excludes attrition questions.',
    notice:
      'Work Skills Mode Active: Questions focus on day-to-day engineering and role execution, deliverable quality, problem resolution, and continuous improvement. Excludes attrition questions.',
    portalTitle: 'Work Skills & Performance Appraisal',
    portalSubtitle:
      'Periodic internal competency evaluation. Demonstrate your day-to-day engineering rigor, delivery ownership, and execution depth.',
    idLabel: 'Employee ID *',
    idPlaceholder: 'e.g. EMP-101',
    roleLabel: 'Current Position / Job Role *',
    resumeLabel: 'Upload Resume / Project Portfolio (PDF)',
    submitButtonText: 'Start Work Skills Assessment',
    evaluatingText: 'Generating Work Skills Performance Appraisal...',
    completedTitle: 'Work Skills Assessment Completed',
    completedSubtitle: 'Your practical engineering competencies and execution reviews have been compiled.',
    completedDestination: 'Sent to Engineering Director & HR Leadership',
    colors: {
      primary: '#0F766E',
      secondary: '#065F46',
      gradientBg: 'from-teal-50/70 via-[#FAF9F6] to-emerald-50/40',
      containerBorder: 'border-teal-200',
      badgeBg: 'bg-teal-50',
      badgeText: 'text-teal-800',
      badgeBorder: 'border-teal-200',
      focusRing: 'focus:ring-teal-500 focus:border-teal-600',
      button: 'bg-teal-700 hover:bg-teal-800 text-white shadow-emerald',
      buttonDisabled: 'bg-teal-300',
      accentBox: 'bg-teal-50/70 border-teal-200 text-teal-950',
      pillBg: 'bg-teal-50',
      pillText: 'text-teal-800',
      pillBorder: 'border-teal-200',
      progressFill: 'bg-teal-600',
      loadingSpinner: 'border-teal-600',
    },
  },

  retention: {
    id: 'retention',
    name: 'Retention Mode',
    shortTitle: 'Retention',
    badge: 'Retention & Well-being',
    tagline: 'Talent Retention — Focus on Flight Risk, Burnout Index, Engagement & Stay Factors',
    description:
      'The comprehensive talent retention evaluation. Assesses technical skills, workload stress, burnout index, company alignment, attrition flight-risk signals, and strategic retention recommendations.',
    notice:
      'Retention Mode Active: Comprehensive evaluation reviewing role competencies, workload pacing, burnout index, engagement, and personal development.',
    portalTitle: 'Employee Experience & Retention Portal',
    portalSubtitle:
      'Comprehensive talent experience assessment. Benchmark your role competencies, share feedback on workload pacing, and align career goals.',
    idLabel: 'Employee ID *',
    idPlaceholder: 'e.g. EMP-101',
    roleLabel: 'Job Role / Position *',
    resumeLabel: 'Upload Resume (PDF)',
    submitButtonText: 'Start Retention Assessment',
    evaluatingText: 'Analyzing Engagement, Well-being & Retention Strategy...',
    completedTitle: 'Retention Evaluation Completed',
    completedSubtitle: 'Your workload feedback, skill benchmarks, and career alignment have been captured.',
    completedDestination: 'Sent to HR Talent & People Operations',
    colors: {
      primary: '#D97706',
      secondary: '#B45309',
      gradientBg: 'from-amber-50/70 via-[#FAF9F6] to-emerald-50/30',
      containerBorder: 'border-amber-200',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-900',
      badgeBorder: 'border-amber-200',
      focusRing: 'focus:ring-amber-500 focus:border-amber-600',
      button: 'bg-amber-600 hover:bg-amber-700 text-white shadow-soft',
      buttonDisabled: 'bg-amber-300',
      accentBox: 'bg-amber-50/70 border-amber-200 text-amber-950',
      pillBg: 'bg-amber-50',
      pillText: 'text-amber-900',
      pillBorder: 'border-amber-200',
      progressFill: 'bg-amber-600',
      loadingSpinner: 'border-amber-600',
    },
  },

  layoff: {
    id: 'layoff',
    name: 'Layoff Mode',
    shortTitle: 'Layoff',
    badge: 'Workforce Impact',
    tagline: 'Workforce Restructuring — Focus on Role Criticality, Business Impact & Versatility',
    description:
      'Objective, evidence-based workforce alignment assessment. Measures core project criticality, direct business value delivered, cross-functional versatility and adaptability, operational independence, and redundancy risk.',
    notice:
      'Workforce Impact Mode Active: Focuses on core system criticality, delivered business value, multi-stack versatility, and operational resilience under team constraints.',
    portalTitle: 'Workforce Restructuring & Impact Review',
    portalSubtitle:
      'Objective talent alignment review. Evaluates essential system dependencies, direct business output, and cross-functional flexibility.',
    idLabel: 'Employee ID *',
    idPlaceholder: 'e.g. EMP-101',
    roleLabel: 'Current Position / Department Role *',
    resumeLabel: 'Upload Resume / Deliverables Portfolio (PDF)',
    submitButtonText: 'Start Workforce Impact Assessment',
    evaluatingText: 'Compiling Objective Workforce Impact & Criticality Report...',
    completedTitle: 'Workforce Review Completed',
    completedSubtitle: 'Your operational criticality, business value, and cross-functional versatility have been recorded.',
    completedDestination: 'Sent to Strategic Workforce Planning & Executive HR',
    colors: {
      primary: '#BE123C',
      secondary: '#9F1239',
      gradientBg: 'from-rose-50/60 via-[#FAF9F6] to-stone-100/60',
      containerBorder: 'border-rose-200',
      badgeBg: 'bg-rose-50',
      badgeText: 'text-rose-900',
      badgeBorder: 'border-rose-200',
      focusRing: 'focus:ring-rose-500 focus:border-rose-600',
      button: 'bg-rose-700 hover:bg-rose-800 text-white shadow-soft',
      buttonDisabled: 'bg-rose-300',
      accentBox: 'bg-rose-50/70 border-rose-200 text-rose-950',
      pillBg: 'bg-rose-50',
      pillText: 'text-rose-900',
      pillBorder: 'border-rose-200',
      progressFill: 'bg-rose-700',
      loadingSpinner: 'border-rose-700',
    },
  },
};

export const DEFAULT_CLIENT_MODE = 'retention';

export function getClientModeTheme(modeKey) {
  if (!modeKey) return MODE_THEMES[DEFAULT_CLIENT_MODE];
  const normalized = String(modeKey).toLowerCase().trim();
  return MODE_THEMES[normalized] || MODE_THEMES[DEFAULT_CLIENT_MODE];
}
