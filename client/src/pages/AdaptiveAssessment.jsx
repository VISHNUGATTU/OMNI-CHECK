import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getClientModeTheme } from '../data/modeThemes';
import ModeIcon from '../components/ui/ModeIcon';
import ThoughtLine from './ThoughtLine';
import { OmniCheckLoader } from '../components/brand/OmniCheckBrand';
import { FiCheckCircle, FiFileText, FiCode, FiCopy, FiCheck, FiRefreshCw } from 'react-icons/fi';

const EVALUATION_STAGES = [
  {
    id: 1,
    title: 'Locking Assessment Transcript & Responses',
    sub: 'Persisting final turn answers into encrypted session record',
  },
  {
    id: 2,
    title: 'Verifying Code Snippet MCQ Outputs',
    sub: 'Executing runtime verification and grading output accuracy',
  },
  {
    id: 3,
    title: 'Benchmarking Role Competencies via AI Kernel',
    sub: 'Cross-referencing interview evidence against role skills & resume',
  },
  {
    id: 4,
    title: 'Compiling Executive PDF Scorecard',
    sub: 'Formatting multi-section PDF report for HR Console',
  },
];

const MODE_ACCENT_MAP = {
  hiring: 'emerald',
  assessment: 'forest',
  retention: 'amber',
  layoff: 'rose',
};

