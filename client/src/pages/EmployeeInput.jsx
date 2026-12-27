import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { ROLES_DATA, getSkillsForRole } from '../data/rolesData';
import { getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import ThoughtLine from './ThoughtLine';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';
import {
  FiTarget,
  FiCheckCircle,
  FiArrowRight,
  FiArrowLeft,
  FiUploadCloud,
  FiCode,
  FiActivity,
  FiChevronDown,
  FiLock,
} from 'react-icons/fi';

const STEPS_META = [
  { id: 'basic-info', number: '01', label: 'Details & Role' },
  { id: 'resume', number: '02', label: 'Resume (Required)' },
  { id: 'skills', number: '03', label: 'Skills Rating (1–10)' },
  { id: 'launch', number: '04', label: 'Start Assessment' },
];

const MODE_ACCENT_MAP = {
  hiring: 'emerald',
  assessment: 'forest',
  retention: 'amber',
  layoff: 'rose',
};

function getSkillTierLabel(score) {
  if (!score) return 'Not rated (Optional)';
  if (score <= 3) return 'Foundational';
  if (score <= 6) return 'Intermediate';
  if (score <= 8) return 'Advanced';
  return 'Expert Mastery';
}

export default function EmployeeInput({
  activeMode = 'retention',
  initialCandidate = null,
  onStartAssessment,
}) {
  // Open directly on Step 01 (Details & Role) — hero overview screen removed
  const [currentPage, setCurrentPage] = useState('basic-info');
  const [prewarmKey] = useState(
    () => `pw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  // Candidate ID assigned by HR (strictly read-only for Hiring/Assessment; Company Employee ID collected for Retention/Layoff)
  const [fallbackCandidateId] = useState(
    () => `CAND-${Date.now().toString().slice(-5)}`
  );
  const assignedCandidateId = initialCandidate?.employeeId || fallbackCandidateId;
  const isCompanyMode = activeMode === 'retention' || activeMode === 'layoff';
  const hasRealCompanyEmpId =
    Boolean(initialCandidate?.employeeId) && !/^CAND-/i.test(initialCandidate.employeeId);

  const [companyEmployeeId, setCompanyEmployeeId] = useState(() =>
    hasRealCompanyEmpId ? initialCandidate.employeeId : ''
  );
  const [name, setName] = useState(() => initialCandidate?.name || '');
  const [role, setRole] = useState(() => initialCandidate?.targetRole || '');
  const [roleSkills, setRoleSkills] = useState(() =>
    initialCandidate?.targetRole ? getSkillsForRole(initialCandidate.targetRole) : []
  );

  // Mode-specific required details
  const [modeDetails, setModeDetails] = useState({
    // Assessment mode (students / college assessments)
    collegeName: '',
    collegeRollNo: '',
    branchAndYear: '',
    // Hiring mode (job applicants)
    currentOrgOrCollege: '',
    highestQualification: '',
    experienceYears: '',
    city: '',
    // Retention & Layoff modes (internal company employees)
    companyName: '',
    department: '',
    managerName: '',
    tenure: '',
    coreSystemsOwned: '',
  });

  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  const [skillRatings, setSkillRatings] = useState({});

  const [mcqCacheStatus, setMcqCacheStatus] = useState('idle');
  const [cachedMcqs, setCachedMcqs] = useState({});
  const [questionCacheStatus, setQuestionCacheStatus] = useState('idle');
  const [cachedQuestions, setCachedQuestions] = useState({});

  const [isStreaming, setIsStreaming] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  const [searchQuery, setSearchQuery] = useState(() => initialCandidate?.targetRole || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const resumeDebounceRef = useRef(null);
  const prefilledRef = useRef(false);

  const theme = getClientModeTheme(activeMode);
  const colors = theme.colors || {};
  const loaderAccent = MODE_ACCENT_MAP[activeMode] || 'emerald';

  const effectiveEmployeeId = isCompanyMode
    ? companyEmployeeId.trim() || assignedCandidateId
    : assignedCandidateId;

  const isRoleLocked = Boolean(initialCandidate?.targetRole);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const triggerMcqPrewarm = async (selectedRole, skillsList, ratingsMap = skillRatings) => {
    if (!selectedRole || selectedRole.trim().length < 2) return;
    setMcqCacheStatus('caching');
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/prewarm-mcqs`, {
        prewarmKey,
        role: selectedRole,
        roleSkills: skillsList,
        skillRatings: ratingsMap,
        mode: activeMode,
      });
      if (res.data?.mcqs) {
        setCachedMcqs(res.data.mcqs);
      }
      setMcqCacheStatus('cached');
    } catch (err) {
      console.warn('Background MCQ prewarm notice:', err.message);
      setMcqCacheStatus('idle');
    }
  };

  // Automatically prewarm MCQs in the background when entering via a scheduled candidate invite
  useEffect(() => {
    const invitedRole = initialCandidate?.targetRole;
    if (!invitedRole || prefilledRef.current) return undefined;
    prefilledRef.current = true;
    let cancelled = false;
    const skills = getSkillsForRole(invitedRole);

    axios
      .post(`${API_BASE_URL}/employee/prewarm-mcqs`, {
        prewarmKey,
        role: invitedRole,
        roleSkills: skills,
        skillRatings: {},
        mode: activeMode,
      })
      .then((res) => {
        if (cancelled) return;
        if (res.data?.mcqs) {
          setCachedMcqs(res.data.mcqs);
        }
        setMcqCacheStatus('cached');
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn('Background MCQ prewarm notice:', err.message);
        setMcqCacheStatus('idle');
      });

    return () => {
      cancelled = true;
    };
  }, [initialCandidate?.targetRole, prewarmKey, activeMode]);

  useEffect(() => {
    if (currentPage !== 'launch') return undefined;
    const startTimer = setTimeout(() => {
      setIsStreaming(true);
    }, 10);
    const settleTimer = setTimeout(() => {
      setIsStreaming(false);
    }, 2200);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(settleTimer);
    };
  }, [currentPage]);

  const triggerResumeQuestionsPrewarm = async (extractedResume, currentRole, skillsList) => {
    if (!extractedResume || extractedResume.trim().length < 10) return;
    setQuestionCacheStatus('caching');
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/prewarm-questions`, {
        prewarmKey,
        employeeId: effectiveEmployeeId,
        name: name || 'Candidate',
        role: currentRole || role || 'Software Engineer',
        roleSkills: skillsList || roleSkills,
        resumeText: extractedResume,
        mode: activeMode,
      });
      if (res.data?.questions) {
        setCachedQuestions(res.data.questions);
        try {
          sessionStorage.setItem(
            `nex_q_cache_${prewarmKey}`,
            JSON.stringify(res.data.questions)
          );
        } catch {
          // Ignore storage quota errors
        }
      }
      setQuestionCacheStatus('cached');
    } catch (err) {
      console.warn('Background resume question prewarm notice:', err.message);
      setQuestionCacheStatus('idle');
    }
  };

  const filteredCategories = ROLES_DATA.map((cat) => {
    const matchingRoles = cat.roles.filter(
      (r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    return { ...cat, roles: matchingRoles };
  }).filter((cat) => cat.roles.length > 0);

  const handleSelectRole = (selectedRoleTitle) => {
    setRole(selectedRoleTitle);
    setSearchQuery(selectedRoleTitle);
    const skills = getSkillsForRole(selectedRoleTitle);
    setRoleSkills(skills);
    setIsDropdownOpen(false);
    triggerMcqPrewarm(selectedRoleTitle, skills);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setResumeFileName(file.name);
    setIsParsing(true);
    setResumeText('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await axios.post(`${API_BASE_URL}/employee/parse-resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const extracted = res.data.extractedText || '';
      setResumeText(extracted);
      triggerResumeQuestionsPrewarm(extracted, role, roleSkills);
    } catch (err) {
      console.error(err);
      alert('Failed to parse resume text.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleManualResumeUpdate = (updatedText) => {
    setResumeText(updatedText);
    if (resumeDebounceRef.current) clearTimeout(resumeDebounceRef.current);
    if (updatedText && updatedText.trim().length > 25) {
      resumeDebounceRef.current = setTimeout(() => {
        triggerResumeQuestionsPrewarm(updatedText, role, roleSkills);
      }, 700);
    }
  };

  const handleRateSkill = (skillName, score) => {
    setSkillRatings((prev) => {
      let nextRatings;
      if (prev[skillName] === score) {
        const copy = { ...prev };
        delete copy[skillName];
        nextRatings = copy;
      } else {
        nextRatings = { ...prev, [skillName]: score };
      }
      triggerMcqPrewarm(role, roleSkills, nextRatings);
      return nextRatings;
    });
  };

  const buildActiveProfilePayload = () => {
    if (activeMode === 'assessment') {
      return {
        'College Name': modeDetails.collegeName,
        'College Roll No': modeDetails.collegeRollNo,
        'Branch & Year': modeDetails.branchAndYear,
      };
    }
    if (activeMode === 'retention') {
      return {
        'Company Employee ID': companyEmployeeId,
        'Company Name': modeDetails.companyName,
        'Department': modeDetails.department,
        'Reporting Manager': modeDetails.managerName,
        'Tenure': modeDetails.tenure,
      };
    }
    if (activeMode === 'layoff') {
      return {
        'Company Employee ID': companyEmployeeId,
        'Company Name': modeDetails.companyName,
        'Department': modeDetails.department,
        'Reporting Manager': modeDetails.managerName,
        'Tenure & Systems Owned': modeDetails.coreSystemsOwned,
      };
    }
    // Hiring mode
    return {
      'Organization / College': modeDetails.currentOrgOrCollege,
      'Highest Qualification': modeDetails.highestQualification,
      'Experience': modeDetails.experienceYears,
      'City': modeDetails.city,
    };
  };

  // Validate Step 01 mode-specific mandatory details
  const isStep1Valid = (() => {
    if (!name.trim() || !role.trim()) return false;
    if (activeMode === 'assessment') {
      return Boolean(
        modeDetails.collegeName.trim() &&
          modeDetails.collegeRollNo.trim() &&
          modeDetails.branchAndYear.trim()
      );
    }
    if (activeMode === 'retention') {
      return Boolean(
        companyEmployeeId.trim() &&
          modeDetails.companyName.trim() &&
          modeDetails.department.trim() &&
          modeDetails.managerName.trim() &&
          modeDetails.tenure.trim()
      );
    }
    if (activeMode === 'layoff') {
      return Boolean(
        companyEmployeeId.trim() &&
          modeDetails.companyName.trim() &&
          modeDetails.department.trim() &&
          modeDetails.managerName.trim() &&
          modeDetails.coreSystemsOwned.trim()
      );
    }
    // Hiring mode
    return Boolean(
      modeDetails.currentOrgOrCollege.trim() &&
        modeDetails.highestQualification.trim() &&
        modeDetails.experienceYears.trim()
    );
  })();

  // Resume is strictly compulsory
  const isResumeValid = resumeText.trim().length >= 30;

  const handleStartAssessment = async (e) => {
    if (e) e.preventDefault();
    if (!isResumeValid) {
      alert('Uploading your PDF resume is compulsory before starting the assessment.');
      setCurrentPage('resume');
      return;
    }

    const currentSkills = roleSkills.length > 0 ? roleSkills : getSkillsForRole(role);

    setIsStarting(true);
    setIsStreaming(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/start`, {
        prewarmKey,
        employeeId: effectiveEmployeeId,
        name,
        role,
        roleSkills: currentSkills,
        skillRatings,
        resumeText,
        mode: activeMode,
        candidateProfileDetails: buildActiveProfilePayload(),
        cachedMcqs,
        cachedQuestions,
      });

      setIsStreaming(false);

      onStartAssessment({
        assessmentId: res.data.assessmentId,
        employeeId: effectiveEmployeeId,
        name,
        role,
        skills: res.data.skills || currentSkills,
        skillRatings,
        firstQuestion: res.data.firstQuestion || null,
        mode: res.data.mode || activeMode,
      });
    } catch (err) {
      console.error('Failed to initialize assessment:', err);
      setIsStreaming(false);
      const serverError = err.response?.data?.message || err.response?.data?.error || err.message;
      alert(`Could not start assessment: ${serverError || 'Please check that the backend server is running.'}`);
    } finally {
      setIsStarting(false);
    }
  };

  const activeSkillsList =
    roleSkills.length > 0
      ? roleSkills
      : getSkillsForRole(role).length > 0
      ? getSkillsForRole(role)
      : [
          'Problem Solving & Architecture',
          'Code Quality & Maintainability',
          'System Design & Scalability',
          'Debugging & Root-Cause Analysis',
          'Cross-Functional Collaboration',
          'Technical Communication',
        ];

  const currentStepIndex = STEPS_META.findIndex((s) => s.id === currentPage);
  const ratedSkillsCount = Object.keys(skillRatings).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] text-stone-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Mode & Live Pre-Cache Telemetry Bar */}
        <div className="card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
              <ModeIcon mode={activeMode} className="w-3.5 h-3.5" />
              <span>{theme.name}</span>
            </span>
            {initialCandidate?.campaignTitle && (
              <span className="text-xs font-bold text-[#141311]">
                {initialCandidate.campaignTitle}
              </span>
            )}
            <span className="text-xs text-stone-500 font-mono font-semibold">
              STEP 0{currentStepIndex + 1} / 0{STEPS_META.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mcqCacheStatus !== 'idle' && (
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                mcqCacheStatus === 'cached'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {mcqCacheStatus === 'cached' ? (
                  <>
                    <FiCode className="w-3 h-3" />
                    <span>MCQs Cached</span>
                  </>
                ) : (
                  <OmniCheckMiniLoader size={13} label="Caching MCQs…" />
                )}
              </span>
            )}
            {questionCacheStatus !== 'idle' && (
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                questionCacheStatus === 'cached'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {questionCacheStatus === 'cached' ? (
                  <>
                    <FiActivity className="w-3 h-3" />
                    <span>Resume Qs Cached</span>
                  </>
                ) : (
                  <OmniCheckMiniLoader size={13} label="Generating Resume Qs…" />
                )}
              </span>
            )}
          </div>
        </div>

        {/* 4-Step Progress Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS_META.map((step, idx) => {
            const isActive = step.id === currentPage;
            const isDone = idx < currentStepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (idx <= currentStepIndex) setCurrentPage(step.id);
                }}
                disabled={idx > currentStepIndex}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-emerald-50 border-emerald-500 text-[#141311] ring-2 ring-emerald-500/15 shadow-xs cursor-pointer'
                    : isDone
                    ? 'bg-white border-emerald-200 text-[#141311] hover:border-emerald-400 cursor-pointer'
                    : 'bg-white/60 border-[#E7E4DC] text-stone-400 cursor-not-allowed'
                }`}
              >
                <div className={`text-[10px] font-mono uppercase tracking-wider font-bold ${isActive ? 'text-emerald-800' : isDone ? 'text-emerald-700' : 'text-stone-400'}`}>
                  {step.number}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {step.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* ==================================================================== */}
        {/* STEP 01: MODE-SPECIFIC DETAILS & LOCKED CANDIDATE ID                 */}
        {/* ==================================================================== */}
        {currentPage === 'basic-info' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E7E4DC] pb-5">
              <span className="eyebrow block mb-1">
                Step 01 • {theme.name} Details
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
                {activeMode === 'assessment'
                  ? 'Student & College Details'
                  : isCompanyMode
                  ? 'Employee & Company Details'
                  : 'Candidate Profile Details'}
              </h2>
              <p className="text-stone-600 text-sm mt-1">
                {activeMode === 'assessment'
                  ? 'Confirm your college name, roll number, and academic track before uploading your resume.'
                  : isCompanyMode
                  ? 'Verify your official company Employee ID, department, reporting manager, and tenure.'
                  : 'Complete your candidate background details below to proceed to compulsory resume upload.'}
              </p>
            </div>

            {/* Locked HR-Assigned Identity Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {!isCompanyMode ? (
                <div>
                  <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-2">
                    <span>Candidate ID (Assigned by HR)</span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
                      <FiLock className="w-3 h-3" /> Locked
                    </span>
                  </label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={assignedCandidateId}
                    className="field font-mono bg-[#F4F1EA] text-stone-700 cursor-not-allowed opacity-90"
                  />
                </div>
              ) : (
                <div>
                  <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-2">
                    <span>Company Employee ID *</span>
                    {hasRealCompanyEmpId && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
                        <FiLock className="w-3 h-3" /> Assigned
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    required
                    readOnly={hasRealCompanyEmpId}
                    disabled={hasRealCompanyEmpId}
                    value={companyEmployeeId}
                    onChange={(e) => setCompanyEmployeeId(e.target.value)}
                    placeholder="e.g. EMP-2048"
                    className={`field font-mono ${
                      hasRealCompanyEmpId ? 'bg-[#F4F1EA] text-stone-700 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="field"
                />
              </div>
            </div>

            {/* Mode-Specific Mandatory Fields */}
            {activeMode === 'assessment' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <div className="md:col-span-2">
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    College / University Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.collegeName}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, collegeName: e.target.value })
                    }
                    placeholder="e.g. VNR Vignana Jyothi Institute of Engineering & Technology"
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    College Roll Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.collegeRollNo}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, collegeRollNo: e.target.value })
                    }
                    placeholder="e.g. 22071A6701"
                    className="field bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Branch / Department &amp; Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.branchAndYear}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, branchAndYear: e.target.value })
                    }
                    placeholder="e.g. CSE (Data Science) • 2026"
                    className="field bg-white"
                  />
                </div>
              </div>
            )}

            {activeMode === 'hiring' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Current Company / College *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.currentOrgOrCollege}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, currentOrgOrCollege: e.target.value })
                    }
                    placeholder="e.g. Acme Corp or University Name"
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Highest Qualification / Degree *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.highestQualification}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, highestQualification: e.target.value })
                    }
                    placeholder="e.g. B.Tech in Computer Science"
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Total Experience *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.experienceYears}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, experienceYears: e.target.value })
                    }
                    placeholder="e.g. Fresher (0 yrs) or 2.5 Years"
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Current City / Location
                  </label>
                  <input
                    type="text"
                    value={modeDetails.city}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, city: e.target.value })
                    }
                    placeholder="e.g. Hyderabad, India"
                    className="field bg-white"
                  />
                </div>
              </div>
            )}

            {isCompanyMode && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Company / Organization Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.companyName}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, companyName: e.target.value })
                    }
                    placeholder="e.g. Acme Technologies Pvt. Ltd."
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Department / Team *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.department}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, department: e.target.value })
                    }
                    placeholder="e.g. Core Platform Engineering"
                    className="field bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                    Reporting Manager Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={modeDetails.managerName}
                    onChange={(e) =>
                      setModeDetails({ ...modeDetails, managerName: e.target.value })
                    }
                    placeholder="e.g. Rajesh Nair"
                    className="field bg-white"
                  />
                </div>
                {activeMode === 'retention' ? (
                  <div>
                    <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                      Tenure at Company *
                    </label>
                    <input
                      type="text"
                      required
                      value={modeDetails.tenure}
                      onChange={(e) =>
                        setModeDetails({ ...modeDetails, tenure: e.target.value })
                      }
                      placeholder="e.g. 2 Years 4 Months"
                      className="field bg-white"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                      Tenure &amp; Core Systems Owned *
                    </label>
                    <input
                      type="text"
                      required
                      value={modeDetails.coreSystemsOwned}
                      onChange={(e) =>
                        setModeDetails({ ...modeDetails, coreSystemsOwned: e.target.value })
                      }
                      placeholder="e.g. 3 Yrs • Billing API & Auth Service"
                      className="field bg-white"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Target Role (Locked if pre-assigned by HR invite, otherwise searchable dropdown) */}
            <div className="relative" ref={dropdownRef}>
              <label className="flex items-center justify-between text-xs font-mono font-semibold uppercase tracking-wider text-stone-600 mb-2">
                <span>{theme.roleLabel}</span>
                {isRoleLocked && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800">
                    <FiLock className="w-3 h-3" /> Assigned by HR
                  </span>
                )}
              </label>

              {isRoleLocked ? (
                <input
                  type="text"
                  readOnly
                  disabled
                  value={role}
                  className="field font-semibold bg-[#F4F1EA] text-[#141311] cursor-not-allowed"
                />
              ) : (
                <>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={searchQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSearchQuery(val);
                        setRole(val);
                        setIsDropdownOpen(true);
                        const skills = getSkillsForRole(val);
                        setRoleSkills(skills);
                        if (skills.length > 0) {
                          triggerMcqPrewarm(val, skills);
                        }
                      }}
                      onFocus={() => setIsDropdownOpen(true)}
                      placeholder="Search role e.g. Frontend Developer, Data Scientist, DevOps & Cloud Engineer..."
                      className="field pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      aria-label="Toggle role dropdown"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#141311] focus:outline-none cursor-pointer"
                    >
                      <FiChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  {isDropdownOpen && (
                    <div className="absolute z-30 w-full mt-2 bg-white border border-[#E7E4DC] rounded-xl shadow-lift max-h-72 overflow-y-auto">
                      {filteredCategories.length > 0 ? (
                        filteredCategories.map((category) => (
                          <div key={category.category} className="border-b border-[#E7E4DC] last:border-0">
                            <div className="px-3.5 py-2 bg-[#FAF9F6] text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest sticky top-0">
                              {category.category}
                            </div>
                            {category.roles.map((item) => (
                              <div
                                key={item.title}
                                onClick={() => handleSelectRole(item.title)}
                                className={`px-4 py-3 cursor-pointer hover:bg-emerald-50/70 transition-colors ${
                                  role === item.title ? 'bg-emerald-50' : ''
                                }`}
                              >
                                <div className="font-semibold text-[#141311] text-sm">{item.title}</div>
                                <div className="text-xs text-stone-500 truncate mt-0.5">
                                  {item.skills.slice(0, 5).join(' • ')}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-xs text-stone-600">
                          Custom role <span className="text-[#141311] font-semibold">&ldquo;{searchQuery}&rdquo;</span> selected.
                          <div className="mt-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIsDropdownOpen(false);
                                triggerMcqPrewarm(searchQuery, []);
                              }}
                              className="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Use Custom Role
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {role && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#141311] flex items-center gap-2">
                    <FiTarget className="w-4 h-4 text-emerald-700" />
                    <span>Mapped Competencies for {role}</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-200">
                    {activeSkillsList.length} Core Skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-white text-stone-700 text-xs font-medium px-3 py-1 rounded-lg border border-[#E7E4DC]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
              <div className="text-xs text-stone-500 flex items-center gap-1.5">
                {!isStep1Valid && (
                  <>
                    <FiLock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Complete all required (*) details above to continue.</span>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={!isStep1Valid}
                onClick={() => {
                  if (mcqCacheStatus === 'idle' && role.trim()) {
                    triggerMcqPrewarm(role, activeSkillsList);
                  }
                  setCurrentPage('resume');
                }}
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next: Upload Resume (Compulsory)</span>
                <FiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 02: COMPULSORY RESUME UPLOAD                                    */}
        {/* ==================================================================== */}
        {currentPage === 'resume' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E7E4DC] pb-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="eyebrow">
                    Step 02 • Resume Intelligence &amp; Question Pre-Generation
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200">
                    Compulsory
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
                  Upload Your Resume (PDF Mandatory)
                </h2>
                <p className="text-stone-600 text-sm mt-1">
                  Resume upload is mandatory. As soon as your PDF is extracted, OMNI-CHECK pre-generates your personalized technical questions in the background.
                </p>
              </div>
            </div>

            <label className="group relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-emerald-300 bg-[#FAF9F6] hover:bg-emerald-50/50 transition-all cursor-pointer text-center">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center border border-emerald-200 bg-white text-emerald-700 mb-3 shadow-sm">
                <FiUploadCloud className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-[#141311] mb-1">
                {resumeFileName ? `Uploaded: ${resumeFileName}` : `${theme.resumeLabel} *`}
              </span>
              <span className="text-xs text-stone-500">
                Click to select a PDF file (Max 10MB) • Required to unlock next step
              </span>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {isParsing && (
              <div className="rounded-2xl border border-emerald-200 bg-[#FAF9F6]">
                <OmniCheckLoader
                  size="sm"
                  accent={loaderAccent}
                  label="EXTRACTING RESUME INTELLIGENCE..."
                  sublabel="Parsing verified PDF text and pre-caching resume-anchored interview questions."
                  className="py-6"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono font-semibold uppercase tracking-wider text-stone-600">
                  Extracted Resume Content * (Compulsory)
                </label>
                {resumeText && (
                  <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1.5">
                    <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      {questionCacheStatus === 'cached'
                        ? 'Parsed & Questions Cached'
                        : questionCacheStatus === 'caching'
                        ? 'Parsed • Caching Questions…'
                        : 'Parsed Successfully'}
                    </span>
                  </span>
                )}
              </div>
              <textarea
                value={resumeText}
                onChange={(e) => handleManualResumeUpdate(e.target.value)}
                placeholder="Upload your PDF resume above (compulsory)..."
                className="field h-44 text-xs font-mono leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
              <button
                type="button"
                onClick={() => setCurrentPage('basic-info')}
                className="btn-secondary px-4 py-2.5 text-xs"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back to Details</span>
              </button>

              <div className="flex items-center gap-3">
                {!isResumeValid && (
                  <span className="text-xs text-amber-800 font-medium hidden sm:inline-flex items-center gap-1.5">
                    <FiLock className="w-3.5 h-3.5" />
                    <span>Upload your PDF resume to continue</span>
                  </span>
                )}
                <button
                  type="button"
                  disabled={isParsing || !isResumeValid}
                  onClick={() => setCurrentPage('skills')}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Next: Skills &amp; Competencies</span>
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 03: SKILLS & COMPETENCIES SELF-RATING (1-10, KEPT AS IS)        */}
        {/* ==================================================================== */}
        {currentPage === 'skills' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E7E4DC] pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="eyebrow">
                    Step 03 • Competency Self-Assessment
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#FAF9F6] text-stone-600 border border-[#E7E4DC]">
                    Optional • Non-Mandatory
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
                  Rate Your Skills &amp; Competencies (1–10)
                </h2>
                <p className="text-stone-600 text-sm mt-1">
                  Rate your confidence in the benchmark competencies for <span className="text-[#141311] font-semibold">{role}</span> from 1 to 10. All questions on this page are completely optional.
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="inline-block px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {ratedSkillsCount} / {activeSkillsList.length} Rated
                </span>
              </div>
            </div>

            <div className="space-y-3 max-h-[26rem] overflow-y-auto pr-1">
              {activeSkillsList.map((skill) => {
                const currentScore = skillRatings[skill] || null;
                return (
                  <div
                    key={skill}
                    className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-emerald-300 transition-all"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#141311]">{skill}</span>
                        <span className="text-[11px] text-stone-500 font-mono">(Optional)</span>
                      </div>
                      <span className={`text-xs font-mono font-semibold ${currentScore ? 'text-emerald-800' : 'text-stone-500'}`}>
                        {currentScore ? `${currentScore}/10 — ${getSkillTierLabel(currentScore)}` : 'Unrated'}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                        const isSelected = currentScore === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleRateSkill(skill, num)}
                            className={`py-2 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white border-emerald-700 shadow-sm'
                                : 'bg-white text-stone-600 border-[#E7E4DC] hover:border-emerald-400 hover:text-[#141311]'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E4DC]">
              <button
                type="button"
                onClick={() => setCurrentPage('resume')}
                className="btn-secondary px-4 py-2.5 text-xs"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back to Resume</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentPage('launch')}
                  className="btn-secondary px-4 py-2.5 text-xs"
                >
                  Skip Optional Ratings
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentPage('launch')}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer"
                >
                  <span>Next: To Assessment</span>
                  <FiArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP 04: PRE-ASSESSMENT THOUGHTLINE & FINAL LAUNCH SCREEN            */}
        {/* ==================================================================== */}
        {currentPage === 'launch' && (
          <div className="card p-6 sm:p-8 space-y-6">
            {isStarting ? (
              <OmniCheckLoader
                size="md"
                accent={loaderAccent}
                label={`INITIALIZING ${theme.name.toUpperCase()}...`}
                sublabel="Locking candidate profile, synchronizing cached technical MCQs, and launching the adaptive interviewer."
                className="py-10"
              />
            ) : (
              <>
                <div className="border-b border-[#E7E4DC] pb-5">
                  <span className="eyebrow block mb-1">
                    Step 04 • AI Assessment Readiness
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-[#141311] tracking-tight">
                    Ready to Begin Your {theme.name}
                  </h2>
                  <p className="text-stone-600 text-sm mt-1">
                    Review your session summary and reasoning trace below before launching the adaptive interview.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] flex flex-col items-start justify-center">
                  <ThoughtLine
                    working={isStreaming}
                    steps={['Reading the question', 'Searching your notes', 'Drafting an answer']}
                    label="Calibrating Session…"
                    doneLabel="Calibrated in"
                    glyph="pulse"
                    fontSize={15}
                    breathPeriod={1.6}
                    breathDepth={0.45}
                    settleDuration={350}
                    settleBlur={2}
                    collapsible
                    collapseOnSettle
                    showTimer
                    color="#141311"
                    glyphColor={colors.primary || '#059669'}
                    onSettle={(seconds) => console.log(`thought for ${seconds}s`)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500 block mb-0.5 font-mono uppercase text-[10px]">Participant</span>
                    <span className="text-[#141311] font-bold text-sm">
                      {name} ({effectiveEmployeeId})
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500 block mb-0.5 font-mono uppercase text-[10px]">Target Role</span>
                    <span className="text-[#141311] font-bold text-sm">{role}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500 block mb-0.5 font-mono uppercase text-[10px]">Pre-Cached Assets</span>
                    <span className="text-emerald-800 font-semibold">
                      {mcqCacheStatus === 'cached' ? 'Coding MCQs Cached' : 'Coding MCQs Ready'} •{' '}
                      {questionCacheStatus === 'cached' ? 'Resume Qs Cached' : 'Adaptive Engine Ready'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500 block mb-0.5 font-mono uppercase text-[10px]">Self-Rated Skills</span>
                    <span className="text-stone-700 font-semibold">
                      {ratedSkillsCount > 0 ? `${ratedSkillsCount} Competencies Rated` : 'Skipped (Optional)'}
                    </span>
                  </div>
                </div>

                <div className={`p-4 rounded-xl border text-xs leading-relaxed ${colors.accentBox || 'bg-emerald-50 border-emerald-200 text-emerald-950'}`}>
                  <strong className="block font-mono uppercase tracking-wider text-[11px] mb-1">
                    {theme.name} Mandate
                  </strong>
                  {theme.notice}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#E7E4DC]">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('skills')}
                    className="btn-secondary px-4 py-2.5 text-xs"
                  >
                    <FiArrowLeft className="w-4 h-4" />
                    <span>Back to Skills</span>
                  </button>

                  <button
                    type="button"
                    disabled={isStarting}
                    onClick={handleStartAssessment}
                    className="btn-primary-shimmer inline-flex items-center gap-3 px-8 py-3.5 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>{theme.submitButtonText}</span>
                    <FiArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
