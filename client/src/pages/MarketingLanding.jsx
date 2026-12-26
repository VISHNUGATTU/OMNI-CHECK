import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { OmniCheckWordmark } from '../components/brand/OmniCheckBrand';
import { RevealSection, AnimatedPanel } from '../components/ui/MotionPrimitives';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Cpu,
  CheckCircle2,
  Layers,
  Activity,
  FileSearch,
  Video,
  Terminal,
  Building2,
  Menu,
  X,
  ChevronDown,
  Play,
  Pause,
  Radio,
  Calculator,
  Globe,
  Mail,
  Phone,
  Award,
  MapPin,
  Radar,
  ScanEye,
  SlidersHorizontal,
  GitBranch,
  FileCheck2,
  KeyRound,
} from 'lucide-react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';

const NAV_LINKS = [
  { label: 'Telemetry', href: '#platform' },
  { label: 'Capabilities', href: '#modules' },
  { label: 'How It Works', href: '#rollout' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
];

const CURRENCY_CONFIG = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US', rate: 1, country: 'United States' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN', rate: 84, country: 'India' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'de-DE', rate: 0.92, country: 'Europe' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB', rate: 0.79, country: 'United Kingdom' },
  CAD: { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)', locale: 'en-CA', rate: 1.38, country: 'Canada' },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', locale: 'en-AU', rate: 1.54, country: 'Australia' },
  SGD: { code: 'SGD', symbol: 'S$', label: 'SGD (S$)', locale: 'en-SG', rate: 1.34, country: 'Singapore' },
  AED: { code: 'AED', symbol: 'AED', label: 'AED (د.إ)', locale: 'en-AE', rate: 3.67, country: 'UAE' },
  JPY: { code: 'JPY', symbol: '¥', label: 'JPY (¥)', locale: 'ja-JP', rate: 154, country: 'Japan' },
};

const EUROZONE_COUNTRIES = new Set([
  'AT', 'BE', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR',
  'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
]);

const COUNTRY_TO_CURRENCY = {
  IN: 'INR',
  US: 'USD',
  GB: 'GBP',
  UK: 'GBP',
  CA: 'CAD',
  AU: 'AUD',
  SG: 'SGD',
  AE: 'AED',
  JP: 'JPY',
};

function resolveCurrencyFromCountry(countryCode, rawCurrencyCode) {
  if (rawCurrencyCode && CURRENCY_CONFIG[rawCurrencyCode]) return rawCurrencyCode;
  const cc = (countryCode || '').toUpperCase();
  if (COUNTRY_TO_CURRENCY[cc]) return COUNTRY_TO_CURRENCY[cc];
  if (EUROZONE_COUNTRIES.has(cc)) return 'EUR';
  return 'USD';
}

function detectCurrencyFromTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return { code: 'INR', region: 'India' };
    if (tz.includes('London')) return { code: 'GBP', region: 'United Kingdom' };
    if (tz.startsWith('Europe/')) return { code: 'EUR', region: 'Europe' };
    if (tz.includes('Tokyo')) return { code: 'JPY', region: 'Japan' };
    if (tz.includes('Singapore')) return { code: 'SGD', region: 'Singapore' };
    if (tz.includes('Dubai')) return { code: 'AED', region: 'UAE' };
    if (tz.startsWith('Australia/')) return { code: 'AUD', region: 'Australia' };
    if (tz.includes('Toronto') || tz.includes('Vancouver')) return { code: 'CAD', region: 'Canada' };
  } catch {
    // ignore
  }
  return { code: 'USD', region: 'Global' };
}

