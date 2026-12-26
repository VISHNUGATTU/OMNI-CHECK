import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { ROLES_DATA, getSkillsForRole } from '../data/rolesData';
import { getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import ThoughtLine from './ThoughtLine';
import { KineticLogoCenterpiece, OmniCheckLoader } from '../components/brand/OmniCheckBrand';
import {
  FiTarget,
  FiCheckCircle,
  FiArrowRight,
  FiArrowLeft,
  FiUploadCloud,
  FiUser,
  FiFileText,
  FiSliders,
  FiCpu,
  FiCode,
  FiShield,
  FiActivity,
  FiChevronDown
} from 'react-icons/fi';

const STEPS_META = [
  { id: 'hero', number: '01', label: 'Overview' },
  { id: 'basic-info', number: '02', label: 'Basic Info & Role' },
  { id: 'resume', number: '03', label: 'Resume Upload' },
  { id: 'skills', number: '04', label: 'Skills Rating (1–10)' },
  { id: 'launch', number: '05', label: 'Start Assessment' }
];

const MODE_ACCENT_MAP = {
  hiring: 'emerald',
  assessment: 'cobalt',
  retention: 'indigo',
  layoff: 'rose',
};

function getSkillTierLabel(score) {
  if (!score) return 'Not rated (Optional)';
  if (score <= 3) return 'Foundational';
  if (score <= 6) return 'Intermediate';
  if (score <= 8) return 'Advanced';
  return 'Expert Mastery';
}

export default function EmployeeInput({ activeMode = 'retention', onStartAssessment }) {
  // Multi-page wizard step: 'hero' | 'basic-info' | 'resume' | 'skills' | 'launch'
  const [currentPage, setCurrentPage] = useState('hero');

  // Unique prewarm key for server + client cache synchronization
  const [prewarmKey] = useState(
    () => `pw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );

  // Page 2: Basic Info & Role
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [roleSkills, setRoleSkills] = useState([]);

  // Page 3: Resume Upload & Parsing
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Page 4: Skills & Competencies 1–10 Self-Rating (Non-Mandatory)
  const [skillRatings, setSkillRatings] = useState({});

  // Background Cache Status & Cached Payloads
  const [mcqCacheStatus, setMcqCacheStatus] = useState('idle'); // 'idle' | 'caching' | 'cached'
  const [cachedMcqs, setCachedMcqs] = useState({});
  const [questionCacheStatus, setQuestionCacheStatus] = useState('idle'); // 'idle' | 'caching' | 'cached'
  const [cachedQuestions, setCachedQuestions] = useState({});

  // Page 5: Pre-Assessment ThoughtLine & Session Initialization
  const [isStreaming, setIsStreaming] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  // Searchable Dropdown state
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const resumeDebounceRef = useRef(null);

  const theme = getClientModeTheme(activeMode);
  const colors = theme.colors || {};
  const dark = theme.dark || {};
  const loaderAccent = MODE_ACCENT_MAP[activeMode] || 'cobalt';

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Trigger ThoughtLine reasoning animation when entering the 'launch' page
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

  // Immediately pre-generate and cache Coding MCQs when employee selects their role or skill competencies
  const triggerMcqPrewarm = async (selectedRole, skillsList, ratingsMap = skillRatings) => {
    if (!selectedRole || selectedRole.trim().length < 2) return;
    setMcqCacheStatus('caching');
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/prewarm-mcqs`, {
        prewarmKey,
        role: selectedRole,
        roleSkills: skillsList,
        skillRatings: ratingsMap,
        mode: activeMode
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

  // Immediately pre-generate and cache Resume-Anchored Questions when resume is uploaded/updated
  const triggerResumeQuestionsPrewarm = async (extractedResume, currentRole, skillsList) => {
    if (!extractedResume || extractedResume.trim().length < 10) return;
    setQuestionCacheStatus('caching');
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/prewarm-questions`, {
        prewarmKey,
        employeeId: employeeId || 'CANDIDATE',
        name: name || 'Candidate',
        role: currentRole || role || 'Software Engineer',
        roleSkills: skillsList || roleSkills,
        resumeText: extractedResume,
        mode: activeMode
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

  // Filter roles based on user typing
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

  // Handle PDF Upload and instant local text extraction + immediate question generation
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
        headers: { 'Content-Type': 'multipart/form-data' }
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

  // Also trigger question prewarm if user manually edits/updates resume text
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

  // Submit profile details & initiate assessment with mode + cached questions/MCQs
  const handleStartAssessment = async (e) => {
    if (e) e.preventDefault();

    const currentSkills = roleSkills.length > 0 ? roleSkills : getSkillsForRole(role);

    setIsStarting(true);
    setIsStreaming(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/employee/start`, {
        prewarmKey,
        employeeId,
        name,
        role,
        roleSkills: currentSkills,
        skillRatings,
        resumeText,
        mode: activeMode,
        cachedMcqs,
        cachedQuestions
      });

      setIsStreaming(false);

      onStartAssessment({
        assessmentId: res.data.assessmentId,
        employeeId,
        name,
        role,
        skills: res.data.skills || currentSkills,
        skillRatings,
        firstQuestion: res.data.firstQuestion || null,
        mode: res.data.mode || activeMode
      });
    } catch (err) {
      console.error('Failed to initialize assessment:', err);
      setIsStreaming(false);
      const serverError = err.response?.data?.error || err.message;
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
          'Technical Communication'
        ];

  const currentStepIndex = STEPS_META.findIndex((s) => s.id === currentPage);
  const ratedSkillsCount = Object.keys(skillRatings).length;

  // ============================================================================
  // PAGE 1: EXECUTIVE HERO STAGE + 4-STEP FLOW CARDS
  // ============================================================================
  if (currentPage === 'hero') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Midnight Sapphire Focal Hero Banner */}
        <section className="relative dark-hero rounded-3xl border border-white/10 overflow-hidden shadow-lift p-6 sm:p-10 text-white">
          <div className="pointer-events-none absolute inset-0 coord-grid opacity-30" />

          <div className="relative z-10">
            {/* Top Mode Configuration Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  Active Evaluation Protocol
                </span>
                <span className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold border ${dark.badge}`}>
                  <ModeIcon mode={activeMode} className="w-3.5 h-3.5" />
                  <span>{theme.name}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
                <FiShield className="w-3.5 h-3.5 text-cyan-400" />
                <span>HR CONFIGURED • ENCRYPTED SESSION</span>
              </div>
            </div>

            {/* Split Hero Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-[0.2em] border mb-5 ${dark.pill}`}>
                  <FiActivity className="w-3.5 h-3.5" />
                  <span>{theme.badge}</span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.08] mb-4">
                  {theme.portalTitle.split(' ').slice(0, -1).join(' ')}{' '}
                  <span className="gradient-text-dark">
                    {theme.portalTitle.split(' ').slice(-1)}
                  </span>
                </h1>

                <p className="text-base text-slate-200 leading-relaxed mb-3 max-w-2xl">
                  {theme.portalSubtitle}
                </p>
                <p className="text-sm text-slate-400 leading-relaxed mb-8 max-w-2xl">
                  {theme.description}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('basic-info')}
                    className="btn-primary-shimmer inline-flex items-center gap-3 px-7 py-3.5 rounded-xl font-semibold text-sm cursor-pointer"
                  >
                    <span>Start Assessment</span>
                    <FiArrowRight className="w-4 h-4" />
                  </button>

                  <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-mono text-slate-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>ZERO-LATENCY PRE-CACHING ACTIVE</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col items-center justify-center">
                <KineticLogoCenterpiece size="lg" accent={loaderAccent} />
                <div className="mt-4 text-center">
                  <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-300 font-semibold">
                    MODULE 03 • ADAPTIVE KERNEL
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Conversational Probes + Practical Code MCQs
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4-Step Assessment Flow Preview Cards (Crisp White Canvas) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: 'STEP 01',
              title: 'Role & Basic Profile',
              desc: 'Enter your ID, name, and target role. Role selection immediately caches Coding MCQs.',
              icon: FiUser,
              tone: 'bg-blue-50 text-blue-700 border-blue-200'
            },
            {
              step: 'STEP 02',
              title: 'Resume Intelligence',
              desc: 'Upload your PDF resume. Questions are generated and cached the moment your resume updates.',
              icon: FiFileText,
              tone: 'bg-cyan-50 text-cyan-700 border-cyan-200'
            },
            {
              step: 'STEP 03',
              title: 'Skills Rating (1–10)',
              desc: 'Optionally self-rate your role competencies from 1 to 10 (non-mandatory).',
              icon: FiSliders,
              tone: 'bg-indigo-50 text-indigo-700 border-indigo-200'
            },
            {
              step: 'STEP 04',
              title: 'Adaptive AI Session',
              desc: 'Complete conversational deep-dive probes and 2 practical code output MCQs.',
              icon: FiCpu,
              tone: 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }
          ].map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.step}
                onClick={() => setCurrentPage('basic-info')}
                className="group card p-5 hover:border-blue-300 hover:shadow-lift transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-blue-600">
                      {item.step}
                    </span>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${item.tone}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#060C1D] mb-1.5 group-hover:text-blue-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ============================================================================
  // MULTI-STEP WIZARD SHELL (PAGES 2, 3, 4, 5)
  // ============================================================================
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F4F7FC] text-slate-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Mode & Live Pre-Cache Telemetry Bar */}
        <div className="card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
              <ModeIcon mode={activeMode} className="w-3.5 h-3.5" />
              <span>{theme.name}</span>
            </span>
            <span className="text-xs text-slate-500 font-mono font-semibold">
              STEP 0{currentStepIndex + 1} / 0{STEPS_META.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mcqCacheStatus !== 'idle' && (
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                mcqCacheStatus === 'cached'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
              }`}>
                <FiCode className="w-3 h-3" />
                <span>{mcqCacheStatus === 'cached' ? 'MCQs Cached' : 'Caching MCQs…'}</span>
              </span>
            )}
            {questionCacheStatus !== 'idle' && (
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
                questionCacheStatus === 'cached'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
              }`}>
                <FiActivity className="w-3 h-3" />
                <span>{questionCacheStatus === 'cached' ? 'Resume Qs Cached' : 'Generating Resume Qs…'}</span>
              </span>
            )}
          </div>
        </div>

        {/* Stepper Pills */}
        <div className="grid grid-cols-5 gap-2">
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
                    ? 'bg-[#060C1D] border-[#060C1D] text-white shadow-cobalt cursor-pointer'
                    : isDone
                    ? 'bg-white border-blue-200 text-[#060C1D] hover:border-blue-400 cursor-pointer'
                    : 'bg-white/60 border-[#E2EAF4] text-slate-400 cursor-not-allowed'
                }`}
              >
                <div className={`text-[10px] font-mono uppercase tracking-wider ${isActive ? 'text-cyan-300' : isDone ? 'text-blue-600' : 'text-slate-400'}`}>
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
        {/* PAGE 2: BASIC CANDIDATE / EMPLOYEE INFO & ROLE SELECTION             */}
        {/* ==================================================================== */}
        {currentPage === 'basic-info' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E2EAF4] pb-5">
              <span className="eyebrow block mb-1">
                Step 02 • Identity & Target Benchmark
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#060C1D] tracking-tight">
                Basic Information & Role Selection
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Enter your identification details and select your role. Selecting a role immediately pre-generates and caches your technical Coding MCQs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  {theme.idLabel}
                </label>
                <input
                  type="text"
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder={theme.idPlaceholder}
                  className="field"
                />
              </div>
              <div>
                <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="field"
                />
              </div>
            </div>

            {/* Searchable Role Selection Combobox */}
            <div className="relative" ref={dropdownRef}>
              <label className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 mb-2">
                {theme.roleLabel}{' '}
                <span className="text-[11px] font-sans text-slate-400 font-normal normal-case">
                  (Triggers instant Coding MCQ generation & caching)
                </span>
              </label>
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#060C1D] focus:outline-none cursor-pointer"
                >
                  <FiChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>

              {/* Floating Light Dropdown Menu */}
              {isDropdownOpen && (
                <div className="absolute z-30 w-full mt-2 bg-white border border-[#E2EAF4] rounded-xl shadow-lift max-h-72 overflow-y-auto">
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map((category) => (
                      <div key={category.category} className="border-b border-[#E2EAF4] last:border-0">
                        <div className="px-3.5 py-2 bg-[#F4F7FC] text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest sticky top-0">
                          {category.category}
                        </div>
                        {category.roles.map((item) => (
                          <div
                            key={item.title}
                            onClick={() => handleSelectRole(item.title)}
                            className={`px-4 py-3 cursor-pointer hover:bg-blue-50/70 transition-colors ${
                              role === item.title ? 'bg-blue-50' : ''
                            }`}
                          >
                            <div className="font-semibold text-[#060C1D] text-sm">{item.title}</div>
                            <div className="text-xs text-slate-500 truncate mt-0.5">
                              {item.skills.slice(0, 5).join(' • ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-600">
                      Custom role <span className="text-[#060C1D] font-semibold">&ldquo;{searchQuery}&rdquo;</span> selected. Click below to cache MCQs for this custom role.
                      <div className="mt-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            triggerMcqPrewarm(searchQuery, []);
                          }}
                          className="btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Use Custom Role & Pre-Cache MCQs
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Benchmark Skills Preview Container */}
            {role && (
              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#060C1D] flex items-center gap-2">
                    <FiTarget className="w-4 h-4 text-blue-600" />
                    <span>Mapped Competencies for {role}</span>
                  </span>
                  <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white text-blue-700 border border-blue-200">
                    {activeSkillsList.length} Core Skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-white text-slate-700 text-xs font-medium px-3 py-1 rounded-lg border border-[#E2EAF4]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2EAF4]">
              <button
                type="button"
                onClick={() => setCurrentPage('hero')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#060C1D] bg-[#F4F7FC] hover:bg-slate-200/70 border border-[#E2EAF4] transition-all cursor-pointer"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                disabled={!employeeId.trim() || !name.trim() || !role.trim()}
                onClick={() => {
                  if (mcqCacheStatus === 'idle' && role.trim()) {
                    triggerMcqPrewarm(role, activeSkillsList);
                  }
                  setCurrentPage('resume');
                }}
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next: Upload Resume</span>
                <FiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PAGE 3: RESUME UPLOAD PAGE (IMMEDIATE QUESTION GENERATION & CACHE)   */}
        {/* ==================================================================== */}
        {currentPage === 'resume' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E2EAF4] pb-5">
              <span className="eyebrow block mb-1">
                Step 03 • Resume Intelligence & Question Pre-Generation
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#060C1D] tracking-tight">
                Upload Candidate / Employee Resume
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Upload your PDF resume. As soon as your resume is updated, OMNI-CHECK immediately begins generating and caching personalized interview questions in the background.
              </p>
            </div>

            {/* PDF Upload Dropzone */}
            <label className="group relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-blue-300 bg-[#F4F7FC] hover:bg-blue-50/60 transition-all cursor-pointer text-center">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center border border-blue-200 bg-white text-blue-600 mb-3 shadow-sm">
                <FiUploadCloud className="w-6 h-6" />
              </div>
              <span className="text-sm font-bold text-[#060C1D] mb-1">
                {resumeFileName ? `Uploaded: ${resumeFileName}` : theme.resumeLabel}
              </span>
              <span className="text-xs text-slate-500">
                Click to select a PDF file (Max 10MB) • Instant text extraction & question caching
              </span>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {/* Unified OmniCheckLoader during PDF Parsing */}
            {isParsing && (
              <div className="rounded-2xl border border-blue-200 bg-[#F4F7FC]">
                <OmniCheckLoader
                  size="sm"
                  accent={loaderAccent}
                  label="EXTRACTING RESUME INTELLIGENCE..."
                  sublabel="Parsing verified PDF text and pre-caching resume-anchored interview questions."
                  className="py-6"
                />
              </div>
            )}

            {/* Resume Text Preview / Direct Editor */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600">
                  Extracted Resume Content / Project Highlights
                </label>
                {resumeText && (
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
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
                placeholder="Upload a PDF above, or paste your key projects, technical achievements, and responsibilities here to immediately trigger question generation..."
                className="field h-44 text-xs font-mono leading-relaxed"
              />
            </div>

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2EAF4]">
              <button
                type="button"
                onClick={() => setCurrentPage('basic-info')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#060C1D] bg-[#F4F7FC] hover:bg-slate-200/70 border border-[#E2EAF4] transition-all cursor-pointer"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back to Basic Info</span>
              </button>

              <button
                type="button"
                disabled={isParsing}
                onClick={() => setCurrentPage('skills')}
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next: Skills & Competencies</span>
                <FiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PAGE 4: SKILLS & COMPETENCIES SELF-RATING (1-10, NON-MANDATORY)      */}
        {/* ==================================================================== */}
        {currentPage === 'skills' && (
          <div className="card p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#E2EAF4] pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="eyebrow">
                    Step 04 • Competency Self-Assessment
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-[#F4F7FC] text-slate-600 border border-[#E2EAF4]">
                    Optional • Non-Mandatory
                  </span>
                </div>
                <h2 className="font-display text-2xl font-extrabold text-[#060C1D] tracking-tight">
                  Rate Your Skills & Competencies (1–10)
                </h2>
                <p className="text-slate-600 text-sm mt-1">
                  Rate your confidence in the benchmark competencies for <span className="text-[#060C1D] font-semibold">{role}</span> from 1 to 10. All questions on this page are completely optional.
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="inline-block px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {ratedSkillsCount} / {activeSkillsList.length} Rated
                </span>
              </div>
            </div>

            {/* Skills 1-10 Rating Cards */}
            <div className="space-y-3 max-h-[26rem] overflow-y-auto pr-1">
              {activeSkillsList.map((skill) => {
                const currentScore = skillRatings[skill] || null;
                return (
                  <div
                    key={skill}
                    className="p-4 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4] hover:border-blue-300 transition-all"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#060C1D]">{skill}</span>
                        <span className="text-[11px] text-slate-500 font-mono">(Optional)</span>
                      </div>
                      <span className={`text-xs font-mono font-semibold ${currentScore ? 'text-blue-700' : 'text-slate-500'}`}>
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
                                ? 'bg-gradient-to-r from-indigo-700 via-blue-600 to-cyan-600 text-white border-blue-600 shadow-sm'
                                : 'bg-white text-slate-600 border-[#E2EAF4] hover:border-blue-300 hover:text-[#060C1D]'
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

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2EAF4]">
              <button
                type="button"
                onClick={() => setCurrentPage('resume')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#060C1D] bg-[#F4F7FC] hover:bg-slate-200/70 border border-[#E2EAF4] transition-all cursor-pointer"
              >
                <FiArrowLeft className="w-4 h-4" />
                <span>Back to Resume</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentPage('launch')}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#060C1D] bg-[#F4F7FC] hover:bg-slate-200/70 border border-[#E2EAF4] transition-all cursor-pointer"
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
        {/* PAGE 5: PRE-ASSESSMENT THOUGHTLINE & FINAL LAUNCH SCREEN             */}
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
                <div className="border-b border-[#E2EAF4] pb-5">
                  <span className="eyebrow block mb-1">
                    Step 05 • AI Assessment Readiness
                  </span>
                  <h2 className="font-display text-2xl font-extrabold text-[#060C1D] tracking-tight">
                    Ready to Begin Your {theme.name}
                  </h2>
                  <p className="text-slate-600 text-sm mt-1">
                    Review your session summary and reasoning trace below before launching the adaptive interview.
                  </p>
                </div>

                {/* ThoughtLine Reasoning Trace Component */}
                <div className="p-5 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4] flex flex-col items-start justify-center">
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
                    color="#060C1D"
                    glyphColor={colors.primary || '#2563EB'}
                    onSettle={(seconds) => console.log(`thought for ${seconds}s`)}
                  />
                </div>

                {/* Candidate Summary Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Participant</span>
                    <span className="text-[#060C1D] font-bold text-sm">{name} ({employeeId})</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Target Role</span>
                    <span className="text-[#060C1D] font-bold text-sm">{role}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Pre-Cached Assets</span>
                    <span className="text-emerald-700 font-semibold">
                      {mcqCacheStatus === 'cached' ? 'Coding MCQs Cached' : 'Coding MCQs Ready'} •{' '}
                      {questionCacheStatus === 'cached' ? 'Resume Qs Cached' : 'Adaptive Engine Ready'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <span className="text-slate-500 block mb-0.5 font-mono uppercase text-[10px]">Self-Rated Skills</span>
                    <span className="text-slate-700 font-semibold">
                      {ratedSkillsCount > 0 ? `${ratedSkillsCount} Competencies Rated` : 'Skipped (Optional)'}
                    </span>
                  </div>
                </div>

                {/* Mode Notice */}
                <div className={`p-4 rounded-xl border text-xs leading-relaxed ${colors.accentBox || 'bg-blue-50 border-blue-200 text-blue-900'}`}>
                  <strong className="block font-mono uppercase tracking-wider text-[11px] mb-1">
                    {theme.name} Mandate
                  </strong>
                  {theme.notice}
                </div>

                {/* Launch Button */}
                <div className="flex items-center justify-between pt-4 border-t border-[#E2EAF4]">
                  <button
                    type="button"
                    onClick={() => setCurrentPage('skills')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#060C1D] bg-[#F4F7FC] hover:bg-slate-200/70 border border-[#E2EAF4] transition-all cursor-pointer"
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
