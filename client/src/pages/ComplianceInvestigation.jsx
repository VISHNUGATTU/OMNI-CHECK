import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Upload,
  FileText,
  Globe,
  Play,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  Layers,
  FileCode,
  Clock,
} from 'lucide-react';
import { startInvestigation, getInvestigations } from '../services/api';
import EvidenceGraphVisualizer from '../components/compliance/EvidenceGraphVisualizer';
import { OmniCheckLoader, OmniCheckMiniLoader } from '../components/brand/OmniCheckBrand';

const SAMPLE_POLICIES = {
  finance: {
    title: 'Financial & Procurement Policy',
    objective: 'Audit vendor invoices and expense claims for unauthorized amounts, missing receipts, and duplicate billings.',
    rulebook: `1. All transaction expenses above 10,000 USD require written manager approval.
2. Invoices must have an attached official tax receipt (severity: high).
3. Any expense reimbursement claim submitted older than 60 days must be rejected.
4. Payments must match the billed purchase order total exactly.`,
  },
  security: {
    title: 'Cloud IT & Cyber Security Policy',
    objective: 'Audit production cloud server infrastructure, access controls, and encryption standards.',
    rulebook: `1. Database servers storing customer data must not be publicly accessible (severity: critical).
2. SSH administrative access must be restricted to internal VPN IP ranges.
3. Backup archives must be encrypted at rest.
4. Security audits must be conducted within 90 days of release.`,
  },
  hr: {
    title: 'Workforce & Integrity Policy',
    objective: 'Verify candidate identity credentials, academic documentation, and background disclosures.',
    rulebook: `1. All enrolled candidates must submit a verified government ID document.
2. Previous employment dates on resume must match verified background check records.
3. Any candidate who bluffs or misrepresents technical protocols must receive an integrity penalty.`,
  },
};

const STAGE_LABELS = [
  'PARSING DOCUMENTS & EMBEDDINGS...',
  'COMPILING NATURAL-LANGUAGE POLICY...',
  'EXECUTING 3-VALUED KLEENE ENGINE...',
  'ASSEMBLING W3C PROV-O GRAPH...',
];

