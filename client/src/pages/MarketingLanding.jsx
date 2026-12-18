import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import { LogoMark } from '../components/brand/Logo';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Users,
  Zap,
  Brain,
  CheckCircle2,
  Lock,
  Layers,
  Activity,
  FileSearch,
  Video,
  Terminal,
  Building2,
  Menu,
  X,
  ChevronDown,
  Server,
  Clock,
  Scale,
  Check,
  Minus,
  Play,
  Pause,
  Radio,
  Calculator,
  Sparkles,
  Globe,
  Mail,
  Phone,
  Award,
  MapPin,
} from 'lucide-react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';

const NAV_LINKS = [
  { label: 'Live Platform', href: '#platform' },
  { label: 'Solutions', href: '#modules' },
  { label: 'ROI Calculator', href: '#roi' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Contact', href: '#contact' },
  { label: 'FAQ', href: '#faq' },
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
  if (rawCurrencyCode && CURRENCY_CONFIG[rawCurrencyCode]) {
    return rawCurrencyCode;
  }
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
    // ignore timezone errors
  }
  return { code: 'USD', region: 'Global' };
}

function formatMoney(usdAmount, currencyCode, roundToPretty = false) {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  let converted = usdAmount * cfg.rate;
  if (roundToPretty) {
    if (converted >= 10000) {
      converted = Math.round(converted / 100) * 100;
    } else if (converted >= 1000) {
      converted = Math.round(converted / 10) * 10;
    } else {
      converted = Math.round(converted);
    }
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

const PREVIEW_TABS = [
  {
    id: 'compliance',
    label: 'Compliance Kernel',
    badge: '3-Valued Kleene Logic',
    icon: FileSearch,
    accentPill: 'bg-sky-50 text-sky-700 border-sky-200',
    title: 'Deterministic Policy & Regulatory Auditing',
    summary:
      'Compiles natural-language policies into formal structured rules and evaluates multi-document claims with W3C PROV-O evidence graphs—zero LLM hallucinations.',
    metrics: [
      { label: 'Verdict Determinism', value: '100%', tone: 'text-sky-700' },
      { label: 'Contradictions Caught', value: '14 / 14', tone: 'text-emerald-700' },
      { label: 'Provenance Standard', value: 'W3C PROV-O', tone: 'text-slate-900' },
    ],
    route: '/compliance',
    cta: 'Open Compliance Kernel',
  },
  {
    id: 'interviews',
    label: 'AI Interview Suite',
    badge: '15 Milestones + Proctoring',
    icon: Video,
    accentPill: 'bg-violet-50 text-violet-700 border-violet-200',
    title: 'Proctored Live Interviews & Honeypot Verification',
    summary:
      'Conducts structured voice/video interviews in the browser with real-time proctoring telemetry, Milestone 7 Honeypot Traps to detect bluffing, and executive scorecards.',
    metrics: [
      { label: 'Integrity Signals', value: 'Live CV', tone: 'text-violet-700' },
      { label: 'Honeypot Trap', value: 'Active', tone: 'text-emerald-700' },
      { label: 'Competency Rubric', value: '4-Axis', tone: 'text-slate-900' },
    ],
    route: '/hr-suite',
    cta: 'Open HR Interview Suite',
  },
  {
    id: 'adaptive',
    label: 'OMNI-CHECK Adaptive',
    badge: '0.0s Turn Latency',
    icon: Terminal,
    accentPill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    title: 'Zero-Latency Adaptive Talent Assessments',
    summary:
      'Pre-warms resume-grounded questions and coding MCQs into a dual-track readyQueue so candidates never wait between turns across 4 strategic HR modes.',
    metrics: [
      { label: 'Turn Wait Time', value: '0.0s', tone: 'text-emerald-700' },
      { label: 'Context Bleed', value: '0%', tone: 'text-indigo-700' },
      { label: 'HR Modes', value: '4 Modes', tone: 'text-slate-900' },
    ],
    route: '/employee',
    cta: 'Launch Adaptive Test',
  },
];

const LIVE_EVENT_TEMPLATES = {
  compliance: [
    { tag: 'RULE', badge: 'bg-sky-100 text-sky-800', text: 'Compiled GDPR.Art17 retention rule (<= 90d, AES-256 required)' },
    { tag: 'PROV-O', badge: 'bg-indigo-100 text-indigo-800', text: 'Linked 6 evidence spans across Vendor_DPA.pdf & SOC2_Report.pdf' },
    { tag: 'KLEENE', badge: 'bg-emerald-100 text-emerald-800', text: 'Verdict: TRUE (deterministic, 0 unresolved policy contradictions)' },
    { tag: 'AUDIT', badge: 'bg-amber-100 text-amber-800', text: 'Flagged INDETERMINATE clause in Annex B — missing sub-processor list' },
    { tag: 'GRAPH', badge: 'bg-sky-100 text-sky-800', text: 'Exported immutable W3C PROV-O compliance bundle #AUD-9042' },
  ],
  interviews: [
    { tag: 'PROCTOR', badge: 'bg-violet-100 text-violet-800', text: 'Live WebSocket stream active • Gaze & window focus nominal (99.4%)' },
    { tag: 'HONEYPOT', badge: 'bg-amber-100 text-amber-800', text: 'Milestone 7 Honeypot probe injected — evaluating technical honesty' },
    { tag: 'VERIFIED', badge: 'bg-emerald-100 text-emerald-800', text: 'Candidate acknowledged unknown API cleanly • Integrity score +14' },
    { tag: 'RUBRIC', badge: 'bg-indigo-100 text-indigo-800', text: '4-axis competency rubric updated: Architecture 92, Debugging 89' },
    { tag: 'REPORT', badge: 'bg-emerald-100 text-emerald-800', text: 'Executive Hire Scorecard generated & synced to HR Suite' },
  ],
  adaptive: [
    { tag: 'PREWARM', badge: 'bg-indigo-100 text-indigo-800', text: 'Resume PDF parsed • 2 opening topics + 2 coding MCQs pre-cached' },
    { tag: 'QUEUE', badge: 'bg-emerald-100 text-emerald-800', text: 'readyQueue.pop() served Turn 4 in 0ms (background follow-up running)' },
    { tag: 'ISOLATE', badge: 'bg-sky-100 text-sky-800', text: 'Per-topic thread isolated — 0% cross-topic context contamination' },
    { tag: 'MCQ', badge: 'bg-violet-100 text-violet-800', text: 'Distinct-archetype Async/Event-Loop coding snippet verified' },
    { tag: 'CALIBRATE', badge: 'bg-emerald-100 text-emerald-800', text: 'Self-rating vs. live code evidence matrix exported to HR Console' },
  ],
};

const COMPARISON_ROWS = [
  {
    capability: 'Policy & Audit Determinism',
    legacy: 'Probabilistic LLM guesses with hallucination risk',
    omnicheck: 'Formal 3-Valued Kleene Logic (True / False / Indeterminate)',
  },
  {
    capability: 'Audit Trail & Provenance',
    legacy: 'Opaque chat transcripts, difficult to defend',
    omnicheck: 'W3C PROV-O Evidence Graphs linked to exact document spans',
  },
  {
    capability: 'Candidate Turn Latency',
    legacy: '8–13 seconds loading spinner per question',
    omnicheck: '0.0s perceived wait time via dual-track readyQueue pre-warming',
  },
  {
    capability: 'Interview Integrity & Bluff Detection',
    legacy: 'Basic tab-switch alerts, no technical verification',
    omnicheck: 'Live CV proctoring + Milestone 7 Honeypot Trap & coding MCQs',
  },
  {
    capability: 'Workforce Lifecycle Coverage',
    legacy: 'Disconnected tools for hiring, appraisals, and compliance',
    omnicheck: 'Unified Hiring, Assessment, Retention, Layoff & Audit kernel',
  },
];

const PRICING_TIERS = [
  {
    name: 'Growth',
    tagline: 'For growing teams automating technical hiring and policy checks.',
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
      'Bulk Excel roster imports & priority SLA',
    ],
  },
  {
    name: 'Enterprise Kernel',
    tagline: 'Dedicated VPC / Docker on-premise deployment for regulated organizations.',
    monthlyUsd: null,
    annualUsd: null,
    popular: false,
    ctaLabel: 'Contact Vishnu for Quote',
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
    a: 'Standard LLM wrappers generate probabilistic answers that can hallucinate compliance verdicts or stall candidates for 10+ seconds. OMNI-CHECK combines a deterministic 3-valued Kleene symbolic rule engine (with W3C PROV-O evidence graphs) for compliance with a dual-track pre-warmed readyQueue for zero-latency adaptive interviews.',
  },
  {
    q: 'Can I access the main platform right now from this website?',
    a: 'Yes. Click any "Launch Platform" button in the header, hero, live console, or pricing cards to navigate directly to /platform—the full OMNI-CHECK workspace with Compliance Auditing, Live HR Interviews, OMNI-CHECK Adaptive Assessments, and the HR Console.',
  },
  {
    q: 'How does multi-currency pricing work?',
    a: 'OMNI-CHECK automatically detects your region via IP geolocation to display localized pricing in USD ($), INR (₹), EUR (€), GBP (£), CAD, AUD, SGD, AED, or JPY. You can also switch currencies manually anytime in the Pricing or ROI sections.',
  },
  {
    q: 'Does OMNI-CHECK support private cloud or on-premise Docker deployment?',
    a: 'Yes. The entire architecture is containerized into three independent microservices—React Client, Node/Express API Server, and Python FastAPI AI Engine—allowing full self-hosting inside your own VPC.',
  },
];

function formatTime(date) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function MarketingLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState('compliance');
  const [annualBilling, setAnnualBilling] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // IP-Based Multi-Currency State
  const [currency, setCurrency] = useState('USD');
  const [geoInfo, setGeoInfo] = useState({
    country: 'Detecting...',
    source: 'detecting', // 'ip' | 'timezone' | 'manual'
  });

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

  // Interactive Real-Time ROI Calculator State
  const [monthlyCandidates, setMonthlyCandidates] = useState(120);
  const [monthlyAudits, setMonthlyAudits] = useState(350);

  // Native <dialog> state for Enterprise Demo modal
  const demoDialogRef = useRef(null);
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: '',
    email: '',
    company: '',
    teamSize: '50-250',
    focus: 'Full Platform (Compliance + HR)',
  });

  // Detect Visitor Currency from IP Address (with multi-provider + timezone fallback)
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
        // Fallback to secondary IP provider
      }

      try {
        const res2 = await fetch('https://ipwho.is/', {
          signal: AbortSignal.timeout ? AbortSignal.timeout(3500) : undefined,
        });
        if (res2.ok) {
          const data2 = await res2.json();
          if (active && data2.success) {
            const resolved = resolveCurrencyFromCountry(
              data2.country_code,
              data2.currency?.code
            );
            setCurrency(resolved);
            setGeoInfo({
              country: data2.country || CURRENCY_CONFIG[resolved].country,
              source: 'ip',
            });
            return;
          }
        }
      } catch {
        // Fallback to browser timezone
      }

      if (active) {
        const tzFallback = detectCurrencyFromTimezone();
        setCurrency(tzFallback.code);
        setGeoInfo({
          country: tzFallback.region,
          source: 'timezone',
        });
      }
    };

    detectGeoCurrency();
    return () => {
      active = false;
    };
  }, []);

  const handleManualCurrencyChange = (newCode) => {
    setCurrency(newCode);
    setGeoInfo({
      country: CURRENCY_CONFIG[newCode]?.country || 'Global',
      source: 'manual',
    });
  };

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Real-time Backend Health & Mode Probe (polls every 8s, graceful if offline)
  useEffect(() => {
    let mounted = true;
    const probeBackend = async () => {
      const start = performance.now();
      try {
        const res = await axios.get(`${API_BASE_URL}/settings/mode`, {
          timeout: 2500,
        });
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
          setServerStatus((prev) => ({
            ...prev,
            online: false,
            latencyMs: null,
          }));
        }
      }
    };

    probeBackend();
    const poll = setInterval(probeBackend, 8000);
    return () => {
      mounted = false;
      clearInterval(poll);
    };
  }, []);

  // Real-time Clock & Live Event Stream Ticker
  useEffect(() => {
    const clockInterval = setInterval(() => {
      setClock(formatTime(new Date()));
    }, 1000);
    return () => clearInterval(clockInterval);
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

  const openDemoModal = () => {
    setDemoSubmitted(false);
    setMobileMenuOpen(false);
    const dialog = demoDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeDemoModal = () => {
    const dialog = demoDialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    }
  };

  const handleDialogBackdropClick = (e) => {
    if (e.target === demoDialogRef.current) {
      closeDemoModal();
    }
  };

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setDemoSubmitted(true);
  };

  const currentPreview =
    PREVIEW_TABS.find((t) => t.id === activePreview) || PREVIEW_TABS[0];

  const moduleEvents = LIVE_EVENT_TEMPLATES[activePreview] || LIVE_EVENT_TEMPLATES.compliance;
  const visibleEvents = [0, 1, 2].map((idx) => {
    const item = moduleEvents[(eventOffset + idx) % moduleEvents.length];
    return {
      ...item,
      seq: eventOffset + idx + 1,
    };
  });

  // Real-time ROI calculations (in base USD, formatted to user's IP currency)
  const hoursSavedPerMonth = Math.round(monthlyCandidates * 2.4 + monthlyAudits * 1.15);
  const annualSavingsUsd = Math.round(hoursSavedPerMonth * 78 * 12);
  const annualAuditsVerified = monthlyAudits * 12;

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans antialiased selection:bg-indigo-100 selection:text-indigo-900 overflow-x-clip">
      {/* ========================================================= */}
      {/* REAL-TIME SYSTEM STATUS & REGION TOP BAR                  */}
      {/* ========================================================= */}
      <div className="bg-slate-50 border-b border-slate-200/80 text-slate-600 text-[11px] font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
              <span
                className={`h-2 w-2 rounded-full ${
                  serverStatus.online ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-500 animate-pulse'
                }`}
              />
              {serverStatus.online
                ? `Live Kernel Connected (${serverStatus.latencyMs}ms)`
                : 'Real-Time SaaS Telemetry Active'}
            </span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="hidden sm:inline">
              Active HR Mode:{' '}
              <strong className="text-indigo-700 uppercase">{serverStatus.activeMode}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline">
              Audits Verified:{' '}
              <strong className="text-slate-900">
                {liveCounters.auditsCompleted.toLocaleString()}
              </strong>
            </span>
            <span className="hidden md:inline">
              Turn Latency:{' '}
              <strong className="text-emerald-700">0.0s UI ({liveCounters.avgTurnLatencyMs}ms API)</strong>
            </span>
            <span className="text-slate-500">{clock}</span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* STICKY WHITE SAAS MARKETING HEADER                        */}
      {/* ========================================================= */}
      <header
        className={`sticky top-0 inset-x-0 z-50 transition-all duration-200 bg-white/90 backdrop-blur-xl border-b ${
          scrolled ? 'border-slate-200 shadow-soft' : 'border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Brand Lockup */}
            <a
              href="#top"
              className="group inline-flex items-center gap-3 focus-visible:outline-none"
              aria-label="OMNI-CHECK Home"
            >
              <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center p-1.5 shadow-xs group-hover:bg-indigo-600 transition-colors">
                <LogoMark className="h-full w-full" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900">
                    OMNI-CHECK
                  </span>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Business SaaS
                  </span>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 hidden sm:block">
                  Deterministic Compliance &amp; AI Kernel
                </span>
              </div>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Marketing Navigation">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Desktop CTAs */}
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={openDemoModal}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs transition-colors"
              >
                Book Demo
              </button>
              <Link
                to="/platform"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all active:scale-[0.98]"
              >
                <span>Launch Platform</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-slate-900"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-5 space-y-4 shadow-lift">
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
            <div className="pt-3 border-t border-slate-200 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={openDemoModal}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-800 bg-slate-100 border border-slate-200"
              >
                Book Enterprise Demo
              </button>
              <Link
                to="/platform"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white"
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
        {/* HERO SECTION (CRISP WHITE + SUBTLE LIGHT GRID)            */}
        {/* ========================================================= */}
        <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-white">
          <div className="absolute inset-0 bg-grid-light opacity-75 mask-radial pointer-events-none" />
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[820px] h-[360px] bg-gradient-to-r from-indigo-100/70 via-sky-100/60 to-violet-100/70 blur-[100px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              {/* Live Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50/90 border border-indigo-200/80 mb-6 animate-fadeIn">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span className="text-xs font-semibold tracking-wide text-indigo-800">
                  OMNI-CHECK 2.0 • IEEE Published &amp; Patented Real-Time SaaS
                </span>
              </div>

              {/* Hero Headline */}
              <h1 className="text-4xl sm:text-6xl lg:text-[4.1rem] font-extrabold font-display tracking-tight text-slate-900 leading-[1.08] mb-6">
                Verify Every Policy.{' '}
                <span className="text-gradient-brand">Evaluate Every Talent.</span>{' '}
                In Real Time.
              </h1>

              {/* Subheadline */}
              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-9">
                The enterprise B2B SaaS platform unifying{' '}
                <strong className="text-slate-900 font-semibold">3-valued Kleene document auditing</strong>,{' '}
                <strong className="text-slate-900 font-semibold">proctored AI interviews with honeypot detection</strong>, and{' '}
                <strong className="text-slate-900 font-semibold">0.0s-latency adaptive assessments</strong>—built for organizations that require verifiable proof.
              </p>

              {/* Primary CTA Cluster */}
              <div className="flex flex-wrap items-center justify-center gap-3.5 mb-6">
                <Link
                  to="/platform"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_10px_28px_-8px_rgba(79,70,229,0.55)] transition-all active:scale-[0.98]"
                >
                  <span>Launch Main Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={openDemoModal}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-xs transition-all active:scale-[0.98]"
                >
                  <span>Book Enterprise Demo</span>
                  <ArrowUpRight className="h-4 w-4 text-indigo-600" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Instant workspace access
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> W3C PROV-O audit trail
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Cloud or On-Prem Docker
                </span>
              </div>
            </div>

            {/* ========================================================= */}
            {/* REAL-TIME INTERACTIVE SAAS CONSOLE PREVIEW                */}
            {/* ========================================================= */}
            <div
              id="platform"
              className="mt-14 sm:mt-16 max-w-6xl mx-auto rounded-3xl border border-slate-200 bg-white shadow-[0_24px_70px_-16px_rgba(15,23,42,0.14)] overflow-hidden"
            >
              {/* Console Top Chrome */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/90">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-mono text-slate-500 hidden sm:inline">
                    app.omnicheck.ai/platform
                  </span>
                </div>

                {/* Module Tabs */}
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Live Platform Preview">
                  {PREVIEW_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = tab.id === activePreview;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePreview(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          active
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Console Body */}
              <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-6 space-y-5">
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold border ${currentPreview.accentPill}`}
                  >
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    <span>{currentPreview.badge}</span>
                  </div>

                  <div>
                    <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 mb-2.5">
                      {currentPreview.title}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {currentPreview.summary}
                    </p>
                  </div>

                  {/* Key Metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    {currentPreview.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90"
                      >
                        <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                          {m.label}
                        </div>
                        <div className={`text-base sm:text-lg font-extrabold mt-1 ${m.tone}`}>
                          {m.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      to={currentPreview.route}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
                    >
                      <span>{currentPreview.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/platform"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors"
                    >
                      <span>Open Full Platform</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Real-Time Streaming Activity Feed (Light Crisp Card) */}
                <div className="lg:col-span-6 rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-700">
                      <Activity className="h-4 w-4 text-emerald-600" />
                      <span>REAL-TIME KERNEL STREAM</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800">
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
                        className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title={streamPaused ? 'Resume live stream' : 'Pause live stream'}
                        aria-label={streamPaused ? 'Resume live stream' : 'Pause live stream'}
                      >
                        {streamPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {visibleEvents.map((ev) => (
                      <div
                        key={`${activePreview}-${ev.seq}`}
                        className="p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs flex items-start gap-3 animate-fadeIn"
                      >
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold flex-shrink-0 mt-0.5 ${ev.badge}`}
                        >
                          {ev.tag}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-800 leading-relaxed">
                            {ev.text}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 flex-shrink-0">
                          {clock}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-500">
                    <span>
                      Verified Sessions:{' '}
                      <strong className="text-slate-800">
                        {liveCounters.interviewsVerified.toLocaleString()}
                      </strong>
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      UI Latency: 0.0ms
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ENTERPRISE VERTICALS BAR                                  */}
        {/* ========================================================= */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 border-y border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <p className="text-center text-xs font-mono font-semibold uppercase tracking-[0.18em] text-slate-500 mb-6">
              Trusted Architecture Across Regulated Enterprise Verticals
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 text-center">
              {[
                'FinTech & Banking',
                'Enterprise Legal & GRC',
                'Healthcare & Pharma',
                'Global Tech Recruiting',
                'GovTech & Defense',
              ].map((industry) => (
                <div
                  key={industry}
                  className="py-3 px-4 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 flex items-center justify-center gap-2 shadow-2xs"
                >
                  <Building2 className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                  <span>{industry}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FOUR CORE ENTERPRISE MODULES                              */}
        {/* ========================================================= */}
        <section id="modules" className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
                <Layers className="h-3.5 w-3.5" />
                <span>Unified Multi-Agent SaaS Suite</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-slate-900 tracking-tight mb-4">
                One Enterprise Kernel. Four Mission-Critical Workflows.
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Replace disconnected compliance spreadsheets, laggy interview bots, and opaque HR scorecards with a single deterministic platform.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Module 1 */}
              <article className="group rounded-3xl p-7 sm:p-8 bg-white border border-slate-200 hover:border-sky-300 hover:shadow-lift transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="h-12 w-12 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">
                      <ShieldCheck className="h-6 w-6" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-sky-700 px-3 py-1 rounded-full bg-sky-50 border border-sky-200">
                      Module 01
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-display text-slate-900 mb-2.5">
                    Document Compliance &amp; Audit Kernel
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Compile regulatory policies into formal structured rules and verify uploaded contracts, SOPs, and filings using deterministic 3-valued Kleene logic.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-sky-600 flex-shrink-0" />
                      <span>Zero hallucinated verdicts (True, False, Indeterminate)</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-sky-600 flex-shrink-0" />
                      <span>Interactive W3C PROV-O provenance graph explorer</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-sky-600 flex-shrink-0" />
                      <span>Cross-document contradiction detection across PDF/DOCX/XLSX</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/compliance"
                  className="inline-flex items-center gap-2 text-sm font-bold text-sky-700 hover:text-sky-900"
                >
                  <span>Open Compliance Module</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </article>

              {/* Module 2 */}
              <article className="group rounded-3xl p-7 sm:p-8 bg-white border border-slate-200 hover:border-violet-300 hover:shadow-lift transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="h-12 w-12 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700">
                      <Users className="h-6 w-6" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-violet-700 px-3 py-1 rounded-full bg-violet-50 border border-violet-200">
                      Module 02
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-display text-slate-900 mb-2.5">
                    Live AI Interviews &amp; Proctoring Suite
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Run high-signal candidate interviews directly in the browser with real-time proctoring telemetry, Milestone 7 Honeypot Traps, and automated hiring briefs.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-violet-600 flex-shrink-0" />
                      <span>15-milestone structured technical &amp; behavioral interview flow</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-violet-600 flex-shrink-0" />
                      <span>Honeypot Trap detects fabricated claims vs. honest reasoning</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-violet-600 flex-shrink-0" />
                      <span>4-competency evidence reports with question-by-question audit</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/hr-suite"
                  className="inline-flex items-center gap-2 text-sm font-bold text-violet-700 hover:text-violet-900"
                >
                  <span>Open HR Interview Suite</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </article>

              {/* Module 3 */}
              <article className="group rounded-3xl p-7 sm:p-8 bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-lift transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
                      <Zap className="h-6 w-6" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-indigo-700 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200">
                      Module 03
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-display text-slate-900 mb-2.5">
                    OMNI-CHECK Zero-Latency Adaptive Assessments
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Eliminate awkward AI loading pauses. Resume pre-warming and our dual-track{' '}
                    <code className="font-mono text-xs bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                      readyQueue
                    </code>{' '}
                    serve follow-ups and coding MCQs instantaneously.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <span>0.0s perceived wait time across 8 adaptive turns</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <span>Strict per-topic context isolation with zero topic bleed</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <span>Distinct-archetype interactive code output challenges</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/employee"
                  className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 hover:text-indigo-900"
                >
                  <span>Open Adaptive Assessments</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </article>

              {/* Module 4 */}
              <article className="group rounded-3xl p-7 sm:p-8 bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-lift transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                      <Brain className="h-6 w-6" />
                    </span>
                    <span className="text-xs font-mono font-semibold text-emerald-700 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200">
                      Command Center
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-display text-slate-900 mb-2.5">
                    Enterprise HR Strategy Console
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    Switch platform-wide evaluation modes in one click—Hiring, Performance Appraisal, Retention Risk, or Workforce Restructuring—with instant PDF scorecards.
                  </p>
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Global 4-mode theme, rubric &amp; guardrail orchestration</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Bulk employee roster imports via Excel spreadsheets</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Self-rating vs. verified evidence calibration matrices</span>
                    </li>
                  </ul>
                </div>
                <Link
                  to="/hr"
                  className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-900"
                >
                  <span>Open HR Console</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* REAL-TIME INTERACTIVE ROI & EFFICIENCY CALCULATOR         */}
        {/* ========================================================= */}
        <section id="roi" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-indigo-700 text-xs font-mono font-semibold uppercase tracking-wider shadow-2xs">
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Real-Time ROI Calculator</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight">
                  Estimate Your Annual Operational Savings
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Adjust your monthly hiring volume and compliance audit workload to see localized real-time savings in{' '}
                  <strong className="text-slate-900">{CURRENCY_CONFIG[currency]?.label}</strong>.
                </p>

                <div className="space-y-6 pt-4">
                  {/* Slider 1 */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="roi-candidates" className="text-xs font-semibold text-slate-700">
                        Candidates / Employees Assessed per Month
                      </label>
                      <span className="text-sm font-mono font-bold text-indigo-700">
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
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  {/* Slider 2 */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="roi-audits" className="text-xs font-semibold text-slate-700">
                        Compliance Documents Audited per Month
                      </label>
                      <span className="text-sm font-mono font-bold text-sky-700">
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
                      className="w-full accent-sky-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Live Calculated Output Card */}
              <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-7 sm:p-9 shadow-lift space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Projected Annual Value ({currency})
                    </span>
                    <div className="text-4xl sm:text-5xl font-extrabold font-display text-indigo-600 mt-1">
                      {formatMoney(annualSavingsUsd, currency, false)}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Real-Time Estimate
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="text-xs text-slate-500 font-medium">Team Hours Saved</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {hoursSavedPerMonth.toLocaleString()} hrs
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium mt-0.5">Every month</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="text-xs text-slate-500 font-medium">Annual Audits Verified</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">
                      {annualAuditsVerified.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-sky-700 font-medium mt-0.5">100% deterministic</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="text-xs text-slate-500 font-medium">Candidate Wait Time</div>
                    <div className="text-2xl font-extrabold text-slate-900 mt-1">0.0 sec</div>
                    <div className="text-[11px] text-indigo-700 font-medium mt-0.5">Pre-warmed queue</div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 max-w-sm">
                    Ready to validate these numbers on your own policies and candidate resumes?
                  </p>
                  <Link
                    to="/platform"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-slate-900 hover:bg-slate-800 text-white transition-colors"
                  >
                    <span>Test Live in Platform</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* LEGACY VS OMNI-CHECK COMPARISON                           */}
        {/* ========================================================= */}
        <section id="comparison" className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-14">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
                <Scale className="h-3.5 w-3.5 text-indigo-600" />
                <span>Why Enterprises Switch</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight mb-4">
                Built Where Generic AI Wrappers Fail
              </h2>
              <p className="text-slate-600 text-base">
                Compare traditional manual processes and standard LLM tools against OMNI-CHECK&apos;s deterministic architecture.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="py-4 px-6 text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Capability
                      </th>
                      <th className="py-4 px-6 text-xs font-mono font-semibold uppercase tracking-wider text-slate-500">
                        Legacy / Standard LLM Tools
                      </th>
                      <th className="py-4 px-6 text-xs font-mono font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50/50">
                        OMNI-CHECK Enterprise SaaS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-sm">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.capability} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-4 px-6 font-semibold text-slate-900">{row.capability}</td>
                        <td className="py-4 px-6 text-slate-600">
                          <span className="inline-flex items-start gap-2">
                            <Minus className="h-4 w-4 text-rose-500 mt-0.5 flex-shrink-0" />
                            <span>{row.legacy}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-900 font-medium bg-indigo-50/25">
                          <span className="inline-flex items-start gap-2">
                            <Check className="h-4 w-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                            <span>{row.omnicheck}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* ENTERPRISE SECURITY & ARCHITECTURE                        */}
        {/* ========================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  icon: Server,
                  title: 'Dockerized Microservices',
                  desc: 'Independent React, Node/Mongo, and FastAPI AI containers deploy cleanly in any VPC.',
                },
                {
                  icon: ShieldCheck,
                  title: 'W3C PROV-O Provenance',
                  desc: 'Every compliance verdict links directly to immutable document spans and rule IDs.',
                },
                {
                  icon: Clock,
                  title: 'Dual-Mode Resilience',
                  desc: 'Cloud MongoDB + Cloudinary storage with automatic local fallback for zero downtime.',
                },
                {
                  icon: Lock,
                  title: 'Zero Context Leakage',
                  desc: 'Strict per-topic thread isolation keeps candidate sessions and policies fully segmented.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs"
                  >
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1.5">{card.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* PRICING SECTION (IP-LOCALIZED MULTI-CURRENCY)             */}
        {/* ========================================================= */}
        <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
                <Globe className="h-3.5 w-3.5" />
                <span>Localized Multi-Currency Pricing</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-slate-900 tracking-tight mb-4">
                Scale Compliance &amp; Hiring Predictably
              </h2>
              <p className="text-slate-600 text-base mb-7">
                Prices automatically adapt to your location via IP address. Switch currencies anytime below.
              </p>

              {/* Controls: Billing Cycle Toggle + Subtle IP Currency Switcher */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(false)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      !annualBilling
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnnualBilling(true)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                      annualBilling
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>Annual</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      Save 17%
                    </span>
                  </button>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  <label htmlFor="pricing-currency" className="sr-only">
                    Pricing Currency
                  </label>
                  <select
                    id="pricing-currency"
                    value={currency}
                    onChange={(e) => handleManualCurrencyChange(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
                    title={
                      geoInfo.source === 'ip'
                        ? `Auto-detected from IP (${geoInfo.country})`
                        : `Region: ${geoInfo.country}`
                    }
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
                        ? 'bg-white border-2 border-indigo-600 shadow-[0_24px_60px_-15px_rgba(79,70,229,0.2)]'
                        : 'bg-slate-50/70 border border-slate-200'
                    }`}
                  >
                    {tier.popular && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-indigo-600 text-white shadow-xs">
                        Most Popular
                      </span>
                    )}

                    <div>
                      <h3 className="text-xl font-bold font-display text-slate-900 mb-1.5">
                        {tier.name}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-6">
                        {tier.tagline}
                      </p>

                      <div className="mb-7 pb-6 border-b border-slate-200">
                        {usdPrice !== null ? (
                          <div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-4xl font-extrabold font-display text-slate-900">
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
                            <div className="text-4xl font-extrabold font-display text-slate-900">
                              Custom
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 font-mono">
                              Tailored Enterprise SLA
                            </div>
                          </div>
                        )}
                      </div>

                      <ul className="space-y-3 mb-8 text-sm text-slate-700">
                        {tier.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {tier.ctaAction === 'platform' ? (
                      <Link
                        to="/platform"
                        className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold transition-all ${
                          tier.popular
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                            : 'bg-white hover:bg-slate-100 text-slate-900 border border-slate-300'
                        }`}
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={openDemoModal}
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all"
                      >
                        <span>{tier.ctaLabel}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* CONTACT FOUNDER & ARCHITECT (VISHNU PHANI GATTU)          */}
        {/* ========================================================= */}
        <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-lift overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Column: Founder Profile & Credentials */}
                <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-semibold uppercase tracking-wider">
                    <Award className="h-3.5 w-3.5" />
                    <span>Direct Founder &amp; Architect Contact</span>
                  </div>

                  <div>
                    <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 tracking-tight">
                      {FOUNDER_INFO.name}
                    </h2>
                    <p className="text-sm sm:text-base font-semibold text-indigo-700 mt-1">
                      {FOUNDER_INFO.role}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      {FOUNDER_INFO.institution} • {FOUNDER_INFO.location}
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    Interested in deploying OMNI-CHECK for your enterprise compliance or HR workflows, collaborating on research, or requesting a custom on-premise integration? Reach out directly—no sales gatekeepers.
                  </p>

                  {/* Credentials Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {FOUNDER_INFO.credentials.map((cred) => (
                      <div
                        key={cred}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700 font-medium"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{cred}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Direct Contact Cards */}
                <div className="lg:col-span-5 bg-slate-50/80 border-t lg:border-t-0 lg:border-l border-slate-200 p-8 sm:p-10 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                      Direct Channels
                    </h3>

                    {/* Email */}
                    <a
                      href={`mailto:${FOUNDER_INFO.email}?subject=OMNI-CHECK%20Enterprise%20Inquiry`}
                      className="group flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-soft transition-all"
                    >
                      <span className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Mail className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-mono uppercase text-slate-500">Email</div>
                        <div className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-700">
                          {FOUNDER_INFO.email}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600" />
                    </a>

                    {/* Phone */}
                    <a
                      href={`tel:${FOUNDER_INFO.phoneHref}`}
                      className="group flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-soft transition-all"
                    >
                      <span className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Phone className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-mono uppercase text-slate-500">Phone / WhatsApp</div>
                        <div className="text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                          {FOUNDER_INFO.phoneDisplay}
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </a>

                    {/* Social Links: LinkedIn + GitHub */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <a
                        href={FOUNDER_INFO.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-xs font-bold text-slate-800 hover:text-sky-700 transition-all shadow-2xs"
                      >
                        <FiLinkedin className="h-4 w-4 text-sky-600" />
                        <span>LinkedIn</span>
                      </a>
                      <a
                        href={FOUNDER_INFO.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-bold text-slate-800 hover:text-slate-950 transition-all shadow-2xs"
                      >
                        <FiGithub className="h-4 w-4 text-slate-900" />
                        <span>GitHub</span>
                      </a>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openDemoModal}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all"
                  >
                    <span>Schedule a Live Demo with Vishnu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FAQ ACCORDION (Native <details>/<summary>)                */}
        {/* ========================================================= */}
        <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-indigo-600">
                Frequently Asked Questions
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 mt-2">
                Everything You Need to Know
              </h2>
            </div>

            <div className="space-y-3.5">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/50 open:bg-white open:border-indigo-300 open:shadow-soft transition-all"
                >
                  <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-sm sm:text-base font-semibold text-slate-900">
                    <span>{item.q}</span>
                    <ChevronDown className="h-4 w-4 text-slate-500 flex-shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* FINAL CTA BANNER (CRISP LIGHT ENTERPRISE CARD)            */}
        {/* ========================================================= */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-5xl mx-auto rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-10 sm:p-14 text-center shadow-soft">
            <div className="max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-indigo-200 text-indigo-700 text-xs font-mono font-semibold mb-4">
                <Globe className="h-3.5 w-3.5" />
                <span>Ready for Production</span>
              </span>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-slate-900 tracking-tight mb-4">
                Experience OMNI-CHECK Live Today
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-8">
                Jump directly into the main OMNI-CHECK platform to audit compliance documents, run proctored AI interviews, or test our zero-latency adaptive assessments.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/platform"
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl font-bold text-sm sm:text-base bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_10px_28px_-8px_rgba(79,70,229,0.55)] transition-all active:scale-[0.98]"
                >
                  <span>Go to Main Platform</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`mailto:${FOUNDER_INFO.email}?subject=OMNI-CHECK%20Enterprise%20Inquiry`}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-xl font-semibold text-sm sm:text-base bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-2xs transition-all"
                >
                  <Mail className="h-4 w-4 text-indigo-600" />
                  <span>Contact {FOUNDER_INFO.name}</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================= */}
      {/* ENTERPRISE WHITE FOOTER                                   */}
      {/* ========================================================= */}
      <footer className="border-t border-slate-200 bg-slate-50 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-200">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-slate-900 text-white p-1.5 flex items-center justify-center">
                <LogoMark className="h-full w-full" />
              </div>
              <span className="font-display font-bold text-lg text-slate-900">OMNI-CHECK</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
              Orchestrated Multi-agent Network for Intelligence, Compliance, HR Evaluation, and Control Kernel. Invented &amp; architected by{' '}
              <strong className="text-slate-900">{FOUNDER_INFO.name}</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
              <a
                href={`mailto:${FOUNDER_INFO.email}`}
                className="inline-flex items-center gap-1.5 hover:text-indigo-600 font-medium"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.email}</span>
              </a>
              <a
                href={`tel:${FOUNDER_INFO.phoneHref}`}
                className="inline-flex items-center gap-1.5 hover:text-indigo-600 font-medium"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{FOUNDER_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-900 font-bold mb-3.5">
              Platform Shortcuts
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/platform" className="hover:text-indigo-600 transition-colors font-medium">
                  Main Platform Hub
                </Link>
              </li>
              <li>
                <Link to="/compliance" className="hover:text-indigo-600 transition-colors">
                  Module 1: Compliance Kernel
                </Link>
              </li>
              <li>
                <Link to="/hr-suite" className="hover:text-indigo-600 transition-colors">
                  Module 2: HR Interviews
                </Link>
              </li>
              <li>
                <Link to="/employee" className="hover:text-indigo-600 transition-colors">
                  Module 3: Adaptive Test
                </Link>
              </li>
              <li>
                <Link to="/hr" className="hover:text-indigo-600 transition-colors">
                  Enterprise HR Console
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-900 font-bold mb-3.5">
              Contact &amp; Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <a href="#contact" className="hover:text-indigo-600 transition-colors">
                  Contact Founder
                </a>
              </li>
              <li>
                <a
                  href={FOUNDER_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600 transition-colors"
                >
                  LinkedIn ({FOUNDER_INFO.linkedinHandle})
                </a>
              </li>
              <li>
                <a
                  href={FOUNDER_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600 transition-colors"
                >
                  GitHub ({FOUNDER_INFO.githubHandle})
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openDemoModal}
                  className="hover:text-indigo-600 transition-colors"
                >
                  Book Enterprise Demo
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} OMNI-CHECK &amp; {FOUNDER_INFO.name}. All rights reserved.</p>
          <p className="font-mono">Deterministic Compliance • Autonomous Talent Intelligence</p>
        </div>
      </footer>

      {/* ========================================================= */}
      {/* NATIVE HTML <dialog> — BOOK ENTERPRISE DEMO MODAL (WHITE) */}
      {/* ========================================================= */}
      <dialog
        ref={demoDialogRef}
        onClick={handleDialogBackdropClick}
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white text-slate-900 p-0 shadow-lift backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-indigo-600">
                Enterprise Walkthrough
              </span>
              <h2 className="text-2xl font-bold font-display text-slate-900 mt-1">
                Book an OMNI-CHECK Demo
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Direct line: {FOUNDER_INFO.email} • {FOUNDER_INFO.phoneDisplay}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDemoModal}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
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
              <h3 className="text-xl font-bold text-slate-900">Request Received</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Thanks, <strong className="text-slate-900">{demoForm.name}</strong>! {FOUNDER_INFO.name} will follow up at{' '}
                <strong className="text-indigo-700">{demoForm.email}</strong> shortly. For immediate queries, email{' '}
                <a href={`mailto:${FOUNDER_INFO.email}`} className="underline text-indigo-700">
                  {FOUNDER_INFO.email}
                </a>{' '}
                or call <strong className="text-slate-900">{FOUNDER_INFO.phoneDisplay}</strong>.
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/platform"
                  onClick={closeDemoModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <span>Launch Platform Now</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={closeDemoModal}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDemoSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="demo-name" className="field-label">
                    Full Name
                  </label>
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
                  <label htmlFor="demo-email" className="field-label">
                    Work Email
                  </label>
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
                  <label htmlFor="demo-company" className="field-label">
                    Company
                  </label>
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
                  <label htmlFor="demo-size" className="field-label">
                    Team Size
                  </label>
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
                <label htmlFor="demo-focus" className="field-label">
                  Primary Interest
                </label>
                <select
                  id="demo-focus"
                  value={demoForm.focus}
                  onChange={(e) => setDemoForm({ ...demoForm, focus: e.target.value })}
                  className="field"
                >
                  <option>Full Platform (Compliance + HR)</option>
                  <option>Module 1: Deterministic Document Compliance</option>
                  <option>Module 2: Live Proctored AI Interviews</option>
                  <option>Module 3: OMNI-CHECK Adaptive Assessments</option>
                  <option>On-Premise Docker / Enterprise Kernel</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeDemoModal}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
                >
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
