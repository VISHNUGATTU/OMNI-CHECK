import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCandidateMyTests, launchCandidateTest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';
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
  const [allTests, setAllTests] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [launchingId, setLaunchingId] = useState('');

  // Real-time Proctoring Pre-flight Camera Test
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState('idle'); // 'idle' | 'ready' | 'denied'

  const fetchMyTests = useCallback(async () => {
    setErrorMsg('');
    try {
      const res = await getCandidateMyTests();
      setUpcoming(res.data?.upcoming || []);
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

  const handleLaunchTest = async (test) => {
    setLaunchingId(test.id);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      const res = await launchCandidateTest(test.id);
      activateCandidateSession(res.data?.token, res.data?.user);
      navigate(res.data?.redirectTo || '/employee');
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Could not launch test.');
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
                        onClick={() => handleLaunchTest(test)}
                        className="btn-primary btn-primary-shimmer px-5 py-3 text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        {isLaunching ? (
                          <OmniCheckMiniLoader size={14} label="Initializing Proctor..." />
                        ) : (
                          <>
                            <span>
                              {test.status === 'Active' ? 'Resume Proctored Test' : 'Start Proctored Test'}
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
                          onClick={() => handleLaunchTest(test)}
                          className="btn-primary px-4 py-2.5 text-xs shrink-0 cursor-pointer"
                        >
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
    </div>
  );
}