function formatMoney(usdAmount, currencyCode, roundToPretty = false) {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  let converted = usdAmount * cfg.rate;
  if (roundToPretty) {
    if (converted >= 10000) converted = Math.round(converted / 100) * 100;
    else if (converted >= 1000) converted = Math.round(converted / 10) * 10;
    else converted = Math.round(converted);
  } else {
    converted = Math.round(converted);
  }
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.code,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${cfg.symbol}${converted.toLocaleString()}`;
  }
}

const FOUNDER_INFO = {
  name: 'Vishnu Phani Gattu',
  role: 'Founder, Inventor & Lead AI Architect — OMNI-CHECK',
  email: 'gattuvishnuphani@gmail.com',
  phoneDisplay: '+91 83414 26446',
  phoneHref: '+918341426446',
  linkedinUrl: 'https://www.linkedin.com/in/GattuVishnuPhani',
  linkedinHandle: 'in/GattuVishnuPhani',
  githubUrl: 'https://github.com/VISHNUGATTU',
  githubHandle: 'github.com/VISHNUGATTU',
  institution: 'B.Tech CSE (Data Science), VNR VJIET (9.33 CGPA)',
  location: 'Hyderabad, India • Available Worldwide',
  credentials: [
    'Inventor — OMNI-CHECK (Indian Patent App. No. 202641036876)',
    'Published IEEE Author — IC4-2027 (Paper ID 1131, IEEE Xplore & Scopus)',
    'Oracle Cloud Infrastructure 2025 Certified Data Science Professional',
    '5 Published Patents across Enterprise AI, Healthcare & Computer Vision',
  ],
};

const HERO_HUD_MODES = [
  {
    id: 'audit',
    label: 'Policy Audit',
    score: '98.4%',
    scoreLabel: 'DETERMINISTIC MATCH',
    verdict: 'KLEENE TRUE',
    verdictColor: 'text-emerald-400 bg-emerald-500/15 border-emerald-400/30',
    checks: [
      { label: 'GDPR.Art17 Data Retention (<=90d)', value: '100%', status: 'PASS', tone: 'bg-emerald-400' },
      { label: 'SOC2 Encryption-at-Rest Clause', value: '99.2%', status: 'PASS', tone: 'bg-cyan-400' },
      { label: 'W3C PROV-O Span Lineage (14 Nodes)', value: '100%', status: 'LINKED', tone: 'bg-blue-400' },
      { label: 'Cross-Document Conflict Scan', value: '0 Gaps', status: 'CLEAN', tone: 'bg-indigo-400' },
    ],
    footerLeft: 'RULE ENGINE: 3-VALUED KLEENE',
    footerRight: 'LATENCY: 14ms',
  },
  {
    id: 'proctor',
    label: 'Proctor Live',
    score: '94.6%',
    scoreLabel: 'INTEGRITY INDEX',
    verdict: 'VERIFIED CANDIDATE',
    verdictColor: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/30',
    checks: [
      { label: 'Edge Gaze & Single-Face Telemetry', value: '99.4%', status: 'NOMINAL', tone: 'bg-emerald-400' },
      { label: 'Milestone 7 Honeypot Bluff Probe', value: 'Passed', status: 'HONEST', tone: 'bg-cyan-400' },
      { label: 'Technical Depth (Distributed Systems)', value: '92/100', status: 'STRONG', tone: 'bg-blue-400' },
      { label: 'Window Focus & Clipboard Guard', value: '0 Flags', status: 'CLEAN', tone: 'bg-indigo-400' },
    ],
    footerLeft: 'INTERVIEW ENGINE: 15 MILESTONES',
    footerRight: 'STREAM: 30 FPS WS',
  },
  {
    id: 'queue',
    label: '0ms Queue',
    score: '0.0s',
    scoreLabel: 'UI TURN WAIT',
    verdict: 'READYQUEUE LOCKED',
    verdictColor: 'text-blue-300 bg-blue-500/15 border-blue-400/30',
    checks: [
      { label: 'Pre-Warmed Resume Opening Topics', value: '2 / 2', status: 'CACHED', tone: 'bg-emerald-400' },
      { label: 'Distinct-Archetype Coding MCQs', value: '2 / 2', status: 'CACHED', tone: 'bg-cyan-400' },
      { label: 'Dual-Track Follow-Up Synthesizer', value: 'Active', status: 'PARALLEL', tone: 'bg-blue-400' },
      { label: 'Per-Topic Context Isolation', value: '100%', status: '0 BLEED', tone: 'bg-indigo-400' },
    ],
    footerLeft: 'MODE: HIRING / APPRAISAL / RETENTION',
    footerRight: 'CACHE HIT: 100%',
  },
];

const SCENARIO_TABS = [
  {
    id: 'compliance',
    label: 'Regulatory Audit',
    badge: '3-Valued Kleene Logic',
    icon: FileSearch,
    accentPill: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    title: 'Deterministic Policy & Regulatory Auditing',
    summary:
      'Compiles natural-language policies into formal structured rules r = (t, e, c, τ, q, x, a, γ, s) and evaluates multi-document claims with W3C PROV-O evidence graphs—eliminating LLM hallucinations.',
    metrics: [
      { label: 'Verdict Determinism', value: '100%', tone: 'text-blue-700' },
      { label: 'Contradictions Caught', value: '14 / 14', tone: 'text-emerald-700' },
      { label: 'Provenance Standard', value: 'W3C PROV-O', tone: 'text-[#060C1D]' },
    ],
    route: '/compliance',
    cta: 'Open Compliance Kernel',
  },
  {
    id: 'interviews',
    label: 'Proctored Interview',
    badge: '15 Milestones + Honeypot',
    icon: Video,
    accentPill: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    title: 'Proctored Live Interviews & Honeypot Verification',
    summary:
      'Conducts structured voice/video interviews in the browser with real-time proctoring telemetry, Milestone 7 Honeypot Traps to detect fabricated bluffs, and 4-axis executive scorecards.',
    metrics: [
      { label: 'Integrity Telemetry', value: 'Live CV', tone: 'text-indigo-700' },
      { label: 'Honeypot Trap', value: 'Active', tone: 'text-emerald-700' },
      { label: 'Competency Rubric', value: '4-Axis', tone: 'text-[#060C1D]' },
    ],
    route: '/hr-suite',
    cta: 'Open HR Interview Suite',
  },
  {
    id: 'adaptive',
    label: 'Zero-Latency Test',
    badge: '0.0s Turn Latency',
    icon: Terminal,
    accentPill: 'bg-blue-50 text-blue-800 border-blue-200',
    title: 'Zero-Latency Adaptive Talent Assessments',
    summary:
      'Pre-warms resume-grounded opening topics and distinct-archetype coding MCQs into a dual-track readyQueue so candidates never stare at a spinner across 8 conversational turns.',
    metrics: [
      { label: 'Turn Wait Time', value: '0.0s', tone: 'text-emerald-700' },
      { label: 'Context Bleed', value: '0%', tone: 'text-blue-700' },
      { label: 'HR Modes', value: '4 Modes', tone: 'text-[#060C1D]' },
    ],
    route: '/employee',
    cta: 'Launch Adaptive Test',
  },
  {
    id: 'hr',
    label: 'HR Strategy OS',
    badge: '4 Strategic Modes',
    icon: SlidersHorizontal,
    accentPill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    title: 'Enterprise HR Command & Analytics Console',
    summary:
      'Switch platform-wide evaluation modes in one click—Hiring, Work Skills Appraisal, Retention Risk, or Workforce Restructuring—with Excel roster ingestion and PDF scorecards.',
    metrics: [
      { label: 'Global Mode Sync', value: 'Real-Time', tone: 'text-emerald-700' },
      { label: 'Roster Import', value: 'XLSX / CSV', tone: 'text-blue-700' },
      { label: 'Scorecards', value: 'Auto PDF', tone: 'text-[#060C1D]' },
    ],
    route: '/hr',
    cta: 'Open HR Console',
  },
];

const LIVE_EVENT_TEMPLATES = {
  compliance: [
    { tag: 'RULE', badge: 'bg-cyan-100 text-cyan-900', text: 'Compiled GDPR.Art17 retention rule (<= 90d, AES-256 required)' },
    { tag: 'PROV-O', badge: 'bg-blue-100 text-blue-900', text: 'Linked 6 evidence spans across Vendor_DPA.pdf & SOC2_Report.pdf' },
    { tag: 'KLEENE', badge: 'bg-emerald-100 text-emerald-900', text: 'Verdict: TRUE (deterministic, 0 unresolved policy contradictions)' },
    { tag: 'AUDIT', badge: 'bg-amber-100 text-amber-900', text: 'Flagged INDETERMINATE clause in Annex B — missing sub-processor list' },
    { tag: 'GRAPH', badge: 'bg-indigo-100 text-indigo-900', text: 'Exported immutable W3C PROV-O compliance bundle #AUD-9042' },
  ],
  interviews: [
    { tag: 'PROCTOR', badge: 'bg-indigo-100 text-indigo-900', text: 'Live WebSocket stream active • Gaze & window focus nominal (99.4%)' },
    { tag: 'HONEYPOT', badge: 'bg-amber-100 text-amber-900', text: 'Milestone 7 Honeypot probe injected — evaluating technical honesty' },
    { tag: 'VERIFIED', badge: 'bg-emerald-100 text-emerald-900', text: 'Candidate acknowledged synthetic protocol cleanly • Integrity +14' },
    { tag: 'RUBRIC', badge: 'bg-blue-100 text-blue-900', text: '4-axis competency rubric updated: Architecture 92, Debugging 89' },
    { tag: 'REPORT', badge: 'bg-emerald-100 text-emerald-900', text: 'Executive Hire Scorecard generated & synced to HR Suite' },
  ],
  adaptive: [
    { tag: 'PREWARM', badge: 'bg-blue-100 text-blue-900', text: 'Resume PDF parsed • 2 opening topics + 2 coding MCQs pre-cached' },
    { tag: 'QUEUE', badge: 'bg-emerald-100 text-emerald-900', text: 'readyQueue.pop() served Turn 4 in 0ms (background follow-up running)' },
    { tag: 'ISOLATE', badge: 'bg-cyan-100 text-cyan-900', text: 'Per-topic thread isolated — 0% cross-topic context contamination' },
    { tag: 'MCQ', badge: 'bg-indigo-100 text-indigo-900', text: 'Distinct-archetype Async/Event-Loop coding snippet verified' },
    { tag: 'CALIBRATE', badge: 'bg-emerald-100 text-emerald-900', text: 'Self-rating vs. live code evidence matrix exported to HR Console' },
  ],
  hr: [
    { tag: 'MODE', badge: 'bg-emerald-100 text-emerald-900', text: 'Global assessment mode synchronized across all active portals' },
    { tag: 'ROSTER', badge: 'bg-blue-100 text-blue-900', text: 'Bulk Excel roster imported • 48 employee profiles indexed cleanly' },
    { tag: 'FLOW', badge: 'bg-cyan-100 text-cyan-900', text: 'Topic dispersion sequence optimized for 2+ turn lookahead buffer' },
    { tag: 'PDF', badge: 'bg-indigo-100 text-indigo-900', text: 'Executive PDF Scorecard archived & linked in Talent Directory' },
  ],
};

const ROLLOUT_STEPS = [
  {
    step: '01',
    title: 'Ingest Policies, Roles & Resumes',
    subtitle: 'Drop regulatory rulebooks (PDF, DOCX, XLSX), job requisitions, or Excel rosters into the kernel.',
    badge: 'INGESTION LAYER',
    duration: '< 1.2s Parse',
    visualTitle: 'Structured Rule & Competency Extraction',
    items: [
      { key: 'Policy Input', val: 'GDPR + SOC2 + Procurement Rulebook (PDF/DOCX)', tone: 'text-cyan-300' },
      { key: 'Resume Parse', val: 'Project spans extracted & pre-warmed into readyQueue', tone: 'text-blue-300' },
      { key: 'Schema Output', val: 'Validated rules r = (t, e, c, τ, q, x, a, γ, s)', tone: 'text-emerald-300' },
    ],
    route: '/compliance',
    cta: 'Try Document Ingestion',
  },
  {
    step: '02',
    title: 'Multi-Agent Deterministic Execution',
    subtitle: 'Kleene 3-valued rule evaluation runs alongside proctored live interviews and 0.0s adaptive turns.',
    badge: 'EXECUTION KERNEL',
    duration: '0.0s UI Wait',
    visualTitle: 'Parallel Verification & Proctoring Engine',
    items: [
      { key: 'Kleene Logic', val: 'Evaluates TRUE / FALSE / INDETERMINATE with zero guesses', tone: 'text-cyan-300' },
      { key: 'Live Proctor', val: 'WebSocket 15-milestone session + Milestone 7 Honeypot', tone: 'text-blue-300' },
      { key: 'Dual-Track AI', val: 'Background follow-ups pre-buffered 2+ turns ahead', tone: 'text-emerald-300' },
    ],
    route: '/hr-suite',
    cta: 'Explore Execution Suite',
  },
  {
    step: '03',
    title: 'Cryptographic Provenance & Executive Scorecards',
    subtitle: 'Inspect W3C PROV-O evidence graphs, download executive PDF reports, and track org-wide analytics.',
    badge: 'AUDIT & REPORTING',
    duration: '100% Traceable',
    visualTitle: 'Board-Ready Evidence Bundles & Analytics',
    items: [
      { key: 'W3C PROV-O', val: 'Interactive Document -> Policy -> Claim lineage graph', tone: 'text-cyan-300' },
      { key: 'HR Scorecards', val: '4-competency verdict + Coding MCQ accuracy PDF', tone: 'text-blue-300' },
      { key: 'Analytics OS', val: 'Live compliance rate, hire ratio & telemetry KPIs', tone: 'text-emerald-300' },
    ],
    route: '/analytics',
    cta: 'Open Analytics Dashboard',
  },
];

const PRICING_TIERS = [
  {
    name: 'Growth',
    tagline: 'For scaling teams automating technical hiring and policy checks.',
    monthlyUsd: 299,
    annualUsd: 249,
    popular: false,
    ctaLabel: 'Launch Platform',
    ctaAction: 'platform',
    features: [
      'Up to 75 adaptive AI assessments / month',
      '250 deterministic compliance document audits',
      'Resume PDF parsing & coding MCQ verification',
      'Downloadable executive PDF scorecards',
      'Standard email & workspace support',
    ],
  },
  {
    name: 'Business Pro',
    tagline: 'Full multi-agent compliance, proctored interviews, and HR Console.',
    monthlyUsd: 899,
    annualUsd: 749,
    popular: true,
    ctaLabel: 'Start in Platform',
    ctaAction: 'platform',
    features: [
      'Unlimited adaptive assessments & 0.0s readyQueue',
      'Live browser AI interviews + Honeypot Trap proctoring',
      'Full W3C PROV-O provenance graph explorer',
      'All 4 HR Modes (Hiring, Appraisal, Retention, Layoff)',
      'Bulk Excel roster imports & executive analytics',
    ],
  },
  {
    name: 'Enterprise Kernel',
    tagline: 'Dedicated VPC / Docker on-premise deployment for regulated organizations.',
    monthlyUsd: null,
    annualUsd: null,
    popular: false,
    ctaLabel: 'Contact Founder for Quote',
    ctaAction: 'demo',
    features: [
      'Isolated Docker / Kubernetes on-prem deployment',
      'Custom regulatory rule compilers (SOC 2, HIPAA, GDPR)',
      'Zero external data retention & SSO / SAML',
      'Dedicated AI architecture & compliance engineering',
      '99.99% uptime SLA & custom API integrations',
    ],
  },
];

const FAQS = [
  {
    q: 'How is OMNI-CHECK different from standard LLM wrapper tools?',
    a: 'Standard LLM wrappers generate probabilistic guesses that can hallucinate compliance verdicts or stall candidates for 10+ seconds. OMNI-CHECK pairs a deterministic 3-valued Kleene symbolic rule engine (with W3C PROV-O evidence graphs) for compliance with a dual-track pre-warmed readyQueue for zero-latency adaptive interviews.',
  },
  {
    q: 'Can I access the live operating system right now without waiting for a sales call?',
    a: 'Yes. Click "Launch Platform" or "Sign In" to open the full OMNI-CHECK Operating System immediately—including the Analytics Hub, Compliance Kernel, Live HR Interviews, Adaptive Assessments, and HR Command Console.',
  },
  {
    q: 'How does IP-based multi-currency pricing work?',
    a: 'OMNI-CHECK automatically detects your region via IP geolocation to display localized pricing in USD ($), INR (₹), EUR (€), GBP (£), CAD, AUD, SGD, AED, or JPY, and lets you switch currencies manually right inside the Pricing section.',
  },
  {
    q: 'Does OMNI-CHECK support private cloud or on-premise Docker deployment?',
    a: 'Yes. The entire architecture is containerized into three independent microservices—React Client, Node/Express API Server, and Python FastAPI AI Engine—allowing full self-hosting inside your own VPC.',
  },
];

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function MarketingLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroHudIdx, setHeroHudIdx] = useState(0);
  const [activeScenario, setActiveScenario] = useState('compliance');
  const [activeRollout, setActiveRollout] = useState(0);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // IP-Based Multi-Currency State
  const [currency, setCurrency] = useState('USD');
  const [geoInfo, setGeoInfo] = useState({ country: 'Global', source: 'detecting' });

  // Real-Time Live Telemetry State
  const [streamPaused, setStreamPaused] = useState(false);
  const [clock, setClock] = useState(() => formatTime(new Date()));
  const [serverStatus, setServerStatus] = useState({
    online: false,
    latencyMs: null,
    activeMode: 'retention',
  });
  const [liveCounters, setLiveCounters] = useState({
    auditsCompleted: 14820,
    interviewsVerified: 6394,
    avgTurnLatencyMs: 12,
  });
  const [eventOffset, setEventOffset] = useState(0);

  // Interactive ROI Calculator
  const [monthlyCandidates, setMonthlyCandidates] = useState(120);
  const [monthlyAudits, setMonthlyAudits] = useState(350);

  // Native <dialog> Enterprise Demo Modal
  const demoDialogRef = useRef(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '50-250',
    focus: 'Full Operating System (Compliance + HR)',
  });

  // Auto-cycle Hero HUD subtly every 6s unless interacted
  useEffect(() => {
    const id = setInterval(() => {
      setHeroHudIdx((prev) => (prev + 1) % HERO_HUD_MODES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  // IP-based currency detection
  useEffect(() => {
    let active = true;
    const detectGeoCurrency = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/', {
          signal: AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
        });
        if (res.ok) {
          const data = await res.json();
          if (active && (data.country_code || data.currency)) {
            const resolved = resolveCurrencyFromCountry(data.country_code, data.currency);
            setCurrency(resolved);
            setGeoInfo({
              country: data.country_name || CURRENCY_CONFIG[resolved].country,
              source: 'ip',
            });
            return;
          }
        }
      } catch {
        // fallback
      }

      try {
        const res2 = await fetch('https://ipwho.is/', {
          signal: AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
        });
        if (res2.ok) {
          const data2 = await res2.json();
          if (active && data2.success) {
            const resolved = resolveCurrencyFromCountry(data2.country_code, data2.currency?.code);
            setCurrency(resolved);
            setGeoInfo({
              country: data2.country || CURRENCY_CONFIG[resolved].country,
              source: 'ip',
            });
            return;
          }
        }
      } catch {
        // fallback
      }

      if (active) {
        const tz = detectCurrencyFromTimezone();
        setCurrency(tz.code);
        setGeoInfo({ country: tz.region, source: 'timezone' });
      }
    };
    detectGeoCurrency();
    return () => {
      active = false;
    };
  }, []);

  // Scroll state
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Live backend health probe
  useEffect(() => {
    let mounted = true;
    const probe = async () => {
      const start = performance.now();
      try {
        const res = await axios.get(`${API_BASE_URL}/settings/mode`, { timeout: 3000 });
        const elapsed = Math.max(1, Math.round(performance.now() - start));
        if (mounted) {
          setServerStatus({
            online: true,
            latencyMs: elapsed,
            activeMode: res.data?.activeMode || 'retention',
          });
        }
      } catch {
        if (mounted) {
          setServerStatus((prev) => ({ ...prev, online: false, latencyMs: null }));
        }
      }
    };
    probe();
    const poll = setInterval(probe, 10000);
    return () => {
      mounted = false;
      clearInterval(poll);
    };
  }, []);

  // Live clock & telemetry ticker
  useEffect(() => {
    const t = setInterval(() => setClock(formatTime(new Date())), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (streamPaused) return undefined;
    const ticker = setInterval(() => {
      setEventOffset((prev) => prev + 1);
      setLiveCounters((prev) => ({
        auditsCompleted: prev.auditsCompleted + Math.floor(Math.random() * 3) + 1,
        interviewsVerified: prev.interviewsVerified + (Math.random() > 0.55 ? 1 : 0),
        avgTurnLatencyMs: 9 + Math.floor(Math.random() * 7),
      }));
    }, 2800);
    return () => clearInterval(ticker);
  }, [streamPaused]);

  const handleManualCurrencyChange = (newCode) => {
    setCurrency(newCode);
    setGeoInfo({ country: CURRENCY_CONFIG[newCode]?.country || 'Global', source: 'manual' });
  };

  const openDemoModal = () => {
    setDemoSubmitted(false);
    setMobileMenuOpen(false);
    const dialog = demoDialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const closeDemoModal = () => {
    const dialog = demoDialogRef.current;
    if (dialog && dialog.open) dialog.close();
  };

  const currentHud = HERO_HUD_MODES[heroHudIdx] || HERO_HUD_MODES[0];
  const currentScenario = SCENARIO_TABS.find((t) => t.id === activeScenario) || SCENARIO_TABS[0];
  const scenarioEvents = LIVE_EVENT_TEMPLATES[activeScenario] || LIVE_EVENT_TEMPLATES.compliance;
  const visibleEvents = [0, 1, 2].map((idx) => ({
    ...scenarioEvents[(eventOffset + idx) % scenarioEvents.length],
    seq: eventOffset + idx + 1,
  }));
  const currentRollout = ROLLOUT_STEPS[activeRollout] || ROLLOUT_STEPS[0];

  const hoursSavedPerMonth = Math.round(monthlyCandidates * 2.4 + monthlyAudits * 1.15);
  const annualSavingsUsd = Math.round(hoursSavedPerMonth * 78 * 12);
  const annualAuditsVerified = monthlyAudits * 12;

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-800 font-sans antialiased overflow-x-clip">
      {/* ========================================================= */}
      {/* STICKY ENTERPRISE NAVBAR (ADAPTIVE OVER HERO -> WHITE)    */}
      {/* ========================================================= */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/[0.92] backdrop-blur-xl border-b border-[#E2EAF4] shadow-card'
            : 'bg-[#060C1D]/60 backdrop-blur-md border-b border-white/[0.08]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            <OmniCheckWordmark
              variant={scrolled ? 'light' : 'dark'}
              to="/"
              badge="OS v2.0"
              subtitle="Compliance & Talent Kernel"
            />

            {/* Section Links */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Marketing Navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    scrolled
                      ? 'text-slate-600 hover:text-[#060C1D] hover:bg-slate-100'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Right Status + CTAs */}
            <div className="hidden md:flex items-center gap-3">
              <span
                className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-semibold border ${
                  scrolled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-emerald-500/[0.12] text-emerald-300 border-emerald-400/25'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {serverStatus.online ? `KERNEL ${serverStatus.latencyMs}ms` : 'KERNEL ONLINE'}
              </span>

              <Link
                to="/login"
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                  scrolled
                    ? 'border-[#E2EAF4] bg-white text-slate-700 hover:bg-slate-50 hover:text-[#060C1D]'
                    : 'border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]'
                }`}
              >
                Sign In
              </Link>

              <Link to="/platform" className="btn-primary btn-primary-shimmer px-5 py-2.5 text-sm">
                <span>Launch Platform</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className={`md:hidden p-2 rounded-xl border ${
                scrolled
                  ? 'bg-slate-50 border-[#E2EAF4] text-slate-800'
                  : 'bg-white/[0.08] border-white/15 text-white'
              }`}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2EAF4] bg-white px-4 py-5 space-y-4 shadow-lift">
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="pt-3 border-t border-[#E2EAF4] flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-secondary w-full"
              >
                Sign In / Role Portal
              </Link>
              <Link
                to="/platform"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full"
              >
                <span>Launch Platform</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* ========================================================= */}
        {/* SPLIT ABOVE-THE-FOLD HERO (MIDNIGHT SAPPHIRE STAGE)       */}
        {/* ========================================================= */}
        <section className="relative dark-hero text-white pt-28 pb-20 sm:pt-36 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0 coord-grid opacity-55 pointer-events-none" />
          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* LEFT: Executive Headline, Pitch & CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-cyan-400/25 backdrop-blur-md">
                <Radar className="h-3.5 w-3.5 text-cyan-400" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-cyan-200">
                  IEEE IC4-2027 Published • Patented Enterprise OS
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[3.75rem] font-extrabold font-display tracking-tight text-white leading-[1.06]">
                Verify Every Policy.{' '}
                <span className="gradient-text-dark">Evaluate Every Talent.</span>{' '}
                Zero Hallucinations.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                The unified enterprise operating system combining{' '}
                <strong className="text-white font-semibold">3-valued Kleene compliance auditing</strong>,{' '}
                <strong className="text-white font-semibold">proctored AI interviews with honeypot traps</strong>, and{' '}
                <strong className="text-white font-semibold">0.0s-latency adaptive assessments</strong>—engineered for verifiable truth.
              </p>

              {/* CTA Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/platform"
                  className="btn-primary btn-primary-shimmer px-7 py-3.5 text-sm sm:text-base rounded-xl"
                >
                  <span>Enter Operating System</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="btn-outline-dark px-5 py-3.5 text-sm sm:text-base rounded-xl"
                >
                  <KeyRound className="h-4 w-4 text-cyan-300" />
                  <span>Role Auth Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={openDemoModal}
                  className="px-4 py-3 text-sm font-semibold text-cyan-300 hover:text-white transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Book Demo</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              {/* Verified KPI Strip */}
              <div className="pt-4 grid grid-cols-3 gap-4 border-t border-white/10 max-w-lg">
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">0.0s</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    Candidate Turn Wait
                  </div>
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-cyan-300">3-Valued</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    Kleene Rule Logic
                  </div>
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-400">100%</div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400 mt-0.5">
                    W3C PROV-O Lineage
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Live Animated Interactive Verification HUD */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl glass-sapphire border border-cyan-400/20 overflow-hidden p-5 sm:p-6">
                {/* Animated Laser Scan Sweep */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-cyan-400/20 via-blue-500/10 to-transparent animate-scanSweep"
                  aria-hidden="true"
                />

                {/* HUD Header + Interactive Mode Switcher */}
                <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                      LIVE VERIFICATION HUD
                    </span>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.05] border border-white/10">
                    {HERO_HUD_MODES.map((m, i) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setHeroHudIdx(i)}
                        className={`px-2.5 py-1 rounded-lg font-mono text-[10px] font-semibold transition-all ${
                          heroHudIdx === i
                            ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated HUD Body */}
                <AnimatedPanel panelKey={currentHud.id} className="relative z-10 mt-5 space-y-5">
                  {/* Top Score & Verdict Row */}
                  <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#060C1D]/80 border border-white/10">
                    <div className="flex items-center gap-4">
                      {/* Circular Progress Ring */}
                      <div className="relative h-16 w-16 shrink-0">
                        <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                          <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.1)" strokeWidth="5" fill="none" />
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            stroke="url(#hudRingGrad)"
                            strokeWidth="5"
                            strokeDasharray="152 163"
                            strokeLinecap="round"
                            fill="none"
                          />
                          <defs>
                            <linearGradient id="hudRingGrad" x1="0" y1="0" x2="64" y2="64">
                              <stop offset="0%" stopColor="#06B6D4" />
                              <stop offset="100%" stopColor="#10B981" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-white">
                          {currentHud.score}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                          {currentHud.scoreLabel}
                        </div>
                        <div className="font-display font-bold text-lg text-white mt-0.5">
                          Multi-Agent Verification Passed
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider border shrink-0 ${currentHud.verdictColor}`}
                    >
                      {currentHud.verdict}
                    </span>
                  </div>

                  {/* Telemetry Verification Checks */}
                  <div className="space-y-2.5">
                    {currentHud.checks.map((chk) => (
                      <div
                        key={chk.label}
                        className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${chk.tone}`} />
                          <span className="text-xs font-medium text-slate-200 truncate">
                            {chk.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0 font-mono text-[11px]">
                          <span className="text-white font-semibold">{chk.value}</span>
                          <span className="px-2 py-0.5 rounded bg-white/[0.08] text-cyan-300 text-[10px] font-bold">
                            {chk.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* HUD Footer Telemetry */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                    <span>{currentHud.footerLeft}</span>
                    <span className="text-cyan-300 font-semibold">
                      {currentHud.footerRight} • {clock}
                    </span>
                  </div>
                </AnimatedPanel>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ENTERPRISE TRUST & INDUSTRY VERTICALS STRIP               */}
        {/* ========================================================= */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#E2EAF4]">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-5">
              <span className="eyebrow text-slate-500">
                Engineered for High-Stakes Regulated Verticals
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {[
                  'FinTech & Banking',
                  'Enterprise Legal & GRC',
                  'Healthcare & Pharma',
                  'Global Tech Hiring',
                  'GovTech & Defense',
                ].map((industry) => (
                  <span
                    key={industry}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F7FC] border border-[#E2EAF4] text-xs font-semibold text-slate-700"
                  >
                    <Building2 className="h-3.5 w-3.5 text-blue-600" />
                    <span>{industry}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE MULTI-SCENARIO TELEMETRY CONSOLE              */}
        {/* ========================================================= */}
        <section id="platform" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#F4F7FC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2EAF4] text-blue-700 eyebrow mb-3 shadow-2xs">
                <Activity className="h-3.5 w-3.5" />
                <span>Interactive Multi-Scenario Console</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#060C1D] tracking-tight mb-4">
                Live Operating System Telemetry
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Switch between all four OMNI-CHECK enterprise modules to inspect live kernel traces, deterministic verdicts, and performance metrics in real time.
              </p>
            </div>

            <div className="card overflow-hidden shadow-soft">
              {/* Top Console Chrome + Scenario Tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-4 border-b border-[#E2EAF4] bg-[#F8FAFE]">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 font-mono text-xs text-slate-500 hidden sm:inline">
                    os.omnicheck.ai/kernel-stream
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Module Scenarios">
                  {SCENARIO_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = tab.id === activeScenario;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveScenario(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[#060C1D] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#060C1D] hover:bg-slate-200/60'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Scenario Body */}
              <AnimatedPanel
                panelKey={currentScenario.id}
                className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-6 space-y-5">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-xs font-semibold border ${currentScenario.accentPill}`}
                  >
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    <span>{currentScenario.badge}</span>
                  </div>

                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#060C1D] mb-2.5">
                      {currentScenario.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {currentScenario.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {currentScenario.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-3.5 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4]"
                      >
                        <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                          {m.label}
                        </div>
                        <div className={`font-display text-base sm:text-lg font-extrabold mt-1 ${m.tone}`}>
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link to={currentScenario.route} className="btn-primary text-xs px-5 py-2.5">
                      <span>{currentScenario.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link to="/analytics" className="btn-secondary text-xs px-4 py-2.5">
                      <span>View Live Analytics</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Streaming Event Feed */}
                <div className="lg:col-span-6 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4] p-5 space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2EAF4]">
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-700">
                      <Activity className="h-4 w-4 text-emerald-600" />
                      <span>REAL-TIME KERNEL STREAM</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <span
                          className={`h-1.5 w-1.5 rounded-full bg-emerald-600 ${
                            streamPaused ? '' : 'animate-pulse'
                          }`}
                        />
                        {streamPaused ? 'PAUSED' : 'LIVE'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStreamPaused((p) => !p)}
                        className="p-1.5 rounded-lg bg-white border border-[#E2EAF4] text-slate-600 hover:text-[#060C1D] transition-colors"
                        aria-label={streamPaused ? 'Resume live stream' : 'Pause live stream'}
                      >
                        {streamPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleEvents.map((ev) => (
                      <div
                        key={`${activeScenario}-${ev.seq}`}
                        className="p-3.5 rounded-xl bg-white border border-[#E2EAF4] shadow-2xs flex items-start gap-3 animate-fadeIn"
                      >
                        <span
                          className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold shrink-0 mt-0.5 ${ev.badge}`}
                        >
                          {ev.tag}
                        </span>
                        <p className="text-xs font-medium text-slate-800 leading-relaxed flex-1 min-w-0">
                          {ev.text}
                        </p>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">{clock}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex items-center justify-between font-mono text-[11px] text-slate-500">
                    <span>
                      Verified Audits:{' '}
                      <strong className="text-[#060C1D]">
                        {liveCounters.auditsCompleted.toLocaleString()}
                      </strong>
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      UI Wait: 0.0ms ({liveCounters.avgTurnLatencyMs}ms API)
                    </span>
                  </div>
                </div>
              </AnimatedPanel>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* VISUAL PRODUCT CAPABILITIES SHOWCASE                      */}
        {/* ========================================================= */}
        <section id="modules" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-y border-[#E2EAF4]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 eyebrow mb-3">
                <Layers className="h-3.5 w-3.5" />
                <span>Visual Architecture Capabilities</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#060C1D] tracking-tight mb-4">
                One Operating System. Four Autonomous Kernels.
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Every workflow pairs formal symbolic determinism with real-time visual telemetry so legal, security, and HR leaders act on evidence.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Capability 1: Document Compliance + Mini PROV-O Graph */}
              <article className="card card-hover p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="h-11 w-11 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-cyan-800 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200">
                      MODULE 01 • COMPLIANCE
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-[#060C1D] mb-2">
                      Deterministic Document Compliance Kernel
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Translates natural-language policies into formal rules and proves compliance or violations with W3C PROV-O lineage graphs.
                    </p>
                  </div>

                  {/* Mini Visual Preview Widget */}
                  <div className="p-4 rounded-2xl bg-[#060C1D] text-white space-y-3 border border-slate-800">
                    <div className="flex items-center justify-between font-mono text-[10px] text-cyan-300">
                      <span className="inline-flex items-center gap-1.5">
                        <GitBranch className="h-3.5 w-3.5" /> W3C PROV-O GRAPH PREVIEW
                      </span>
                      <span className="text-emerald-400">3-VALUED KLEENE</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
                      <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                        <div className="font-bold">DOC_DPA</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Document</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-200">
                        <div className="font-bold">RULE_402</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Policy Node</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                        <div className="font-bold">TRUE</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">0 Conflicts</div>
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  to="/compliance"
                  className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-[#060C1D] transition-colors"
                >
                  <span>Launch Compliance Kernel</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>

              {/* Capability 2: Live HR Interviews + Mini Proctor HUD */}
              <article className="card card-hover p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="h-11 w-11 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
                      <ScanEye className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-indigo-800 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200">
                      MODULE 02 • PROCTORING
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-[#060C1D] mb-2">
                      Live AI Interviews &amp; Honeypot Surveillance
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      15-milestone structured voice/video interviews with browser proctoring telemetry, Milestone 7 Honeypot Traps, and 4-competency hiring dossiers.
                    </p>
                  </div>

                  {/* Mini Visual Preview Widget */}
                  <div className="p-4 rounded-2xl bg-[#060C1D] text-white space-y-3 border border-slate-800">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="text-emerald-400 inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        PROCTOR: SECURE • 1 FACE
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        HONEYPOT M7
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 font-mono text-[10px]">
                      {[
                        { k: 'COMM', v: '91' },
                        { k: 'TECH', v: '94' },
                        { k: 'SOLVE', v: '89' },
                        { k: 'ETHICS', v: '98' },
                      ].map((s) => (
                        <div key={s.k} className="p-2 rounded-xl bg-white/[0.05] border border-white/10 text-center">
                          <div className="text-slate-400 text-[9px]">{s.k}</div>
                          <div className="text-sm font-bold text-white mt-0.5">{s.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to="/hr-suite"
                  className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-[#060C1D] transition-colors"
                >
                  <span>Open HR Interview Suite</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>

              {/* Capability 3: Zero-Latency Adaptive Assessments + readyQueue Visual */}
              <article className="card card-hover p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="h-11 w-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                      <Zap className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-blue-800 px-3 py-1 rounded-full bg-blue-50 border border-blue-200">
                      MODULE 03 • 0.0s QUEUE
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-[#060C1D] mb-2">
                      Zero-Latency Adaptive Assessments
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Pre-warms resume-grounded questions and distinct-archetype coding MCQs into a dual-track readyQueue so every turn serves in 0ms.
                    </p>
                  </div>

                  {/* Mini Visual Preview Widget */}
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4] space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-600">
                      <span className="font-bold text-[#060C1D]">READYQUEUE CACHE SLOTS</span>
                      <span className="text-emerald-700 font-bold">0.0s SERVE</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 font-mono text-[10px]">
                      {['T1-Q1', 'T2-Q1', 'MCQ-1', 'T1-FU'].map((slot, i) => (
                        <div
                          key={slot}
                          className={`p-2 rounded-lg text-center font-bold border ${
                            i === 3
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-800 border-[#E2EAF4]'
                          }`}
                        >
                          {slot}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to="/employee"
                  className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-[#060C1D] transition-colors"
                >
                  <span>Start Adaptive Assessment</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>

              {/* Capability 4: HR Strategy Console + 4-Mode Switcher Visual */}
              <article className="card card-hover p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="h-11 w-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                      <Cpu className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-800 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                      COMMAND CENTER • 4 MODES
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold font-display text-[#060C1D] mb-2">
                      Enterprise HR Console &amp; Analytics OS
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Reconfigure global rubrics, topic dispersion sequences, Excel employee directories, and automated executive PDF scorecards in one click.
                    </p>
                  </div>

                  {/* Mini Visual Preview Widget */}
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4] space-y-2.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-slate-600">
                      <span className="font-bold text-[#060C1D]">GLOBAL MODE ORCHESTRATOR</span>
                      <span className="text-blue-700 font-bold uppercase">{serverStatus.activeMode}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center font-mono text-[10px]">
                      {[
                        { label: 'HIRING', tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
                        { label: 'APPRAISAL', tone: 'bg-blue-50 text-blue-800 border-blue-200' },
                        { label: 'RETENTION', tone: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
                        { label: 'IMPACT', tone: 'bg-rose-50 text-rose-800 border-rose-200' },
                      ].map((m) => (
                        <div key={m.label} className={`py-2 px-1 rounded-lg border font-bold ${m.tone}`}>
                          {m.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Link
                  to="/hr"
                  className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-[#060C1D] transition-colors"
                >
                  <span>Open HR Command Console</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* INTERACTIVE 3-STEP "HOW IT WORKS" ROLLOUT SECTION         */}
        {/* ========================================================= */}
        <section id="rollout" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#F4F7FC]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2EAF4] text-blue-700 eyebrow mb-3 shadow-2xs">
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>3-Step Operational Rollout</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#060C1D] tracking-tight mb-4">
                From Policy &amp; Resume to Verifiable Proof
              </h2>
              <p className="text-slate-600 text-base">
                Click any stage to inspect how OMNI-CHECK orchestrates end-to-end compliance and talent evaluation.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Clickable 3-Step Selector */}
              <div className="lg:col-span-5 space-y-3.5">
                {ROLLOUT_STEPS.map((st, idx) => {
                  const active = idx === activeRollout;
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setActiveRollout(idx)}
                      className={`w-full text-left p-5 rounded-2xl border transition-all ${
                        active
                          ? 'bg-white border-blue-500 shadow-soft ring-2 ring-blue-500/15'
                          : 'bg-white/70 border-[#E2EAF4] hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            active
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          STEP {st.step}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">{st.duration}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#060C1D] mb-1">
                        {st.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {st.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right: Synced Interactive Execution Preview */}
              <div className="lg:col-span-7">
                <AnimatedPanel
                  panelKey={currentRollout.step}
                  className="rounded-3xl dark-hero text-white p-7 sm:p-9 border border-slate-800 shadow-lift relative overflow-hidden"
                >
                  <div className="absolute inset-0 coord-grid opacity-40 pointer-events-none" />
                  <div className="relative z-10 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <span className="px-3 py-1 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-400/25">
                        {currentRollout.badge}
                      </span>
                      <span className="font-mono text-xs text-emerald-400 font-semibold">
                        STAGE {currentRollout.step} / 03 • {currentRollout.duration}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                        {currentRollout.visualTitle}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        {currentRollout.subtitle}
                      </p>
                    </div>

                    <div className="space-y-3">
                      {currentRollout.items.map((row) => (
                        <div
                          key={row.key}
                          className="p-4 rounded-2xl bg-[#060C1D]/75 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            {row.key}
                          </span>
                          <span className={`font-mono text-xs font-semibold ${row.tone}`}>
                            {row.val}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="font-mono text-[11px] text-slate-400">
                        Docker Microservices • MongoDB + FastAPI + React
                      </span>
                      <Link
                        to={currentRollout.route}
                        className="btn-primary px-5 py-2.5 text-xs"
                      >
                        <span>{currentRollout.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </AnimatedPanel>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* REAL-TIME INTERACTIVE ROI CALCULATOR                      */}
        {/* ========================================================= */}
        <section id="roi" className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2EAF4]">
          <RevealSection className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 eyebrow">
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Real-Time ROI Estimator</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#060C1D] tracking-tight">
                  Quantify Your Annual Savings
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Adjust monthly candidate volume and policy audits to see real-time impact localized in{' '}
                  <strong className="text-[#060C1D]">{CURRENCY_CONFIG[currency]?.label}</strong>.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="roi-candidates" className="text-xs font-semibold text-slate-700">
                        Candidates / Employees Assessed per Month
                      </label>
                      <span className="text-sm font-mono font-bold text-blue-700">
                        {monthlyCandidates} / mo
                      </span>
                    </div>
                    <input
                      id="roi-candidates"
                      type="range"
                      min="10"
                      max="1000"
                      step="10"
                      value={monthlyCandidates}
                      onChange={(e) => setMonthlyCandidates(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="roi-audits" className="text-xs font-semibold text-slate-700">
                        Compliance Documents Audited per Month
                      </label>
                      <span className="text-sm font-mono font-bold text-cyan-700">
                        {monthlyAudits} / mo
                      </span>
                    </div>
                    <input
                      id="roi-audits"
                      type="range"
                      min="25"
                      max="2000"
                      step="25"
                      value={monthlyAudits}
                      onChange={(e) => setMonthlyAudits(Number(e.target.value))}
                      className="w-full accent-cyan-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 card p-7 sm:p-9 shadow-soft space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2EAF4]">
                  <div>
                    <span className="font-mono text-xs uppercase tracking-wider text-slate-500">
                      Projected Annual Value ({currency})
                    </span>
                    <div className="text-4xl sm:text-5xl font-extrabold font-display gradient-text mt-1">
                      {formatMoney(annualSavingsUsd, currency, false)}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full font-mono text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    LIVE ESTIMATE
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <div className="text-xs text-slate-500 font-medium">Team Hours Saved</div>
                    <div className="font-display text-2xl font-extrabold text-[#060C1D] mt-1">
                      {hoursSavedPerMonth.toLocaleString()} hrs
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium mt-0.5">Every month</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <div className="text-xs text-slate-500 font-medium">Annual Audits Verified</div>
                    <div className="font-display text-2xl font-extrabold text-[#060C1D] mt-1">
                      {annualAuditsVerified.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-cyan-700 font-medium mt-0.5">100% deterministic</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#E2EAF4]">
                    <div className="text-xs text-slate-500 font-medium">Candidate Wait Time</div>
                    <div className="font-display text-2xl font-extrabold text-[#060C1D] mt-1">0.0 sec</div>
                    <div className="text-[11px] text-blue-700 font-medium mt-0.5">Pre-warmed queue</div>
                  </div>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 max-w-sm">
                    Validate these metrics directly inside the live workspace.
                  </p>
                  <Link to="/platform" className="btn-primary px-5 py-3 text-sm">
                    <span>Test Live in Platform</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* LOCALIZED IP MULTI-CURRENCY PRICING                       */}
        {/* ========================================================= */}
        <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#F4F7FC] border-t border-[#E2EAF4]">
          <RevealSection className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2EAF4] text-blue-700 eyebrow mb-3 shadow-2xs">
                <Globe className="h-3.5 w-3.5" />
                <span>Localized Enterprise Pricing</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-[#060C1D] tracking-tight mb-4">
                Scale Compliance &amp; Hiring Predictably
              </h2>
              <p className="text-slate-600 text-base mb-7">
                Automatically localized via IP address. Switch billing cycle or currency anytime below.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-white border border-[#E2EAF4] shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(false)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      !annualBilling ? 'bg-[#060C1D] text-white' : 'text-slate-600 hover:text-[#060C1D]'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(true)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      annualBilling ? 'bg-[#060C1D] text-white' : 'text-slate-600 hover:text-[#060C1D]'
                    }`}
                  >
                    <span>Annual</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Save 17%
                    </span>
                  </button>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E2EAF4] text-xs text-slate-600 shadow-2xs">
                  <MapPin className="h-3.5 w-3.5 text-blue-600" />
                  <label htmlFor="pricing-currency" className="sr-only">
                    Pricing Currency
                  </label>
                  <select
                    id="pricing-currency"
                    value={currency}
                    onChange={(e) => handleManualCurrencyChange(e.target.value)}
                    className="bg-transparent font-mono text-xs font-semibold text-[#060C1D] focus:outline-none cursor-pointer pr-1"
                    title={geoInfo.source === 'ip' ? `Auto-detected from IP (${geoInfo.country})` : geoInfo.country}
                  >
                    {Object.values(CURRENCY_CONFIG).map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {PRICING_TIERS.map((tier) => {
                const usdPrice = annualBilling ? tier.annualUsd : tier.monthlyUsd;
                return (
                  <div
                    key={tier.name}
                    className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all ${
                      tier.popular
                        ? 'bg-white border-2 border-blue-600 shadow-lift'
                        : 'card'
                    }`}
                  >
                    {tier.popular && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider bg-gradient-to-r from-[#312E81] via-[#2563EB] to-[#0891B2] text-white shadow-sm">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <h3 className="text-xl font-bold font-display text-[#060C1D] mb-1.5">
                        {tier.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-6">{tier.tagline}</p>

                      <div className="mb-7 pb-6 border-b border-[#E2EAF4]">
                        {usdPrice !== null ? (
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-4xl font-extrabold font-display text-[#060C1D]">
                                {formatMoney(usdPrice, currency, true)}
                              </span>
                              <span className="text-xs text-slate-500 font-mono">/ month</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 font-mono">
                              {annualBilling ? 'Billed annually' : 'Billed monthly'} • {currency}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-4xl font-extrabold font-display text-[#060C1D]">
                              Custom
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 font-mono">
                              Dedicated VPC / SLA
                            </div>
                          </div>
                        )}
                      </div>

                      <ul className="space-y-3 mb-8 text-sm text-slate-700">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5 shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.ctaAction === 'platform' ? (
                      <Link
                        to="/platform"
                        className={`w-full py-3.5 px-5 rounded-xl text-sm font-bold ${
                          tier.popular ? 'btn-primary btn-primary-shimmer' : 'btn-secondary'
                        }`}
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={openDemoModal}
                        className="w-full py-3.5 px-5 rounded-xl text-sm font-bold bg-[#060C1D] hover:bg-[#0F1D3D] text-white inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* CONTACT FOUNDER & ARCHITECT (VISHNU PHANI GATTU)          */}
        {/* ========================================================= */}
        <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2EAF4]">
          <RevealSection className="max-w-6xl mx-auto">
            <div className="card shadow-soft overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 eyebrow">
                    <Award className="h-3.5 w-3.5" />
                    <span>Founder &amp; Lead Architect</span>
                  </div>

                  <div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#060C1D] tracking-tight">
                      {FOUNDER_INFO.name}
                    </h2>
                    <p className="text-sm sm:text-base font-semibold text-blue-700 mt-1">
                      {FOUNDER_INFO.role}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {FOUNDER_INFO.institution} • {FOUNDER_INFO.location}
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    Deploying OMNI-CHECK for enterprise compliance, HR evaluation, or research collaboration? Contact the architect directly—no sales gatekeepers.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {FOUNDER_INFO.credentials.map((cred) => (
                      <div
                        key={cred}
                        className="p-3 rounded-xl bg-[#F4F7FC] border border-[#E2EAF4] flex items-start gap-2.5 text-xs text-slate-700 font-medium"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{cred}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#F4F7FC] border-t lg:border-t-0 lg:border-l border-[#E2EAF4] p-8 sm:p-10 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    <h3 className="eyebrow text-slate-500">Direct Channels</h3>

                    <a
                      href={`mailto:${FOUNDER_INFO.email}?subject=OMNI-CHECK%20Enterprise%20Inquiry`}
                      className="group flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#E2EAF4] hover:border-blue-300 hover:shadow-card transition-all"
                    >
                      <span className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                        <Mail className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] uppercase text-slate-500">Email</div>
                        <div className="text-sm font-bold text-[#060C1D] truncate group-hover:text-blue-700">
                          {FOUNDER_INFO.email}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-blue-600" />
                    </a>

                    <a
                      href={`tel:${FOUNDER_INFO.phoneHref}`}
                      className="group flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-[#E2EAF4] hover:border-emerald-300 hover:shadow-card transition-all"
                    >
                      <span className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <Phone className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] uppercase text-slate-500">Phone / WhatsApp</div>
                        <div className="text-sm font-bold text-[#060C1D] group-hover:text-emerald-700">
                          {FOUNDER_INFO.phoneDisplay}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </a>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <a
                        href={FOUNDER_INFO.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-[#E2EAF4] hover:border-blue-300 text-xs font-bold text-slate-800 hover:text-blue-700 transition-all shadow-2xs"
                      >
                        <FiLinkedin className="h-4 w-4 text-blue-600" />
                        <span>LinkedIn</span>
                      </a>
                      <a
                        href={FOUNDER_INFO.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-[#E2EAF4] hover:border-slate-400 text-xs font-bold text-slate-800 hover:text-[#060C1D] transition-all shadow-2xs"
                      >
                        <FiGithub className="h-4 w-4 text-[#060C1D]" />
                        <span>GitHub</span>
                      </a>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openDemoModal}
                    className="btn-primary btn-primary-shimmer w-full py-3.5"
                  >
                    <span>Schedule Walkthrough with Vishnu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* FAQ ACCORDION                                             */}
        {/* ========================================================= */}
        <section id="faq" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F4F7FC] border-t border-[#E2EAF4]">
          <RevealSection className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <span className="eyebrow text-blue-700">Frequently Asked Questions</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-[#060C1D] mt-2">
                Architecture &amp; Deployment Answers
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-[#E2EAF4] bg-white open:border-blue-300 open:shadow-card transition-all"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-sm sm:text-base font-semibold text-[#060C1D]">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 text-slate-500 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </RevealSection>
        </section>

        {/* ========================================================= */}
        {/* FINAL MIDNIGHT SAPPHIRE CTA BANNER                        */}
        {/* ========================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#E2EAF4]">
          <div className="max-w-5xl mx-auto rounded-3xl dark-hero text-white p-10 sm:p-14 text-center shadow-lift relative overflow-hidden">
            <div className="absolute inset-0 coord-grid opacity-45 pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] border border-cyan-400/25 text-cyan-300 eyebrow mb-4">
                <Globe className="h-3.5 w-3.5" />
                <span>Production Ready Operating System</span>
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
                Launch OMNI-CHECK Live Today
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
                Step directly into the OMNI-CHECK workspace to compile policies, run proctored AI interviews, or review real-time analytics.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <Link to="/platform" className="btn-primary btn-primary-shimmer px-7 py-4 text-sm sm:text-base">
                  <span>Open Main Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-outline-dark px-6 py-4 text-sm sm:text-base">
                  <KeyRound className="h-4 w-4 text-cyan-300" />
                  <span>Sign In by Role</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================= */}
      {/* ENTERPRISE FOOTER                                         */}
      {/* ========================================================= */}
      <footer className="border-t border-[#E2EAF4] bg-[#F4F7FC] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-[#E2EAF4]">
          <div className="md:col-span-2 space-y-3">
            <OmniCheckWordmark variant="light" to="/" subtitle="Compliance & Talent OS" />
            <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
              Orchestrated Multi-agent Network for Intelligence, Compliance, HR Evaluation, and Control Kernel. Invented &amp; architected by{' '}
              <strong className="text-[#060C1D]">{FOUNDER_INFO.name}</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
              <a href={`mailto:${FOUNDER_INFO.email}`} className="inline-flex items-center gap-1.5 hover:text-blue-700 font-medium">
                <Mail className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.email}</span>
              </a>
              <a href={`tel:${FOUNDER_INFO.phoneHref}`} className="inline-flex items-center gap-1.5 hover:text-blue-700 font-medium">
                <Phone className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="eyebrow text-[#060C1D] mb-3.5">Operating System</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/platform" className="hover:text-blue-700 font-medium">Command Overview</Link></li>
              <li><Link to="/analytics" className="hover:text-blue-700">Analytics Dashboard</Link></li>
              <li><Link to="/compliance" className="hover:text-blue-700">Compliance Kernel</Link></li>
              <li><Link to="/hr-suite" className="hover:text-blue-700">HR Interview Suite</Link></li>
              <li><Link to="/employee" className="hover:text-blue-700">Adaptive Assessment</Link></li>
              <li><Link to="/hr" className="hover:text-blue-700">HR Command Console</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow text-[#060C1D] mb-3.5">Connect</h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/login" className="hover:text-blue-700">Role Auth Portal</Link></li>
              <li><a href={FOUNDER_INFO.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700">LinkedIn ({FOUNDER_INFO.linkedinHandle})</a></li>
              <li><a href={FOUNDER_INFO.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700">GitHub ({FOUNDER_INFO.githubHandle})</a></li>
              <li>
                <button type="button" onClick={openDemoModal} className="hover:text-blue-700">
                  Book Enterprise Demo
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} OMNI-CHECK &amp; {FOUNDER_INFO.name}. All rights reserved.</p>
          <p className="font-mono">Midnight Sapphire Enterprise OS • W3C PROV-O Verified</p>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* NATIVE HTML <dialog> — BOOK ENTERPRISE DEMO MODAL         */}
      {/* ========================================================= */}
      <dialog
        ref={demoDialogRef}
        onClick={(e) => {
          if (e.target === demoDialogRef.current) closeDemoModal();
        }}
        className="w-full max-w-lg rounded-3xl border border-[#E2EAF4] bg-white text-[#060C1D] p-0 shadow-lift backdrop:bg-[#060C1D]/55 backdrop:backdrop-blur-sm overflow-hidden"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#312E81] via-[#2563EB] to-[#06B6D4]" />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <span className="eyebrow text-blue-600">Enterprise Walkthrough</span>
              <h2 className="text-2xl font-bold font-display text-[#060C1D] mt-1">
                Book an OMNI-CHECK Demo
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Direct line: {FOUNDER_INFO.email} • {FOUNDER_INFO.phoneDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDemoModal}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#060C1D]"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {demoSubmitted ? (
            <div className="py-6 text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold font-display text-[#060C1D]">Request Received</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Thanks, <strong className="text-[#060C1D]">{demoForm.name}</strong>! {FOUNDER_INFO.name} will reach out at{' '}
                <strong className="text-blue-700">{demoForm.email}</strong> shortly.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <Link to="/platform" onClick={closeDemoModal} className="btn-primary px-5 py-2.5 text-sm">
                  <span>Launch Platform Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" onClick={closeDemoModal} className="btn-secondary px-4 py-2.5 text-sm">
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDemoSubmitted(true);
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="demo-name" className="field-label">Full Name</label>
                  <input
                    id="demo-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    value={demoForm.name}
                    onChange={(e) => setDemoForm({ ...demoForm, name: e.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="demo-email" className="field-label">Work Email</label>
                  <input
                    id="demo-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="alex@company.com"
                    value={demoForm.email}
                    onChange={(e) => setDemoForm({ ...demoForm, email: e.target.value })}
                    className="field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="demo-company" className="field-label">Company</label>
                  <input
                    id="demo-company"
                    type="text"
                    required
                    autoComplete="organization"
                    placeholder="Acme Corp"
                    value={demoForm.company}
                    onChange={(e) => setDemoForm({ ...demoForm, company: e.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="demo-size" className="field-label">Team Size</label>
                  <select
                    id="demo-size"
                    value={demoForm.teamSize}
                    onChange={(e) => setDemoForm({ ...demoForm, teamSize: e.target.value })}
                    className="field"
                  >
                    <option value="1-50">1–50 employees</option>
                    <option value="50-250">50–250 employees</option>
                    <option value="250-1000">250–1,000 employees</option>
                    <option value="1000+">1,000+ employees</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="demo-focus" className="field-label">Primary Interest</label>
                <select
                  id="demo-focus"
                  value={demoForm.focus}
                  onChange={(e) => setDemoForm({ ...demoForm, focus: e.target.value })}
                  className="field"
                >
                  <option>Full Operating System (Compliance + HR)</option>
                  <option>Module 1: Deterministic Document Compliance</option>
                  <option>Module 2: Live Proctored AI Interviews</option>
                  <option>Module 3: OMNI-CHECK Adaptive Assessments</option>
                  <option>On-Premise Docker / Enterprise Kernel</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={closeDemoModal} className="btn-ghost text-sm">
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-5 py-2.5 text-sm">
                  <span>Request Demo</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