export default function AdaptiveAssessment({
  assessmentId,
  employeeId,
  name,
  role,
  roleSkills,
  initialQuestion,
  mode = 'retention',
  onReset,
}) {
  const navigate = useNavigate();
  const { hrAuthenticated } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(initialQuestion?.question || '');
  const [questionType, setQuestionType] = useState(initialQuestion?.type || 'open_ended');
  const [codeSnippet, setCodeSnippet] = useState(initialQuestion?.codeSnippet || '');
  const [codeLanguage, setCodeLanguage] = useState(initialQuestion?.language || 'javascript');
  const [options, setOptions] = useState(initialQuestion?.options || []);
  const [selectedOption, setSelectedOption] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [topic, setTopic] = useState(initialQuestion?.topic || '');
  const [answer, setAnswer] = useState('');
  const [progress, setProgress] = useState({
    turn: initialQuestion?.question ? 1 : 0,
    total: initialQuestion?.totalTurns || 8,
  });
  const [status, setStatus] = useState('idle');
  const [reportFile, setReportFile] = useState(null);
  const [executiveDecision, setExecutiveDecision] = useState(null);
  const [codingMcqScore, setCodingMcqScore] = useState(null);
  const [evalStageIndex, setEvalStageIndex] = useState(0);
  const [evalErrorMsg, setEvalErrorMsg] = useState(null);
  const submittingTurnRef = useRef(false);

  const theme = getClientModeTheme(mode);
  const colors = theme.colors || {};
  const loaderAccent = MODE_ACCENT_MAP[mode] || 'emerald';
  const isStreaming = status === 'loading' || status === 'evaluating';

  useEffect(() => {
    if (status !== 'evaluating') return undefined;
    const interval = setInterval(() => {
      setEvalStageIndex((prev) => (prev < EVALUATION_STAGES.length - 1 ? prev + 1 : prev));
    }, 1600);
    return () => clearInterval(interval);
  }, [status]);

  const startAssessmentWithInitial = () => {
    if (initialQuestion?.question) {
      setCurrentQuestion(initialQuestion.question);
      setQuestionType(initialQuestion.type || 'open_ended');
      setCodeSnippet(initialQuestion.codeSnippet || '');
      setCodeLanguage(initialQuestion.language || 'javascript');
      setOptions(initialQuestion.options || []);
      setSelectedOption(null);
      setTopic(initialQuestion.topic);
      setProgress({ turn: 1, total: initialQuestion.totalTurns || 8 });
    } else {
      fetchNextQuestion();
    }
  };

  const runEvaluationReport = async () => {
    setEvalStageIndex(0);
    setStatus('evaluating');
    setEvalErrorMsg(null);
    let lastErr = null;

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const evalRes = await axios.post(`${API_BASE_URL}/assessment/evaluate`, {
          assessmentId,
          mode,
        });
        setEvalStageIndex(EVALUATION_STAGES.length - 1);
        setReportFile(evalRes.data.reportFile);
        setExecutiveDecision(
          evalRes.data.executiveDecision ||
            evalRes.data.metrics?.executiveDecision ||
            evalRes.data.metrics?.hiringRecommendation?.decision ||
            evalRes.data.metrics?.performanceRating?.rating ||
            evalRes.data.metrics?.retentionPriority?.priority ||
            evalRes.data.metrics?.retentionDecision?.decision ||
            null
        );
        setCodingMcqScore(evalRes.data.metrics?.codingMcqScore || null);
        setStatus('complete');
        return;
      } catch (err) {
        lastErr = err;
        console.warn(`Evaluation attempt #${attempt} warning:`, err.message);
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }
    }

    setEvalErrorMsg(
      lastErr?.response?.data?.error ||
        'Report generation took longer than expected. Click below to retry generating your PDF.'
    );
    setStatus('eval_error');
  };

  const fetchNextQuestion = async () => {
    if (submittingTurnRef.current) return;
    submittingTurnRef.current = true;
    const currentAnswer = answer;
    const isFinalTurn = progress.turn >= progress.total && progress.total > 0;

    if (isFinalTurn) {
      setEvalStageIndex(0);
      setStatus('evaluating');
      setEvalErrorMsg(null);
    } else {
      setStatus('loading');
    }

    try {
      const payload = {
        assessmentId,
        previousAnswer: currentAnswer,
        roleSkills,
        mode,
      };

      const res = await axios.post(`${API_BASE_URL}/assessment/next-question`, payload, {
        timeout: 25000,
      });

      if (res.data.status === 'complete') {
        await runEvaluationReport();
      } else {
        setCurrentQuestion(res.data.question);
        setQuestionType(res.data.type || 'open_ended');
        setCodeSnippet(res.data.codeSnippet || '');
        setCodeLanguage(res.data.language || 'javascript');
        setOptions(res.data.options || []);
        setSelectedOption(null);
        setTopic(res.data.topic);
        setProgress({ turn: res.data.turn, total: res.data.totalTurns });
        setAnswer('');
        setStatus('idle');
      }
    } catch (err) {
      console.error('Error fetching question:', err);
      if (isFinalTurn) {
        await runEvaluationReport();
      } else {
        setStatus('idle');
        alert(err.response?.data?.error || 'Error fetching question. Please try again.');
      }
    } finally {
      submittingTurnRef.current = false;
    }
  };

  const handleSelectOption = (opt) => {
    setSelectedOption(opt.id);
    setAnswer(`Option ${opt.id}: ${opt.text}`);
  };

  const handleViewGeneratedPdf = async () => {
    if (!reportFile) return;
    try {
      const res = await axios.get(`${API_BASE_URL}/reports/${encodeURIComponent(reportFile)}`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => window.URL.revokeObjectURL(blobUrl), 120000);
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to open PDF report.');
    }
  };

  const handleCopyCode = () => {
    if (codeSnippet) {
      navigator.clipboard.writeText(codeSnippet);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // =========================================================
  // VIEW: DEDICATED REPORT GENERATION WAITING PAGE
  // =========================================================
  if (status === 'evaluating' || status === 'eval_error') {
    const evalPercent =
      status === 'eval_error'
        ? 90
        : Math.min(96, Math.round(((evalStageIndex + 1) / EVALUATION_STAGES.length) * 95));

    return (
      <div className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto card p-7 sm:p-8 shadow-lift">
          {status === 'evaluating' ? (
            <OmniCheckLoader
              size="sm"
              accent={loaderAccent}
              label="COMPILING EXECUTIVE SCORECARD..."
              sublabel={`All ${progress.total} responses for ${name} have been recorded. Synthesizing your verified executive dossier.`}
              className="py-4"
            />
          ) : (
            <div className="flex flex-col items-center text-center mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border mb-3 ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
                <ModeIcon mode={mode} className="w-7 h-7" />
              </div>
              <span className="px-3 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider border bg-amber-50 text-amber-800 border-amber-200 mb-2">
                Report Synthesis Paused
              </span>
              <h2 className="font-display text-2xl font-extrabold text-[#141311] mb-1.5">
                Ready to Finalize Your Report
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm max-w-md">{evalErrorMsg}</p>
            </div>
          )}

          <div className="my-5">
            <div className="flex justify-between items-center text-xs font-mono mb-2">
              <span className="text-stone-500 uppercase tracking-wider">
                {status === 'evaluating' ? theme.evaluatingText || 'Synthesizing Evaluation Metrics…' : 'Awaiting Retry'}
              </span>
              <span className="text-[#141311] font-bold">{evalPercent}%</span>
            </div>
            <div className="w-full bg-[#E7E4DC] rounded-full h-2 overflow-hidden">
              <div
                className="h-full transition-all duration-700 bg-gradient-to-r from-[#141311] via-emerald-600 to-amber-500"
                style={{ width: `${evalPercent}%` }}
              />
            </div>
          </div>

          {status === 'evaluating' && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
              <ThoughtLine
                working={true}
                steps={[
                  'Auditing interview transcript',
                  'Executing code snippet output verification',
                  'Benchmarking role competencies',
                  'Rendering executive PDF report',
                ]}
                label="Compiling Report…"
                doneLabel="Compiled in"
                glyph="pulse"
                fontSize={14}
                breathPeriod={1.5}
                breathDepth={0.45}
                showTimer
                color="#141311"
                glyphColor={colors.primary || '#059669'}
              />
            </div>
          )}

          <div className="bg-[#FAF9F6] p-4 sm:p-5 rounded-xl border border-[#E7E4DC] space-y-2.5 mb-6">
            {EVALUATION_STAGES.map((stage, idx) => {
              const isDone = idx < evalStageIndex && status === 'evaluating';
              const isCurrent = idx === evalStageIndex && status === 'evaluating';
              return (
                <div
                  key={stage.id}
                  className={`flex items-start gap-3 p-2.5 rounded-lg transition-all ${
                    isCurrent
                      ? 'bg-white border border-emerald-200 shadow-sm'
                      : isDone
                      ? 'opacity-95'
                      : 'opacity-50'
                  }`}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {isDone ? (
                      <FiCheckCircle className="w-4 h-4 text-emerald-600" />
                    ) : isCurrent ? (
                      <span className="flex h-4 w-4 items-center justify-center">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse" />
                      </span>
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-stone-300 flex items-center justify-center text-[9px] font-mono text-stone-500">
                        {stage.id}
                      </div>
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold text-[#141311] leading-snug">{stage.title}</div>
                    <div className="text-[11px] text-stone-500 leading-snug mt-0.5">{stage.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {status === 'eval_error' && (
            <button
              type="button"
              onClick={runEvaluationReport}
              className="btn-primary w-full py-3.5 rounded-xl font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <FiRefreshCw className="w-4 h-4" />
              <span>Retry Report Generation</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW: ASSESSMENT COMPLETED STATE
  // =========================================================
  if (status === 'complete') {
    return (
      <div className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto card p-8 text-center shadow-lift">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 border ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
            <ModeIcon mode={mode} className="w-8 h-8" />
          </div>

          <h2 className="font-display text-2xl font-extrabold text-[#141311] mb-2">
            {theme.completedTitle}
          </h2>
          <p className="text-stone-600 mb-6 text-sm">
            Thank you, <span className="font-bold text-[#141311]">{name}</span>! {theme.completedSubtitle}
          </p>

          <div className="bg-[#FAF9F6] p-5 rounded-xl border border-[#E7E4DC] text-left space-y-3 mb-6">
            <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
              <span className="text-stone-500 font-medium">Assessment Mode</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
                {theme.badge}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
              <span className="text-stone-500 font-medium">Session ID</span>
              <span className="font-mono text-[#141311] font-semibold">
                {assessmentId ? assessmentId.slice(0, 13) + '...' : 'Complete'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
              <span className="text-stone-500 font-medium">Participant Name &amp; ID</span>
              <span className="text-[#141311] font-semibold">
                {name} {employeeId ? `(${employeeId})` : ''}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
              <span className="text-stone-500 font-medium">Target Role</span>
              <span className="font-bold text-[#141311]">{role || 'General Competency'}</span>
            </div>
            {hrAuthenticated && executiveDecision && (
              <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
                <span className="text-stone-500 font-medium">Executive Verdict</span>
                <span
                  className={`font-bold px-2.5 py-0.5 rounded-full text-[11px] border ${
                    /do not|separation|pip|redundant|flag for review/i.test(executiveDecision)
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : /hold|conditional|revisit|reassign|redeploy|intervention|needs development/i.test(
                          executiveDecision
                        )
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {executiveDecision}
                </span>
              </div>
            )}
            {codingMcqScore && (
              <div className="flex justify-between items-center text-xs border-b border-[#E7E4DC] pb-2.5">
                <span className="text-stone-500 font-medium">Coding MCQ Output Score</span>
                <span className="font-mono font-bold text-[#141311]">{codingMcqScore}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-xs">
              <span className="text-stone-500 font-medium">Report Status</span>
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1.5">
                <FiCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>{hrAuthenticated ? `Generated & ${theme.completedDestination}` : 'Securely Delivered to HR'}</span>
              </span>
            </div>
          </div>

          {hrAuthenticated && reportFile && (
            <div className="mb-6 p-3.5 bg-[#FAF9F6] rounded-xl border border-[#E7E4DC] flex items-center justify-between text-xs">
              <span className="text-stone-700 truncate max-w-xs font-mono flex items-center gap-2">
                <FiFileText className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span className="truncate">{reportFile}</span>
              </span>
              <button
                type="button"
                onClick={handleViewGeneratedPdf}
                className="font-bold text-emerald-800 hover:text-[#141311] underline cursor-pointer"
              >
                View PDF
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              if (!hrAuthenticated) {
                navigate('/candidate?tab=history', { replace: true });
                return;
              }
              if (onReset) onReset();
              else window.location.reload();
            }}
            className="btn-primary w-full py-3.5 rounded-xl font-bold text-sm cursor-pointer"
          >
            {hrAuthenticated ? 'Return to Portal' : 'View My Tests & Results →'}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // VIEW: ASSESSMENT TURN 0 OR IN-PROGRESS QUESTION SCREEN
  // =========================================================
  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto card p-6 sm:p-8 shadow-lift transition-all">
        {progress.turn === 0 ? (
          <div className="text-center py-4">
            <div className={`inline-flex p-3.5 border rounded-2xl mb-3 ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
              <ModeIcon mode={mode} className="w-6 h-6" />
            </div>
            <div className="mb-2">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-2 ${colors.badgeBg} ${colors.badgeText} ${colors.badgeBorder}`}>
                {theme.badge}
              </span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#141311] mb-2">
              Ready to begin, {name}?
            </h2>
            <p className="text-stone-600 mb-5 text-sm">
              Position: <span className="font-bold text-[#141311]">{role}</span>
            </p>

            <div className="max-w-md mx-auto mb-6 p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-left">
              <ThoughtLine
                working={isStreaming}
                steps={['Reading the question', 'Searching your notes', 'Drafting an answer']}
                label="Calibrating…"
                doneLabel="Ready in"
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

            {roleSkills && roleSkills.length > 0 && (
              <div className="max-w-md mx-auto mb-6 bg-[#FAF9F6] p-4 rounded-xl border border-[#E7E4DC] text-left">
                <span className="text-xs font-mono font-bold text-stone-500 uppercase block mb-2">
                  Benchmarked Competencies:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {roleSkills.map((skill, i) => (
                    <span
                      key={i}
                      className="text-xs bg-white text-stone-700 px-2.5 py-1 rounded-lg border border-[#E7E4DC] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className={`max-w-md mx-auto p-3.5 mb-6 rounded-xl text-xs border ${colors.accentBox || 'bg-emerald-50 border-emerald-200 text-emerald-950'}`}>
              {theme.notice}
              <span className="block mt-1 font-semibold">
                Includes 2 practical code snippet output MCQs testing hands-on technical proficiency.
              </span>
            </div>

            {status === 'loading' ? (
              <OmniCheckLoader
                size="sm"
                accent={loaderAccent}
                label="GENERATING FIRST QUESTION..."
                className="py-4"
              />
            ) : (
              <button
                onClick={startAssessmentWithInitial}
                disabled={status !== 'idle'}
                className="btn-primary-shimmer px-8 py-3.5 rounded-xl font-bold text-sm cursor-pointer"
              >
                Begin Questions
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col min-h-[64vh]">
            {/* Top Progress & Topic Header */}
            <div className="mb-5 pb-4 border-b border-[#E7E4DC]">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border flex items-center gap-1.5 ${colors.pillBg} ${colors.pillText} ${colors.pillBorder}`}>
                    {questionType === 'mcq' ? (
                      <>
                        <FiCode className="w-3.5 h-3.5" />
                        <span>Coding Output MCQ</span>
                      </>
                    ) : (
                      <span>Topic: {topic.replace(/_/g, ' ')}</span>
                    )}
                  </span>
                  <span className="text-xs text-stone-500 font-medium hidden sm:inline">
                    ({theme.shortTitle} Mode)
                  </span>
                </div>
                <span className="text-xs font-mono font-bold text-[#141311]">
                  Q {progress.turn} / {progress.total}
                </span>
              </div>

              <div className="w-full bg-[#E7E4DC] rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full transition-all duration-300 bg-gradient-to-r from-[#141311] via-emerald-600 to-amber-500"
                  style={{ width: `${(progress.turn / progress.total) * 100}%` }}
                />
              </div>
            </div>

            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
              <ThoughtLine
                working={isStreaming}
                steps={['Reading the question', 'Searching your notes', 'Drafting an answer']}
                label="Synthesizing next probe…"
                doneLabel="Processed in"
                glyph="pulse"
                fontSize={14}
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

            {status === 'loading' ? (
              <div className="my-auto py-6">
                <OmniCheckLoader
                  size="sm"
                  accent={loaderAccent}
                  label="PROCESSING RESPONSE & NEXT QUESTION..."
                  sublabel="Adapting follow-up depth based on your technical evidence."
                />
              </div>
            ) : (
              <>
                <div className="p-5 bg-[#FAF9F6] rounded-xl border border-emerald-200/80 mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-800">
                      {questionType === 'mcq' ? 'Code Comprehension Challenge' : 'Interviewer Question'}
                    </span>
                    {questionType === 'mcq' && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-white text-emerald-800 border border-emerald-200">
                        Select One Option
                      </span>
                    )}
                  </div>
                  <p className="text-base font-semibold text-[#141311] leading-relaxed">
                    {currentQuestion}
                  </p>
                </div>

                {questionType === 'mcq' ? (
                  <div className="space-y-4 mb-4">
                    {/* Crisp Light Editorial Code Snippet Card */}
                    {codeSnippet && (
                      <div className="rounded-xl overflow-hidden border border-[#E7E4DC] bg-[#FAF9F6] shadow-card">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#F4F1EA] border-b border-[#E7E4DC] text-xs">
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block" />
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                            </div>
                            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-bold ml-2">
                              {codeLanguage}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyCode}
                            className="text-[11px] text-stone-600 hover:text-[#141311] transition-colors cursor-pointer flex items-center gap-1.5 font-mono"
                          >
                            {copiedCode ? (
                              <>
                                <FiCheck className="w-3 h-3 text-emerald-700" />
                                <span className="text-emerald-700 font-bold">Copied</span>
                              </>
                            ) : (
                              <>
                                <FiCopy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>

                        <pre className="p-4 text-xs font-mono text-[#141311] overflow-x-auto leading-relaxed select-text">
                          <code>{codeSnippet}</code>
                        </pre>
                      </div>
                    )}

                    <div className="space-y-2.5">
                      <span className="text-xs font-mono font-bold text-stone-500 uppercase tracking-wider block">
                        Select Expected Output / Return Value:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(options || []).map((opt) => {
                          const isSelected = selectedOption === opt.id;
                          return (
                            <div
                              key={opt.id}
                              onClick={() => handleSelectOption(opt)}
                              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                                isSelected
                                  ? 'border-emerald-600 bg-emerald-50 shadow-sm'
                                  : 'border-[#E7E4DC] bg-white hover:bg-[#FAF9F6] hover:border-emerald-300'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold flex-shrink-0 ${
                                  isSelected
                                    ? 'bg-gradient-to-r from-[#141311] via-[#065F46] to-[#059669] text-white'
                                    : 'bg-[#FAF9F6] text-stone-600 border border-[#E7E4DC]'
                                }`}
                              >
                                {opt.id}
                              </span>
                              <div className="font-mono text-xs text-[#141311] font-medium pt-0.5 break-all">
                                {opt.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto pr-1 mb-4">
                    <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Provide a specific, evidence-based response referring to your real projects, tools, or decisions..."
                      className="field h-44 resize-none leading-relaxed"
                      disabled={status !== 'idle'}
                    />
                  </div>
                )}

                <div className="pt-2 mt-auto">
                  <button
                    onClick={fetchNextQuestion}
                    disabled={(questionType === 'mcq' ? !selectedOption : !answer.trim()) || status !== 'idle'}
                    className="btn-primary-shimmer w-full py-3.5 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {questionType === 'mcq'
                      ? selectedOption
                        ? `Submit Answer (Option ${selectedOption}) & Proceed`
                        : 'Select an Option above to Proceed'
                      : progress.turn >= progress.total
                      ? 'Submit & Conclude Assessment'
                      : 'Submit Answer & Proceed'}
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