export default function ComplianceInvestigation() {
  const [objective, setObjective] = useState(SAMPLE_POLICIES.finance.objective);
  const [rulebookText, setRulebookText] = useState(SAMPLE_POLICIES.finance.rulebook);
  const [urls, setUrls] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [currentResult, setCurrentResult] = useState(null);
  const [pastInvestigations, setPastInvestigations] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    loadInvestigations();
  }, []);

  const loadInvestigations = async () => {
    try {
      const res = await getInvestigations();
      if (Array.isArray(res.data)) {
        setPastInvestigations(res.data);
      }
    } catch (e) {
      console.warn('Could not load past investigations:', e.message);
    }
  };

  const handleApplySample = (key) => {
    const sample = SAMPLE_POLICIES[key];
    if (sample) {
      setObjective(sample.objective);
      setRulebookText(sample.rulebook);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleStartInvestigation = async () => {
    if (!objective.trim()) {
      alert('Please specify an investigation objective.');
      return;
    }

    setIsProcessing(true);
    setActiveStage(1);
    setCurrentResult(null);

    const t1 = setTimeout(() => setActiveStage(2), 1100);
    const t2 = setTimeout(() => setActiveStage(3), 2300);

    const formData = new FormData();
    formData.append('objective', objective);
    formData.append('rulebookText', rulebookText);
    if (urls) formData.append('urls', urls);

    selectedFiles.forEach((file) => {
      formData.append('documents', file);
    });

    try {
      const res = await startInvestigation(formData);
      clearTimeout(t1);
      clearTimeout(t2);
      setActiveStage(4);

      if (res.data?.investigation) {
        setCurrentResult(res.data.investigation);
        loadInvestigations();
      }
    } catch (err) {
      alert('Investigation failed: ' + (err.response?.data?.error || err.message));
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Strip */}
      <div className="card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="eyebrow text-emerald-700">Module 01 • Deterministic Symbolic Kernel</span>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#141311]">
              Document Compliance &amp; Audit Investigation
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Policy Compiler • 3-Valued Kleene Rule Engine • W3C PROV-O Evidence Graph
            </p>
          </div>
        </div>

        {/* Quick Templates */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
            Templates:
          </span>
          {Object.entries(SAMPLE_POLICIES).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => handleApplySample(k)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#FAF9F6] hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 border border-[#E7E4DC] hover:border-emerald-300 transition-colors cursor-pointer"
            >
              {v.title.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card p-5 sm:p-6 space-y-5">
            <div>
              <label className="field-label flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-700" />
                <span>1. Investigation Objective</span>
              </label>
              <textarea
                rows={3}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="e.g. Audit financial invoices and reimbursement receipts..."
                className="field text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="field-label flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-amber-700" />
                <span>2. Natural-Language Policy / Rulebook</span>
              </label>
              <textarea
                rows={6}
                value={rulebookText}
                onChange={(e) => setRulebookText(e.target.value)}
                placeholder="Paste natural-language compliance rules..."
                className="field font-mono text-xs leading-relaxed"
              />
            </div>

            <div>
              <label className="field-label flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-emerald-700" />
                <span>3. Target Documents (PDF, DOCX, XLSX, TXT)</span>
              </label>
              <div className="border-2 border-dashed border-[#D6D1C4] hover:border-emerald-500 rounded-2xl p-5 text-center transition-colors cursor-pointer relative bg-[#FAF9F6]">
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <FileText className="w-6 h-6 mx-auto mb-2 text-emerald-700" />
                <p className="text-xs text-[#141311] font-semibold">Click or drop audit files here</p>
                <p className="text-[11px] text-stone-500 mt-1">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} file(s): ${selectedFiles.map((f) => f.name).join(', ')}`
                    : 'Up to 10 files (PDF, DOCX, XLSX, CSV, TXT)'}
                </p>
              </div>
            </div>

            <div>
              <label className="field-label flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-amber-700" />
                <span>External Reference URLs (optional)</span>
              </label>
              <input
                type="text"
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                placeholder="https://example.com/vendor-guidelines"
                className="field text-xs"
              />
            </div>

            <button
              type="button"
              onClick={handleStartInvestigation}
              disabled={isProcessing}
              className="btn-primary btn-primary-shimmer w-full py-3.5 text-sm font-bold"
            >
              {isProcessing ? (
                <OmniCheckMiniLoader size={16} label={`Running Stage ${activeStage}/4...`} />
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Launch Investigation Kernel</span>
                </>
              )}
            </button>
          </div>

          {/* Past Investigations */}
          {pastInvestigations.length > 0 && (
            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="eyebrow text-stone-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Past Investigations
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
                    onClick={() => setCurrentResult(inv)}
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
        </div>

        {/* Right Column: Kernel Output */}
        <div className="lg:col-span-7 space-y-6">
          {isProcessing ? (
            <div className="card p-6 sm:p-8 space-y-6">
              <OmniCheckLoader
                accent="emerald"
                size="md"
                label={STAGE_LABELS[Math.min(Math.max(activeStage - 1, 0), STAGE_LABELS.length - 1)]}
                sublabel="Compiling formal policy constraints and running 3-valued Kleene verification."
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-[10px]">
                {[
                  '1. Extraction',
                  '2. Compiler',
                  '3. Kleene Logic',
                  '4. PROV-O Graph',
                ].map((stage, idx) => (
                  <div
                    key={stage}
                    className={`p-2.5 rounded-xl border font-bold ${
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
          ) : currentResult ? (
            <div className="card p-6 space-y-6">
              {/* Verdict Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E7E4DC]">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                    Deterministic Audit Verdict
                  </div>
                  <div className="mt-1.5">{getStatusBadge(currentResult.ruleEngineResult?.status)}</div>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs">
                  <div className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500">Score: </span>
                    <strong className="text-[#141311]">
                      {currentResult.ruleEngineResult?.complianceScore || 0}%
                    </strong>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC]">
                    <span className="text-stone-500">Latency: </span>
                    <strong className="text-[#141311]">
                      {currentResult.metrics?.latencyMs || 0}ms
                    </strong>
                  </div>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] text-xs text-stone-700 leading-relaxed">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                  Executive Summary
                </p>
                {currentResult.ruleEngineResult?.summary || 'Deterministic evaluation concluded.'}
              </div>

              {/* Result Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E7E4DC] pb-3">
                {[
                  { id: 'overview', label: 'Evaluation Matrix' },
                  { id: 'rules', label: `Compiled Rules (${currentResult.compiledRules?.length || 0})` },
                  { id: 'graph', label: 'Evidence Graph (PROV-O)' },
                  { id: 'facts', label: 'Extracted Facts' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTab(t.id)}
                    className={`text-xs px-3.5 py-2 rounded-xl transition font-semibold cursor-pointer ${
                      selectedTab === t.id
                        ? 'bg-[#141311] text-white shadow-xs'
                        : 'text-stone-600 hover:bg-[#FAF9F6] hover:text-[#141311]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Kleene Evaluation Matrix */}
              {selectedTab === 'overview' && (
                <div className="space-y-3">
                  <h4 className="eyebrow text-stone-500">
                    Deterministic 3-Valued Kleene Rule Evaluation
                  </h4>
                  <div className="divide-y divide-[#E7E4DC] border border-[#E7E4DC] rounded-2xl overflow-hidden bg-white">
                    {(currentResult.ruleEngineResult?.ruleEvaluations || []).map((ev, i) => (
                      <div key={i} className="p-4 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-emerald-800 font-bold">{ev.ruleId}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase border ${
                              ev.verdict === 'compliant'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : ev.verdict === 'violation'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {ev.verdict}
                          </span>
                        </div>
                        <p className="text-[#141311] font-medium">{ev.sourceText}</p>
                        <p className="text-[11px] text-stone-600 font-mono bg-[#FAF9F6] border border-[#E7E4DC] p-2.5 rounded-xl">
                          {ev.rationale}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Compiled Rules */}
              {selectedTab === 'rules' && (
                <div className="space-y-3">
                  <h4 className="eyebrow text-stone-500">
                    Policy Compiler Schema: r = (t, e, c, τ, q, x, a, γ, s)
                  </h4>
                  <div className="space-y-3">
                    {(currentResult.compiledRules || []).map((rule, idx) => (
                      <div key={idx} className="p-4 rounded-2xl border border-[#E7E4DC] bg-[#FAF9F6] space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-mono text-[10px] font-bold">
                            {rule.rule_type} : {rule.entity}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-stone-500">
                            Confidence: {Math.round((rule.confidence || 0.8) * 100)}%
                          </span>
                        </div>
                        <p className="text-[#141311] font-semibold">&ldquo;{rule.source_text}&rdquo;</p>
                        <pre className="p-3 code-surface text-[11px] overflow-x-auto">
                          {JSON.stringify(rule.condition, null, 2)}
                        </pre>
                        {rule.required_evidence?.length > 0 && (
                          <div className="font-mono text-[11px] text-emerald-800 font-semibold">
                            Required Evidence: {rule.required_evidence.map((e) => e.type).join(', ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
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
          ) : (
            <div className="card p-16 text-center flex flex-col items-center justify-center space-y-3 border-dashed border-2 border-[#D6D1C4]">
              <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#141311]">
                Audit Kernel Standing By
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 max-w-md">
                Configure your investigation objective, policy rules, and documents on the left, then launch the deterministic Kleene compliance kernel.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
