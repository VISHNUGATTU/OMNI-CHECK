import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCandidateMyTests, launchCandidateTest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';
import { PENDING_TEST_PASSCODE_KEY } from './HRPortalAccess';
import {
  CalendarClock,
  ClipboardList,
  Video,
  VideoOff,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  Award,
  RefreshCw,
  AlertCircle,
  FileText,
  Radio,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';

function formatDateLabel(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getResultCardStyle(decision) {
  const d = String(decision || '').toLowerCase();
  if (/\bfail\b|not selected|not qualified|cannot continue|laid off|separat|do not|high attrition|exit/i.test(d)) {
    return {
      bg: 'bg-rose-50/70 border-rose-200',
      badge: 'bg-rose-600 text-white',
      title: 'text-rose-900',
    };
  }
  if (/hold|waitlist|under review|reassign|redeploy|coaching|pip|follow-up|intervention/i.test(d)) {
    return {
      bg: 'bg-amber-50/70 border-amber-200',
      badge: 'bg-amber-600 text-white',
      title: 'text-amber-900',
    };
  }
  return {
    bg: 'bg-emerald-50/70 border-emerald-200',
    badge: 'bg-emerald-600 text-white',
    title: 'text-emerald-900',
  };
}

export default function CandidatePortal() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { candidateUser, activateCandidateSession } = useAuth();

  const rawTab = searchParams.get('tab') || 'upcoming';
  const activeTab = rawTab === 'history' ? 'history' : 'upcoming';

  const [loading, setLoading] = useState(true);
  const [upcoming, setUpcoming] = useState([]);
  const [completedTests, setCompletedTests] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [launchingId, setLaunchingId] = useState('');

  // Per-Test Email Passcode Gate Modal (required before attempting any live/upcoming test)
  const [passcodeModalTest, setPasscodeModalTest] = useState(null);
  const [testPasscodeInput, setTestPasscodeInput] = useState('');
  const [showTestPasscode, setShowTestPasscode] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  // Real-time Proctoring Pre-flight Camera Test
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState('idle'); // 'idle' | 'ready' | 'denied'

  const fetchMyTests = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await getCandidateMyTests();
      setUpcoming(res.data?.upcoming || []);
      setCompletedTests(res.data?.completed || []);
      setAllTests(res.data?.tests || []);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || 'Unable to load scheduled tests for your email.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCandidateMyTests()
      .then((res) => {
        if (!active) return;
        setUpcoming(res.data?.upcoming || []);
        setCompletedTests(res.data?.completed || []);
        setAllTests(res.data?.tests || []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err.response?.data?.message || 'Unable to load scheduled tests for your email.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (cameraStatus === 'ready' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraStatus]);

  const handleTestCamera = async () => {
    if (cameraStatus === 'ready' && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraStatus('idle');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('denied');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraStatus('ready');
    } catch {
      setCameraStatus('denied');
    }
  };

  // Open Passcode Verification Modal whenever candidate attempts a Live / Upcoming test
  const handleRequestTestLaunch = (test) => {
    let pendingCode = '';
    try {
      pendingCode = sessionStorage.getItem(PENDING_TEST_PASSCODE_KEY) || '';
    } catch {
      // ignore
    }
    setPasscodeModalTest(test);
    setTestPasscodeInput(pendingCode);
    setShowTestPasscode(Boolean(pendingCode));
    setPasscodeError('');
  };

  const handleConfirmPasscodeAndLaunch = async (e) => {
    if (e) e.preventDefault();
    if (!passcodeModalTest) return;
    const cleanCode = testPasscodeInput.trim();
    if (!cleanCode) {
      setPasscodeError('Please enter the personal test passcode sent to your email.');
      return;
    }

    setPasscodeError('');
    setLaunchingId(passcodeModalTest.id);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      const res = await launchCandidateTest(passcodeModalTest.id, cleanCode);
      try {
        sessionStorage.removeItem(PENDING_TEST_PASSCODE_KEY);
      } catch {
        // ignore
      }
      setPasscodeModalTest(null);
      setTestPasscodeInput('');
      activateCandidateSession(res.data?.token, res.data?.user);
      navigate(res.data?.redirectTo || '/employee');
    } catch (err) {
      setPasscodeError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Incorrect passcode. Please check the passcode sent to your email.'
      );
      setLaunchingId('');
    }
  };

  if (loading) {
    return (
      <OmniCheckLoader
        fullScreen
        accent="emerald"
        label="LOADING YOUR SCHEDULED TESTS..."
        sublabel="Fetching verified assessments, proctoring readiness, and declared results."
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
      {/* Top Verified Candidate Banner */}
      <div className="relative light-hero rounded-2xl border border-[#E7E4DC] p-6 overflow-hidden shadow-soft">
        <div className="pointer-events-none absolute inset-0 dot-grid-light opacity-40" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              <Radio className="h-3 w-3 animate-pulse" />
              <span>PROCTORED CANDIDATE PORTAL</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141311]">
              Welcome, {candidateUser?.name || 'Candidate'}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600">
              Showing assessments &amp; interviews registered strictly to{' '}
              <strong className="font-mono text-[#141311]">{candidateUser?.email}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchMyTests}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setSearchParams({ tab: activeTab === 'upcoming' ? 'history' : 'upcoming' })
              }
              className="btn-primary px-4 py-2 text-xs cursor-pointer"
            >
              {activeTab === 'upcoming' ? (
                <>
                  <ClipboardList className="h-3.5 w-3.5" />
                  <span>My Tests &amp; Results ({allTests.length})</span>
                </>
              ) : (
                <>
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>Upcoming Tests ({upcoming.length})</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Summary Strip: Live / Active, Upcoming & Past Scheduled Tests */}
      <div className="grid grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => setSearchParams({ tab: 'upcoming' })}
          className={`card p-4 text-left transition-all cursor-pointer ${
            activeTab === 'upcoming' ? 'border-emerald-400 ring-1 ring-emerald-500/20' : 'hover:border-emerald-300'
          }`}
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            Live &amp; Upcoming
          </div>
          <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
            {upcoming.length}
          </div>
          <div className="text-[11px] text-stone-500">
            {upcoming.filter((t) => t.status === 'Active').length} in progress • requires email passcode
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSearchParams({ tab: 'history' })}
          className={`card p-4 text-left transition-all cursor-pointer ${
            activeTab === 'history' ? 'border-emerald-400 ring-1 ring-emerald-500/20' : 'hover:border-emerald-300'
          }`}
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
            Past &amp; Completed
          </div>
          <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
            {completedTests.length}
          </div>
          <div className="text-[11px] text-stone-500">
            {completedTests.filter((t) => t.status === 'Result Declared').length} official results declared
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSearchParams({ tab: 'history' })}
          className="card p-4 text-left hover:border-emerald-300 transition-all cursor-pointer"
        >
          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-500">
            All Scheduled
          </div>
          <div className="font-display text-2xl font-extrabold text-[#141311] mt-0.5">
            {allTests.length}
          </div>
          <div className="text-[11px] text-stone-500">
            Total tests for this Google account
          </div>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs font-semibold text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 1: UPCOMING TESTS & REAL-TIME PROCTORING CHECK        */}
      {/* ========================================================= */}
      {activeTab === 'upcoming' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Upcoming Tests / Interviews */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-extrabold text-[#141311] flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-emerald-700" />
                <span>Upcoming Tests &amp; Interviews ({upcoming.length})</span>
              </h3>
            </div>

            {upcoming.length === 0 ? (
              <div className="card p-10 text-center border-dashed border-2 border-[#D6D1C4] space-y-3">
                <CalendarClock className="h-9 w-9 text-stone-400 mx-auto" />
                <div>
                  <p className="font-display text-base font-bold text-[#141311]">
                    No Upcoming Tests or Interviews
                  </p>
                  <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                    There are currently no pending tests assigned to{' '}
                    <span className="font-mono font-semibold text-[#141311]">
                      {candidateUser?.email}
                    </span>
                    . Check <strong>My Tests</strong> to view your completed assessments and official HR results.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSearchParams({ tab: 'history' })}
                  className="btn-secondary px-4 py-2 text-xs mx-auto"
                >
                  View My Tests &amp; Results →
                </button>
              </div>
            ) : (
              upcoming.map((test) => {
                const mTheme = getClientModeTheme(test.mode);
                const mColors = mTheme.colors || {};
                const isLaunching = launchingId === test.id;

                return (
                  <div key={test.id} className="card p-6 space-y-5 shadow-soft border-emerald-200/80">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E7E4DC]">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                          >
                            <ModeIcon mode={test.mode} className="w-3 h-3" />
                            <span>{mTheme.shortTitle}</span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-mono text-[10px] font-bold uppercase text-emerald-800">
                            {test.portalType === 'interview'
                              ? 'Live Proctored AI Interview'
                              : 'Proctored Adaptive Assessment'}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF9F6] border border-[#E7E4DC] font-mono text-[10px] font-bold text-stone-600 uppercase">
                            {test.status}
                          </span>
                        </div>

                        <h4 className="font-display text-xl font-extrabold text-[#141311]">
                          {test.campaignTitle}
                        </h4>

                        <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>
                            Role: <strong className="text-[#141311]">{test.role}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Questions: <strong className="font-mono text-[#141311]">{test.totalQuestions}</strong>
                          </span>
                          {test.scheduledFor && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1 font-mono text-emerald-800 font-semibold">
                                <Clock className="h-3 w-3" /> {test.scheduledFor}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isLaunching}
                        onClick={() => handleRequestTestLaunch(test)}
                        className="btn-primary btn-primary-shimmer px-5 py-3 text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        {isLaunching ? (
                          <OmniCheckMiniLoader size={14} label="Initializing Proctor..." />
                        ) : (
                          <>
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>
                              {test.status === 'Active' ? 'Enter Passcode & Resume' : 'Enter Passcode & Start'}
                            </span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>

                    {test.instructions && (
                      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5" />
                          <span>HR Instructions</span>
                        </div>
                        <p className="text-xs text-amber-950/90 leading-relaxed whitespace-pre-line">
                          {test.instructions}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-stone-500">
                      <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5" /> Live Webcam &amp; Tab Focus Proctoring Enabled
                      </span>
                      <span>•</span>
                      <span>Zero-Wait Adaptive Engine</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Real-Time Proctoring System Pre-Flight Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    PRE-FLIGHT CHECK
                  </span>
                  <h3 className="font-display text-base font-extrabold text-[#141311]">
                    Proctoring Environment
                  </h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                    cameraStatus === 'ready'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : cameraStatus === 'denied'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC]'
                  }`}
                >
                  {cameraStatus === 'ready'
                    ? 'CAM READY'
                    : cameraStatus === 'denied'
                    ? 'NO CAM'
                    : 'TEST CAM'}
                </span>
              </div>

              <div className="rounded-2xl border border-[#E7E4DC] bg-[#F4F1EA] aspect-video overflow-hidden relative flex items-center justify-center">
                {cameraStatus === 'ready' ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/90 border border-emerald-200 font-mono text-[9.5px] font-bold text-emerald-800 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                      WEBCAM VERIFIED
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4 space-y-1.5">
                    {cameraStatus === 'denied' ? (
                      <VideoOff className="h-6 w-6 text-amber-600 mx-auto" />
                    ) : (
                      <Video className="h-6 w-6 text-stone-400 mx-auto" />
                    )}
                    <p className="text-[11px] text-stone-500">
                      {cameraStatus === 'denied'
                        ? 'Camera permission denied — allow webcam access for live video proctoring.'
                        : 'Click below to test your webcam before launching.'}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleTestCamera}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                <Video className="h-3.5 w-3.5 text-emerald-700" />
                <span>{cameraStatus === 'ready' ? 'Stop Camera Preview' : 'Test Webcam Preview'}</span>
              </button>

              <div className="space-y-2 pt-2 border-t border-[#E7E4DC] text-xs text-stone-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Tab switching &amp; window blur are logged automatically.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Copy/paste attempts reduce your integrity score.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>Stay on a single screen in a quiet environment.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: MY TESTS & RESULTS (LATEST TO OLDEST)              */}
      {/* ========================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#141311]">
                My Tests &amp; Official Results ({allTests.length})
              </h3>
              <p className="text-xs text-stone-500">
                Sorted from latest to oldest • Official HR decisions appear as soon as HR declares them.
              </p>
            </div>
          </div>

          {allTests.length === 0 ? (
            <div className="card p-12 text-center border-dashed border-2 border-[#D6D1C4] space-y-2">
              <ClipboardList className="h-8 w-8 text-stone-400 mx-auto" />
              <p className="font-display text-sm font-bold text-[#141311]">No Tests Found</p>
              <p className="text-xs text-stone-500">
                No tests have been assigned to{' '}
                <span className="font-mono font-semibold text-[#141311]">
                  {candidateUser?.email}
                </span>{' '}
                yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {allTests.map((test) => {
                const mTheme = getClientModeTheme(test.mode);
                const mColors = mTheme.colors || {};
                const isDeclared = test.status === 'Result Declared' && Boolean(test.hrDecision);
                const isPending = test.status === 'Scheduled' || test.status === 'Active';
                const resStyle = getResultCardStyle(test.hrDecision);

                return (
                  <div key={test.id} className="card p-5 sm:p-6 space-y-4 shadow-soft">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-lg font-extrabold text-[#141311]">
                            {test.campaignTitle}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${mColors.badgeBg} ${mColors.badgeText} ${mColors.badgeBorder}`}
                          >
                            <ModeIcon mode={test.mode} className="w-3 h-3" />
                            <span>{mTheme.shortTitle}</span>
                          </span>
                          <span
                            className={`font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                              isDeclared
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : test.status === 'Completed'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-[#FAF9F6] text-stone-600 border-[#E7E4DC]'
                            }`}
                          >
                            {test.status === 'Completed' ? 'Submitted — Under Review' : test.status}
                          </span>
                        </div>

                        <div className="text-xs text-stone-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>
                            Role: <strong className="text-[#141311]">{test.role}</strong>
                          </span>
                          {test.createdAt && (
                            <>
                              <span>•</span>
                              <span>Assigned: {formatDateLabel(test.createdAt)}</span>
                            </>
                          )}
                          {test.completedAt && (
                            <>
                              <span>•</span>
                              <span>Submitted: {formatDateLabel(test.completedAt)}</span>
                            </>
                          )}
                          {test.codingMcqScore && (
                            <>
                              <span>•</span>
                              <span className="font-mono font-bold text-[#141311]">
                                Coding MCQs: {test.codingMcqScore}
                              </span>
                            </>
                          )}
                          {!isPending && (
                            <>
                              <span>•</span>
                              <span className="font-mono font-bold text-emerald-800">
                                Integrity: {test.integrityScore}% ({test.proctoringStatus})
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {isPending && (
                        <button
                          type="button"
                          disabled={launchingId === test.id}
                          onClick={() => handleRequestTestLaunch(test)}
                          className="btn-primary px-4 py-2.5 text-xs shrink-0 cursor-pointer"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>
                            {test.status === 'Active' ? 'Resume Test' : 'Start Test'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Official HR Declared Result Box */}
                    {isDeclared ? (
                      <div className={`p-4 rounded-2xl border ${resStyle.bg} space-y-2.5`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Award className={`h-4 w-4 ${resStyle.title}`} />
                            <span className={`font-mono text-[10.5px] font-bold uppercase tracking-wider ${resStyle.title}`}>
                              OFFICIAL HR RESULT
                            </span>
                            {typeof test.overallScore === 'number' && (
                              <span className="font-mono text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-[#E7E4DC] text-[#141311]">
                                Score: {test.overallScore}/100
                              </span>
                            )}
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${resStyle.badge}`}>
                            {test.hrDecision}
                          </span>
                        </div>

                        {test.workStatusDecision && (
                          <div className="text-xs font-mono font-bold text-[#141311]">
                            Employment Status: {test.workStatusDecision}
                          </div>
                        )}

                        {test.promotedToCampaignTitle && (
                          <div className="p-3 rounded-xl bg-white border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-emerald-900 font-semibold">
                              Next Round Scheduled: <strong>{test.promotedToCampaignTitle}</strong> (Hiring Mode)
                            </span>
                            <button
                              type="button"
                              onClick={() => setSearchParams({ tab: 'upcoming' })}
                              className="btn-primary px-3 py-1.5 text-[11px] cursor-pointer"
                            >
                              Go to Upcoming Tests →
                            </button>
                          </div>
                        )}

                        {test.hrRemarks && (
                          <p className="text-xs text-stone-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-[#E7E4DC]">
                            <strong className="text-[#141311]">HR Message:</strong> {test.hrRemarks}
                          </p>
                        )}

                        {test.resultDeclaredAt && (
                          <div className="font-mono text-[10px] text-stone-500">
                            Declared on {formatDateLabel(test.resultDeclaredAt)}
                          </div>
                        )}
                      </div>
                    ) : test.status === 'Completed' ? (
                      <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] flex items-center gap-2.5 text-xs text-stone-600">
                        <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>
                          Your submission is under HR review. Once HR declares the official result, it will appear right here and be emailed to{' '}
                          <strong className="text-[#141311]">{candidateUser?.email}</strong>.
                        </span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* PASSCODE VERIFICATION MODAL FOR ATTEMPTING A LIVE TEST    */}
      {/* ========================================================= */}
      {passcodeModalTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white border border-[#E7E4DC] rounded-3xl shadow-lift overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#059669] to-[#D97706]" />
            <form onSubmit={handleConfirmPasscodeAndLaunch} className="p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>LIVE TEST PASSCODE GATE</span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#141311] truncate">
                    {passcodeModalTest.campaignTitle}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Role: <strong className="text-[#141311]">{passcodeModalTest.role}</strong> •{' '}
                    <span className="font-mono uppercase">{passcodeModalTest.mode}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!launchingId) {
                      setPasscodeModalTest(null);
                      setPasscodeError('');
                    }
                  }}
                  className="p-2 rounded-xl text-stone-400 hover:text-[#141311] hover:bg-[#FAF9F6] cursor-pointer"
                  aria-label="Close passcode dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-600 leading-relaxed">
                Enter the <strong className="text-[#141311]">personal test passcode</strong> sent by HR to{' '}
                <span className="font-mono font-bold text-[#141311]">{candidateUser?.email}</span> to start this live proctored test.
              </div>

              {passcodeError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-800 font-medium">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{passcodeError}</span>
                </div>
              )}

              <div>
                <label htmlFor="live-test-passcode" className="field-label">
                  Email Test Passcode *
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="live-test-passcode"
                    type={showTestPasscode ? 'text' : 'password'}
                    required
                    autoFocus
                    autoComplete="one-time-code"
                    placeholder="e.g. OC-9552-33R3"
                    value={testPasscodeInput}
                    onChange={(e) => {
                      setTestPasscodeInput(e.target.value);
                      if (passcodeError) setPasscodeError('');
                    }}
                    className="field pl-10 pr-10 font-mono uppercase tracking-wider"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTestPasscode((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#141311] cursor-pointer"
                    aria-label={showTestPasscode ? 'Hide passcode' : 'Show passcode'}
                  >
                    {showTestPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={Boolean(launchingId)}
                  onClick={() => {
                    setPasscodeModalTest(null);
                    setPasscodeError('');
                  }}
                  className="btn-secondary px-4 py-2.5 text-xs cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(launchingId) || !testPasscodeInput.trim()}
                  className="btn-primary btn-primary-shimmer px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {launchingId === passcodeModalTest.id ? (
                    <OmniCheckMiniLoader size={14} label="Verifying & Launching..." />
                  ) : (
                    <>
                      <span>Verify Passcode &amp; Start Test</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
