import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  FileText,
  Globe,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Clock,
  Crown,
  X,
  FileUp,
  RotateCcw,
} from 'lucide-react';
import { startInvestigation, getInvestigations, getComplianceQuota } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ContactAccessBox from '../components/auth/ContactAccessBox';
import EvidenceGraphVisualizer from '../components/compliance/EvidenceGraphVisualizer';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';

const STAGE_LABELS = [
  'PARSING DOCUMENTS & RULEBOOK...',
  'COMPILING POLICY RULES...',
  'RUNNING 3-VALUED KLEENE VERIFICATION...',
  'ASSEMBLING W3C PROV-O EVIDENCE GRAPH...',
];

export default function ComplianceInvestigation() {
  const { complianceUser, complianceQuota, hrAuthenticated, updateQuota } = useAuth();
  const paywallDialogRef = useRef(null);
  const rulebookInputRef = useRef(null);
  const targetFilesInputRef = useRef(null);

  const [objective, setObjective] = useState('');
  const [rulebookMode, setRulebookMode] = useState('both'); // 'text' | 'pdf' | 'both'
  const [rulebookText, setRulebookText] = useState('');
  const [rulebookFile, setRulebookFile] = useState(null);
  const [urls, setUrls] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [formError, setFormError] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [currentResult, setCurrentResult] = useState(null);
  const [pastInvestigations, setPastInvestigations] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');

  const isTrialExhausted = Boolean(
    !hrAuthenticated && complianceQuota && complianceQuota.canRun === false
  );

  const openPaywall = () => {
    const dlg = paywallDialogRef.current;
    if (dlg && !dlg.open) dlg.showModal();
  };

  const closePaywall = () => {
    const dlg = paywallDialogRef.current;
    if (dlg && dlg.open) dlg.close();
  };

  const loadInvestigations = async () => {
    try {
      const res = await getInvestigations();
      if (Array.isArray(res.data)) {
        setPastInvestigations(res.data);
      }
    } catch (e) {
      console.warn('Could not load past audits:', e.message);
    }
  };

  useEffect(() => {
    let active = true;
    getInvestigations()
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setPastInvestigations(res.data);
        }
      })
      .catch((e) => console.warn('Could not load past audits:', e.message));

    getComplianceQuota()
      .then((res) => {
        if (active && res.data) updateQuota(res.data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [updateQuota]);

  const handleRulebookFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setRulebookFile(file);
      setFormError('');
    }
  };

  const clearRulebookFile = () => {
    setRulebookFile(null);
    if (rulebookInputRef.current) rulebookInputRef.current.value = '';
  };

  const handleTargetFilesChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const incoming = Array.from(e.target.files);
      setSelectedFiles((prev) => {
        const merged = [...prev, ...incoming];
        return merged.slice(0, 10);
      });
      setFormError('');
    }
  };

  const removeTargetFile = (idx) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
    if (targetFilesInputRef.current) targetFilesInputRef.current.value = '';
  };

  const handleRunComplianceCheck = async () => {
    setFormError('');

    if (isTrialExhausted) {
      openPaywall();
      return;
    }

    if (!objective.trim()) {
      setFormError('Please enter what you want to audit in the Audit Objective field.');
      return;
    }

    if (!rulebookText.trim() && !rulebookFile) {
      setFormError('Please enter your policy rules as text or upload a Rulebook PDF/document.');
      return;
    }

    setIsProcessing(true);
    setActiveStage(1);
    setCurrentResult(null);

    const t1 = setTimeout(() => setActiveStage(2), 1100);
    const t2 = setTimeout(() => setActiveStage(3), 2300);

    const formData = new FormData();
    formData.append('objective', objective.trim());
    if (rulebookText.trim()) {
      formData.append('rulebookText', rulebookText.trim());
    }
    if (rulebookFile) {
      formData.append('rulebookFile', rulebookFile);
    }
    if (urls.trim()) {
      formData.append('urls', urls.trim());
    }
    selectedFiles.forEach((file) => {
      formData.append('documents', file);
    });

    try {
      const res = await startInvestigation(formData);
      clearTimeout(t1);
      clearTimeout(t2);
      setActiveStage(4);

      if (res.data?.quota) {
        updateQuota(res.data.quota);
      }

      if (res.data?.investigation) {
        setCurrentResult(res.data.investigation);
        setSelectedTab('overview');
        loadInvestigations();
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      if (err.response?.status === 402 || err.response?.data?.error === 'FREE_TRIAL_LIMIT_REACHED') {
        if (err.response?.data?.quota) {
          updateQuota(err.response.data.quota);
        }
        openPaywall();
      } else {
        setFormError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            'Compliance check failed. Please try again.'
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'compliant':
        return (
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-xs font-bold inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> FULLY COMPLIANT
          </span>
        );
      case 'violation':
        return (
          <span className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-mono text-xs font-bold inline-flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-rose-600" /> VIOLATION DETECTED
          </span>
        );
      case 'indeterminate':
        return (
          <span className="px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-mono text-xs font-bold inline-flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-amber-600" /> INDETERMINATE (MISSING EVIDENCE)
          </span>
        );
      default:
        return (
          <span className="px-3.5 py-1.5 rounded-full bg-[#F4F1EA] text-stone-800 border border-[#E7E4DC] font-mono text-xs font-bold inline-flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-700" /> HUMAN REVIEW REQUIRED
          </span>
        );
    }
  };

  const showingResults = isProcessing || Boolean(currentResult);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Clean Page Heading (No Module Tag, No Icon Box, No Templates) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E7E4DC]">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141311] tracking-tight">
            Document Compliance Audit
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            Define your audit objective, provide policy rules as text or PDF, and upload target documents to verify.
          </p>
        </div>

        {currentResult && !isProcessing && (
          <button
            type="button"
            onClick={() => setCurrentResult(null)}
            className="btn-secondary text-xs px-4 py-2 shrink-0 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Audit</span>
          </button>
        )}
      </div>

      {/* Live Processing View */}
      {isProcessing && (
        <div className="card p-7 sm:p-10 space-y-6">
          <OmniCheckLoader
            accent="emerald"
            size="md"
            label={STAGE_LABELS[Math.min(Math.max(activeStage - 1, 0), STAGE_LABELS.length - 1)]}
            sublabel="Compiling policy rules and running deterministic 3-valued Kleene verification."
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono text-[10.5px]">
            {[
              '1. Extraction',
              '2. Policy Compiler',
              '3. Kleene Logic',
              '4. PROV-O Graph',
            ].map((stage, idx) => (
              <div
                key={stage}
                className={`p-3 rounded-xl border font-bold ${
                  activeStage >= idx + 1
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-[#E7E4DC] bg-[#FAF9F6] text-stone-400'
                }`}
              >
                {stage}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spacious Compliance Input Workspace */}
      {!isProcessing && (
        <div className="card p-6 sm:p-8 space-y-7 shadow-soft">
          {formError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 font-medium">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. Audit Objective */}
          <div className="space-y-2">
            <label htmlFor="audit-objective" className="block text-sm font-bold text-[#141311]">
              1. Audit Objective
            </label>
            <p className="text-xs text-stone-500">
              Describe clearly what you want OMNI-CHECK to verify across your documents.
            </p>
            <textarea
              id="audit-objective"
              rows={3}
              value={objective}
              onChange={(e) => {
                setObjective(e.target.value);
                if (formError) setFormError('');
              }}
              placeholder="Example: Verify vendor invoices against our procurement policy for unauthorized expenses above $10,000, missing official tax receipts, or claims older than 60 days."
              className="field text-sm leading-relaxed py-3 px-4"
            />
          </div>

          {/* 2. Policy / Rulebook (Text OR PDF Upload — or Both) */}
          <div className="space-y-3 pt-1 border-t border-[#E7E4DC]/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4">
              <div>
                <label htmlFor="audit-rulebook" className="block text-sm font-bold text-[#141311]">
                  2. Policy / Rulebook (Text or PDF)
                </label>
                <p className="text-xs text-stone-500 mt-0.5">
                  Write your rules directly below, upload a policy PDF/DOCX/TXT, or provide both.
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] self-start">
                {[
                  { id: 'both', label: 'Text & PDF' },
                  { id: 'text', label: 'Text Only' },
                  { id: 'pdf', label: 'PDF Upload' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRulebookMode(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      rulebookMode === tab.id
                        ? 'bg-[#141311] text-white shadow-2xs'
                        : 'text-stone-600 hover:text-[#141311]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {rulebookMode !== 'pdf' && (
              <textarea
                id="audit-rulebook"
                rows={7}
                value={rulebookText}
                onChange={(e) => {
                  setRulebookText(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={`Example rules (one rule per line):\n1. All transaction expenses above 10,000 USD require written manager approval.\n2. Every vendor invoice must include an attached official tax receipt.\n3. Expense claims submitted more than 60 days after purchase must be rejected.\n4. Customer data backups must be encrypted at rest (AES-256).`}
                className="field font-mono text-xs sm:text-[13px] leading-relaxed py-3.5 px-4"
              />
            )}

            {rulebookMode !== 'text' && (
              <div className="space-y-2.5">
                <div className="border-2 border-dashed border-[#D6D1C4] hover:border-emerald-500 rounded-2xl p-5 text-center transition-colors cursor-pointer relative bg-[#FAF9F6]">
                  <input
                    ref={rulebookInputRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,.md"
                    onChange={handleRulebookFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <FileUp className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div className="text-left">
                      <p className="text-xs sm:text-sm text-[#141311] font-semibold">
                        {rulebookFile
                          ? `Rulebook attached: ${rulebookFile.name}`
                          : 'Upload Policy / Rulebook PDF (or DOCX, TXT)'}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Automatically extracts clauses and compiles them into formal rules
                      </p>
                    </div>
                  </div>
                </div>

                {rulebookFile && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900">
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span className="truncate max-w-xs">{rulebookFile.name}</span>
                    <button
                      type="button"
                      onClick={clearRulebookFile}
                      className="p-0.5 rounded hover:bg-emerald-100 text-emerald-800 cursor-pointer"
                      aria-label="Remove rulebook file"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. External Reference URLs (After Rulebook) */}
          <div className="space-y-2 pt-4 border-t border-[#E7E4DC]/80">
            <label htmlFor="audit-urls" className="block text-sm font-bold text-[#141311]">
              3. External Reference URLs <span className="font-normal text-stone-400">(Optional)</span>
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="audit-urls"
                type="text"
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                placeholder="https://company.com/privacy-policy, https://vendor.com/dpa (comma-separated)"
                className="field pl-10 py-3 text-sm"
              />
            </div>
          </div>

          {/* 4. Target Documents to Audit (Last) */}
          <div className="space-y-3 pt-4 border-t border-[#E7E4DC]/80">
            <div>
              <label className="block text-sm font-bold text-[#141311]">
                4. Target Documents to Audit
              </label>
              <p className="text-xs text-stone-500 mt-0.5">
                Upload contracts, invoices, audit logs, or reports to check against your policy (up to 10 files).
              </p>
            </div>

            <div className="border-2 border-dashed border-[#D6D1C4] hover:border-emerald-500 rounded-2xl p-6 text-center transition-colors cursor-pointer relative bg-[#FAF9F6]">
              <input
                ref={targetFilesInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.json"
                onChange={handleTargetFilesChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-6 h-6 mx-auto mb-2 text-emerald-700" />
              <p className="text-sm text-[#141311] font-semibold">
                Click or drop target documents here
              </p>
              <p className="text-xs text-stone-500 mt-1">
                Supports PDF, DOCX, XLSX, CSV, JSON, and TXT (max 25 MB each)
              </p>
            </div>

            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedFiles.map((file, idx) => (
                  <span
                    key={`${file.name}-${idx}`}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#E7E4DC] text-xs font-semibold text-[#141311] shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate max-w-[220px]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeTargetFile(idx)}
                      className="p-0.5 rounded hover:bg-stone-100 text-stone-500 hover:text-rose-600 cursor-pointer"
                      aria-label={`Remove ${file.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Primary Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleRunComplianceCheck}
              disabled={isProcessing}
              className="btn-primary btn-primary-shimmer w-full py-4 text-sm sm:text-base font-bold rounded-2xl"
            >
              {isProcessing ? (
                <OmniCheckMiniLoader size={18} label={`Running Stage ${activeStage}/4...`} />
              ) : (
                <>
                  <span>Run Compliance Check</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Audit Verdict & Evidence Graph (Shown Only When a Result Exists) */}
      {showingResults && currentResult && !isProcessing && (
        <div className="card p-6 sm:p-8 space-y-6 shadow-soft">
          {/* Verdict Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E4DC]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                Deterministic Audit Verdict
              </div>
              <div className="mt-1.5">{getStatusBadge(currentResult.ruleEngineResult?.status)}</div>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs">
              <div className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <span className="text-stone-500">Score: </span>
                <strong className="text-[#141311]">
                  {currentResult.ruleEngineResult?.complianceScore || 0}%
                </strong>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                <span className="text-stone-500">Latency: </span>
                <strong className="text-[#141311]">
                  {currentResult.metrics?.latencyMs || 0}ms
                </strong>
              </div>
            </div>
          </div>

          {/* Result Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#E7E4DC] pb-4">
            {[
              { id: 'overview', label: 'Rule Evaluations' },
              { id: 'rules', label: `Compiled Rules (${currentResult.compiledRules?.length || 0})` },
              { id: 'graph', label: 'W3C PROV-O Evidence Graph' },
              { id: 'facts', label: 'Extracted Facts' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedTab === t.id
                    ? 'bg-[#141311] text-white shadow-2xs'
                    : 'bg-[#FAF9F6] text-stone-600 hover:text-[#141311] border border-[#E7E4DC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab 1: Rule Evaluations */}
          {selectedTab === 'overview' && (
            <div className="space-y-4">
              {currentResult.ruleEngineResult?.summary && (
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-sm text-stone-700 leading-relaxed">
                  {currentResult.ruleEngineResult.summary}
                </div>
              )}

              <div className="space-y-3">
                {(currentResult.ruleEngineResult?.ruleEvaluations || []).map((ev, idx) => (
                  <div
                    key={ev.ruleId || idx}
                    className="p-4 rounded-2xl bg-white border border-[#E7E4DC] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="font-mono text-xs font-bold text-[#141311]">
                        {ev.ruleId || `RULE-${idx + 1}`}
                      </div>
                      <p className="text-xs sm:text-sm text-stone-700">
                        {ev.explanation || ev.description || ev.condition}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase shrink-0 border ${
                        ev.verdict === 'TRUE' || ev.status === 'compliant'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : ev.verdict === 'FALSE' || ev.status === 'violation'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      {ev.verdict || ev.status || 'UNKNOWN'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 2: Compiled Rules */}
          {selectedTab === 'rules' && (
            <div className="p-4 code-surface rounded-2xl">
              <pre className="text-xs overflow-x-auto">
                {JSON.stringify(currentResult.compiledRules, null, 2)}
              </pre>
            </div>
          )}

          {/* Tab 3: W3C PROV-O Evidence Graph */}
          {selectedTab === 'graph' && (
            <EvidenceGraphVisualizer graphData={currentResult.evidenceGraph} />
          )}

          {/* Tab 4: Extracted Facts */}
          {selectedTab === 'facts' && (
            <div className="p-4 code-surface rounded-2xl">
              <pre className="text-xs overflow-x-auto">
                {JSON.stringify(currentResult.extractedFacts, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Past Audits (Shown Compactly Below Only When Available) */}
      {pastInvestigations.length > 0 && !isProcessing && (
        <div className="card p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="eyebrow text-stone-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Recent Audits
            </h3>
            <span className="font-mono text-[10px] text-stone-400">
              {pastInvestigations.length} saved
            </span>
          </div>
          <div className="divide-y divide-[#E7E4DC] max-h-52 overflow-y-auto">
            {pastInvestigations.slice(0, 6).map((inv) => (
              <button
                type="button"
                key={inv._id || inv.id}
                onClick={() => {
                  setCurrentResult(inv);
                  setSelectedTab('overview');
                }}
                className="w-full text-left py-2.5 px-2 hover:bg-[#FAF9F6] flex items-center justify-between gap-3 text-xs transition rounded-lg cursor-pointer"
              >
                <span className="truncate text-[#141311] font-semibold">{inv.objective}</span>
                <span className="px-2 py-0.5 rounded font-mono text-[10px] uppercase bg-[#FAF9F6] border border-[#E7E4DC] text-stone-600 shrink-0">
                  {inv.ruleEngineResult?.status || 'Done'}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Upgrade / Buy OMNI-CHECK Paywall Dialog (Triggered Automatically on 2nd Compliance Run) */}
      <dialog
        ref={paywallDialogRef}
        onClick={(e) => {
          if (e.target === paywallDialogRef.current) closePaywall();
        }}
        className="w-[94vw] max-w-xl rounded-3xl border border-[#E7E4DC] bg-white text-[#141311] p-0 shadow-lift backdrop:bg-stone-900/45 backdrop:backdrop-blur-sm overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#141311] via-[#D97706] to-[#059669]" />
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                <Crown className="h-5 w-5" />
              </span>
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  FREE AUDIT LIMIT REACHED
                </span>
                <h3 className="font-display text-2xl font-extrabold text-[#141311] leading-tight mt-0.5">
                  Upgrade to Continue Auditing
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={closePaywall}
              className="p-2 rounded-xl bg-[#FAF9F6] hover:bg-[#F4F1EA] text-stone-600 hover:text-[#141311]"
              aria-label="Close upgrade dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-sm text-stone-600 leading-relaxed">
            Your account (<strong className="text-[#141311]">{complianceUser?.email}</strong>) has already completed its free open-source Compliance audit. Purchase a plan to unlock unlimited audits, W3C PROV-O exports, and full HR platform access.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC]">
              <div className="font-mono text-[10px] font-bold uppercase text-stone-500">STARTER</div>
              <div className="font-display text-2xl font-extrabold text-[#141311] mt-1">
                $39<span className="text-xs font-mono font-normal text-stone-500">/mo</span>
              </div>
              <p className="text-xs text-stone-600 mt-1">150 compliance audits &amp; 60 assessments/mo</p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-300">
              <div className="font-mono text-[10px] font-bold uppercase text-emerald-800">BUSINESS PRO</div>
              <div className="font-display text-2xl font-extrabold text-emerald-900 mt-1">
                $119<span className="text-xs font-mono font-normal text-emerald-700">/mo</span>
              </div>
              <p className="text-xs text-emerald-900/80 mt-1">1,000 audits/mo + full HR Proctoring Suite</p>
            </div>
          </div>

          <ContactAccessBox
            title="Purchase or Activate Your Plan"
            subtitle="Choose how you want to reach Vishnu—Call, Mail, or WhatsApp:"
            subject="Purchase OMNI-CHECK Plan — Unlimited Compliance Access"
            message={`Hi Vishnu, I completed my free Compliance audit with ${complianceUser?.email || 'my Google account'} and would like to purchase an OMNI-CHECK plan.`}
          />
        </div>
      </dialog>
    </div>
  );
}
